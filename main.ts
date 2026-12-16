import { batchReceipts } from "./batch.ts";
import { duplicate, remember, resolveAttempt } from "./guard.ts";
import { initBatch } from "./batch-ui.ts";
import { dashboard } from "./dashboard.ts";
import { demoOwner } from "./fund.ts";
import { address, sign, hex } from "./wallet.ts";
import {
  build,
  claim,
  horizon,
  now,
  read,
  stipend,
  submit,
} from "./stellar.ts";
import { lookup } from "./receipt.ts";

const el = (id: string) => document.getElementById(id)!;
const form = document.querySelector<HTMLFormElement>("#form")!,
  article = document.querySelector("article")!;
const message = el("message"),
  pending = el("pending") as HTMLAnchorElement;
const input = (name: string) =>
  form.elements.namedItem(name) as HTMLInputElement;
const deadline = () => Date.parse(input("end").value) / 1000;
const utc = (t: number) =>
  new Date(t * 1000).toISOString().replace("T", " ").replace(".000Z", " UTC");
const id = () => location.hash.slice(1);
const presets = document.querySelectorAll<HTMLButtonElement>("[data-min]");
function update(selected?: HTMLButtonElement) {
  for (const btn of presets)
    btn.setAttribute("aria-pressed", String(btn === selected));
  el("utc").textContent = Number.isFinite(deadline())
    ? utc(deadline())
    : "Choose a valid local date.";
}
function choose(btn: HTMLButtonElement) {
  const date = new Date(
    Math.ceil(Date.now() / 60000) * 60000 + Number(btn.dataset.min) * 60000,
  );
  input("end").value = new Date(+date - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
  update(btn);
}
for (const btn of presets) btn.onclick = () => choose(btn);
input("end").oninput = () => update();
choose(presets[1]);
el("example1").setAttribute(
  "href",
  "#000000000b3c1e5780941a41a3a8f0e88bca8c51c9ddf341fe86791f196c3da2731ff0f2",
);
el("example2").setAttribute(
  "href",
  "#000000000317ec27cccce279e96cc93df0fde5ffd965dbcf91d489857087186ee6a9d4a0",
);

let busy = false,
  connected = "";
async function run(work: () => Promise<void>) {
  if (busy) return;
  busy = true;
  document
    .querySelectorAll("button,input,textarea")
    .forEach((x) => x.setAttribute("disabled", ""));
  message.textContent = "Checking…";
  const start = id();
  try {
    await work();
  } catch (e) {
    message.textContent =
      e instanceof Error ? e.message : "Unavailable. Please retry.";
  } finally {
    busy = false;
    document
      .querySelectorAll("button,input,textarea")
      .forEach((x) => x.removeAttribute("disabled"));
    if (start !== id()) void run(render);
  }
}
async function wallet() {
  const key = await address(!connected);
  connected = key;
  el("fundLink").setAttribute("href", "#dashboard/" + key);
  el("connect").textContent =
    key.slice(0, 6) + "…" + key.slice(-6) + " · Reconnect";
  return key;
}
el("connect").onclick = () =>
  run(async () => {
    connected = "";
    const key = await wallet();
    message.textContent = "Connected on Testnet · " + key;
    if (!el("fund").hidden) {
      if (id() === "dashboard/" + key) await loadDashboard(key);
      else location.hash = "dashboard/" + key;
    }
  });
const loadDashboard = dashboard(run, wallet);
const loadBatch = initBatch(run, wallet, send);
async function render() {
  const balance = id();
  for (const a of document.querySelectorAll<HTMLAnchorElement>("nav a")) {
    if (balance && a.hash === location.hash)
      a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  el("copy").hidden = true;
  form.hidden = !!balance;
  article.hidden = !balance;
  message.textContent = "";
  el("act").hidden = true;
  const details = el("details");
  details.replaceChildren();
  const show = balance === "dashboard" || balance.startsWith("dashboard/");
  const batch = balance === "batch" || balance.startsWith("batch/");
  el("batch").hidden = !batch;
  document.querySelector("main")!.classList.toggle("overview", show || batch);
  el("fund").hidden = !show;
  if (batch) {
    article.hidden = true;
    await loadBatch(balance);
    return;
  }
  if (show) {
    article.hidden = true;
    const key = balance.split("/")[1] || connected || demoOwner;
    el("fundLink").setAttribute("href", "#dashboard/" + key);
    await loadDashboard(key);
    return;
  }
  el("fundLink").setAttribute("href", "#dashboard/" + (connected || demoOwner));
  if (!balance) return;
  el("status").textContent = "Verifying…";
  let r;
  try {
    r = await lookup(balance);
  } catch (e) {
    el("status").textContent = "Unverified";
    throw e;
  }
  el("fundLink").setAttribute("href", "#dashboard/" + r.owner);
  el("status").textContent = r.status;
  const amount = document.createElement("b");
  amount.textContent =
    r.amount.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "") + " XLM";
  details.append(amount);
  el("copy").hidden = false;
  const description = document.createElement("p");
  description.textContent = r.finish
    ? r.finish.source_account === r.owner
      ? "Unused funds returned to the organizer."
      : "The attendee collected the stipend before the deadline."
    : r.signer === r.owner
      ? "The deadline passed. The organizer can now sign to recover these funds."
      : "Only the attendee can collect before the deadline.";
  details.append(description);
  const proof = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = "Full addresses & transaction hashes";
  proof.append(summary);
  const short = (value: string) => value.slice(0, 6) + "…" + value.slice(-6);
  function field(label: string, value: string, url?: string) {
    const title = document.createElement("strong");
    title.textContent = label;
    const item = document.createElement(url ? "a" : "span");
    item.textContent = value;
    if (item instanceof HTMLAnchorElement && url) {
      item.href = horizon + url;
      item.target = "_blank";
      item.rel = "noreferrer";
    }
    const line = document.createElement("div");
    const compact = item.cloneNode(false) as HTMLElement;
    compact.textContent =
      value.length > 40 ? short(value) + (url ? " ↗" : "") : value;
    compact.title = value;
    line.append(title, compact);
    details.append(line);
    if (value.length > 40) proof.append(title.cloneNode(true), item);
  }
  field("Claim deadline", utc(r.end));
  field("Attendee", r.recipient);
  field("Organizer", r.owner);
  field(
    "Balance ID · Horizon",
    balance,
    "/claimable_balances/" + balance + "/operations",
  );
  for (const op of [r.create, r.finish])
    if (op)
      field(
        (op === r.create ? "Reserved" : r.status) +
          " · " +
          op.created_at.slice(5, 10) +
          " " +
          op.created_at.slice(11, 19) +
          " UTC",
        op.transaction_hash,
        "/transactions/" + op.transaction_hash,
      );
  details.append(proof);
  const campaign = document.createElement("a");
  campaign.href = "#batch/" + r.create.transaction_hash;
  campaign.textContent = "Open campaign report →";
  details.append(campaign);
  if (r.signer) {
    el("act").hidden = false;
    el("act").textContent =
      r.signer === r.owner ? "Reclaim as organizer" : "Claim as attendee";
  }
}
async function send(tx: Awaited<ReturnType<typeof build>>, balance: string) {
  const route = id();
  if (tx.operations[0].type !== "createClaimableBalance")
    return broadcast(tx, balance, route);
  const { owner, rows, end } = batchReceipts(tx.toXDR());
  const reserve = async () => {
    message.textContent = "Checking for prior reservations…";
    const match = await duplicate(owner, rows, end);
    if (id() !== route) return;
    if (match.blocked) {
      pending.href = "#batch/" + match.blocked;
      pending.textContent = "Inspect prior reservation ↗ " + match.blocked;
      pending.hidden = false;
      throw Error(
        match.pending
          ? "Previous submission still pending. Check its hash before retrying."
          : "Duplicate blocked. Same organizer, attendees, amounts and deadline.",
      );
    }
    if (
      match.similar &&
      !window.confirm(
        "These attendees and amounts were previously funded under a different deadline. Reserve again?\nPrior transaction: " +
          match.similar,
      )
    ) {
      message.textContent = "Repeat reservation cancelled.";
      return;
    }
    await broadcast(tx, balance, route, () =>
      remember({
        key: match.key,
        group: match.group,
        hash: hex(tx),
        until: Number(tx.timeBounds!.maxTime),
        pending: true,
      }),
    );
  };
  if (navigator.locks)
    await navigator.locks.request(
      "orbit-" + owner,
      { ifAvailable: true },
      (lock) => {
        if (!lock) throw Error("Another tab is preparing a reservation.");
        return reserve();
      },
    );
  else await reserve();
}
async function broadcast(
  tx: Awaited<ReturnType<typeof build>>,
  balance: string,
  route: string,
  before?: () => void,
) {
  message.textContent = "Review the transaction in Varial (Freighter).";
  const signed = await sign(tx);
  const hash = hex(tx);
  if (id() !== route) throw Error("Page changed. Nothing submitted.");
  before?.();
  pending.href = horizon + "/transactions/" + hash;
  pending.textContent = "Check submission on Horizon ↗ " + hash;
  pending.hidden = false;
  message.textContent = "Waiting for the ledger…";
  let result;
  try {
    result = await submit(signed);
  } catch {
    try {
      result = await read("/transactions/" + hash);
    } catch {
      if (id() === route) location.hash = balance;
      pending.textContent =
        "Submission uncertain. Check before retrying ↗ " + hash;
      return;
    }
  }
  if (!result.successful) {
    if (before && result.hash === hash && result.successful === false)
      resolveAttempt(hash, false);
    pending.hidden = true;
    throw Error(
      "Transaction failed. Check funds, reserve and deadline. " +
        (result.extras?.result_codes?.operations?.find(
          (code: string) => code !== "op_success",
        ) ??
          result.extras?.result_codes?.transaction ??
          ""),
    );
  }
  if (before) resolveAttempt(hash, true);
  pending.hidden = true;
  if (id() !== route) return;
  if (id() !== balance) location.hash = balance;
  else await render();
}
form.onsubmit = (e) => {
  e.preventDefault();
  void run(async () => {
    const owner = await wallet(),
      end = deadline(),
      recipient = input("recipient").value.trim();
    const op = stipend(
      owner,
      recipient,
      input("amount").value.trim(),
      end,
      await now(),
    );
    await read("/accounts/" + recipient);
    const tx = await build(owner, op, end);
    await send(tx, tx.getClaimableBalanceId(0));
  });
};
el("act").onclick = () =>
  run(async () => {
    const balance = id(),
      key = await wallet(),
      r = await lookup(balance);
    if (!r.signer) return render();
    if (key !== r.signer)
      throw Error("Switch to the eligible account in Freighter and reconnect.");
    await send(await build(key, claim(balance)), balance);
  });
el("copy").onclick = () =>
  run(async () => {
    await navigator.clipboard.writeText(location.href);
    message.textContent = ["localhost", "127.0.0.1"].includes(location.hostname)
      ? "Copied. Open this local link on the same device."
      : "Receipt link copied.";
  });
el("refresh").onclick = () => run(render);
window.onhashchange = () => {
  window.scrollTo(0, 0);
  void run(render);
};
void run(render);
