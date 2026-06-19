# GlowRate — Founder Dashboard Evidence Log
> Version: 2026-06-19 | Scope: all pre-launch dashboard actions
> **Fill in "Proof captured" + "Status" as you complete each step.**
> LemonSqueezy rows are marked WAITING — do not attempt until account verification clears.

---

## How to use this log

1. Work through each section in Phase order (B → C → D → E → F → G).
2. For each row: take a screenshot or paste the value in "Proof captured".
3. Mark Status: ✅ DONE / ⏳ IN PROGRESS / ❌ BLOCKED / ⚠️ ISSUE.
4. Share this log with Claude before Phase C (push) so all blockers are visible.

---

## PHASE B — Dashboard Setup (run before push)

### B1 — Cloudflare Domain + DNS + SSL

| Field | Expected value / result | Proof to capture | Status | Blocker |
|-------|------------------------|------------------|--------|---------|
| Cloudflare Pages project exists | Project named e.g. `glow-up-genius-73` or similar | Screenshot of Pages dashboard | ⬜ | — |
| Custom domain `glowrate.io` added | Status: Active, SSL certificate issued | Screenshot showing "Active" + green SSL badge | ⬜ | — |
| `www.glowrate.io` CNAME redirect → `glowrate.io` | CNAME record in DNS, redirect working | Screenshot of DNS record + browser redirect test | ⬜ | — |
| `https://glowrate.io` loads GlowRate app | 200 OK, correct homepage | Browser screenshot | ⬜ | — |
| **Where to do it** | Cloudflare Dashboard → Pages → Custom domains | | | |

---

### B2 — Spacemail MX / SPF / DKIM / DMARC

| Field | Expected value / result | Proof to capture | Status | Blocker |
|-------|------------------------|------------------|--------|---------|
| MX record for `glowrate.io` | Points to Spacemail MX servers | Screenshot of DNS MX record in Cloudflare | ✅ DONE | — |
| SPF record | `v=spf1 include:spacemail.io include:amazonses.com ~all` (or Spacemail-specific value) | Screenshot of TXT record in Cloudflare DNS | ✅ DONE | — |
| DKIM for Spacemail | TXT record in DNS, Spacemail reports pass | Screenshot of Spacemail DKIM setup page showing ✅ | ✅ DONE | — |
| DMARC record | `v=DMARC1; p=none; rua=mailto:admin@glowrate.io` (reporting stage) | Screenshot of TXT record `_dmarc.glowrate.io` | ✅ DONE | — |
| 5 mailboxes created: `hello@` `support@` `privacy@` `admin@` `newsletter@` | All 5 exist in Spacemail dashboard | Screenshot of mailbox list | ✅ DONE | — |
| Test email received at each mailbox | Reply confirmed from each of the 5 | Send test to all 5, screenshot inbox | ⬜ | Phase C |
| **Where to do it** | Spacemail dashboard → Domains → DNS + Mailboxes | | | |

---

### B3 — Resend Domain / DKIM / SPF Verification

| Field | Expected value / result | Proof to capture | Status | Blocker |
|-------|------------------------|------------------|--------|---------|
| `glowrate.io` domain added in Resend | Domain appears in Resend dashboard | Screenshot of domain entry | ✅ DONE | — |
| Resend DKIM TXT record added in Cloudflare DNS | Resend dashboard shows "Verified" | Screenshot of Resend domain status = Verified | ✅ DONE | — |
| SPF record includes Resend sender | Combined SPF includes `include:amazonses.com` or Resend equivalent | Screenshot of final SPF TXT record | ✅ DONE | — |
| Test transactional email sent from `support@glowrate.io` via Resend | Delivered, DKIM + SPF pass in headers | Screenshot of received email headers (pass) | ⬜ | Phase C |
| **Where to do it** | Resend dashboard → Domains → verify DNS records in Cloudflare | | | |

---

### B4 — Cloudflare Turnstile

| Field | Expected value / result | Proof to capture | Status | Blocker |
|-------|------------------------|------------------|--------|---------|
| Turnstile site created for `glowrate.io` | Widget exists, mode = Managed | Screenshot of Turnstile site config | ✅ DONE | — |
| Site key noted | `VITE_TURNSTILE_SITE_KEY` value | Paste key here (public, safe to store): ______ | ✅ DONE | — |
| Secret key noted | For `TURNSTILE_SECRET_KEY` Supabase secret | Stored securely (do NOT paste here) | ✅ DONE | — |
| **Where to do it** | Cloudflare Dashboard → Turnstile → Add site | | | |

