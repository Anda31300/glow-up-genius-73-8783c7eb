# STRIPE LIVE CUTOVER — CHECKLIST & EVIDENCE REPORT — 2026-07-11

**Closes:** P0-3 → P0-6 (`docs/audits/ULTIMATE_PRE_LAUNCH_RECONCILIATION_AUDIT_2026-07-11.md`)
**Mode:** Founder dashboard execution. Zero code changes. Nothing rotated/created without founder action.
**Companion checklists (execute together):** `SAFE_MODE_STRIPE_BILLING_CHECKLIST_2026-07-08.md` (§3, 24-point) · `SAFE_MODE_STRIPE_TAX_CHECKLIST_2026-07-08.md` (§3)

> ⚠️ CRITICAL INVARIANT — the LIVE webhook endpoint MUST be pinned to API version **`2024-06-20`** in the Stripe Dashboard. The code does NOT send a Stripe-Version on webhook processing (`stripeClient.ts:13,194-195` — pin lives on the endpoint). An unpinned endpoint delivers Basil-shape payloads and **silently kills RENEWAL credit grants** (root cause of the past renewal bug).

---

## PHASE 1 — READ-ONLY PREP (done by Fable, verified against code)

### 1.1 The 11 products/prices to create in LIVE mode
| SKU | Secret name | Type | Live price ID |
|---|---|---|---|
| essential_monthly | `STRIPE_PRICE_ESSENTIAL_MONTHLY` | recurring/month | `price_` USER MUST PROVIDE |
| essential_yearly | `STRIPE_PRICE_ESSENTIAL_YEARLY` | recurring/year | `price_` USER MUST PROVIDE |
| pro_monthly | `STRIPE_PRICE_PRO_MONTHLY` | recurring/month | `price_` USER MUST PROVIDE |
| pro_yearly | `STRIPE_PRICE_PRO_YEARLY` | recurring/year | `price_` USER MUST PROVIDE |
| elite_monthly | `STRIPE_PRICE_ELITE_MONTHLY` | recurring/month | `price_` USER MUST PROVIDE |
| elite_yearly | `STRIPE_PRICE_ELITE_YEARLY` | recurring/year | `price_` USER MUST PROVIDE |
| boost_s | `STRIPE_PRICE_BOOST_S` | one-time | `price_` USER MUST PROVIDE |
| boost_m | `STRIPE_PRICE_BOOST_M` | one-time | `price_` USER MUST PROVIDE |
| boost_l | `STRIPE_PRICE_BOOST_L` | one-time | `price_` USER MUST PROVIDE |
| boost_xl | `STRIPE_PRICE_BOOST_XL` | one-time | `price_` USER MUST PROVIDE |
| boost_xxl | `STRIPE_PRICE_BOOST_XXL` | one-time | `price_` USER MUST PROVIDE |

Source of truth: `_shared/stripeClient.ts:73-83` (`PRICE_ENV_BY_SKU`). Amounts/currencies: **USER MUST CONFIRM they mirror the /plans page and test-mode products exactly** (Fable must not guess amounts).

