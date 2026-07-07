# VERIFICATION REPORT — Stripe Phase B Dynamic Tests (TEST MODE)

**Date:** 2026-07-07 · **Scope:** Phase B billing foundation (checkout, portal, webhook) · **Mode:** Stripe TEST only

## Execution summary

Phase B foundation commit: `67048a7c` (checkout/portal/webhook functions, migration
`20260705001_stripe_billing_foundation.sql`, frontend routes/i18n). Deployed to
`edokwhbnurvgirjtzmyf` with `stripe-webhook` at `verify_jwt=false`; 14 `STRIPE_*`
secrets set; 13 `LEMONSQUEEZY_*` secrets purged.

## Dynamic tests — 3 batches, 17 scenarios, all PASS

### Batch 1 — Core checkout (run twice, users b1 + b2)
- Real hosted-checkout subscription purchase (Playwright, card 4242) → redirect to
  `/checkout/success`, `checkout.session.completed` → `completed`, +388 credits
  (12 → 400 quota top-up), `freemium → essential`, `stripe_subscriptions` row active.
- `invoice.paid` (billing_reason=subscription_create) → `skipped/handled_by_checkout_completed`
  (no double-credit path).
- Duplicate webhook delivery (same event re-signed with whsec) → 200 `{status:"duplicate"}`,
  zero double credit. Abandoned checkout (expired unpaid) → zero DB effect.
- Note: `credit_transactions` is a SPEND ledger only; grants are audited in
  `stripe_events.credits_granted` via the shared `applyPurchaseEvent` engine.

### Batch 2 — Boosts + failure + tax (user b3)
- All 5 boost packs purchased end-to-end: +80/+200/+400/+650/+1250 → `boost_credits`
  0 → 2580 exactly; mode=payment; 0 subscription rows; 5/5 duplicates blocked.
- Payment failure (4000 0000 0000 0341): clean inline decline on checkout page,
  zero credits, zero events, profile untouched.
- Tax disabled: `automatic_tax=false`, `amount_tax=0`, session totals == app prices
  (299/599/999/1599/2799 cents) — prices are tax-inclusive.

### Batch 3 — Portal / cancel / refund / dispute / renewal / precedence
- Portal (b1): `create-portal-session` → 200; rendered page offers cancel,
  payment-method management, invoice history.
- Cancel at period end: `customer.subscription.updated` → CANCELLATION `completed`,
  DB `cancel_at_period_end=true`, access + credits kept. Uncancel → UNCANCELLATION
  `completed`, `current_period_end` populated (2026-08-06).
- Refund (boost_s charge): `charge.refunded` → `completed`, `credits_revoked=80`,
  boost_credits 2580 → 2500, clamped non-negative.
- Dispute (`pm_card_createDispute`): `charge.dispute.created` → `manual_review`
  (`dispute_manual_review`), zero automatic destructive action (D-5).
- Renewal (test clock, user b4): see P0 below. After fix: `invoice.paid`
  (subscription_cycle) → `completed`, +388 → 400, `essential`,
  `welcome_bonus_credits_granted` untouched (no annual bonus duplication —
  structural gate in `applyPurchaseEvent.ts`: bonus only on INITIAL_PURCHASE yearly).
- Web precedence (b2): same SKU → 409 `ALREADY_ON_PLAN`; other sub SKU →
  409 `SUBSCRIPTION_ACTIVE_USE_PORTAL`; boost → 200 allowed.
- Mobile precedence (b5, paid tier w/o Stripe sub): other sub SKU →
  409 `MOBILE_SUBSCRIPTION_ACTIVE`; no session created.

## 🐛 P0 BUG FOUND & FIXED (infra-level, zero code change)

**Symptom:** renewal `invoice.paid` (subscription_cycle) skipped with `unknown_price:`
→ subscribers would NEVER receive their monthly credit refill.

**Root cause:** the Stripe account defaults to API version `2026-07-01.preview`.
Since the 2025 "Basil" restructure, invoice payloads no longer carry
`lines.data[].price` nor top-level `subscription`, and subscription objects lost
top-level `current_period_end`. The webhook handlers read the classic shape.

**Fix:** webhook endpoint recreated with **pinned `api_version=2024-06-20`**
(`we_1TqXCNIut12qzBDH3MnPHAqG`), old endpoint deleted, new `STRIPE_WEBHOOK_SECRET`
set in Supabase (digest verified). Retest: renewal grants credits correctly and
`current_period_end` now populates.

**Phase C requirement:** the LIVE webhook endpoint MUST also pin
`api_version=2024-06-20` (or the handlers must be upgraded to the Basil payload
shape first). Backlog: send explicit `Stripe-Version` header in `stripeClient.ts`
API calls and support both payload shapes.

## Final state verification (2026-07-07)

- 1 webhook endpoint only, `api_version=2024-06-20`, enabled — no stale endpoint.
- `STRIPE_WEBHOOK_SECRET` SHA-256 digest matches the pinned endpoint's secret.
- `stripe_events`: 21 rows, **0 failed**; 3 `stripe_subscriptions` rows (b1, b2, b4).
- Functions ACTIVE: `stripe-webhook` (verify_jwt=false), `create-checkout`,
  `create-portal-session` (verify_jwt=true).
- `tsc --noEmit`: zero errors. No application code was modified during dynamic tests.

## Remaining Phase C items

1. Live mode: recreate 11 prices + portal config + webhook (**pin api_version**), `sk_live` secrets.
2. Stripe Tax head office + registrations; billing customer emails (Dashboard).
3. Legal docs still reference LemonSqueezy (`Cookies.tsx`, `docs/legal/*`).
4. Remove LS dead code (`lemonsqueezy-webhook/`, `lemonsqueezyClient.ts`, `.superseded`).
5. Backlog: dual-shape webhook handlers / explicit `Stripe-Version` header;
   monitoring on `stripe_events.status IN ('manual_review','failed')` and stale `pending`.
