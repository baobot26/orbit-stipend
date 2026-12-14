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
const form = document.querySelector("form")!,
  article = document.querySelector("article")!;
const message = el("message"),
  pending = el("pending") as HTMLAnchorElement;
const input = (name: string) =>
  form.elements.namedItem(name) as HTMLInputElement;
const deadline = () => Date.parse(input("end").value) / 1000;
const utc = (t: number) =>
  new Date(t * 1000).toISOString().replace("T", " ").replace(".000Z", " UTC");
const id = () => location.hash.slice(1);
const date = new Date(Date.now() + 3600000);
input("end").value = new Date(+date - date.getTimezoneOffset() * 60000)
  .toISOString()
  .slice(0, 16);
function update() {
  el("utc").textContent = Number.isFinite(deadline()) ? utc(deadline()) : "";
}
input("end").oninput = update;
update();
el("example1").setAttribute(
  "href",
  "#0000000079759bbc9590fc54bcccb8cdf4f59d3027c99959e477e600ca726ac4a1531a37",
);
el("example2").setAttribute(
  "href",
  "#0000000026f94715df4fe1bda538dd8a3f7c886e39b2898cd91e5e996a4917253e2f2216",
);

let busy = false,
  connected = "";
async function run(work: () => Promise<void>) {
  if (busy) return;
  busy = true;
  document
    .querySelectorAll("button,input")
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
      .querySelectorAll("button,input")
      .forEach((x) => x.removeAttribute("disabled"));
    if (start !== id()) void run(render);
  }
}
async function wallet() {
  const key = await address(!connected);
  connected = key;
  el("connect").textContent =
    key.slice(0, 6) + "…" + key.slice(-6) + " · Reconnect";
  return key;
}
el("connect").onclick = () =>
  run(async () => {
    connected = "";
    message.textContent = "Connected on Testnet · " + (await wallet());
  });
async function render() {
  const balance = id();
  form.hidden = !!balance;
  article.hidden = !balance;
  message.textContent = "";
  el("act").hidden = true;
  const details = el("details");
  details.replaceChildren();
  if (!balance) return;
  el("status").textContent = "Verifying…";
  let r;
  try {
    r = await lookup(balance);
  } catch (e) {
    el("status").textContent = "Unverified";
    throw e;
  }
  el("status").textContent = r.status;
  const amount = document.createElement("b");
  amount.textContent =
    r.amount.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "") + " XLM";
  details.append(amount);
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
    details.append(title, item);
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
        (op === r.create ? "Reserved" : r.status) + " · " + op.created_at,
        op.transaction_hash,
        "/transactions/" + op.transaction_hash,
      );
  if (r.signer) {
    el("act").hidden = false;
    el("act").textContent =
      r.signer === r.owner ? "Reclaim as organizer" : "Claim as attendee";
  }
}
async function send(tx: Awaited<ReturnType<typeof build>>, balance: string) {
  message.textContent = "Review the transaction in Freighter.";
  const signed = await sign(tx);
  const hash = hex(tx);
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
      location.hash = balance;
      pending.textContent =
        "Submission uncertain. Check before retrying ↗ " + hash;
      return;
    }
  }
  if (!result.successful) {
    pending.hidden = true;
    throw Error(
      "Transaction failed. Check funds, reserve and deadline. " +
        (result.extras?.result_codes?.operations?.[0] ?? ""),
    );
  }
  pending.hidden = true;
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
    message.textContent = "Copied. Localhost links work on this device only.";
  });
el("refresh").onclick = () => run(render);
window.onhashchange = () => run(render);
void run(render);