### 1.2 Supabase LIVE secrets to set (Dashboard → Edge Functions → Secrets)
| Secret | Value |
|---|---|
| `STRIPE_SECRET_KEY` | `sk_live_…` USER MUST PROVIDE (prefer a **restricted key** if feasible) |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` from the NEW live endpoint (step 2.3) |
| 11× `STRIPE_PRICE_*` | live `price_…` IDs from table 1.1 |

Note: no redeploy needed — secrets are read at request time via `Deno.env`. ⚠️ Once swapped, TEST checkout stops working; do the swap in one sitting, then smoke-test immediately.

### 1.3 Webhook events the endpoint must subscribe to (exact set handled by `stripe-webhook/index.ts:134-301`)
```
checkout.session.completed
invoice.paid
invoice.payment_failed
customer.subscription.updated
customer.subscription.deleted
charge.refunded
charge.dispute.created
```

### 1.4 Endpoint URL
```
https://edokwhbnurvgirjtzmyf.supabase.co/functions/v1/stripe-webhook
```
(`verify_jwt=false` is intentional — Stripe signature verified on raw body, `stripe-webhook/index.ts:92-99`.)

### 1.5 Pre-cutover data hygiene (discovered 2026-07-11 — explains the "mobile subscription" toast)
Production has **6 profiles with a paid `subscription_status` but NO active `stripe_subscriptions` row** (2× pro, 3× elite, 1× essential). `create-checkout` D-6 logic treats "paid tier without Stripe sub" as RevenueCat/mobile origin → returns `MOBILE_SUBSCRIPTION_ACTIVE` → the FR toast « Abonnement actif via l'application mobile… » (`create-checkout/index.ts:99-112`, `Plans.tsx:87-88`). These are admin-simulated/test entitlements, not real mobile subs (no mobile app exists).
- [ ] USER MUST CONFIRM which of the 6 accounts are test/founder accounts
- [ ] Reset confirmed test accounts' `subscription_status` → `freemium` (SQL prepared on request — **not executed without explicit confirmation**)
- [ ] Rule going forward: use `admin-simulate-purchase` only on throwaway accounts, or reset after testing
> The Stripe LIVE cutover does NOT fix this by itself — it is data state, not Stripe config. The D-6 backend logic itself is CORRECT and must stay (it will matter when IAP ships).

---

## PHASE 2 — OPERATOR CHECKLIST (founder executes, in order)

### Step A — Stripe Dashboard, LIVE mode: products & prices
- [ ] Toggle Dashboard to **Live mode** (verify no test-data banner)
- [ ] Create the 11 products/prices per table 1.1 (names, amounts, currency, recurrence identical to test mode)
- [ ] Record all 11 live `price_…` IDs in table 1.1
- [ ] Managed Payments ("sold through Link.com" / MoR): confirm ACTIVE on the live account — statement descriptor shows `LINK.COM*` prefix
- [ ] Business/head-office address on file (prerequisite for tax) — see Tax checklist §3

### Step B — LIVE webhook endpoint ⚠️ THE CRITICAL STEP
- [ ] Developers → Webhooks → **Add endpoint** (Live mode)
- [ ] URL = §1.4
- [ ] Events = exactly the 7 in §1.3
- [ ] **API version on the endpoint = `2024-06-20`** (select explicitly — do NOT leave "account default"; screenshot for evidence)
- [ ] Copy the endpoint's signing secret `whsec_…`
- [ ] Record endpoint ID (`we_…`): USER MUST PROVIDE

### Step C — Supabase secrets swap (one sitting)
- [ ] Set `STRIPE_SECRET_KEY` = live key
- [ ] Set `STRIPE_WEBHOOK_SECRET` = live `whsec_…`
- [ ] Set all 11 `STRIPE_PRICE_*` = live IDs
- [ ] Sanity: total `STRIPE_*` secrets count unchanged (13 core: 11 prices + key + webhook secret; 14 were present pre-cutover — confirm the extra one and leave it)

### Step D — Tax + Billing dashboard settings
- [ ] Execute `SAFE_MODE_STRIPE_TAX_CHECKLIST_2026-07-08.md` §3 (head office, Stripe Tax vs MoR bundling, registrations, VAT on receipt)
- [ ] Execute `SAFE_MODE_STRIPE_BILLING_CHECKLIST_2026-07-08.md` §3 (24 points: emails ON, smart retries, cancel-on-failure matches grace-period code, portal features, receipts, statement descriptor)

### Step E — Customer Portal (Live mode)
- [ ] Portal configuration exists in LIVE mode (test-mode config does NOT carry over)
- [ ] Update payment method / view invoices / cancel self-serve — enabled per billing checklist
- [ ] Plan changes: allowed between the 6 subscription prices (matches `SUBSCRIPTION_ACTIVE_USE_PORTAL` flow)
- [ ] Return URL = `https://glowrate.io/profile`