---

### B5 — Supabase Secrets (13 LemonSqueezy + infra)

> **LemonSqueezy secrets: WAITING FOR LS ACCOUNT VERIFICATION — do not fill until variants are created.**

| Secret | Expected value | Status | Blocker |
|--------|---------------|--------|---------|
| `GEMINI_API_KEY` | Google AI Studio key | ✅ DONE | — |
| `REPLICATE_API_TOKEN` | Replicate dashboard token | ⚠️ PREPAID GUARD | No native alert; prepaid balance + low credits |
| `RESEND_API_KEY` | Resend API key | ✅ DONE | — |
| `RESEND_FROM` | `support@glowrate.io` | ✅ DONE | — |
| `TURNSTILE_SECRET_KEY` | From B4 above | ✅ DONE | — |
| `APP_URL` | `https://glowrate.io` | ✅ DONE | — |
| `FAL_API_KEY` ⚠️ (code uses `FAL_API_KEY`, not `FAL_KEY`) | FAL dashboard (if active) | ⚠️ PREPAID GUARD | No native alert; prepaid balance + low credits |
| `LEMONSQUEEZY_WEBHOOK_SECRET` | From LS dashboard webhook setup | ✅ DONE | — |
| `LEMONSQUEEZY_STORE_SLUG` | Store slug (e.g. `glowrate`) | ✅ DONE | — |
| `LEMONSQUEEZY_VARIANT_ESSENTIAL_MONTHLY` | Variant ID from LS | ✅ DONE | — |
| `LEMONSQUEEZY_VARIANT_ESSENTIAL_YEARLY` | Variant ID from LS | ✅ DONE | — |
| `LEMONSQUEEZY_VARIANT_PRO_MONTHLY` | Variant ID from LS | ✅ DONE | — |
| `LEMONSQUEEZY_VARIANT_PRO_YEARLY` | Variant ID from LS | ✅ DONE | — |
| `LEMONSQUEEZY_VARIANT_ELITE_MONTHLY` | Variant ID from LS | ✅ DONE | — |
| `LEMONSQUEEZY_VARIANT_ELITE_YEARLY` | Variant ID from LS | ✅ DONE | — |
| `LEMONSQUEEZY_VARIANT_BOOST_S` | Variant ID from LS | ✅ DONE | — |
| `LEMONSQUEEZY_VARIANT_BOOST_M` | Variant ID from LS | ✅ DONE | — |
| `LEMONSQUEEZY_VARIANT_BOOST_L` | Variant ID from LS | ✅ DONE | — |
| `LEMONSQUEEZY_VARIANT_BOOST_XL` | Variant ID from LS | ✅ DONE | — |
| `LEMONSQUEEZY_VARIANT_BOOST_XXL` | Variant ID from LS | ✅ DONE | — |
| **Where to do it** | Supabase Dashboard → Edge Functions → Secrets | | |

**Note:** `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are auto-set by Supabase — no action needed.

---

### B6 — Supabase Auth URLs

| Field | Expected value / result | Proof to capture | Status | Blocker |
|-------|------------------------|------------------|--------|---------|
| Site URL | `https://glowrate.io` | Screenshot of Auth → URL Config | ✅ DONE | — |
| Redirect URLs include | `https://glowrate.io/**` + `https://www.glowrate.io/**` + `https://glow-up-genius-73-8783c7eb.pages.dev/**` + `http://localhost:5173/**` | Screenshot of redirect list | ✅ DONE | — |
| **Where to do it** | Supabase Dashboard → Authentication → URL Configuration | | | |

---

### B7 — Supabase DB Migrations (apply in order)

