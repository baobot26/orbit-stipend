import { Keypair } from "@stellar/stellar-sdk";
import { mkdirSync, writeFileSync } from "node:fs";
import { setTimeout as wait } from "node:timers/promises";
import assert from "node:assert/strict";
import {
  build,
  claim,
  horizon,
  now,
  read,
  stipend,
  submit,
} from "./stellar.ts";

const a = Keypair.random(),
  b = Keypair.random();
const owner = a.publicKey(),
  recipient = b.publicKey();
const dir = "runs/" + Date.now();
mkdirSync(dir, { recursive: true });
function save(name: string, data: unknown) {
  writeFileSync(
    dir + "/" + name + ".json",
    JSON.stringify(data, null, 2) + "\n",
  );
}
for (const addr of [owner, recipient]) {
  const r = await fetch("https://friendbot.stellar.org/?addr=" + addr, {
    signal: AbortSignal.timeout(60000),
  });
  if (!r.ok) throw Error("Friendbot " + r.status);
  console.log("Funded", addr);
}
async function send(
  name: string,
  key: Keypair,
  end: number,
  id?: string,
  expected?: string,
) {
  const op = id ? claim(id) : stipend(owner, recipient, "10", end, await now());
  const tx = await build(key.publicKey(), op, id ? undefined : end);
  tx.sign(key);
  const balanceId = id ?? tx.getClaimableBalanceId(0);
  const hash = Buffer.from(tx.hash()).toString("hex");
  console.log(name, hash, balanceId);
  const url = horizon + "/transactions/" + hash;
  save(name, { url, balanceId, end });
  const result = await submit(tx);
  const codes = result.extras?.result_codes;
  console.log(codes ?? result.ledger);
  if (expected) assert.equal(codes?.operations?.[0], expected);
  else assert.equal(result.successful, true);
  const record = await read("/transactions/" + hash);
  assert.equal(record.hash, hash);
  assert.equal(record.successful, !expected);
  assert.equal(record.source_account, key.publicKey());
  save(name, {
    url,
    balanceId,
    end,
    owner,
    recipient,
    amount: "10",
    network: "Stellar Testnet",
    codes,
    record,
  });
  return balanceId;
}
const first = (await now()) + 300;
const one = await send("create", a, first);
await send("early", a, first, one, "op_cannot_claim");
await send("claimed", b, first, one);
await send("duplicate", b, first, one, "op_does_not_exist");
const second = (await now()) + 35;
const two = await send("reserve", a, second);
while ((await now()) < second) await wait(3000);
await send("late", b, second, two, "op_cannot_claim");
await send("reclaimed", a, second, two);
for (const id of [one, two]) {
  const history = await read("/claimable_balances/" + id + "/operations");
  save(id, history);
}
console.log("Verified", dir);
