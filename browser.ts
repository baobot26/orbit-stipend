// Exercise the production bundle with the Freighter message protocol and ephemeral testnet signers.
import { chromium, expect } from "@playwright/test";
import { preview } from "vite";
import { Keypair, Transaction } from "@stellar/stellar-sdk";
import { network } from "./stellar.ts";
import assert from "node:assert/strict";

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
try {
  const url = server.resolvedUrls!.local[0];
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error(e.message));
  const status = page.locator("#status"),
    message = page.locator("#message");
  const check = async (text: string) => {
    try {
      await expect(status).toHaveText(text, { timeout: 35000 });
    } catch (e) {
      console.error(await message.innerText());
      throw e;
    }
  };
  await page.goto(url);
  await page.click("#fundLink");
  await expect(page.locator("#entries a")).toHaveCount(2, { timeout: 30000 });
  await expect(page.locator("#cards strong")).toHaveText([
    "20",
    "0",
    "0",
    "10",
    "10",
  ]);
  await page.click('[data-group="Claimed"]');
  await expect(page.locator("#entries a")).toHaveCount(1);
  const download = page.waitForEvent("download");
  await page.click("#export");
  const { readFile } = await import("node:fs/promises");
  const csv = await readFile(await (await download).path(), "utf8");
  assert.ok(csv.includes(",Claimed,") && !csv.includes(",Reclaimed,"));
  await page.click("#entries a");
  await check("Claimed");
  await page.click(".brand");
  await page.click('#form a[href="#batch"]');
  await page.setViewportSize({ width: 375, height: 812 });
  await page.setInputFiles("#csvFile", "public/stipends.csv");
  await expect(page.locator("#csvText")).toHaveValue(/7\.5/);
  await page.click("#previewBatch");
  await expect(page.locator("#batchTotal")).toContainText("17.5 XLM");
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.click("#editBatch");
  const source = await page.inputValue("#csvText");
  await page.fill("#csvText", source.trim() + "\n" + source.split("\n")[1]);
  await page.click("#previewBatch");
  await expect(message).toContainText("duplicate");
  await page.click("#sampleBatch");
  await expect(page.locator("#receipts a")).toHaveCount(2, { timeout: 20000 });
  await page.reload();
  await expect(page.locator("#batchStatus")).toContainText(
    "2 reservations confirmed",
    { timeout: 20000 },
  );
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.click(".brand");
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.click('[data-min="3"]');
  await expect(page.locator('[data-min="3"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.click('[data-min="60"]');
  await page.click("#example1");
  await check("Claimed");
  await expect(page.locator("#details b")).toHaveText("10 XLM");
  await page.click("summary");
  await expect(page.locator("#details details a")).toHaveCount(3);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.click("#example2");
  await check("Reclaimed");
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  console.log("Both public receipts verified on Horizon");
  await page.click(".brand");
  await page.click("#connect");
  await expect(message).toContainText("Install");
  const a = Keypair.random(),
    b = Keypair.random();
  let key = a,
    wrong = true,
    cancel = true;
  await page.exposeFunction(
    "testWallet",
    (data: { transactionXdr?: string; networkPassphrase?: string }) => {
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
      tx.sign(key);
      return {
        ...reply,
        signedTransaction: tx.toXDR(),
        signerAddress: key.publicKey(),
      };
    },
  );
  await page.evaluate(() => {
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
  await page.click("#connect");
  await expect(message).toContainText("Switch Freighter");
  wrong = false;
  await page.click("#connect");
  await expect(message).toContainText("Connected on Testnet");
  for (const k of [a, b]) {
    const result = await fetch(
      "https://friendbot.stellar.org/?addr=" + k.publicKey(),
      { signal: AbortSignal.timeout(60000) },
    );
    assert.ok(result.ok);
  }
  await page.fill("[name=recipient]", b.publicKey());
  await page.click("form .primary");
  await expect(message).toContainText("cancelled", { timeout: 15000 });
  cancel = false;
  await page.click("form .primary");
  await check("Ready to claim");
  console.log("Created", page.url());
  await page.click("#act");
  await expect(message).toContainText("eligible", { timeout: 15000 });
  key = b;
  await page.click("#act");
  await check("Claimed");
  await expect(page.locator("#details b")).toHaveText("10 XLM");
  const fresh = await browser.newPage();
  await fresh.goto(page.url());
  await expect(fresh.locator("#status")).toHaveText("Claimed", {
    timeout: 15000,
  });
  console.log(
    "Fresh session confirmed",
    await fresh.locator("#details details a").allTextContents(),
  );
  key = a;
  await page.click(".brand");
  const expiry = Math.floor(Date.now() / 60000) * 60000 + 120000;
  await page.fill(
    "[name=end]",
    await page.evaluate(
      (ms) =>
        new Date(ms - new Date(ms).getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16),
      expiry,
    ),
  );
  await page.click("form .primary");
  await check("Ready to claim");
  console.log("Awaiting second deadline", page.url());
  const second = page.url();
  await page.click("#fundLink");
  await expect(page.locator("#entries a")).toHaveCount(2, { timeout: 30000 });
  await expect(page.locator("#cards strong")).toHaveText([
    "20",
    "10",
    "0",
    "10",
    "0",
  ]);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  assert.ok(second.includes("#000"));
  await new Promise((resolve) =>
    setTimeout(resolve, Math.max(0, expiry + 8000 - Date.now())),
  );
  await page.click("#reloadFund");
  await expect(page.locator("#cards strong")).toHaveText(
    ["20", "0", "10", "10", "0"],
    { timeout: 30000 },
  );
  await page.click('[data-group="Ready to reclaim"]');
  await page.click("#entries a");
  assert.equal(page.url(), second);
  await check("Ready to reclaim");
  await page.click("#act");
  await check("Reclaimed");
  console.log(
    "Reclaimed",
    await page.locator("#details details a").allTextContents(),
  );
  await page.click("#fundLink");
  await expect(page.locator("#cards strong")).toHaveText(
    ["20", "0", "0", "10", "10"],
    { timeout: 30000 },
  );
  console.log("Verified fund through both settlements");
} finally {
  await browser.close();
  await server.close();
}
