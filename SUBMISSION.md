# Orbit Stipend

Fund workshop stipends in one transaction and recover unclaimed XLM after the deadline.

## Where did the travel budget go?

A workshop approves 17.5 XLM for two attendees. One collects 10 XLM. The other misses the deadline. Can the organizer recover the remaining 7.5 XLM and show exactly what happened?

[Open the two live receipts](https://baobot26.github.io/orbit-stipend/#batch/c5f2db410ed692575606155df888ebc61e4112267768669711fa85fecd5a07b0) · [Watch the 2:48 demo](https://baobot26.github.io/orbit-stipend/demo.html)

## From a spreadsheet to individual receipts

The organizer imports a CSV of public addresses and amounts, checks the total and deadline, then signs once in Varial (formerly Freighter). Stellar creates all the reservations together. Each attendee gets a separate receipt link. Anyone can inspect it, but only the designated wallet can collect before the cutoff.

The organizer can filter expired stipends, sign to recover unclaimed funds and export the results with transaction hashes. A missed claim requires no cooperation from the attendee.

In a separate [6 XLM Testnet campaign](https://baobot26.github.io/orbit-stipend/#batch/38d29318228ead0a27cefc2a869491b4996c621e780e433a674b43487c24b397), one attendee claimed 1 XLM. The organizer recovered 2 and 3 XLM in [one transaction](https://horizon-testnet.stellar.org/transactions/083a60f5b1c77f01d0541e7ba1122c1b68a6a9100f531e9db8f0a1decace0dd6). The two recovered rows share a settlement hash. This test used temporary keys with a Playwright wallet emulator.

The campaign report shows the settled share of the budget and supports CSV and PDF export. Orbit checks for repeat reservations locally and across the latest 50 account transactions.

## Why Stellar

Each row becomes a native XLM Claimable Balance. Two complementary time predicates give the attendee the right to claim before the deadline and the organizer the right to recover at or after it. Stellar uses ledger close time. Recovery requires a signature.

Once a balance is consumed, its absence alone cannot tell an organizer who collected. Orbit checks the creation and settlement operations in Horizon against the balance ID and signing account. That keeps the receipt verifiable while the history is available, without a custody service or custom contract.

## Verify the result without a wallet

Open the batch above and follow each receipt to Horizon. Both start with the same funding hash and end with different signers. All times below are UTC on 16 December 2026, Stellar Testnet.

- 07:31:29 — [One transaction reserves 17.5 XLM](https://horizon-testnet.stellar.org/transactions/c5f2db410ed692575606155df888ebc61e4112267768669711fa85fecd5a07b0).
- 07:31:49 — [The first attendee claims 10 XLM](https://horizon-testnet.stellar.org/transactions/2b6449f91ec6ce5bf337439bf83c8135d926b8102d75ddcee69551debc3031a1).
- 07:34:00 — The shared claim window closes.
- 07:34:19 — [The organizer recovers 7.5 XLM](https://horizon-testnet.stellar.org/transactions/6fd99753c67269937fe4b162e36402312d07b9d9b5ded88c73494a30723cdcb9).

[Source and setup](https://github.com/baobot26/orbit-stipend#how-to-run) · [Balance IDs and transaction records](https://github.com/baobot26/orbit-stipend/blob/main/evidence/batch-testnet.json)

With Node.js 22, run `npm ci` and `npm run dev`. Run `npm run demo:testnet` for fresh single stipends, including early recovery, late claim and duplicate claim attempts.

## Scope

Solo Testnet prototype. The importer supports up to 50 rows. The live batch above demonstrates two. Addresses and amounts are public. Testnet history can reset. The next step is to test the reconciliation workflow with workshop organizers.