| Migration | Purpose | Verification query | Status | Blocker |
|-----------|---------|-------------------|--------|---------|
| `20260618001_sprint1_legal_auth_consent.sql` | Consent columns + trigger | `SELECT column_name FROM information_schema.columns WHERE table_name = 'profiles' AND column_name LIKE '%consent%';` | ✅ DONE | — |
| `20260618002_sprint2_credits_default_12.sql` | starter credits default = 12 | `SELECT credits FROM profiles ORDER BY created_at DESC LIMIT 5;` — all should be 12 | ✅ DONE | — |
| `20260618003_welcome_bonus_columns.sql` | welcome_bonus_credits_granted + welcome_bonus_granted_at | `SELECT column_name FROM information_schema.columns WHERE table_name = 'profiles' AND column_name LIKE '%welcome%';` | ✅ DONE | — |
| `20260618004_first_paid_subscription_at.sql` | first_paid_subscription_at column | `SELECT column_name FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'first_paid_subscription_at';` | ✅ DONE | — |
| `20260618005_security_rls_fixes.sql` | S1-A owner-scoped RLS + S1-B GDPR cascade | Check policies on `generated-images` bucket + FK on `user_feedback` | ✅ DONE | — |
| **Where to do it** | Supabase Dashboard → SQL Editor → paste each migration file content | | | |

---

### B8 — pg_cron Jobs Registration

| Job | SQL to run | Expected result | Status | Blocker |
|-----|-----------|-----------------|--------|---------|
| `glowrate-monthly-credit-sync` | `SELECT cron.schedule('glowrate-monthly-credit-sync', '0 3 1 * *', $$ SELECT sync_monthly_credits(); $$);` | Row in `cron.job` | ✅ DONE | — |
| `daily-data-purge` | `SELECT cron.schedule('daily-data-purge', '0 4 * * *', $$ SELECT daily_data_purge(); $$);` | Row in `cron.job` | ✅ DONE | — |
| Verify both registered | `SELECT jobname, schedule, active FROM cron.job;` | Both rows present, active = true | ✅ DONE | — |
| **Where to do it** | Supabase Dashboard → SQL Editor | | | |

> **Note:** If `sync_monthly_credits` or `daily_data_purge` functions do not exist, report to Claude before proceeding.

---

## PHASE B (LS — WAITING) — LemonSqueezy Store + Variants + Webhook

> **Status: WAITING FOR LEMONSQUEEZY ACCOUNT VERIFICATION** (superseded — LS setup complete as of 2026-06-19)
> Do not attempt any row below until LS confirms your account is active.

| Task | Where to do it | Expected value | Proof to capture | Status | Blocker |
|------|---------------|---------------|-----------------|--------|---------|
| Store created + slug noted | LS Dashboard → Stores | Store slug captured | Screenshot + slug value | ✅ DONE | — |
| Products created | LS Dashboard → Products | Product 1: GlowRate Subscription (base = Essential Monthly €9.99/mo). Product 2: GlowRate Credit Boosters (base = Boost S €2.99 one-time) | Screenshot | ✅ DONE | — |
| **11 variants created at exact prices below** | LS Dashboard → Products → Variants | See price table | Screenshot of all 11 variants | ✅ DONE | — |
| Webhook endpoint set | LS Dashboard → Webhooks | URL = `https://[project-ref].supabase.co/functions/v1/lemonsqueezy-webhook` | Screenshot | ✅ DONE | — |
| Webhook events enabled | `order_created`, `subscription_created`, `subscription_updated`, `subscription_cancelled`, `subscription_payment_success` | Screenshot of selected events | ✅ DONE | — |
| Webhook signing secret captured | Secret from LS dashboard | Stored in `LEMONSQUEEZY_WEBHOOK_SECRET` Supabase secret | Confirmation screenshot | ✅ DONE | — |
| All 13 LS secrets set in Supabase | See B5 above | All 13 secrets configured in Supabase Edge Function Secrets | Screenshot of Supabase secrets list | ✅ DONE | — |

### Required 11 Variant Prices (source of truth — Section 20 of launch plan)

| # | Variant name | Billing | Price | Credits/mo | Welcome bonus |
|---|-------------|---------|-------|-----------|--------------|
| 1 | Essential Monthly | Monthly | €8.99/mo | 400 | — |
| 2 | Essential Yearly | Yearly | €107.88/yr (€8.99/mo eq.) | 400 | +100 |
| 3 | Pro Monthly | Monthly | €14.99/mo | 650 | — |
| 4 | Pro Yearly | Yearly | €179.88/yr (€14.99/mo eq.) | 650 | +200 |
| 5 | Elite Monthly | Monthly | €28.99/mo | 1250 | — |
| 6 | Elite Yearly | Yearly | €347.88/yr (€28.99/mo eq.) | 1250 | +400 |
| 7 | Boost S | One-time | €1.99 | +80 | — |
| 8 | Boost M | One-time | €3.99 | +200 | — |
| 9 | Boost L | One-time | €6.99 | +400 | — |
| 10 | Boost XL | One-time | €11.99 | +650 | — |
| 11 | Boost XXL | One-time | €19.99 | +1200 | — |

