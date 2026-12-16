import { chromium, expect } from "@playwright/test";
import { preview } from "vite";
import { Keypair } from "@stellar/stellar-sdk";
import { mkdirSync, writeFileSync } from "node:fs";
import { testWallet } from "./test-wallet.ts";
import { read, now, network } from "./stellar.ts";
import { inspect } from "./campaign.ts";
import { batchReceipts } from "./batch.ts";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
const url = server.resolvedUrls!.local[0];
const wait = { timeout: 45000 };
const [organizer, ...people] = Array.from({ length: 4 }, () =>
  Keypair.random(),
);
let key = organizer;
const signed: string[] = [];
const facts = page.locator("#campaignFacts");
try {
  await page.goto(url + "#batch");
  await testWallet(
    page,
    () => ({ key }),
    (tx) => signed.push(Buffer.from(tx.hash()).toString("hex")),
  );
  page.on("pageerror", (e) => console.error(e.message));
  for (const k of [organizer, ...people]) {
    const response = await fetch(
      "https://friendbot.stellar.org/?addr=" + k.publicKey(),
      { signal: AbortSignal.timeout(60000) },
    );
    assert(response.ok, "Friendbot " + response.status);
  }
  console.log("Four ephemeral Testnet accounts funded");
  const end = Math.ceil(((await now()) + 105) / 60) * 60;
  const local = await page.evaluate(
    (t) =>
      new Date(t * 1000 - new Date(t * 1000).getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16),
    end,
  );
  const reserve = async (reverse = false) => {
    await page.goto(url + "#batch");
    const lines = people.map(
      (k, i) => k.publicKey() + "," + (i + 1) + (reverse ? ".00" : ""),
    );
    await page.fill(
      "#csvText",
      "attendee,xlm\n" + (reverse ? lines.reverse() : lines).join("\n"),
    );
    await page.fill("#batchEnd", local);
    await page.click("#previewBatch");
    await page.click("#signBatch");
  };
  // Lose the response after Horizon accepts the transaction, then reload.
  let offline = false;
  await page.route("**/transactions/**", (route) =>
    offline ? route.abort() : route.continue(),
  );
  await page.route("**/transactions", async (route) => {
    if (route.request().method() !== "POST" || signed.length !== 1)
      return route.continue();
    const res = await route.fetch({ timeout: 32000 });
    assert(res.ok(), "Testnet reserve rejected " + res.status());
    offline = true;
    await route.abort();
  });
  await reserve();
  await expect(page.locator("#pending")).toContainText("uncertain", wait);
  offline = false;
  await page.reload();
  await expect(facts).toContainText("3/3 verified", wait);
  console.log("Recovered after response loss", signed[0]);
  await reserve(true);
  await expect(page.locator("#message")).toContainText(
    "Duplicate blocked",
    wait,
  );
  assert.equal(signed.length, 1);
  await page.goto(url + "#batch/" + signed[0]);
  await expect(facts).toContainText("3/3 verified", wait);
  key = people[0];
  await page.locator("#receipts > div > a").first().click();
  await page.click("#act");
  await expect(page.locator("#status")).toHaveText("Claimed", wait);
  console.log(
    "Claimed",
    signed[1],
    "waiting for",
    new Date(end * 1000).toISOString(),
  );
  key = organizer;
  while ((await now()) < end) await new Promise((r) => setTimeout(r, 4000));
  await page.goto(url + "#batch/" + signed[0]);
  await page.click("#selectAll");
  await expect(page.locator("#recoveryTotal")).toContainText(
    "2 selected · 5 XLM",
  );
  await page.click("#recover");
  await expect(facts).toContainText("100% settled", wait);
  assert.equal(signed.length, 3);
  await expect(page.locator("#bulk")).toBeHidden();
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  const download = page.waitForEvent("download");
  await page.click("#exportCampaign");
  const file = await download;
  const { readFile } = await import("node:fs/promises");
  const csv = await readFile(await file.path(), "utf8");
  assert.equal(csv.split(signed[2]).length, 3);
  const records = await Promise.all(
    signed.map((hash) => read("/transactions/" + hash)),
  );
  assert(records.every((tx, i) => tx.successful && tx.hash === signed[i]));
  const campaign = {
    hash: signed[0],
    ...batchReceipts(records[0].envelope_xdr),
  };
  const result = await inspect(campaign, await now());
  assert.deepEqual(
    result.map((r) => r?.finish?.transaction_hash),
    [signed[1], signed[2], signed[2]],
  );
  const proof = {
    network,
    signing: "Playwright wallet emulator with ephemeral testnet accounts",
    deadline: new Date(end * 1000).toISOString(),
    organizer: campaign.owner,
    transactions: records.map((t) => ({
      hash: t.hash,
      ledger: t.ledger,
      time: t.created_at,
      operations: t.operation_count,
      source: t.source_account,
      url: "https://horizon-testnet.stellar.org/transactions/" + t.hash,
    })),
    receipts: result.map((r) => ({
      id: r!.id,
      recipient: r!.recipient,
      xlm: r!.amount,
      status: r!.status,
      settlement: r!.finish!.transaction_hash,
    })),
  };
  mkdirSync("runs", { recursive: true });
  writeFileSync("runs/campaign.json", JSON.stringify(proof, null, 2) + "\n");
  console.log("Verified one signature for two recoveries", signed[2]);
} catch (e) {
  console.error(
    await page.locator("#message").innerText(),
    await facts.innerText(),
    signed,
  );
  throw e;
} finally {
  await browser.close();
  await server.close();
}
