import { StrKey, Transaction } from "@stellar/stellar-sdk";
import { network, now, read } from "./stellar.ts";
import { lookup, type Op } from "./receipt.ts";

export const demoOwner =
  "GAZRZ637JXV7QLMFP4NRXXWCDSWLHRO42TTQJIBKXYQ5JHY5RNMXPE3J";
export type Row = Awaited<ReturnType<typeof lookup>> & { id: string };
type Entry = Op & {
  paging_token: string;
  transaction?: { envelope_xdr: string; operation_count: number };
};

export function units(amount: string) {
  const [whole, fraction = ""] = amount.split(".");
  if (!/^\d+(\.\d{1,7})?$/.test(amount)) throw Error("Invalid XLM amount");
  return BigInt(whole + fraction.padEnd(7, "0"));
}
export function xlm(value: bigint) {
  const digits = String(value).padStart(8, "0");
  return digits.slice(0, -7) + "." + digits.slice(-7);
}
export function display(value: bigint) {
  return xlm(value).replace(/0+$/, "").replace(/\.$/, "");
}
export function totals(rows: Row[]) {
  const sums = new Map<string, bigint>();
  for (const row of rows) {
    for (const key of ["All", row.status])
      sums.set(key, (sums.get(key) ?? 0n) + units(row.amount));
  }
  return sums;
}

// Orbit batches have one operation per distinct recipient, in CSV order.
export function candidate(op: Entry, owner: string) {
  if (
    !op.transaction_successful ||
    op.source_account !== owner ||
    op.type !== "create_claimable_balance" ||
    op.asset !== "native" ||
    op.claimants?.length !== 2
  )
    return;
  const [recipient, organizer] = op.claimants;
  const end = recipient.predicate.abs_before_epoch;
  if (
    !end ||
    organizer.destination !== owner ||
    recipient.destination === owner ||
    organizer.predicate.not?.abs_before_epoch !== end
  )
    return;
  if (!op.transaction) throw Error("Missing creation transaction");
  const tx = new Transaction(op.transaction.envelope_xdr, network);
  if (
    tx.source !== owner ||
    tx.operations.length !== op.transaction.operation_count
  )
    return;
  const indices = tx.operations.flatMap((operation, i) =>
    operation.type === "createClaimableBalance" &&
    operation.claimants[0]?.destination === recipient.destination
      ? [i]
      : [],
  );
  if (indices.length !== 1) throw Error("Ambiguous recipient");
  return tx.getClaimableBalanceId(indices[0]);
}

export async function loadFund(owner: string, pages: number) {
  if (!StrKey.isValidEd25519PublicKey(owner))
    throw Error("Enter a valid organizer G address.");
  const entries: Entry[] = [];
  let cursor = "";
  for (let i = 0; i < pages; i++) {
    const path =
      "/accounts/" +
      owner +
      "/operations?order=desc&limit=50&join=transactions" +
      (cursor ? "&cursor=" + encodeURIComponent(cursor) : "");
    const list: Entry[] = (await read(path))._embedded.records;
    entries.push(...list);
    cursor = list.length === 50 ? list[list.length - 1].paging_token : "";
    if (!cursor) break;
  }
  const time = await now();
  const ids = new Map<string, string>();
  let missing = 0;
  for (const entry of entries) {
    try {
      const id = candidate(entry, owner);
      if (id) ids.set(id, entry.transaction_hash);
    } catch {
      missing++;
    }
  }
  const rows: Row[] = [];
  const queue = Array.from(ids);
  async function worker() {
    while (queue.length) {
      const [id, hash] = queue.shift()!;
      try {
        const receipt = await lookup(id, time);
        if (receipt.owner !== owner || receipt.create.transaction_hash !== hash)
          throw Error("History mismatch");
        rows.push({ ...receipt, id });
      } catch {
        missing++;
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  rows.sort(
    (a, b) =>
      b.create.created_at.localeCompare(a.create.created_at) ||
      a.id.localeCompare(b.id),
  );
  return { rows, missing, time, more: !!cursor };
}
export function csv(rows: Row[]) {
  return (
    [
      "balance_id,organizer,attendee,xlm,status,deadline_utc,created_utc,create_hash,settled_utc,settlement_hash",
      ...rows.map((r) =>
        [
          r.id,
          r.owner,
          r.recipient,
          xlm(units(r.amount)),
          r.status,
          new Date(r.end * 1000).toISOString(),
          r.create.created_at,
          r.create.transaction_hash,
          r.finish?.created_at,
          r.finish?.transaction_hash,
        ].join(","),
      ),
    ].join("\r\n") + "\r\n"
  );
}
