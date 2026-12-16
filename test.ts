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
import { candidate, csv, display, totals, units, loadFund } from "./fund.ts";
test("derive a balance ID from the actual creation envelope and skip unrelated operations", () => {
  const entry = { ...ops[0], transaction: load("create").record };
  assert.equal(candidate(entry, owner), balanceId);
  assert.equal(candidate(entry, recipient), undefined);
  assert.equal(candidate({ ...entry, asset: "USD" }, owner), undefined);
  assert.equal(
    candidate({ ...entry, transaction_successful: false }, owner),
    undefined,
  );
  assert.equal(
    candidate(
      { ...entry, transaction: { ...entry.transaction, operation_count: 2 } },
      owner,
    ),
    undefined,
  );
  assert.throws(() => candidate({ ...entry, transaction: undefined }, owner));
});
test("aggregate every status in stroops without floating point rounding", () => {
  const rows = [
    "Ready to claim",
    "Ready to reclaim",
    "Claimed",
    "Reclaimed",
  ].map((status, i) => ({
    ...reconcile(balanceId, ops, end),
    id: balanceId,
    status,
    amount: i ? "0.0000001" : "922337203685.4775807",
  }));
  const sum = totals(rows);
  assert.equal(display(sum.get("All")!), "922337203685.477581");
  assert.equal(sum.get("Ready to reclaim"), 1n);
  assert.equal(display(units("10.0000000")), "10");
  assert.equal(display(0n), "0");
  assert.throws(() => units("1.00000001"));
});
test("CSV keeps both transaction hashes and leaves open settlements blank", () => {
  const row = { ...reconcile(balanceId, ops, end), id: balanceId };
  const open = { ...reconcile(balanceId, [ops[0]], end), id: balanceId };
  const [, closed, pending] = csv([row, open]).split("\r\n");
  assert.ok(
    closed.includes(row.create.transaction_hash) &&
      closed.endsWith(row.finish!.transaction_hash),
  );
  assert.ok(pending.endsWith(",,"));
});
test("partial history, duplicate entries and unavailable receipts", async (t) => {
  const entry = { ...ops[0], transaction: load("create").record };
  const reserve = load("reserve");
  const other = {
    ...load(reserve.balanceId)._embedded.records[0],
    transaction: reserve.record,
  };
  t.mock.method(globalThis, "fetch", async (url: string) => {
    if (url.includes("/accounts/"))
      return Response.json({
        _embedded: {
          records: url.includes("cursor=") ? [other] : Array(50).fill(entry),
        },
      });
    if (url.includes("/ledgers"))
      return Response.json({
        _embedded: { records: [{ closed_at: ops[1].created_at }] },
      });
    if (url.includes(balanceId))
      return Response.json({ _embedded: { records: ops } });
    return new Response(null, { status: 503 });
  });
  const page = await loadFund(owner, 1);
  assert.equal(page.more, true);
  assert.equal(page.rows.length, 1);
  const all = await loadFund(owner, 2);
  assert.equal(all.more, false);
  assert.equal(all.rows.length, 1);
  assert.equal(all.missing, 1);
  await assert.rejects(loadFund("invalid", 1));
});
import { parseBatch, prepare, batchReceipts } from "./batch.ts";
import { Keypair } from "@stellar/stellar-sdk";
const examples = readFileSync("public/stipends.csv", "utf8");
test("CSV input accepts BOM, quoted fields and exact fractions", () => {
  const parsed = parseBatch(
    '\uFEFF"attendee","xlm"\r\n"' +
      recipient +
      '","0.0000001"\r\n\r\n' +
      owner +
      ",12.3000000",
  );
  assert.equal(parsed.total, "12.3000001");
  assert.equal(parsed.rows[1].line, 4);
  assert.equal(parseBatch(examples).total, "17.5");
});
test("reject the whole file on bad headers, row errors, duplicates and overflow", () => {
  for (const text of [
    "",
    "attendee,xlm",
    "name,xlm\n" + recipient + ",1",
    "attendee,xlm\nwrong,1",
  ])
    assert.throws(() => parseBatch(text));
  for (const value of [
    "-1",
    "0",
    "1e2",
    "1.00000001",
    "922337203685.4775808",
    "1,2",
    "=2+1",
    "",
  ])
    assert.throws(
      () => parseBatch("attendee,xlm\n" + recipient + "," + value),
      /Row 2/,
    );
  assert.throws(
    () => parseBatch("attendee,xlm\n" + recipient + ",2\n" + recipient + ",1"),
    /Row 3: duplicate/,
  );
  assert.throws(
    () =>
      parseBatch(
        "attendee,xlm\n" +
          Array.from(
            { length: 51 },
            () => Keypair.random().publicKey() + ",1",
          ).join("\n"),
      ),
    /50/,
  );
});
test("one envelope gives each attendee a unique receipt, including the second operation", async (t) => {
  const { rows } = parseBatch(examples);
  t.mock.method(globalThis, "fetch", async (url: string) =>
    Response.json(
      url.includes("/ledgers")
        ? {
            _embedded: {
              records: [
                {
                  closed_at: new Date(
                    Math.floor(Date.now() / 1000) * 1000,
                  ).toISOString(),
                },
              ],
            },
          }
        : { sequence: "12" },
    ),
  );
  const deadline = Math.floor(Date.now() / 1000) + 600;
  const tx = await prepare(owner, rows, deadline);
  const envelope = tx.toXDR();
  const result = batchReceipts(envelope);
  assert.equal(result.rows.length, 2);
  assert.notEqual(result.rows[0].id, result.rows[1].id);
  assert.equal(tx.fee, "2000");
  for (const [index, row] of rows.entries()) {
    const op = structuredClone(ops[0]);
    op.claimants[0].destination = row.recipient;
    op.transaction = { envelope_xdr: envelope, operation_count: 2 };
    assert.equal(candidate(op, owner), tx.getClaimableBalanceId(index));
    assert.equal(result.rows[index].recipient, row.recipient);
  }
  await assert.rejects(prepare(rows[0].recipient, rows, deadline), /organizer/);
  await assert.rejects(prepare(owner, rows, 1), /later deadline/);
});
test("unfunded recipients block signing with the CSV line number", async (t) => {
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 404 }),
  );
  await assert.rejects(prepare(owner, parseBatch(examples).rows, end), /Row 2/);
});
test("maximum CSV size creates 50 separate receipts in a single unsigned transaction", async (t) => {
  const input =
    "attendee,xlm\n" +
    Array.from(
      { length: 50 },
      () => Keypair.random().publicKey() + ",0.0000001",
    ).join("\n");
  const { rows, total } = parseBatch(input);
  assert.equal(total, "0.000005");
  t.mock.method(globalThis, "fetch", async (url: string) =>
    Response.json(
      url.includes("/ledgers")
        ? { _embedded: { records: [{ closed_at: ops[0].created_at }] } }
        : { sequence: "123" },
    ),
  );
  const tx = await prepare(owner, rows, Math.floor(Date.now() / 1000) + 3600);
  assert.equal(tx.operations.length, 50);
  assert.equal(
    new Set(batchReceipts(tx.toXDR()).rows.map((r) => r.id)).size,
    50,
  );
});
import { inspect, summary, recovery } from "./campaign.ts";
import { fingerprint, canonical } from "./guard.ts";
const creation = load("create").record;
const campaign = {
  ...batchReceipts(creation.envelope_xdr),
  hash: creation.hash,
};
test("report matches the funding transaction, distinguishes missing history from settlement", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ _embedded: { records: ops } }),
  );
  const rows = await inspect(campaign, end);
  assert.equal(summary(campaign, rows).percent, 100);
  assert.equal(summary(campaign, rows).amounts.Claimed, 100000000n);
  const mismatch = await inspect({ ...campaign, hash: "0".repeat(64) }, end);
  assert.equal(summary(campaign, mismatch).amounts.Unverified, 100000000n);
  assert.equal(summary(campaign, mismatch).percent, 0);
});
test("recovery refuses wrong organizer, repeated IDs, unrelated IDs and stale selections", async (t) => {
  await assert.rejects(recovery(campaign, recipient, [balanceId]), /organizer/);
  for (const list of [[], [balanceId, balanceId], [load("reserve").balanceId]])
    await assert.rejects(recovery(campaign, owner, list), /selection/);
  let time = end - 1;
  t.mock.method(globalThis, "fetch", async (url: string) =>
    Response.json({
      _embedded: {
        records: url.includes("/ledgers")
          ? [{ closed_at: new Date(time * 1000).toISOString() }]
          : ops,
      },
    }),
  );
  await assert.rejects(recovery(campaign, owner, [balanceId]), /deadline/);
  time = end;
  await assert.rejects(recovery(campaign, owner, [balanceId]), /changed/);
});
test("duplicate fingerprint ignores row order and decimal spelling but scopes organizer, deadline and amount", async () => {
  const { rows } = parseBatch(examples);
  const key = await fingerprint(owner, rows, end);
  assert.equal(
    await fingerprint(
      owner,
      [...rows].reverse().map((r) => ({
        ...r,
        amount: r.amount.includes(".") ? r.amount + "0" : r.amount + ".0",
      })),
      end,
    ),
    key,
  );
  assert.notEqual(await fingerprint(owner, rows, end + 1), key);
  assert.notEqual(await fingerprint(recipient, rows, end), key);
  assert.notEqual(canonical(rows), canonical(rows.slice(1)));
  assert.notEqual(
    canonical(rows),
    canonical(rows.map((r) => ({ ...r, amount: "1.0000001" }))),
  );
});