---

## PHASE 3 — LIVE SMOKE TEST PLAN (P0-6)

Use a REAL card, small amounts, on a clean freemium account. Refund at the end via dashboard.

> ⚠️ ORDER CORRECTED 2026-07-11: the original plan ("Boost S first from freemium") was INVALID — **boosts are product-gated to paid subscribers; freemium users cannot buy boosts**. This is intentional gating, not a bug. Subscription must come first.

**T1 — Subscription (`essential_monthly`) from a CLEAN freemium account**
Account eligibility: freemium status, NOT `le.hoainam.06` (excluded/pending), NOT `stripetest.b1/b2/b4/b6` (test-mode subs), NOT ex-admin-simulated accounts.
1. /plans → subscribe Essential Monthly → live Stripe Checkout (no test banner, consent checkbox, VAT line, `LINK.COM*` descriptor)
2. Webhook: `checkout.session.completed` (+ `invoice.paid` if delivered) → 200
3. DB: `stripe_events` row(s) processed; `stripe_subscriptions` row `active`; profile `subscription_status='essential'`; monthly credits granted exactly once (no duplicate)
4. /plans afterwards: `ALREADY_ON_PLAN` for essential, `SUBSCRIPTION_ACTIVE_USE_PORTAL` for other tiers — NOT the mobile toast; portal path becomes available
STOP — founder approval required before T2.

**T2 — Boost S on the now-paid Essential account**
5. Buy Boost S → `checkout.session.completed` → 200
6. DB: `credit_transactions` grant once; `boost_credits` incremented exactly once; no duplicate
7. Optional idempotency proof: Dashboard → resend the same event → second delivery is a no-op (unique event id in `stripe_events`)

**T3 — Renewal-shape risk closure (cannot wait a month)**
9. Evidence-based closure: endpoint pinned `2024-06-20` (screenshot) + `invoice.paid` payload from T2 contains the legacy shape fields the handler reads (`subscription` id reachable per `stripe-webhook/index.ts:170-190`) → renewal path uses the same event+shape ⇒ risk closed
10. Optional stronger proof: create the sub with a daily-interval hidden price… NOT recommended live; skip

**T4 — Portal / refund / cancel invariants (T3 in corrected numbering)**
11. Portal from /profile → live portal config loads (payment method, invoices, cancel)
11b. Dashboard → refund the T2 boost charge → `charge.refunded` 200 → `credit_transactions` shows `credits_revoked` clamped (never negative balance)
12. Cancel the T1 subscription via Portal → `customer.subscription.deleted` → status returns to freemium at period end (per handler)
13. Zero-output refund path (SSE failure refund `refund_credits_sse_failure`) untouched by cutover — confirm one enhancement still runs end-to-end post-swap

**T5 — Regression guard**
14. Freemium account: watermark/blur still enforced; enhancement pipeline unaffected by secret swap (no Stripe dependency in enhance path)

---

## PHASE 4 — EVIDENCE (fill during execution)

