# Module: Payment / Subscription (off by default)

**Trigger:** BIZ-02 = online payment, or a subscription/commission is collected through the site. Load only after the trigger is confirmed by an MCQ answer.

## Extra MCQ (add to the next round)
| ID | Question (Banglish) | Typical options |
|---|---|---|
| PAY-01 | Kon payment method? | A) bKash/Nagad (via SSLCommerz/aamarPay/direct API) · B) Card (Stripe, if available) · C) Duitai · D) Other |
| PAY-02 | Payment flow? | A) One-time per order · B) Monthly/annual subscription · C) Marketplace: customer → platform → provider payout |
| PAY-03 | Provider-ke payout kivabe? | A) Manual weekly (admin) · B) Automatic split · C) N/A |
| PAY-04 | Refund policy? | A) Full refund before X h · B) Partial · C) No refund · D) Admin decides |
| PAY-05 | Invoice/receipt lagbe? | A) Email receipt · B) Downloadable PDF invoice (library `blocks/documents.jsx → Invoice`) · C) Duitai |

Note: the ui-design-system library has no bKash/Nagad UI. Compose it from `RadioGroup cards` + `Field` + `InputOTP` (see its SKILL.md rule 12).

## Expand these sections
- **Business case §4 Finance:** gateway fees (% per transaction) in the cost table, net revenue per transaction, payout schedule, a reconciliation process, and tax/VAT note.
- **Business case §6 Legal:** refund and cancellation policy page, payment terms, and gateway merchant-account requirements (trade license, bank account).
- **Business case §10 Billing:** full lifecycle (charge → receipt → refund → payout), and who handles disputes and how fast.
- **PRD:** FRs for checkout, payment confirmation (webhook/IPN), refund, receipt, and admin payment list. Example NFR: "No card or wallet credentials are stored by the system; the gateway handles them."
- **SRS:** `Payment` and `Payout` entities. Webhook endpoint with signature verification and idempotency key. States: `pending → paid → refunded | failed`. Reconciliation job.
- **Tests:** gateway sandbox E2E, webhook replay (idempotent), failed payment, refund. Only sandbox keys are used outside production.
