import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { reconcile } from "./receipt.ts";
import { stipend, validId } from "./stellar.ts";
const load = (name: string) =>
  JSON.parse(readFileSync("evidence/" + name + ".json", "utf8"));
const { owner, recipient, balanceId, end } = load("create");
const ops = load(balanceId)._embedded.records;

test("boundary belongs to organizer, failed claims leave stipend open", () => {
  const open = [ops[0], { ...ops[1], transaction_successful: false }];
  assert.equal(reconcile(balanceId, open, end - 1).signer, recipient);
  assert.equal(reconcile(balanceId, open, end).signer, owner);
});
test("reject mismatched predicates, wrong balance or missing history", () => {
  const bad = structuredClone(ops);
  bad[0].claimants[1].predicate.not.abs_before_epoch = "1";
  assert.throws(() => reconcile(balanceId, bad, end));
  assert.throws(() => reconcile(load("reserve").balanceId, ops, end));
  assert.throws(() => reconcile(balanceId, [], end));
  assert.equal(validId(balanceId + "/operations"), false);
});
test("check amount precision, range, role and deadline", () => {
  for (const amount of ["0", "-1", "0.00000001", "1e2", "922337203685.4775808"])
    assert.throws(() => stipend(owner, recipient, amount, end, end - 1));
  assert.throws(() => stipend(owner, owner, "1", end, end - 1));
  assert.throws(() => stipend(owner, recipient, "1", end, end));
  assert.ok(stipend(owner, recipient, "0.0000001", end, end - 1));
});
for (const [first, last, status] of [
  ["create", "claimed", "Claimed"],
  ["reserve", "reclaimed", "Reclaimed"],
]) {
  test("match Horizon evidence for " + last, () => {
    const start = load(first),
      finish = load(last);
    const receipt = reconcile(
      start.balanceId,
      load(start.balanceId)._embedded.records,
      start.end,
    );
    assert.equal(receipt.status, status);
    assert.equal(receipt.signer, null);
    assert.equal(receipt.end, start.end);
    assert.equal(receipt.amount, "10.0000000");
    assert.equal(receipt.create.transaction_hash, start.record.hash);
    assert.equal(receipt.finish?.transaction_hash, finish.record.hash);
    assert.equal(receipt.recipient, recipient);
    assert.equal(receipt.owner, owner);
  });
}
test("recorded testnet rejections", () => {
  for (const name of ["early", "late", "duplicate"]) {
    const attempt = load(name);
    assert.equal(attempt.record.successful, false);
    assert.equal(
      attempt.codes.operations[0],
      name === "duplicate" ? "op_does_not_exist" : "op_cannot_claim",
    );
  }
});
