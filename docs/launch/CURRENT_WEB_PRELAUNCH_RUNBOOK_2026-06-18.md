# GlowRate — Web/PWA Pre-Launch Runbook
> Version: 2026-06-18 | Target: glowrate.io | Hosting: Cloudflare Pages | Payment: LemonSqueezy

---

## Phase 1 — Code & Repo (Claude Code / founder)

### Step 1.1 — Final closure commit
- [ ] All `.app` → `.io` domain patches applied (corsHeaders, App.tsx, create-checkout, emailTemplates, notify-webhook, send-reengagement, config.toml, index.html, legal docs, translations)
- [ ] Billing UI: "Secure web billing" replaces App Store / Google Play wording
- [ ] Plans.tsx: Essential Yearly = €107.88 (price lock — confirmed 2026-06-18)
- [ ] Terms 4.2: 12 starter credits (not 50 or 10), LemonSqueezy (not Stripe)
- [ ] Terms 4.4: credit restoration policy, no broad automatic cash refund promise
- [ ] Terms 4.5: starter / subscription / boost distinction (no 24-month blanket claim)
- [ ] Migration `20260618002_sprint2_credits_default_12.sql` created
- [ ] Sprint 1 consent migration `20260618001_sprint1_legal_auth_consent.sql` committed
- [ ] App name: GlowRate everywhere public-facing (index.html, manifest, route titles, InstallPWA, useShare)
- [ ] manifest.json `background_color: #FFFFFF` (was #0F172A dark)
- [ ] `tsc --noEmit` → 0 errors
- [ ] `npm run build` → success
- [ ] `git diff --check` → clean
- [ ] `git add [specific files]` (never `git add .` or add `.claude/settings.local.json`, `package.json`, `package-lock.json` unless explicitly changed)
- [ ] `git commit` + `git push` → triggers Cloudflare Pages auto-deploy

---

## Phase 2 — Infrastructure Setup (founder, manual dashboard actions)

### Step 2.1 — Cloudflare Pages domain
- [ ] In Cloudflare Pages dashboard: add custom domain `glowrate.io`
- [ ] Add `www.glowrate.io` CNAME redirect → `glowrate.io`
- [ ] Confirm SSL certificate issued (auto via Cloudflare)
- [ ] Test: `https://glowrate.io` loads app ✅

### Step 2.2 — Supabase Auth URL Configuration
**Dashboard: Supabase → Authentication → URL Configuration**
- [ ] Site URL: `https://glowrate.io`
- [ ] Redirect URLs (add all):
  - `https://glowrate.io/**`
  - `https://glow-up-genius-73-8783c7eb.pages.dev/**`
  - `http://localhost:5173/**`
- [ ] Save

### Step 2.3 — Supabase database migrations
- [ ] Apply `20260618001_sprint1_legal_auth_consent.sql` (consent columns + trigger)
- [ ] Apply `20260618002_sprint2_credits_default_12.sql` (starter credits → 12)
- [ ] Verify: new signups get 12 credits (SELECT credits FROM profiles ORDER BY created_at DESC LIMIT 5)
- [ ] Verify: no freemium accounts still at 10 (SELECT COUNT(*) FROM profiles WHERE subscription_status = 'freemium' AND credits = 10)

### Step 2.4 — Supabase Edge Function secrets
**Dashboard: Supabase → Edge Functions → Secrets**

Required secrets for full launch:
```
GEMINI_API_KEY           → Google AI Studio
REPLICATE_API_TOKEN      → Replicate dashboard
RESEND_API_KEY           → Resend dashboard (for transactional emails)
RESEND_FROM              → support@glowrate.io
SUPABASE_URL             → auto (already set)
SUPABASE_SERVICE_ROLE_KEY → auto (already set)
LEMONSQUEEZY_WEBHOOK_SECRET
LEMONSQUEEZY_STORE_SLUG
LEMONSQUEEZY_VARIANT_ESSENTIAL_MONTHLY
LEMONSQUEEZY_VARIANT_ESSENTIAL_YEARLY
LEMONSQUEEZY_VARIANT_PRO_MONTHLY
LEMONSQUEEZY_VARIANT_PRO_YEARLY
LEMONSQUEEZY_VARIANT_ELITE_MONTHLY
LEMONSQUEEZY_VARIANT_ELITE_YEARLY
LEMONSQUEEZY_VARIANT_BOOST_S
LEMONSQUEEZY_VARIANT_BOOST_M
LEMONSQUEEZY_VARIANT_BOOST_L
LEMONSQUEEZY_VARIANT_BOOST_XL
LEMONSQUEEZY_VARIANT_BOOST_XXL
TURNSTILE_SECRET_KEY     → Cloudflare Turnstile dashboard
APP_URL                  → https://glowrate.io
```

Optional (FAL AI):
```
FAL_KEY                  → FAL dashboard
```

Deploy edge functions after secrets are set:
```bash
supabase functions deploy --no-verify-jwt analyze-image enhance-image create-checkout lemonsqueezy-webhook
```

### Step 2.5 — LemonSqueezy product setup
**Dashboard: app.lemonsqueezy.com**
- [ ] Create Store (Store Slug = value for `LEMONSQUEEZY_STORE_SLUG`)
- [ ] Create products and variants (11 total — 3 monthly + 3 yearly + 5 boost):
  | SKU | Name | Price |
  |-----|------|-------|
  | `essential_monthly` | Essential Monthly | €9.99/mo |
  | `essential_yearly` | Essential Yearly | €107.88/yr |
  | `pro_monthly` | Pro Monthly | €15.99/mo |
  | `pro_yearly` | Pro Yearly | €179.88/yr |
  | `elite_monthly` | Elite Monthly | €29.99/mo |
  | `elite_yearly` | Elite Yearly | €347.88/yr |
  | `boost_s` | Boost S | €2.99 |
  | `boost_m` | Boost M | €5.99 |
  | `boost_l` | Boost L | €9.99 |
  | `boost_xl` | Boost XL | €15.99 |
  | `boost_xxl` | Boost XXL | €27.99 |
- [ ] Copy each Variant ID to corresponding `LEMONSQUEEZY_VARIANT_*` secret
- [ ] Configure webhook: `https://[project-ref].supabase.co/functions/v1/lemonsqueezy-webhook`
  - Events: `order_created`, `order_refunded`, `subscription_created`, `subscription_updated`, `subscription_cancelled`, `subscription_expired`, `subscription_payment_success`, `subscription_payment_failed`, `subscription_payment_recovered`
  - Copy signing secret to `LEMONSQUEEZY_WEBHOOK_SECRET`

### Step 2.6 — Cloudflare Turnstile
**Dashboard: Cloudflare → Turnstile**
- [ ] Create site for `glowrate.io`
- [ ] Copy Site Key → Cloudflare Pages env var: `VITE_TURNSTILE_SITE_KEY`
- [ ] Copy Secret Key → Supabase secret: `TURNSTILE_SECRET_KEY`
- [ ] Soft-fail mode already implemented (no key = widget hidden, signup proceeds)

### Step 2.7 — Cloudflare Pages env vars
**Dashboard: Cloudflare → Pages → glow-up-genius-73-8783c7eb → Settings → Environment Variables**
- [ ] `VITE_TURNSTILE_SITE_KEY` = [from step 2.6]
- [ ] Trigger a new build after adding env vars

### Step 2.8 — Resend / email setup
**Dashboard: resend.com**
- [ ] Add domain `glowrate.io`
- [ ] Configure SPF / DKIM DNS records at Cloudflare / Spacemail
- [ ] Set `RESEND_FROM = support@glowrate.io` in Supabase secrets
- [ ] Test: send a transactional email from `support@glowrate.io`

### Step 2.9 — AI provider billing alerts
- [ ] Google AI Studio → billing alert at €50/day
- [ ] Replicate → webhook or email alert at €50/day
- [ ] FAL (if active) → billing alert at €30/day
- [ ] Daily budget guard already in enhance-image (`max_daily_spend_eur` in `system_flags`, default €30)

### Step 2.10 — pg_cron verification
Run in Supabase SQL editor:
```sql
SELECT jobid, jobname, schedule, active FROM cron.job ORDER BY jobid;
```
Expected:
- `jobid=2` `daily-data-purge` `0 4 * * *` `active=true`
- `jobid=3` `glowrate-monthly-credit-sync` `5 0 1 * *` `active=true`

---

## Phase 3 — Build, Deploy & E2E Tests (founder)

### Step 3.1 — Final build
```bash
npm run build
# Confirm: no build errors, no TypeScript errors
```

### Step 3.2 — Deploy
```bash
git push origin main
# Cloudflare Pages auto-deploys on push
```
- [ ] Confirm Cloudflare build completes ✅
- [ ] Confirm `https://glowrate.io` shows GlowRate (not old domain)

### Step 3.3 — Runtime E2E tests (manual)

**Auth flow:**
- [ ] Sign up with age < 16 → blocked
- [ ] Sign up with age ≥ 16, no ToS checkbox → blocked
- [ ] Sign up with age ≥ 16, ToS checked, marketing unchecked → success, 12 credits
- [ ] Sign up with all fields → check profiles table: consent columns populated

**Enhancement flow:**
- [ ] Upload photo → analyze → enhance → result page shows correctly
- [ ] Credits deducted correctly

**Billing flow:**
- [ ] Plans page: Essential Yearly shows €107.88
- [ ] Billing page: shows "Secure web billing" (no App Store / Google Play)
- [ ] Checkout: redirects to LemonSqueezy
- [ ] Test purchase with LemonSqueezy sandbox account
- [ ] Webhook: subscription_created → credits updated in profile

**Re-engagement:**
- [ ] Verify `send-reengagement` cron is NOT in production (disabled by migration `20260604001_p0_disable_reengagement_crons.sql`)

---

## Phase 4 — Mail Deliverability (founder)

- [ ] Send test email from `support@glowrate.io` via Resend
- [ ] Check DMARC report landing at `admin@glowrate.io`
- [ ] Verify SPF/DKIM pass in email headers
- [ ] Test Spacemail mailboxes: reply to a test email at `hello@`, `support@`, `privacy@`, `admin@`, `newsletter@`

---

## LemonSqueezy Readiness Status (as of 2026-06-18)

**Status: PARTIAL**

| Item | Status |
|------|--------|
| Backend webhook (`lemonsqueezy-webhook`) | ✅ Implemented |
| `create-checkout` edge function | ✅ Implemented |
| Product/variant IDs in Supabase secrets | ⚠️ Not configured yet |
| LemonSqueezy store created | ⚠️ Not confirmed |
| Billing UI: web-first (no App Store/Google Play) | ✅ Patched this session |
| Plans.tsx Essential Yearly €99.99 | ✅ Patched this session |
| Checkout redirect URLs → glowrate.io | ✅ Patched this session |

**Blocker:** LemonSqueezy store + variant IDs must be set in Supabase secrets before live payments work. The UI is ready. The code is ready. Secrets are not yet configured.

---

## Stop Conditions (do not proceed if)

- [ ] `tsc --noEmit` returns errors
- [ ] `npm run build` fails
- [ ] `git diff --check` shows whitespace errors
- [ ] LemonSqueezy variant IDs not configured (checkout will silently fail)
- [ ] `TURNSTILE_SECRET_KEY` not set (Turnstile validation returns 500)
- [ ] `RESEND_API_KEY` not set (no transactional emails)

---

## Daily Cost/Liability Tracking (future — not launch-blocking)

See `docs/ops/MAIL_SUPPORT_ROUTING_AND_TEMPLATES_2026-06-18.md` section 6 for credit-liability tracking requirements.

Separate future task: build daily dashboard distinguishing freemium starter, subscription, and boost credit liability vs. provider cost already incurred.
