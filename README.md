# Orbit Stipend

[![Test and publish](https://github.com/baobot26/orbit-stipend/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/baobot26/orbit-stipend/actions/workflows/pages.yml)

[**Open app**](https://baobot26.github.io/orbit-stipend/) · [Watch the 2:48 demo](https://baobot26.github.io/orbit-stipend/demo.html) · [Dashboard](https://baobot26.github.io/orbit-stipend/#dashboard) · [CSV batch](https://baobot26.github.io/orbit-stipend/#batch/c5f2db410ed692575606155df888ebc61e4112267768669711fa85fecd5a07b0) · [MIT](LICENSE)

Reserve workshop travel grants in a single Stellar Testnet transaction. Each attendee gets an individual receipt and a deadline. Organizers can recover unclaimed XLM and export settlement records.

![Orbit Stipend on Stellar Testnet](.github/overview.png)

## Verify in under a minute

In a separate [6 XLM Testnet campaign](https://baobot26.github.io/orbit-stipend/#batch/38d29318228ead0a27cefc2a869491b4996c621e780e433a674b43487c24b397), one attendee claimed 1 XLM. The organizer recovered 2 and 3 XLM in [one transaction](https://horizon-testnet.stellar.org/transactions/083a60f5b1c77f01d0541e7ba1122c1b68a6a9100f531e9db8f0a1decace0dd6). The two recovered rows share a settlement hash. This test used temporary keys with a Playwright wallet emulator. [Inspect the records](evidence/campaign-testnet.json).

For the original video examples, follow these steps.

1. Open the **Dashboard** above without a wallet. Of 20 XLM reserved, 10 were claimed and 10 recovered.
2. Open **CSV batch**. Two receipts share [one creation transaction](https://horizon-testnet.stellar.org/transactions/c5f2db410ed692575606155df888ebc61e4112267768669711fa85fecd5a07b0). The attendee claimed 10 XLM and the organizer recovered 7.5 XLM.
3. Select a receipt and follow the transaction links to Horizon to verify the signer and time.

## Watch and verify

[Download MP4](Orbit-Stipend.mp4) · [English captions](Orbit-Stipend.en.srt) · [Single stipends](evidence/video-testnet.json) · [CSV batch](evidence/batch-testnet.json)

The video combines screenshots from the app and Varial 5.54.0 on 16 December 2026. Captions are embedded. Ledger waits are shortened. The home page links to the first two balances. The CSV screen links to the second organizer’s batch. Compare the signer and deadline against the transaction times.

## How to run

Tested on Windows PowerShell with Node.js 22.23.4 and npm 10.9.9. To start from a clean checkout, use the following commands.

```powershell
git clone https://github.com/baobot26/orbit-stipend.git
cd orbit-stipend
npm ci
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173). Choose **Claimed** or **Reclaimed** to fetch real receipts from [Horizon Testnet](https://horizon-testnet.stellar.org). No account, API key, backend or environment settings required for reading.

### Create stipends from CSV

1. Select **Import CSV** on the home page or dashboard. **View demo batch** opens the two testnet receipts from the video without a wallet.
2. Download [the sample CSV](public/stipends.csv) or paste UTF-8 text with the header `attendee,xlm`. Replace the two sample addresses with public keys of funded Testnet accounts you can use for the demo. Never paste secret keys. The two sample wallets were created for testing and may no longer be accessible.
3. Enter one shared deadline in local time. Review the UTC conversion, every recipient and the total before signing. Use one unique G address per row and a positive decimal amount with up to seven decimal places. Files must be at most 64 KiB. A batch accepts 1–50 rows. Plain and individually quoted fields are supported. Use a period for decimals and a comma between fields.
4. Connect Varial on Testnet. Orbit checks recipient accounts before requesting a signature. Keep additional XLM available for fees and reserves. Every row becomes a separate Claimable Balance operation in one atomic transaction. A failed operation prevents all reservations in that transaction. Network fees may still apply.
5. Download the receipt CSV and give each attendee their own link. Localhost links work only on the same machine. The hash is shared, while each row has a distinct balance ID. Claim and recovery remain independent. If confirmation is uncertain, check the hash before retrying. Open **Batch stipends** to find pending reservations after a reload.

CSV parsing happens locally. Public keys are sent to Horizon to check accounts. All recipients in one batch are publicly associated with the same transaction. Dashboard exports and receipt downloads have extra columns and are intentionally rejected as input.

### Manage a workshop fund

Open **Dashboard**. Without a connected wallet the dashboard shows the video organizer. Look for **20 XLM** reserved across two receipts, **10 claimed** and **10 reclaimed**. Use **My wallet** to check your own account or paste another organizer's public G address and select **Load fund**. Share the dashboard URL to give someone a read-only view. Anyone with the address can view this public history.

- Select any total to filter. **Total reserved** is cumulative and includes settled stipends. **Awaiting claim** plus **Recoverable** is the outstanding amount. Totals exclude network fees and reserves.
- After the deadline, refresh, select **Recoverable**, and open a row. Check the receipt and sign as the organizer to reclaim it. For multiple recoveries, follow **Open campaign report** and select expired rows from that transaction. Return via **Dashboard** to recheck the fund.
- **Export CSV** saves the filtered rows, including full public addresses, UTC deadlines and transaction hashes. Values are summed in integer stroops and exported with seven decimal places.
- The dashboard scans the latest 50 account operations and can load older pages. It recognizes single and batched native XLM reservations with unique recipients matching Orbit's two time conditions, including compatible balances created elsewhere. Each row is checked against its own balance history. A warning indicates partial coverage or excluded lookups. Horizon retention and Testnet resets limit the available history. Refresh to update the snapshot.

### Reproduce with no extension

```powershell
npm run demo:testnet
```

This CLI exercises individual stipends. Allow a couple of minutes. The CLI funds two fresh in-memory keypairs with Friendbot, runs seven transactions, checks the three expected failures, fetches transaction records by hash and saves public data under `runs/<timestamp>/`. Open the app with `/#<balanceId>` to inspect either result. Keys disappear at exit. If Friendbot is rate limited, retry later. Testnet resets or Horizon history pruning may invalidate old links.

### Use Freighter

1. Install [Varial](https://varialwallet.com/) ([formerly Freighter](https://github.com/stellar/freighter/releases/tag/5.50.0)). The app labels the wallet connection **Connect Freighter**. Create two dedicated demo accounts, select Testnet and fund both via Friendbot at `https://friendbot.stellar.org/?addr=PUBLIC_G_ADDRESS`. Use only public addresses. Leave some XLM for reserve and fees.
2. Select the organizer. Connect Freighter, paste the attendee G address, enter 10 XLM and choose a future local time. Check the UTC preview, sign and copy the receipt link. A localhost link works on the same machine. For another device, open the same app and append the copied fragment.
3. Switch to the attendee and open that link. Reconnect and sign **Claim as attendee** before expiry. Reload in a fresh browser to verify **Claimed** and both transaction links.
4. Create a second stipend with a short deadline. Leave it unclaimed. After the deadline, refresh once a new ledger closes. Reconnect as organizer and sign **Reclaim as organizer**. Check **Reclaimed** on the same receipt.

## Earlier CLI evidence from 14 December 2026

Both stipends used 10 XLM on Stellar Testnet. Open [the evidence index](evidence/README.md) for balance IDs, ledger times, transaction hashes and rejection codes. The UI reads live history. The archived JSON is for independent inspection and offline tests.

| Outcome | Deadline UTC | Create | Final |
|---|---|---|---|
| Claimed | 16:07:13 | [6248097](https://horizon-testnet.stellar.org/transactions/d0bb21ae434af1b6b023469849b00083cced48fd8ee32c6486db6735403f7a7a) | [6248099](https://horizon-testnet.stellar.org/transactions/58bb458ff07548cdaef41852dff50a8cc423ea50ccc6f4b2aec08519130cc4fd) |
| Reclaimed | 16:03:08 | [6248101](https://horizon-testnet.stellar.org/transactions/f21b537de198f772197cd961f3e13133b6de78da411347c4774794049bf4dc2b) | [6248109](https://horizon-testnet.stellar.org/transactions/bf83e70fccf5580ad9ee1c56ac156d6d6301d986a2366ad255f8dd6def1ee8b9) |

## Campaign settlement and retry protection

Open a batch link or follow **Open campaign report** from a receipt. The report groups XLM by outcome and links settlement times to Horizon. The settled percentage counts claimed and recovered XLM only. Missing history stays unverified and disables the settlement CSV. You can still print the labeled report or save it as PDF.

After the deadline, refresh, select expired reservations and check the total. Orbit rechecks the organizer, ledger time and every selected balance before one wallet approval. The transaction succeeds or fails as a unit. If a balance changes, refresh and select again.

Before signing a single or CSV reservation, Orbit checks local fingerprints and up to 50 recent organizer transactions. It blocks identical recipient and amount sets with the same deadline, ignoring row order and decimal formatting. A different deadline triggers a confirmation. Partial overlaps, older transactions on another device and concurrent submissions from different browsers can escape detection.

Orbit stores the transaction hash, fingerprints and expiry locally before broadcasting. If the response is lost, check the pending hash before retrying. An unknown hash stays pending until Horizon shows a ledger past the transaction time bound and still returns 404. Browser storage is required to reserve.

## How settlement works

Stellar's native [Claimable Balances](https://developers.stellar.org/docs/build/guides/transactions/claimable-balances) enforce two complementary predicates. The attendee can claim when ledger close time is strictly before the deadline. The organizer can claim from that second onward. Recovery requires a signature. No custom contract or automatic refund. An individual receipt URL contains only a public balance ID in its fragment. Public accounts, amounts and activity are visible to anyone.

The app checks the network passphrase and signer, compares the signed transaction hash, and reconstructs completed receipts from successful operations after the balance disappears. Refresh to update eligibility. If submission is uncertain, check the displayed transaction link before trying again. A missing history leaves the receipt unverified.

## Checks and limits

- `npm test` checks boundary time, input validation and archived evidence offline. `npm run build` type-checks and builds static assets into `dist/`.
- Run `npm run test:campaign` with Chromium installed to reproduce the three-person campaign, lost response, duplicate block, bulk recovery and CSV verification. Allow several minutes for Friendbot and ledger closes. Public evidence goes to `runs/campaign.json`.
- Optional live browser test with `npx playwright install chromium` then `npm run test:browser`. Set `CHROMIUM_PATH` to reuse a local Chromium executable. This test emulates Freighter messages with temporary keys and submits real Testnet transactions. A separate [live extension check](evidence/varial-testnet.json) on 15 December 2026 used Varial 5.54.0 (formerly Freighter) in isolated Chromium to sign both creation and settlement paths.
- Testnet only, one stipend per receipt. No user interviews yet. The workshop use case is a hypothesis.
- GitHub Actions tests and builds the static app for GitHub Pages. No signing keys or funded accounts are needed for deployment.
- Original source code is available under the [MIT License](LICENSE). Manrope and IBM Plex Mono retain their [font licenses](public/licenses). Third-party wallet interfaces shown in the demo belong to their respective owners.
- [Original pre-event planning](PLANNING.md) · [Build plan](BUILD-PLAN.md) · [Submission checklist](SUBMISSION-CHECKLIST.md) · [Video outline](VIDEO-OUTLINE.md)