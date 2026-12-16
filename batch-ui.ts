import { report } from "./report.ts";
import { recovery } from "./campaign.ts";
import { attempts, reconcileAttempt } from "./guard.ts";
import { batchReceipts, parseBatch, prepare } from "./batch.ts";
import { horizon, read } from "./stellar.ts";
import { display, units } from "./fund.ts";
import { hex } from "./wallet.ts";
const el = (id: string) => document.getElementById(id)!;
const form = el("csvForm") as HTMLFormElement;
const file = el("csvFile") as HTMLInputElement;
const text = el("csvText") as HTMLTextAreaElement;
const date = el("batchEnd") as HTMLInputElement;
const message = el("message");
const time = () => Date.parse(date.value) / 1000;
const utc = (end: number) =>
  new Date(end * 1000).toISOString().replace("T", " ").replace(".000Z", " UTC");
function line(recipient: string, amount: string, id?: string) {
  const node = document.createElement("div");
  const account = document.createElement("span");
  account.textContent = recipient;
  const sum = document.createElement("b");
  sum.textContent = display(units(amount)) + " XLM";
  node.append(account, sum);
  if (id) {
    const link = document.createElement("a");
    link.href = "#" + id;
    link.textContent = "Receipt ↗";
    node.append(link);
  }
  return node;
}
type Run = (work: () => Promise<void>) => Promise<void>;
type Send = (
  tx: Awaited<ReturnType<typeof prepare>>,
  target: string,
) => Promise<void>;
export function initBatch(run: Run, wallet: () => Promise<string>, send: Send) {
  const edit = () => {
    form.hidden = false;
    el("review").hidden = true;
    el("completedBatch").hidden = true;
    message.textContent = "";
  };
  const update = () => {
    el("batchUTC").textContent = Number.isFinite(time()) ? utc(time()) : "";
  };
  date.oninput = update;
  file.onchange = () =>
    run(async () => {
      const data = file.files?.[0];
      file.value = "";
      text.value = "";
      if (!data) {
        message.textContent = "";
        return;
      }
      if (data.size > 65536)
        throw Error("CSV file too large. Use up to 64 KB.");
      text.value = await data.text();
      message.textContent = "";
    });
  el("editBatch").onclick = edit;
  form.onsubmit = (e) => {
    e.preventDefault();
    void run(async () => {
      const { rows, total } = parseBatch(text.value);
      const end = time();
      if (!Number.isSafeInteger(end) || end <= Date.now() / 1000)
        throw Error("Choose a future deadline.");
      el("batchTotal").textContent =
        rows.length +
        (rows.length === 1 ? " stipend · " : " stipends · ") +
        total +
        " XLM plus fees and reserve · " +
        utc(end);
      el("batchRows").replaceChildren(
        ...rows.map((r) => line(r.recipient, r.amount)),
      );
      form.hidden = true;
      el("review").hidden = false;
      message.textContent = "";
      el("signBatch").textContent = "Sign & reserve " + total + " XLM";
      el("signBatch").onclick = () =>
        run(async () => {
          const owner = await wallet();
          message.textContent = "Checking Testnet accounts…";
          const tx = await prepare(owner, rows, end);
          if (location.hash !== "#batch") return;
          await send(tx, "batch/" + hex(tx));
        });
    });
  };
  async function result(hash: string) {
    el("settlement").hidden = el("bulk").hidden = true;
    if (!/^[a-f0-9]{64}$/.test(hash)) throw Error("Invalid transaction hash.");
    form.hidden = true;
    el("review").hidden = true;
    el("completedBatch").hidden = false;
    el("checkBatch").onclick = () => run(() => result(hash));
    el("batchFund").hidden = el("saveBatch").hidden = true;
    el("receipts").replaceChildren();
    message.textContent = "";
    el("batchTx").setAttribute("href", horizon + "/transactions/" + hash);
    el("batchTx").textContent = hash + " ↗";
    const status = el("batchStatus");
    status.textContent = "Checking Stellar Testnet…";
    let local;
    try {
      local = attempts().find((a) => a.hash === hash);
    } catch {
      message.textContent =
        "Local history unavailable. Showing public Testnet data only.";
    }
    if (local?.pending) {
      const state = await reconcileAttempt(local);
      if (state !== "confirmed") {
        status.textContent =
          state === "pending"
            ? "Still pending. Refresh before retrying."
            : "No successful reservation found after the signing window. Review the hash before retrying.";
        return;
      }
    }
    let record;
    try {
      record = await read("/transactions/" + hash);
    } catch {
      status.textContent =
        "Unverified. Refresh or check Horizon before resubmitting.";
      return;
    }
    if (!record.successful) {
      status.textContent = "Transaction failed. No stipends were created.";
      return;
    }
    status.textContent = "Unable to verify these reservations.";
    if (record.hash !== hash) throw Error("Mismatched campaign hash.");
    const campaign = { ...batchReceipts(record.envelope_xdr), hash };
    const { owner, rows } = campaign;
    status.textContent =
      rows.length +
      (rows.length === 1 ? " reservation" : " reservations") +
      " confirmed · Ledger " +
      record.ledger;
    if (
      el("pending").getAttribute("href") ===
      horizon + "/transactions/" + hash
    )
      el("pending").hidden = true;
    el("batchFund").hidden = el("saveBatch").hidden = false;
    el("batchFund").setAttribute("href", "#dashboard/" + owner);
    el("fundLink").setAttribute("href", "#dashboard/" + owner);
    el("receipts").replaceChildren(
      ...rows.map((r) => line(r.recipient, r.amount, r.id)),
    );
    el("saveBatch").onclick = () => {
      const csv =
        [
          "attendee,xlm,balance_id,transaction_hash,receipt_url",
          ...rows.map((r) =>
            [
              r.recipient,
              r.amount,
              r.id,
              hash,
              new URL("#" + r.id, location.href).href,
            ].join(","),
          ),
        ].join("\r\n") + "\r\n";
      const link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob([csv], { type: "text/csv;charset=utf-8" }),
      );
      link.download = "orbit-" + hash.slice(0, 10) + ".csv";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    };
    await report(campaign, record.created_at, (ids) =>
      run(async () => {
        const target = "batch/" + hash;
        const owner = await wallet();
        message.textContent = "Rechecking selected balances…";
        const tx = await recovery(campaign, owner, ids);
        if (location.hash === "#" + target) await send(tx, target);
      }),
    );
  }
  return async (route: string) => {
    el("batchTitle").textContent =
      route === "batch" ? "Batch stipends" : "Campaign settlement";
    el("attempts").replaceChildren();
    edit();
    el("sampleBatch").hidden = route !== "batch";
    if (route === "batch") {
      for (const a of attempts().filter((a) => a.pending)) {
        const link = document.createElement("a");
        link.href = "#batch/" + a.hash;
        link.textContent =
          "Check pending reservation · " + a.hash.slice(0, 12) + " ↗";
        el("attempts").append(link);
      }
      if (!date.value || time() <= Date.now() / 1000) {
        const d = new Date(Date.now() + 3600000);
        date.value = new Date(+d - d.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16);
      }
      update();
    } else {
      text.value = "";
      await result(route.slice(6));
    }
  };
}
