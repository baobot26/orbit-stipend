import { batchReceipts } from "./batch.ts";
import { units } from "./fund.ts";
import { read, now, horizon } from "./stellar.ts";

type Allocation = { recipient: string; amount: string };
export function canonical(rows: Allocation[]) {
  return rows
    .map((r) => r.recipient + ":" + units(r.amount))
    .sort()
    .join(",");
}
export async function fingerprint(
  owner: string,
  rows: Allocation[],
  end: number,
) {
  const bytes = new TextEncoder().encode(
    [owner, end, canonical(rows)].join("|"),
  );
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
const prefix = "orbit.testnet.v1.";
export type Attempt = {
  hash: string;
  key: string;
  group: string;
  until: number;
  pending: boolean;
};
export function attempts() {
  const items: Attempt[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const name = localStorage.key(i);
    if (!name?.startsWith(prefix)) continue;
    const a: Attempt = JSON.parse(localStorage.getItem(name)!);
    if (
      !/^[a-f0-9]{64}$/.test(a.hash) ||
      name !== prefix + a.hash ||
      !Number.isSafeInteger(a.until)
    )
      throw Error("Invalid local reservation history.");
    items.push(a);
  }
  return items;
}
export function remember(a: Attempt) {
  localStorage.setItem(prefix + a.hash, JSON.stringify(a));
}
export function resolveAttempt(hash: string, success: boolean) {
  const name = prefix + hash;
  const item = localStorage.getItem(name);
  if (!item) return;
  if (success) remember({ ...JSON.parse(item), pending: false });
  else localStorage.removeItem(name);
}
// Only release an unknown attempt after Horizon has ingested a ledger past maxTime.
export async function reconcileAttempt(a: Attempt) {
  const time = await now();
  const res = await fetch(horizon + "/transactions/" + a.hash, {
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (res.status === 404) {
    if (time <= a.until) return "pending";
    resolveAttempt(a.hash, false);
    return "expired";
  }
  if (!res.ok)
    throw Error(
      "Cannot verify prior submission. Retry when Horizon is available.",
    );
  const tx = await res.json();
  if (tx.hash !== a.hash || typeof tx.successful !== "boolean")
    throw Error("Invalid transaction response.");
  resolveAttempt(a.hash, tx.successful);
  return tx.successful ? "confirmed" : "failed";
}
export async function duplicate(
  owner: string,
  rows: Allocation[],
  end: number,
) {
  const key = await fingerprint(owner, rows, end),
    group = await fingerprint(owner, rows, 0);
  const matches = attempts().filter((a) => a.group === group);
  for (const a of matches.filter((a) => a.pending)) {
    const status = await reconcileAttempt(a);
    if (status === "pending")
      return { key, group, blocked: a.hash, pending: true };
  }
  const local = attempts().filter((a) => a.group === group && !a.pending);
  const exact = local.find((a) => a.key === key);
  if (exact) return { key, group, blocked: exact.hash };
  let similar = local[0]?.hash;
  const page = await read(
    "/accounts/" + owner + "/transactions?order=desc&limit=50",
  );
  for (const record of page._embedded.records) {
    if (!record.successful || record.source_account !== owner) continue;
    let previous;
    try {
      previous = batchReceipts(record.envelope_xdr);
    } catch {
      continue;
    }
    if (
      previous.owner !== owner ||
      canonical(previous.rows) !== canonical(rows)
    )
      continue;
    if (previous.end === end)
      return { key, group, blocked: record.hash as string };
    similar = record.hash;
  }
  return { key, group, similar };
}