---

## PHASE C — Deploy & Secrets Confirmation

| Step | Expected result | Proof to capture | Status | Blocker |
|------|----------------|-----------------|--------|---------|
| Supabase secrets all set (B5 complete) | All 20 secrets present | Screenshot of secret names list | ⬜ | B5 complete |
| Claude gives "READY TO PUSH" signal | Claude confirms HEAD clean, TSC 0, no P0 | Claude message | ⬜ | Phase A |
| `git push origin main` executed | Push accepted, CI triggered | Terminal output | ⬜ | Claude GO |
| Cloudflare Pages deploy completes | Build status = green, deploy live | Screenshot of Cloudflare Pages deploy log | ⬜ | Push |
| `https://glowrate.io` loads GlowRate | Homepage correct, no "Glow Up Genius" | Browser screenshot | ⬜ | Deploy |
| `create-checkout` Edge Function redeployed | Function logs show new deployment | Supabase → Edge Functions → Logs | ⬜ | Secrets set |
| `lemonsqueezy-webhook` Edge Function redeployed | Function logs show new deployment | Supabase → Edge Functions → Logs | ⬜ | Secrets set |
| LemonSqueezy webhook configured | Webhook URL pointing to edge function, events selected | Screenshot of LS webhook config | ⬜ | LS account |
| LS webhook test ping returns 200 | LS webhook test → response 200 | Screenshot of LS test result | ⬜ | LS account |

---

## PHASE D — Payment E2E (ALL 11 SKUs)

> **Status: BLOCKED — requires Phase C complete (push + deploy confirmed)**
> Test each scenario with a real card. Use LS test mode first if available.

| Scenario | Expected result | Logs to check | Status | Blocker |
|----------|----------------|--------------|--------|---------|
| New freemium signup | 12 credits in `profiles.credits` | Supabase → Table Editor → profiles | ⬜ | Phase C |
| Essential Monthly checkout | 400 credits applied, `subscription_status = 'active'` | `profiles` + `credit_transactions` | ⬜ | Phase C |
| Essential Yearly checkout | 400 credits + 100 welcome bonus (500 total) | `profiles.welcome_bonus_credits_granted = true` | ⬜ | Phase C |
| Pro Monthly checkout | 650 credits applied | `credit_transactions` | ⬜ | Phase C |
| Pro Yearly checkout | 650 credits + 200 welcome bonus (850 total) | `profiles.welcome_bonus_credits_granted = true` | ⬜ | Phase C |
| Elite Monthly checkout | 1250 credits applied | `credit_transactions` | ⬜ | Phase C |
| Elite Yearly checkout | 1250 credits + 400 welcome bonus (1650 total) | `profiles.welcome_bonus_credits_granted = true` | ⬜ | Phase C |
| Boost S | +80 credits additive (does not reset subscription credits) | `credit_transactions` type = boost | ⬜ | Phase C |
| Boost XL | +650 credits additive | `credit_transactions` type = boost | ⬜ | Phase C |
| Renewal simulation (re-send `subscription_payment_success`) | 0 welcome bonus (already granted) | `profiles.welcome_bonus_credits_granted` stays true | ⬜ | Phase C |
| Duplicate webhook (send same event twice) | Credits applied only once | `credit_transactions` — only 1 row | ⬜ | Phase C |
| Image enhance → credits deducted | `-1` credit per enhance | `profiles.credits` decremented | ⬜ | Phase C |
| SSE failure → auto-refund | Refund ≤ 20 credits applied | `credit_transactions` type = refund | ⬜ | Phase C |

---

## PHASE F — Safety / Abuse / Cost-Control