| Item | Value / Evidence |
|---|---|
| Live products/prices created (11) | FOUNDER-CONFIRMED 2026-07-11 — IDs not yet collected/cross-checked (Stripe MCP is test-bound; cannot read live) |
| Live price IDs (11) collected | PENDING — founder must paste the 11 `price_…` live IDs for mapping validation |
| Webhook endpoint created | FOUNDER-CONFIRMED 2026-07-11 — endpoint ID `we_…` + URL + event list evidence PENDING |
| Endpoint API version screenshot | PENDING (must read `2024-06-20` — blocking for smoke test) |
| Supabase secrets updated | ✅ **DONE — verified 2026-07-11 11:26–11:34 UTC**: all 11 `STRIPE_PRICE_*` (11:26–11:29), `STRIPE_WEBHOOK_SECRET` (11:31), `STRIPE_SECRET_KEY` (11:34, last — correct order). All digests changed vs pre-swap. **Price secrets cryptographically verified**: SHA-256 of each of the 11 founder-validated live price IDs MATCHES its secret digest (11/11) — exact values in place, no whitespace/swap errors. `sk_live`/`whsec` entered directly by founder (values never in chat; live-ness attested + proven by smoke test). `STRIPE_TAX_ENABLED` (2026-07-06) & `STRIPE_MANAGED_PAYMENTS_ENABLED` (2026-07-07) untouched. |
| Webhook endpoint ID | `we_1Tqd5NLdBiRGnOvhZF1YLy9Y` — API version `2024-06-20` + exact 7 events founder-confirmed; namespace matches live prices |
| Smoke-test DB baseline (2026-07-11 12:04 UTC) | stripe_events=23 (last 2026-07-07 19:20), credit_transactions=15 (last 2026-07-01 13:32) |
| Live webhook deliveries observed | None in last 24 h of edge-function logs (expected pre-swap) |
| Managed Payments / MoR active | PENDING |
| Stripe Tax / head office | PENDING |
| Portal live config | PENDING |
| T1 boost result | PENDING |
| T2 subscription result | PENDING |
| T3 renewal-shape evidence | PENDING |
| T4 refund/cancel result | PENDING |
| Data hygiene: simulated paid profiles reset | ✅ DONE 2026-07-11 09:40 UTC — 5/6 reset to freemium (guarded DO block, exactly 5 rows); `le.hoainam.06@gmail.com` EXCLUDED pending founder confirmation; credits/history/transactions untouched. Note: the 4 remaining "active" subs are `glowrate.stripetest.b1/b2/b4/b6` TEST-mode subscriptions — they become stale after live cutover (post-cutover hygiene item). |
| Blockers encountered | — |

**Status: CHECKLIST READY — execution pending founder.**

---

## P0 INCIDENT — LIVE T1 SMOKE TEST 2026-07-11 19:08 UTC — LAUNCH BLOCKED

**Timeline:** buyer `06270antoni@gmail.com` (auth id `6d50399f-…ed02`) signed in 19:07:12 → live Essential Monthly checkout completed → `invoice.paid` 19:08:41 (skipped by design, `handled_by_checkout_completed`) → `checkout.session.completed` `evt_1Ts6GSLdBiRGnOvh9E2GQmcx` 19:08:42, webhook 200, signature OK, **sku correctly mapped `essential_monthly`** (live price→SKU mapping works), `stripe_subscriptions` row created **active** (`sub_1Ts6GPLdBiRGnOvh2ebYccKS`) → entitlement write **FAILED**: `PROFILE_FETCH_FAILED: Cannot coerce the result to a single JSON object`.

**Incident 1 root cause (proven):** the buyer account is the ONLY orphan auth user in production — `auth.users` row exists (2026-05-02), **no `profiles` row** (no purge-audit trace; likely manually deleted during past testing). `applyPurchaseEvent.ts:97-99` aborts when the profile fetch returns no row → status stays freemium, 0 credits. NOT a mapping/api-version/signature bug; the engine is proven working for accounts WITH profiles (test grants 07-07). Renewals and boosts for THIS account would fail identically; real signups get profiles via `handle_new_user` trigger. Robustness gap (Phase B): no fallback when profile is missing; create-checkout tolerates a missing profile (`create-checkout/index.ts:82-88` optional-chaining) while the webhook does not — a profile-less user can pay but never receive entitlement.

**Incident 2 — VAT included (must become exclusive):** live invoice = €9.99 total incl. €1.87 PT VAT (base €8.12). Test-mode prices are `tax_behavior: inclusive` (API-verified); live prices mirrored that. Under Managed Payments the code sends NO tax params (`create-checkout/index.ts:183-191`) — inclusive/exclusive comes from the PRICE. `tax_behavior` is immutable once set ⇒ **fix requires 11 NEW live prices with tax_behavior=exclusive**, archive old ones, re-swap the 11 `STRIPE_PRICE_*` secrets. No backend code change; frontend /plans display must then disclose "+ VAT" (i18n change, Phase B). ⚠️ Legal note: EU B2C rules generally require consumer-facing displayed prices to include VAT — displaying net prices to consumers needs a deliberate legal decision before switching.

