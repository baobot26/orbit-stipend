import {
  isConnected,
  getAddress,
  getNetwork,
  requestAccess,
  signTransaction,
} from "@stellar/freighter-api";
import { Transaction } from "@stellar/stellar-sdk";
import { network } from "./stellar.ts";
export const hex = (tx: Transaction) =>
  Array.from(tx.hash(), (b) => b.toString(16).padStart(2, "0")).join("");
export async function address(connect = false) {
  if (connect && !(await isConnected()).isConnected)
    throw Error("Install or unlock Freighter and retry.");
  const result = await (connect ? requestAccess() : getAddress());
  if (result.error || !result.address)
    throw Error("Install Freighter, unlock it and allow access.");
  const net = await getNetwork();
  if (net.error || net.networkPassphrase !== network)
    throw Error("Switch Freighter to Testnet and reconnect.");
  return result.address;
}
export async function sign(tx: Transaction) {
  const check = async () => {
    if ((await address()) !== tx.source)
      throw Error("Account changed. Reconnect Freighter.");
  };
  await check();
  const result = await signTransaction(tx.toXDR(), {
    networkPassphrase: network,
    address: tx.source,
  });
  if (result.error || !result.signedTxXdr)
    throw Error("Signing cancelled or unavailable. Nothing submitted.");
  await check();
  const signed = new Transaction(result.signedTxXdr, network);
  if (hex(signed) !== hex(tx) || !signed.signatures.length)
    throw Error("Unexpected transaction from wallet.");
  return signed;
}
