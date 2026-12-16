# Stellar Testnet · 2026-12-14

10 XLM per stipend. All times UTC.

Organizer `GDQ4LUIRDPVY2KF6GCKVWHXYV7U5TFEG3PNTAVVOFSFDDCZUP63KCGP3`

Attendee `GDN23AASJCHHMYCPQSBLP4EZJTQHR432IBP5NBAZFOJ3ASKW6QRN2N3A`

## claimed

[0000000079759bbc9590fc54bcccb8cdf4f59d3027c99959e477e600ca726ac4a1531a37](https://horizon-testnet.stellar.org/claimable_balances/0000000079759bbc9590fc54bcccb8cdf4f59d3027c99959e477e600ca726ac4a1531a37/operations) · [Operations archive](0000000079759bbc9590fc54bcccb8cdf4f59d3027c99959e477e600ca726ac4a1531a37.json)

Deadline 2026-12-14T16:07:13.000Z

## reclaimed

[0000000026f94715df4fe1bda538dd8a3f7c886e39b2898cd91e5e996a4917253e2f2216](https://horizon-testnet.stellar.org/claimable_balances/0000000026f94715df4fe1bda538dd8a3f7c886e39b2898cd91e5e996a4917253e2f2216/operations) · [Operations archive](0000000026f94715df4fe1bda538dd8a3f7c886e39b2898cd91e5e996a4917253e2f2216.json)

Deadline 2026-12-14T16:03:08.000Z

## Transactions

| Archive | Ledger | UTC | Horizon | Result |
|---|---|---|---|---|
| [create](create.json) | 6248097 | 2026-12-14T16:02:18Z | [d0bb21ae434a…](https://horizon-testnet.stellar.org/transactions/d0bb21ae434af1b6b023469849b00083cced48fd8ee32c6486db6735403f7a7a) | Success |
| [early](early.json) | 6248098 | 2026-12-14T16:02:23Z | [0f1eff612b1f…](https://horizon-testnet.stellar.org/transactions/0f1eff612b1f69aa25247e66478c12dbbac104fdf4414c4ac4614767b925c08e) | op_cannot_claim |
| [claimed](claimed.json) | 6248099 | 2026-12-14T16:02:28Z | [58bb458ff075…](https://horizon-testnet.stellar.org/transactions/58bb458ff07548cdaef41852dff50a8cc423ea50ccc6f4b2aec08519130cc4fd) | Success |
| [duplicate](duplicate.json) | 6248100 | 2026-12-14T16:02:33Z | [d1a34a60c649…](https://horizon-testnet.stellar.org/transactions/d1a34a60c6490464ab5e5e774b8d500ef4f10829918e8bb2402ba1de1f03fbde) | op_does_not_exist |
| [reserve](reserve.json) | 6248101 | 2026-12-14T16:02:38Z | [f21b537de198…](https://horizon-testnet.stellar.org/transactions/f21b537de198f772197cd961f3e13133b6de78da411347c4774794049bf4dc2b) | Success |
| [late](late.json) | 6248108 | 2026-12-14T16:03:13Z | [1175e19faa95…](https://horizon-testnet.stellar.org/transactions/1175e19faa952e16dd3b330b5cd9f607951ed98dbe709cfc18180c0de2888a71) | op_cannot_claim |
| [reclaimed](reclaimed.json) | 6248109 | 2026-12-14T16:03:18Z | [bf83e70fccf5…](https://horizon-testnet.stellar.org/transactions/bf83e70fccf5580ad9ee1c56ac156d6d6301d986a2366ad255f8dd6def1ee8b9) | Success |

## Clean checkout verification

On 2026-12-14, code commit `71c0a00` passed npm ci, six offline tests, the Vite development receipt check, production build and the seven-transaction CLI run. Chromium used the production bundle and a simulated Freighter message bridge with fresh in-memory testnet keys. The browser test covered missing wallet, wrong network, cancelled signature, wrong role, a fresh session and both settlement paths. For the subsequent extension run, see below.

- [Browser claim history](https://horizon-testnet.stellar.org/claimable_balances/000000008772852cc881599bb5558bb19e118192563838b9e208f7e955d32ecc43f12932/operations)
- [Browser recovery history](https://horizon-testnet.stellar.org/claimable_balances/000000004ffaa66cb677a795de8ddaf26727537d06c57d4856785ef2033a2cf5ac9cd4b8/operations)

## Live wallet verification · 15 December 2026

In a separate temporary Chromium profile, the official [Varial 5.54.0 extension](https://github.com/stellar/freighter/releases/tag/5.54.0) handled all four signature prompts. Both accounts were created in the wallet and funded via Friendbot. The organizer reserved two stipends. Orbit rejected the organizer as ineligible before expiry. The attendee collected one and the organizer recovered the other after expiry.

[Verified Testnet records](varial-testnet.json) include balance IDs, deadlines, signer addresses, transaction links and ledger numbers. No wallet profile or recovery material is included.

## Video run · 16 December 2026

[Four transactions from the film](video-testnet.json) were signed by two fresh Varial addresses on Testnet. The first stipend expired at 06:31:00 UTC and was reclaimed at 06:31:19. The second was claimed at 06:29:49 before its 07:30 deadline. The app's sample links point to these two balances.

## CSV batch · 16 December 2026

[Batch evidence](batch-testnet.json) covers a separate organizer using Varial 5.54.0. The creation transaction contains two native XLM operations. Use the balance IDs to distinguish the two receipts. The first attendee claimed 10 XLM. The second balance returned 7.5 XLM to the organizer after the shared deadline.
