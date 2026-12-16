import type { Page } from "@playwright/test";
import { Keypair, Transaction } from "@stellar/stellar-sdk";
import { network } from "./stellar.ts";
import assert from "node:assert/strict";
export async function testWallet(
  page: Page,
  current: () => { key: Keypair; wrong?: boolean; cancel?: boolean },
  review?: (tx: Transaction) => void,
) {
  await page.exposeFunction(
    "testWallet",
    (data: { transactionXdr?: string; networkPassphrase?: string }) => {
      const { key, wrong, cancel } = current();
      const reply = {
        publicKey: key.publicKey(),
        isConnected: true,
        networkDetails: {
          network: "TESTNET",
          networkPassphrase: wrong ? "different" : network,
        },
      };
      if (!data.transactionXdr) return reply;
      if (cancel) return { apiError: { message: "Cancelled" } };
      assert.equal(data.networkPassphrase, network);
      const tx = new Transaction(data.transactionXdr, network);
      assert.equal(tx.source, key.publicKey());
      review?.(tx);
      tx.sign(key);
      return {
        ...reply,
        signedTransaction: tx.toXDR(),
        signerAddress: key.publicKey(),
      };
    },
  );
  await page.addInitScript(() => {
    window.addEventListener("message", async ({ data }) => {
      if (data?.source !== "FREIGHTER_EXTERNAL_MSG_REQUEST") return;
      const reply = await (window as any).testWallet(data);
      window.postMessage(
        {
          ...reply,
          source: "FREIGHTER_EXTERNAL_MSG_RESPONSE",
          messagedId: data.messageId,
        },
        location.origin,
      );
    });
  });

  await page.reload();
}