**Incident 3 — mobile web blocked:** `src/lib/platform.ts:1-10` classifies ANY iOS/Android **user agent** as `'ios'/'android'`; `Plans.tsx:399-403` (subscriptions) and `:459-463` (boosts) then show `plans.mobileAppRequired` instead of Stripe Checkout. No native app exists — mobile WEB browsers are wrongly blocked from ALL purchases. Minimal hotfix: `getClientPlatform()` returns `'web'` unless a real native shell is detected (e.g. Capacitor `isNativePlatform()`), one file, consumers (`Plans.tsx`, `BillingPage.tsx`) unchanged.

**Boost risk without buying:** same `applyPurchaseEvent` engine (proven OK 07-07 test boost, +80 credits) → boosts fine for accounts with profiles; fail for the orphan account; boost prices share the inclusive-tax issue; boost buttons share the mobile-web block. Fix Incidents 1–3 before first live boost.

**Reconciliation (pending approval):** Option 1 (recommended) — SQL-create the missing profiles row, then delete the single failed `stripe_events` row (one-row delete, explicit approval required) and RESEND `evt_1Ts6GS…` from the Stripe Dashboard so the real engine grants everything (400 plan credits top-up, welcome bonus 50+50 J+7, `first_paid_subscription_at`, email). Option 2 — pure-SQL manual grant (drift risk vs engine; welcome-bonus/period fields hand-replicated). Not executed.

### ✅ P0 INCIDENT RESOLUTION — 2026-07-11 (user-approved Option 1 + hotfixes)
- **Replay guard verified before execution:** `stripe_subscriptions` writes are `upsert(onConflict:'subscription_id')` (`stripe-webhook/index.ts:83-87`) — replay safe with existing row.
- **Reconciliation executed** (atomic, count-guarded): profiles row bootstrapped mirroring `handle_new_user` (INSERT 1); single failed `stripe_events` row deleted (DELETE 1, `status='failed'` guard); subscription row untouched.
- **Founder resent `evt_1Ts6GS…` → engine succeeded 21:50 UTC:** event `completed`, `credits_granted=388` (top-up 12→400, exact quota semantics), profile `essential` / `cipm=400` / `first_paid_subscription_at` set; follow-up `customer.subscription.updated` 21:53 also 200/processed; webhook logs all 200, no errors; no duplicate grant (idempotency re-armed; 2 events total for user, both `completed`). No `credit_transactions` row = CORRECT (spend ledger only; grants are profile top-ups).
- **T1 (Essential Monthly live smoke test) = PASS** — checkout, webhook, subscription, entitlement, single grant all verified. Portal invoked successfully at 12:53 (`create-portal-session` 200).
- **Hotfix 1 shipped:** `applyPurchaseEvent.ts` orphan-profile bootstrap (auth-user-verified minimal profile insert at the single fetch point → normal engine continues; covers subscriptions/renewals/boosts; concurrent-safe; loud alert log).
- **Hotfix 2 shipped:** `platform.ts` native-shell detection (Capacitor) — mobile web browsers now route to Stripe Checkout; 7/7 scenario matrix verified (iPhone/Android/desktop/iPad-desktop web → web; Capacitor iOS/Android → ios/android).
- Checks: tsc 0 errors · vite build OK · vitest 152/152 · scope limited to the two files. Deno tests run in CI on push (deploy gate).
- **Remaining from this incident:** VAT-exclusive price replacement (separate operator checklist, deliberate EU B2C display/legal decision) · real-phone mobile checkout confirmation post-deploy · T2 Boost S + T3 portal/refund/cancel smoke tests (awaiting approval).
