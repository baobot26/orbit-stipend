# Orbit Stipend

Reserve workshop travel grants in one Stellar transaction. Recover expired grants together with one signature, then share a public report showing who claimed each grant and how much returned to the fund.

A workshop reserves 6 XLM for three attendees. One claims 1 XLM. The organizer recovers the other 5 XLM in one transaction. How can a sponsor verify all three outcomes?

[Open the 6 XLM report without a wallet](https://baobot26.github.io/orbit-stipend/#batch/9e58db6547ad8c62d59752d580ca46be47afd3e28d2ebc12b021689fc872ac65)

[Watch the 2:24 demo](https://baobot26.github.io/orbit-stipend/demo.html)

## What happens if the connection drops?

Import a CSV of public Stellar addresses and amounts, review the total and choose one deadline. A single signature creates a separate claimable balance for each attendee. Orbit saves the transaction hash before sending it.

At 00:32 in the video, we deliberately drop the response after Stellar accepts the transaction. Orbit recovers the batch on reload and blocks a repeat even after we reorder the rows and reformat the amounts. It checks local history and the latest 50 account transactions. Partial matches and older grants on another device can escape detection.

## Why Stellar

Each native XLM Claimable Balance has two complementary time conditions. Before the deadline, only the attendee can claim. From the deadline onward, only the organizer can recover the funds. Stellar enforces this using ledger close time. Orbit never holds the signing keys.

At 01:44, the organizer selects both expired grants. Orbit rechecks each balance before signing. Both operations succeed together or fail together. The public report links each outcome to Horizon and supports CSV and PDF export. Missing history is marked unverified.

## Verify the video on Stellar Testnet

16 December 2026 · UTC. Open the last two settlement links in the report. Both lead to the same hash.

[08:14:19 · Reserve 1, 2 and 3 XLM](https://horizon-testnet.stellar.org/transactions/9e58db6547ad8c62d59752d580ca46be47afd3e28d2ebc12b021689fc872ac65)

[08:14:34 · Attendee claims 1 XLM](https://horizon-testnet.stellar.org/transactions/869e184b4931687d6d50dbd825c10a3d6b5d1f71ce3dae4bd601b4072bd8d0c6)

08:16:00 · Claim window closes

[08:16:19 · Recover 5 XLM with one signature](https://horizon-testnet.stellar.org/transactions/df2b31467ac473721e12b7082ab498c38d6a7ff606161f9a3affe2eaccc21daa)

[All three balance IDs and settlement hashes](https://github.com/baobot26/orbit-stipend/blob/main/evidence/film-testnet.json)

## Run locally

With Node.js 22, run npm ci and npm run dev. To repeat the campaign, run npx playwright install chromium and npm run test:campaign. The demo uses temporary Testnet accounts with a Playwright wallet emulator. The app supports Varial (formerly Freighter).

[Source and setup](https://github.com/baobot26/orbit-stipend#how-to-run)

Solo Testnet prototype built with TypeScript, Vite, the Stellar SDK and Horizon. The importer accepts up to 50 rows. The video demonstrates three. Addresses and amounts are public, and Testnet history can reset.
