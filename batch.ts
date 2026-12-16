import { Claimant, StrKey, Transaction } from "@stellar/stellar-sdk";
import { build, read, network, now, stipend } from "./stellar.ts";
import { units, display } from "./fund.ts";
export const limit = 50;
export type Grant = { recipient: string; amount: string; line: number };
export function parseBatch(csv: string) {
  if (csv.length > 65536) throw Error("CSV too large.");
  const lines = csv.replace(/^\uFEFF/, "").split(/\r\n?|\n/);
  const cells = (s: string) =>
    s.split(",").map((v) =>
      v
        .trim()
        .replace(/^"([^"]*)"$/, "$1")
        .trim(),
    );
  if (
    cells(lines.shift() ?? "")
      .join(",")
      .toLowerCase() !== "attendee,xlm"
  )
    throw Error("Expected the header attendee,xlm.");
  const rows: Grant[] = [];
  const seen = new Set<string>();
  let total = 0n;
  for (const [i, line] of lines.entries()) {
    if (!line.trim()) continue;
    const [recipient, amount, ...extra] = cells(line);
    const at = "Row " + (i + 2) + ": ";
    if (extra.length || amount === undefined)
      throw Error(at + "expected exactly two columns.");
    if (!StrKey.isValidEd25519PublicKey(recipient))
      throw Error(at + "enter a valid public G address.");
    if (seen.has(recipient)) throw Error(at + "duplicate attendee.");
    if (!/^\d{1,12}(\.\d{1,7})?$/.test(amount) || units(amount) <= 0n)
      throw Error(at + "use positive XLM with up to seven decimals.");
    total += units(amount);
    if (total > 9223372036854775807n)
      throw Error(at + "total exceeds the XLM amount range.");
    if (rows.length === limit)
      throw Error("Use up to " + limit + " attendees per batch.");
    rows.push({ recipient, amount: display(units(amount)), line: i + 2 });
    seen.add(recipient);
  }
  if (!rows.length) throw Error("Add at least one attendee under the header.");
  return { rows, total: display(total) };
}
export async function prepare(owner: string, rows: Grant[], end: number) {
  const self = rows.find((row) => row.recipient === owner);
  if (self)
    throw Error("Row " + self.line + ": the organizer cannot be an attendee.");
  const queue = rows.slice();
  async function check() {
    while (queue.length) {
      const row = queue.shift()!;
      try {
        await read("/accounts/" + row.recipient);
      } catch {
        throw Error(
          "Row " +
            row.line +
            ": could not verify the Testnet account. Check funding or retry.",
        );
      }
    }
  }
  await Promise.all(Array.from({ length: 4 }, check));
  const time = await now();
  if (!Number.isSafeInteger(end) || end <= time + 15)
    throw Error("Allow more time to review and sign. Choose a later deadline.");
  return build(
    owner,
    rows.map((r) => stipend(owner, r.recipient, r.amount, end, time)),
    end,
  );
}
export function batchReceipts(envelope: string) {
  const tx = new Transaction(envelope, network);
  const seen = new Set<string>();
  if (!tx.operations.length || tx.operations.length > limit)
    throw Error("Invalid batch size.");
  let end = 0;
  const rows = tx.operations.map((op, i) => {
    if (
      op.type !== "createClaimableBalance" ||
      !op.asset.isNative() ||
      op.claimants.length !== 2 ||
      (op.source && op.source !== tx.source)
    )
      throw Error("Not an XLM stipend batch.");
    const [attendee, organizer] = op.claimants;
    if (
      attendee.destination === tx.source ||
      organizer.destination !== tx.source ||
      seen.has(attendee.destination) ||
      attendee.predicate.type !== "claimPredicateBeforeAbsoluteTime" ||
      Claimant.predicateNot(attendee.predicate).toXdr("hex") !==
        organizer.predicate.toXdr("hex")
    )
      throw Error("Incompatible stipend recipients or deadline.");
    const cutoff = Number(attendee.predicate.absBefore.toString());
    if (
      !Number.isSafeInteger(cutoff) ||
      cutoff <= 0 ||
      cutoff > 8640000000000 ||
      (i && end !== cutoff)
    )
      throw Error("Expected one shared deadline.");
    end = cutoff;
    seen.add(attendee.destination);
    return {
      id: tx.getClaimableBalanceId(i),
      recipient: op.claimants[0].destination,
      amount: op.amount,
    };
  });
  return { owner: tx.source, rows, end };
}