import { attempts, duplicate, remember, reconcileAttempt } from "./guard.ts";
function fakeHistory(t: import("node:test").TestContext) {
  const data = new Map<string, string>();
  const old = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      get length() {
        return data.size;
      },
      key: (i: number) => [...data.keys()][i],
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => data.set(k, v),
      removeItem: (k: string) => data.delete(k),
    },
  });
  t.after(() => {
    if (old) Object.defineProperty(globalThis, "localStorage", old);
    else Reflect.deleteProperty(globalThis, "localStorage");
  });
}
test("empty browser history still detects a prior batch and flags a changed cutoff", async (t) => {
  fakeHistory(t);
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ _embedded: { records: [creation] } }),
  );
  assert.equal(
    (await duplicate(owner, campaign.rows, end)).blocked,
    creation.hash,
  );
  assert.equal(
    (await duplicate(owner, campaign.rows, end + 60)).similar,
    creation.hash,
  );
});
test("unknown submission remains blocked through maxTime and Horizon outages", async (t) => {
  fakeHistory(t);
  const a = {
    key: "key",
    group: "group",
    hash: creation.hash,
    pending: true,
    until: end,
  };
  remember(a);
  let time = end,
    status = 404;
  t.mock.method(globalThis, "fetch", async (url: string) =>
    url.includes("/ledgers")
      ? Response.json({
          _embedded: {
            records: [{ closed_at: new Date(time * 1000).toISOString() }],
          },
        })
      : new Response(null, { status }),
  );
  assert.equal(await reconcileAttempt(a), "pending");
  time++;
  status = 503;
  await assert.rejects(reconcileAttempt(a), /Cannot verify/);
  assert.deepEqual(attempts(), [a]);
  status = 404;
  assert.equal(await reconcileAttempt(a), "expired");
  assert.deepEqual(attempts(), []);
});
test("bulk recovery builds one operation per expired balance and stops if any history disappears", async (t) => {
  const second = {
    ...campaign.rows[0],
    id: load("reserve").balanceId,
    recipient: Keypair.random().publicKey(),
  };
  const batch = { ...campaign, rows: [campaign.rows[0], second] };
  const ids = batch.rows.map((r) => r.id);
  let missing = false;
  t.mock.method(globalThis, "fetch", async (url: string) => {
    if (url.includes("/ledgers"))
      return Response.json({
        _embedded: {
          records: [{ closed_at: new Date(end * 1000).toISOString() }],
        },
      });
    if (url.includes("/accounts/")) return Response.json({ sequence: "123" });
    const row = url.includes(second.id) ? second : campaign.rows[0];
    if (missing && row === second) return new Response(null, { status: 404 });
    if (!url.endsWith("/operations")) return Response.json({ id: row.id });
    const op = structuredClone(ops[0]);
    op.claimants[0].destination = row.recipient;
    return Response.json({ _embedded: { records: [op] } });
  });
  const tx = await recovery(batch, owner, ids);
  assert.deepEqual(
    tx.operations.map(
      (op) => op.type === "claimClaimableBalance" && op.balanceId,
    ),
    ids,
  );
  missing = true;
  await assert.rejects(recovery(batch, owner, ids), /changed/);
});