| Task | Where to do it | Expected result | Proof to capture | Status | Blocker |
|------|---------------|----------------|-----------------|--------|---------|
| Google AI Studio billing alert | AI Studio → Billing → Budget alerts | Alert at €50/day cap | Screenshot of alert config | ✅ DONE (€50/mo cap) | — |
| Replicate billing alert | Replicate → Account → Billing | Alert at €50/day cap | Screenshot of alert config | ⚠️ PREPAID GUARD | No native alert; prepaid balance guard |
| FAL billing alert (if active) | FAL dashboard → Billing | Alert at €30/day cap | Screenshot of alert config | ⚠️ PREPAID GUARD | No native alert; prepaid balance guard |
| Sentry project DSN set in Edge Functions | Supabase → Secrets → `SENTRY_DSN` | DSN present | Screenshot of secret | ✅ DONE | — |
| Sentry test event received | Sentry project → Issues | At least 1 test event | Screenshot of Sentry issue | ⬜ | Phase C |
| Turnstile live test | Sign-up page on live site | Turnstile widget renders + passes | Browser screenshot | ⬜ | Phase C |
| Account deletion E2E | Sign in as test user → delete account | Profile + storage + characters deleted | Supabase table check (user row gone) | ⬜ | Phase C |
| pg_cron monthly credit sync verified | `SELECT jobname, schedule FROM cron.job;` | Job `glowrate-monthly-credit-sync` active | Screenshot of query result | ✅ DONE | — |
| pg_cron daily data purge verified | `SELECT jobname, schedule FROM cron.job;` | Job `daily-data-purge` active | Screenshot of query result | ✅ DONE | — |
| Refund/chargeback support path confirmed | Users directed to `support@glowrate.io` | Check BillingPage copy in live site | Browser screenshot | ⬜ | Phase C |
| LemonSqueezy customer portal | LS dashboard → Customer portal URL noted | URL format: `https://[slug].lemonsqueezy.com/billing` | Paste URL: ______ | ⬜ | LS account |

---

## PHASE G — Closed Soft Launch Checklist

> Run 24h minimum before any public traffic. Only invite 3–5 trusted contacts.

| Check | Expected result | How to verify | Status |
|-------|----------------|--------------|--------|
| 3–5 testers invited | Each can sign up + upload photo | Direct invitation | ⬜ |
| At least 1 paid checkout per tester | Payment processed, credits applied | LS event log + Supabase profiles | ⬜ |
| Image enhancement working | Photo enhanced successfully | Tester feedback + Supabase logs | ⬜ |
| No P0 errors in 24h | 0 critical errors | Sentry → Issues (24h window) | ⬜ |
| No double-crediting incidents | No duplicate credit_transactions | Supabase → credit_transactions table | ⬜ |
| AI cost within expected range | Daily spend < 2× projection | AI provider dashboards | ⬜ |
| Support email reachable | Reply from `support@glowrate.io` within 1h | Send test support request | ⬜ |
| LemonSqueezy webhook events healthy | All events processed, 0 failures in LS log | LS Dashboard → Webhook log | ⬜ |
| 24h monitoring window complete | Clock started: ______ / Ends: ______ | Timestamp | ⬜ |
| **GO / NO-GO decision** | All ✅ above = GO | Founder judgment | ⬜ |

---

## Stale Reference Log (do not act on these)

| Reference | Where found | Why stale | Authoritative source |
|-----------|------------|-----------|---------------------|
| "9 variants" | Old runbooks, pre-June audits | Upgraded to 11 (3mo + 3yr + 5 boost) | Section 20 of ULTIMATE_PRE_LAUNCH_PLAN |
| Stripe / RevenueCat / App Store | Historical docs pre-June | Replaced by LemonSqueezy / web-only | ULTIMATE_PRE_LAUNCH_PLAN Section 3 |
| `glowrate.app` domain | Old audits (2026-05-xx) | Replaced by `glowrate.io` | index.html, canonical |
| `noreply@glowrate.app` / `hello@glowrate.app` | AUDIT_ADMIN_PURCHASE_SIMULATION_2026-05-03.md | Old domain + old mailbox model | Mailbox routing table above |
| Essential Yearly = €99.99 | Old runbook draft | Corrected to €107.88 | ULTIMATE_PRE_LAUNCH_PLAN Section 20 |
| 4 mailboxes (support/privacy/hello + 1 admin) | Draft docs | Replaced by 5-mailbox model | Mailbox routing table above |

Evidences done (by founder) :

Supabase migrations 20260618001–005 ✅
Proof: screenshot du tableau avec tous les OK

