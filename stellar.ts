import {
  Account,
  Asset,
  Claimant,
  Networks,
  Operation,
  StrKey,
  TransactionBuilder,
  type Transaction,
} from "@stellar/stellar-sdk";

export const horizon = "https://horizon-testnet.stellar.org";
export const network = Networks.TESTNET;
export const validId = (id: string) => /^00000000[a-f0-9]{64}$/.test(id);

export async function read(path: string) {
  const r = await fetch(horizon + path, {
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (r.status === 404 && path.startsWith("/accounts/"))
    throw Error(
      "Account missing. Fund both Testnet accounts with Friendbot and retry.",
    );
  if (!r.ok) throw Error("Horizon " + r.status + " on " + path);
  return r.json();
}
export async function now() {
  const page = await read("/ledgers?order=desc&limit=1");
  const t = Date.parse(page._embedded.records[0].closed_at) / 1000;
  if (!Number.isInteger(t)) throw Error("Ledger time unavailable");
  return t;
}
export function stipend(
  owner: string,
  recipient: string,
  amount: string,
  end: number,
  time: number,
) {
  if (!StrKey.isValidEd25519PublicKey(recipient) || recipient === owner)
    throw Error("Enter another valid Stellar G address.");
  if (
    !/^\d{1,12}(\.\d{1,7})?$/.test(amount) ||
    Number(amount) <= 0 ||
    BigInt(amount.split(".")[0] + (amount.split(".")[1] || "").padEnd(7, "0")) >
      9223372036854775807n
  )
    throw Error("Use a positive XLM amount with up to seven decimals.");
  if (!Number.isSafeInteger(end) || end <= time)
    throw Error("Choose a future deadline.");
  const before = Claimant.predicateBeforeAbsoluteTime(String(end));
  return Operation.createClaimableBalance({
    asset: Asset.native(),
    amount,
    claimants: [
      new Claimant(recipient, before),
      new Claimant(owner, Claimant.predicateNot(before)),
    ],
  });
}
export const claim = (balanceId: string) =>
  Operation.claimClaimableBalance({ balanceId });
export async function build(
  address: string,
  op: ReturnType<typeof claim> | ReturnType<typeof claim>[],
  until?: number,
) {
  const account = await read("/accounts/" + address);
  const tx = new TransactionBuilder(new Account(address, account.sequence), {
    networkPassphrase: network,
    fee: "1000",
  });
  for (const operation of Array.isArray(op) ? op : [op])
    tx.addOperation(operation);
  return (
    until
      ? tx.setTimebounds(
          0,
          Math.min(until - 1, Math.floor(Date.now() / 1000) + 120),
        )
      : tx.setTimeout(120)
  ).build();
}
export async function submit(tx: Transaction) {
  const r = await fetch(horizon + "/transactions", {
    method: "POST",
    body: new URLSearchParams({ tx: tx.toXDR() }),
    signal: AbortSignal.timeout(35000),
  });
  const data = await r.json();
  if (!r.ok && !data.extras?.result_codes) throw Error("Uncertain submission");
  return data;
}
