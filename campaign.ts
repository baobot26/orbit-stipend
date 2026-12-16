import { type batchReceipts, limit } from "./batch.ts";
import { lookup } from "./receipt.ts";
import { units, type Row } from "./fund.ts";
import { build, claim, now } from "./stellar.ts";

export type Campaign = ReturnType<typeof batchReceipts> & { hash: string };
export async function inspect(c: Campaign, time: number) {
  const result: (Row | null)[] = c.rows.map(() => null);
  let next = 0;
  async function worker() {
    while (next < c.rows.length) {
      const i = next++,
        expected = c.rows[i];
      try {
        const row = await lookup(expected.id, time);
        if (
          row.owner === c.owner &&
          row.recipient === expected.recipient &&
          row.end === c.end &&
          units(row.amount) === units(expected.amount) &&
          row.create.transaction_hash === c.hash
        )
          result[i] = { ...row, id: expected.id };
      } catch {
        /* Keep the allocation visible as unverified, never infer settlement. */
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  return result;
}
export function summary(c: Campaign, verified: (Row | null)[]) {
  const amounts = {
    Claimed: 0n,
    Reclaimed: 0n,
    "Ready to claim": 0n,
    "Ready to reclaim": 0n,
    Unverified: 0n,
  };
  let total = 0n;
  c.rows.forEach((row, i) => {
    const amount = units(row.amount);
    total += amount;
    const state = verified[i]?.status as keyof typeof amounts | undefined;
    amounts[state ?? "Unverified"] += amount;
  });
  const settled = amounts.Claimed + amounts.Reclaimed;
  return {
    amounts,
    total,
    settled,
    percent: Number((settled * 10000n) / total) / 100,
  };
}
export async function recovery(c: Campaign, owner: string, ids: string[]) {
  if (owner !== c.owner)
    throw Error("Switch to the original organizer account in Varial.");
  const rows = c.rows.filter((r) => ids.includes(r.id));
  if (
    !ids.length ||
    ids.length > limit ||
    rows.length !== ids.length ||
    new Set(ids).size !== ids.length
  )
    throw Error("Invalid recovery selection.");
  const time = await now();
  if (time < c.end) throw Error("The deadline has not passed.");
  const checked = await inspect({ ...c, rows }, time);
  if (
    checked.some((r) => r?.status !== "Ready to reclaim" || r.signer !== owner)
  )
    throw Error(
      "A selected stipend changed or could not be verified. Refresh before signing.",
    );
  return build(
    owner,
    rows.map((r) => claim(r.id)),
  );
}