pg_cron monthly credit sync ✅
Proof: screenshot cron.job montrant active=true

daily-data-purge preview ✅
Proof: screenshot success / no row returned

Turnstile ✅
Proof: widget créé + VITE_TURNSTILE_SITE_KEY + TURNSTILE_SECRET_KEY

Sentry project created ✅
VITE_SENTRY_DSN added to Cloudflare Pages ✅
SENTRY_DSN added to Supabase Edge Function Secrets ✅
SENTRY_ENVIRONMENT=production added ✅
Proof: screenshots captured

Google AI Studio / Gemini billing guard ✅
Monthly spend cap set to €50 for soft launch
Proof: screenshot captured

Replicate:

No native spending alert available in current dashboard.
Billing is controlled through prepaid credits / available balance.
Auto-reload disabled or unavailable.
Soft launch mitigation: keep prepaid balance intentionally low and monitor usage manually.
Proof captured: Replicate Billing / Credits screenshot.

FAL:

No native spending alert available in current dashboard.
Billing is controlled through prepaid credits / available balance.
Auto-reload disabled or unavailable.
Soft launch mitigation: keep prepaid balance intentionally low and monitor usage manually.
Proof captured: FAL Billing / Credits screenshot.

App-side protection remains active:

AI daily budget guard / kill-switch remains the primary in-app protection.
Founder manually reviews provider usage during closed soft launch.

Billing alert native: unavailable
Cost guard: prepaid balance + no auto-reload + low credit + app daily budget guard
Status: acceptable for soft launch ✅

---

## PHASE B-LS COMPLETION — 2026-06-19

LemonSqueezy store created ✅
- Product 1: GlowRate Subscription — base price = Essential Monthly (€9.99/mo)
- Product 2: GlowRate Credit Boosters — base price = Boost S (€2.99 one-time)

All 11 variant IDs captured ✅
All 13 LemonSqueezy Supabase secrets configured ✅
Webhook created ✅
Webhook secret captured ✅

**Note on base/default variants:** Essential Monthly being the "base" of Product 1 and Boost S being the "base" of Product 2 is a LemonSqueezy dashboard concept only. The code never routes through the default variant — it uses `/checkout/buy/{variantId}` with the exact variant ID for each SKU. The webhook handler maps `variant_id` (from LS events) to SKUs using the env secrets. This setup is fully correct.

**Secret name verification:** All 13 secret names match the code exactly — verified against `supabase/functions/_shared/lemonsqueezyClient.ts` and `supabase/functions/lemonsqueezy-webhook/index.ts`.

---

## Edge Function Redeploy — Ready to execute when authorized

**Situation:** Secrets are injected at runtime in Supabase Edge Functions — no redeploy needed for secrets to activate. The currently deployed functions will read the new LS secrets on their next invocation. However, a redeploy is recommended before payment E2E to confirm the functions are running the latest code.

**Minimum redeploy (LS functions only):**
```bash
supabase functions deploy --no-verify-jwt create-checkout lemonsqueezy-webhook
```

**Full redeploy (recommended — matches runbook):**
```bash
supabase functions deploy --no-verify-jwt analyze-image enhance-image create-checkout lemonsqueezy-webhook
```

**When to run this:** After git push (CI auto-deploys on push, making this redundant). If you want to redeploy before the push, run the minimum command above. This is safe to run anytime — it is non-destructive.

**Do NOT run this until:** current `tsc` and `build` pass (both confirmed ✅ as of 2026-06-19).

---

## Security Analysis — 2026-06-19 (Claude Code audit)

### S1-C — Promo Code Server-Side Rate Limit

**Status: ⚠️ PARTIAL — acceptable for soft launch, must fix before public launch**

What exists:
- Route `/promos` is `<ProtectedRoute>` — only authenticated users can reach it
- `redeem_promo_code_atomic()` RPC has: `CODE_NOT_FOUND`, `CODE_EXPIRED`, `CODE_MAX_USES`, `ALREADY_USED` (per-user dedup via `promo_code_usages` table) — all server-side
- Atomic with `SELECT FOR UPDATE` — race-condition safe

What is missing:
- Server-side attempt rate limit — the 5-attempt/5-min limit is localStorage-only
- A determined authenticated user can clear localStorage and try unlimited code guesses

