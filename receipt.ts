import { now, read, validId } from "./stellar.ts";

type Predicate = { abs_before_epoch?: string; not?: Predicate };
export type Op = {
  transaction_successful: boolean;
  transaction_hash: string;
  source_account: string;
  type: string;
  created_at: string;
  balance_id?: string;
  claimant?: string;
  asset?: string;
  amount?: string;
  claimants?: { destination: string; predicate: Predicate }[];
};
export function reconcile(id: string, ops: Op[], time: number) {
  const valid = ops.filter((x) => x.transaction_successful);
  const create = valid.find((x) => x.type === "create_claimable_balance");
  const [attendee, organizer] = create?.claimants ?? [];
  const end = Number(attendee?.predicate.abs_before_epoch);
  if (
    !validId(id) ||
    !create ||
    create.asset !== "native" ||
    !create.amount ||
    create.claimants?.length !== 2 ||
    organizer.destination !== create.source_account ||
    attendee.destination === organizer.destination ||
    !Number.isSafeInteger(end) ||
    Number(organizer.predicate.not?.abs_before_epoch) !== end
  )
    throw Error(
      "Unverified stipend. Check the link or retry after Horizon syncs.",
    );
  const owner = organizer.destination,
    recipient = attendee.destination;
  const eligible = (t: number) => (t < end ? recipient : owner);
  const finish = valid.find(
    (x) => x.type === "claim_claimable_balance" && x.balance_id === id,
  );
  if (
    valid.length !== (finish ? 2 : 1) ||
    (finish &&
      finish.source_account !== eligible(Date.parse(finish.created_at) / 1000))
  )
    throw Error("Inconsistent operation history.");
  const status = finish
    ? finish.source_account === owner
      ? "Reclaimed"
      : "Claimed"
    : time < end
      ? "Ready to claim"
      : "Ready to reclaim";
  return {
    owner,
    recipient,
    end,
    amount: create.amount,
    create,
    finish,
    status,
    signer: finish ? null : eligible(time),
  };
}
export async function lookup(id: string, ledgerTime?: number) {
  if (!validId(id)) throw Error("Invalid balance ID.");
  const [page, time] = await Promise.all([
    read("/claimable_balances/" + id + "/operations"),
    ledgerTime ?? now(),
  ]);
  const receipt = reconcile(id, page._embedded.records, time);
  if (!receipt.finish) {
    const live = await read("/claimable_balances/" + id);
    if (live.id !== id) throw Error("Balance unavailable. Refresh to retry.");
  }
  return receipt;
}
