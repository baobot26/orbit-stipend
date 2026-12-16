# Orbit Stipend

[Live app](https://baobot26.github.io/orbit-stipend/) · [Demo video](https://baobot26.github.io/orbit-stipend/demo.html) · [Source code](https://github.com/baobot26/orbit-stipend) · [How to run](https://github.com/baobot26/orbit-stipend#how-to-run)

## Short pitch

Workshop organizers can reserve travel funds for an attendee and recover unused XLM after a deadline. Both parties can verify the outcome from one public receipt. Organizers can import up to 50 attendees from CSV, reserve each stipend with one shared transaction, reconcile multiple stipends, filter funds eligible for recovery and export transaction records.

## Why Stellar

A Stellar Claimable Balance holds each stipend with two complementary time predicates. Before the deadline the attendee can collect. After the deadline the organizer can sign to recover the remaining funds. Stellar enforces the cutoff at ledger close. The receipt reconstructs settlement from successful Horizon operations even after the balance disappears.

## Try it

Choose Import CSV → View demo batch to inspect the two balances created with one Varial signature. Open Dashboard from the home page to see both individual stipends and compare the 10 XLM claimed with the 10 XLM recovered. Select Claimed or Reclaimed, then open the matching row. Each example opens a real Stellar Testnet receipt without requiring a wallet. Compare the two signing accounts, deadline and transaction links. For a fresh run, follow the [setup guide](README.md#how-to-run) or run `npm run demo:testnet` after installing dependencies.

- [Attendee claim](https://horizon-testnet.stellar.org/claimable_balances/000000000b3c1e5780941a41a3a8f0e88bca8c51c9ddf341fe86791f196c3da2731ff0f2/operations)
- [Organizer recovery](https://horizon-testnet.stellar.org/claimable_balances/000000000317ec27cccce279e96cc93df0fde5ffd965dbcf91d489857087186ee6a9d4a0/operations)
- [Video transaction records](evidence/video-testnet.json)

- [CSV batch and independent settlements](evidence/batch-testnet.json)

## Scope

Solo MVP for workshop travel stipends. Testnet XLM only, one recipient per balance. The organizer signs recovery manually. No custody service or dedicated backend. The proposed user need still needs validation with workshop organizers.