Risk level for soft launch (3–5 trusted testers): **LOW** — testers are trusted, promo codes are complex strings
Risk level for public launch: **MODERATE** — brute-force guessing of codes becomes feasible

Action before public launch: add server-side rate limit via Supabase `pg_ratelimit` or a `promo_attempts` DB table tracking (user_id, window_start, count).

### E1-1 — Admin RPC Fail-Closed

**Status: ✅ SAFE**

`Admin.tsx checkAdmin()` calls `has_role` RPC. On any error (line 63–66): `catch` → `console.error` → `navigate("/")`. On `!data` (not admin): toast + `navigate("/")`. On loading: `if (!isAdmin) return null` — no flash of admin UI. Admin UI is never rendered on failure path.

### E1-4 — `.env` Git History

**Status: ✅ CLEAN — no rotation needed**

All commits touching `.env` checked (11 commits):
- Only ever contained: `VITE_SUPABASE_PROJECT_ID`, `VITE_SUPABASE_PUBLISHABLE_KEY` (anon JWT, `role: anon`), `VITE_SUPABASE_URL`
- One commit (`40ea20fb`) also contained `REPLICATE_NANO_BANANA_VERSION` (a model version hash, not a secret)
- `git log -S "SERVICE_ROLE|GEMINI_API_KEY|REPLICATE_API_TOKEN|FAL_API_KEY" -- .env` returned **zero results**
- Old project IDs (`ckqnnzdwjujgiotknmsg`, `ebinwihfwaleyhifoocz`) are stale/abandoned projects — anon keys for abandoned projects are harmless
- Anon keys are intentionally public (present in every user's browser bundle by Supabase design)

### E1-5 — `system_flags` Anon Read Exposure

**Status: ✅ SAFE**

Migration `20260502_p0_launch_fixes.sql` enables RLS on `system_flags`. Only policy: `"Admin can manage system flags"` (FOR ALL, requires admin role). No anon SELECT policy. Backend reads via `adminBudget` (service_role client in edge function). Frontend never reads `system_flags` directly.

### FAL_KEY vs FAL_API_KEY Name Discrepancy

**Status: ⚠️ DOC FIX NEEDED**

The runbook (`CURRENT_WEB_PRELAUNCH_RUNBOOK_2026-06-18.md` line 80) and Evidence Log B5 table say `FAL_KEY`. The actual code (`supabase/functions/_shared/modelAdapters/falAdapter.ts`) reads `Deno.env.get('FAL_API_KEY')`. When setting the Supabase secret, use `FAL_API_KEY`, not `FAL_KEY` — otherwise FAL will silently fail.

---

## Pre-Push Safety Checks — 2026-06-19

| Check | Command | Result | Status |
|-------|---------|--------|--------|
| TypeScript | `node_modules/.bin/tsc --noEmit` | Exit 0, zero errors | ✅ PASS |
| Production build | `npm run build` | Success in 13.38s (chunk size warning advisory only — not a blocker) | ✅ PASS |
| Whitespace check | `git diff --check` | Exit 0 | ✅ PASS |

**Files NOT to stage:**
- `.claude/settings.local.json` — local IDE config, never commit
- `instructions.txt` — session working doc (trailing whitespace from diff content)
- `package.json` / `package-lock.json` — only stage if intentionally changed this session

**Safe to stage and commit:**
- `docs/launch/ULTIMATE_PRE_LAUNCH_PLAN_UPDATED_2026-06-18.md` — mailbox + price updates
- `docs/launch/CURRENT_WEB_PRELAUNCH_RUNBOOK_2026-06-18.md` — price + mailbox fixes
- `docs/launch/EvidenceLog/FOUNDER_DASHBOARD_EVIDENCE_LOG.md` — this file (status updates)
- `docs/audits/MASTER_RECONCILIATION_REPORT_2026-06-18.md` — untracked, new audit file
- `docs/audits/POST_COMPLIANCE_SPRINT1_LEGAL_AUTH_2026-06-18.md` — untracked
- `docs/audits/POST_RESOLUTION_VERIFICATION_SPRINT1_LEGAL_AUTH_2026-06-18.md` — untracked
- `docs/audits/PRE_COMPLIANCE_SPRINT1_LEGAL_AUTH_2026-06-18.md` — untracked
- `docs/audits/SESSION_CLOSURE_REPORT_2026-06-18.md` — untracked