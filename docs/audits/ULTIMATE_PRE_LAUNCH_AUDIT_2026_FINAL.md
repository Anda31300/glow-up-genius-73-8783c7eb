# ULTIMATE PRE-LAUNCH AUDIT — GLOWRATE

**Date:** 2026-06-10
**Auditor:** Claude (Lead Architect / Security / GDPR / Cost / Launch-Ops composite role)
**Mode:** 🔒 READ-ONLY — no code changed, no commit, no deploy, no push
**Scope:** Full pre-launch readiness — web/PWA-first launch hypothesis (per founder directive)
**Baseline:** `docs/audits/AUDIT_PRE_LAUNCH_2026-06-03_EN.md` + all 30+ follow-up docs through 2026-06-09
**Methodology:** 7 parallel read-only investigation agents (baseline ingestion, backend security, frontend gating, payments, GDPR, working-tree forensics, desktop layout) + main-thread cross-verification of every critical claim against actual code (file:line). Token-Shield discipline (grep → range reads) on god-modules.

> **Honesty mandate (founder directive):** This report optimizes for *launch survival*, not for making the project look ready. Anything not verified from code is marked UNCLEAR. Several items the prior docs marked "RESOLVED" did **not** survive code verification — they are flagged as `MARKED COMPLETE BUT NOT CONFIRMED`.

---

## TABLE OF CONTENTS

1. [Executive Summary](#1-executive-summary)
2. [Methodology](#2-methodology)
3. [Baseline Audit Follow-Up (06-03 items)](#3-baseline-audit-follow-up)
4. [What Has Been Completed Since 2026-06-03](#4-what-has-been-completed-since-2026-06-03)
5. [What Was Missed by Previous Audits](#5-what-was-missed-by-previous-audits)
6. [New Risks Introduced Since the Last Audit](#6-new-risks-introduced-since-the-last-audit)
7. [Security Audit](#7-security-audit)
8. [Legal / Privacy / GDPR Audit](#8-legal--privacy--gdpr-audit)
9. [Financial / AI Cost Risk Audit](#9-financial--ai-cost-risk-audit)
10. [Product / Trust / UX Launch Audit](#10-product--trust--ux-launch-audit)
11. [Technical Debt & Hidden Deconstruction Risk](#11-technical-debt--hidden-deconstruction-risk)
12. [Questions for Founder](#12-questions-for-founder)
13. [Recommendations by Strength](#13-recommendations-by-strength)
14. [Final Ordered Launch Checklist](#14-final-ordered-launch-checklist)
15. [Launch Decision](#15-launch-decision)
16. [Desktop Web App Optimization Plan](#16-desktop-web-app-optimization-plan)

---

## 1. Executive Summary

**Overall launch readiness (web/PWA-first): `CONDITIONAL LAUNCH POSSIBLE AFTER P0 FIXES`.**

The **backend security foundation is genuinely strong** — this is the single best part of the product. Auth gates, atomic credit deduction, column-level RLS lockdown, webhook signature verification, and server-side plan enforcement are all confirmed in code. The prior team's hardening work (V1 privilege-escalation fix, `lock_profiles_columns`, `deduct_credits_atomic`) is real and verified.

However, the product is **not launch-ready today**, for reasons that are mostly **legal, financial-integrity, and trust** rather than security:

| Danger axis | Biggest single danger | Severity |
|---|---|---|
| **Hidden danger** | Landing page depends on **untracked files** + **unapproved copy/logo/color**; the committed HEAD and the working tree disagree about what the product even looks like | P0 |
| **Legal danger** | **No age gate** at signup (GDPR Art. 8) while collecting face photos + biometric-adjacent markers; **Schrems II DPIA** absent for US image processing | P0 / P1 |
| **Security danger** | No data-breach/privilege-escalation exploit confirmed — core is genuinely strong (proven in §19). Residual is **abuse/cost-control**, not data security: RevenueCat webhook lacks idempotency, promo brute-force client-side, credit deduction lacks idempotency, character endpoints lack rate limits, one telegram `notify` path is unauthenticated | P1 |
| **Financial danger** | Monthly credit-reset **does exist** (`sync_monthly_credits` + conditional cron, migration `20260502004`) — corrected below. It only runs **if `pg_cron` is enabled in prod** (unconfirmed). Same dependency as GDPR deletion. Plus a real price inconsistency across pages | P0 (verify pg_cron) / P1 (price) |
| **Product / trust danger** | Homepage shows **hardcoded "10K+ Enhanced Photos"** and **mock before/after scores** (6.2→8.4) presented as real results, on images of **unverified provenance**; internal desktop pages look like a **phone app stretched** to 1920px (avg 5.3/10) while the homepage is 8/10 | P0 / P1 |

**Launch recommendation:** Do **not** launch from the current working tree. The web/PWA launch is achievable within a short, well-scoped P0 sprint (legal age gate, credit-reset verification, retention/deletion verification, trust-claim cleanup, working-tree hygiene). The app-store/IAP path is **out of scope for this launch** and remains blocked (RevenueCat SDK + Capacitor absent) — that is acceptable per the web-first hypothesis.

- **P0 (Launch Blockers): 6** (was 7 — see Addendum; monthly-reset merged into the pg_cron task after founder confirmation). *§17/§18 add **no** new launch-day P0.*
- **P1 (Must fix before paid scale): 14** (9 original + 1 storage-orphan [P1 #10] + 3 from §17 + **1 from §20** — payment-resilience pack: written AUP pre-approval + dormant backup processor + cash buffer/chargeback hygiene). *§19 added no new P1: its one candidate — "analyze-image has no rate limit" — was a sweep-agent false alarm, verified and retracted (it is limited 5/min, `analyze-image:1336`).*
- **P2 (Before scale): 15** (8 original + 4 from §17/§18 + **3 from §19** — telegram `notify` JWT check, generate/manage-character rate limits, credit-deduction idempotency + DEFINER `search_path` audit)

> **Addenda (2026-06-10):** §17 — *Final AI Model, Cost & Scaling Strategy* (incl. founder change: **drop `banana-pro`/FLUX 2 MAX → "Nano Banana 2" @ 10 credits/image**); §18 — *Future Failure Projection (6/12/24 mo)* + acquisition due-diligence lens. Headline economic finding: **the 10-credit Nano Banana 2 price is sound on clean runs (~62% margin), but the uncapped, unbilled retouch cascade can push every tier margin-negative under adversarial use** — fix by capping the cascade and recalibrating the (under-counted, global-only) budget guard, not by raising prices.

---

## ⭐ ADDENDUM — Founder Decisions Resolved (2026-06-10)

The founder answered the §12 blocking questions. This addendum overrides any earlier statement it contradicts; the body sections below are left intact for traceability.

| Q | Answer | Effect on audit |
|---|---|---|
| **Q1 — Credit model** | Subscription credits are **non-cumulative**; only **boost credits** carry over. On expiry → freemium, the user keeps **only unfinished boost credits**, loses subscription credits. | ✅ **CONFIRMED IN CODE.** `rc-webhook` EXPIRATION (`index.ts:276-303`) sets subscription `credits:0` but leaves `boost_credits` untouched; refund-cancellation same. Monthly refill is `credits = GREATEST(credits, allocation)` (never stacks). **My earlier "no monthly reset" finding (M1) was WRONG — corrected below.** |
| **Q2 — pg_cron** | Enabled (v1.6.4, confirmed 2026-06-10). | ⚠️ **Extension on ≠ jobs registered.** Monthly-sync schedule is guarded (`20260502004`) — exists only if pg_cron was on at migration time. GDPR purge schedule is **commented out on purpose** (`20260505004` lines 277-292) → **not running** until activated by hand after a dry-run. Verify with `SELECT * FROM cron.job;`. Remains **P0 #1** (register both jobs). |
| **Q3 — Showcase images** | Current images are **AI-generated/owned**; founder will **replace them with new cleaner ones built from royalty-free stock**. | P0 #6 reframed: swap assets + keep a license record. Legal risk lowered (no real third-party faces). |
| **Q4 — "10K+ Enhanced Photos"** | **Real** — thousands of team generations. | Resolved. Keep the claim; ensure the displayed number never exceeds the genuine count. |
| **Q5 — Brand** | **Approved** — coral, new H1 "Your photos, but better.", asset logo. | P0 #5 sign-off granted; only mechanical repo hygiene remains. |
| **Q6 — Pricing** | Monthly confirmed **9.99 / 15.99 / 29.99**. Yearly = **discount + bonus credits**, savings-framed (**no "free"/trial wording on web**), with the **monthly-equivalent shown large** and the yearly total small. | Canonical pricing locked below. |

### 🔧 Correction to Finding M1 (was flagged P0 "missing")

The monthly credit reset is **NOT missing**. `supabase/migrations/20260502004_p1_monthly_credit_sync.sql` defines `sync_monthly_credits()` and schedules it (`cron.schedule('glowrate-monthly-credit-sync','5 0 1 * *', …)`) — **but only `IF` the `cron` schema exists**, i.e. it silently no-ops unless `pg_cron` is enabled. So the code is correct; the only open risk is **pg_cron enablement in prod** (now part of P0 #1). My original grep missed it. Net effect: **P0 count 7 → 6.**
*Residual (P2): the migration back-fills allocations as Pro 600 / Elite 1200, while the webhook's `creditsForTier` uses Pro 650 / Elite 1250 — unify these numbers.*

### 🆕 New finding (from reading the retention migration) — P1

`purge_expired_history()` (`20260505004`) deletes rows from the `history` table only — it **does not remove the underlying image files from Storage buckets**. After a scheduled purge, the DB reference is gone but originals/enhanced images can linger in storage (the *account-deletion* function purges storage; this *retention* path does not). For true GDPR erasure of image content, storage cleanup must be added to the purge path. **Not a launch blocker, but a genuine completeness gap — now P1 #10.** Also: the GDPR purge cron is shipped **commented-out by design** (must be activated manually after `preview_expired_history()` review).

### 🛠️ P0 #1 — Runbook (exact SQL, paste in Supabase → SQL Editor, in order)

pg_cron is enabled (v1.6.4) but the jobs still need registering. Run these top-to-bottom:

```sql
-- STEP 1 — see what's scheduled right now
SELECT jobid, jobname, schedule, active, command
FROM cron.job ORDER BY jobname;
-- (daily-data-purge will be absent — that's expected)

-- STEP 2 — register the monthly credit refill if missing, then test it
SELECT cron.schedule('glowrate-monthly-credit-sync', '5 0 1 * *',
                     $$SELECT public.sync_monthly_credits()$$)
WHERE NOT EXISTS (SELECT 1 FROM cron.job
                  WHERE jobname = 'glowrate-monthly-credit-sync');
SELECT * FROM public.sync_monthly_credits();   -- returns updated/skipped = proof it works

-- STEP 3A — GDPR purge: DRY-RUN first (deletes nothing, just shows what would go)
SELECT * FROM public.preview_expired_history();

-- STEP 3B — ONLY if the preview looks right: schedule the daily 04:00 UTC purge
SELECT cron.schedule('daily-data-purge', '0 4 * * *',
                     $$SELECT public.run_scheduled_purge()$$)
WHERE NOT EXISTS (SELECT 1 FROM cron.job
                  WHERE jobname = 'daily-data-purge');
```

**Done criteria:** `cron.job` lists both `glowrate-monthly-credit-sync` and `daily-data-purge`; STEP 2's test returns a row. **Caution:** STEP 3B activates real deletion — never run it before reviewing STEP 3A's output.

### 💶 Canonical pricing (locked 2026-06-10)

Monthly stays the headline on monthly billing; on **yearly** billing the **big number is the monthly-equivalent**, the yearly total + savings + bonus go small underneath.

| Plan | Monthly | Yearly total | Yearly shown as (big) | Small line | Bonus |
|---|---|---|---|---|---|
| Essential | €9.99 | **€99.99/yr** (was €119.99) | **€8.33/mo** | ~~€119.88~~ · billed €99.99/year · save €20 (−17%) | +200 cr |
| Pro | €15.99 | **€155.99/yr** (keep) | **€12.99/mo** | ~~€191.88~~ · billed €155.99/year · save €36 (−19%) | +400 cr |
| Elite | €29.99 | **€289.99/yr** (keep) | **€24.17/mo** | ~~€359.88~~ · billed €289.99/year · save €70 (−19%) | +600 cr |

**Required code fixes to reach this state (P1 #1):** (a) Essential yearly €119.99 → **€99.99**; (b) `FreemiumPaywallDialog.tsx` — Elite **€27.99 → €29.99** and replace its "no yearly discount" model with the savings model above; (c) yearly cards render monthly-equivalent large + strikethrough + "Save €X" badge + bonus credits; (d) remove the web `hasTrial` flag (trials were store-only, deferred).

---

## 2. Methodology

**Docs inspected (read or skimmed):** `MASTER_MISSION_PROTOCOL.md` (full), `AUDIT_PRE_LAUNCH_2026-06-03_EN.md` (baseline, ~2900 lines), `VERIFICATION_PRE_LAUNCH_RETROACTIVE/FINAL`, `VERIFICATION_P0_P1_2026-06-04`, `VERIFICATION_TELEGRAM_GENERATION_TEST`, `WEB_PWA_PRE_LAUNCH_MASTER_PLAN_2026-06-06_EN` (64KB), all Sprint 1A/1B/1D/1E/1F/2/2A PRE+POST-compliance docs, `AUDIT_SPRINT1B_DESKTOP_REGRESSION`, `AUDIT_HOMEPAGE_REDESIGN_2026-06-08`, `AUDIT_HERO_SHOWCASE_2026-06-09`, `AUDIT_RGPD_LEGAL_2026-04-26`, `VERIFICATION_RGPD_DATA_CONTROL_2026-05-05`, `VERIFICATION_CRON_DATA_RETENTION_2026-05-05`.

**Code areas verified from source (file:line):** All 23 edge functions in `supabase/functions/`; credit/RLS/cron migrations in `supabase/migrations/`; frontend routing/guards (`App.tsx`), `Auth.tsx`, `Profile.tsx`, `CharactersPage.tsx`, `Plans.tsx`, `Upload.tsx`, `History.tsx`, `useCredits.tsx`, `HeroSection.tsx`, `heroShowcaseData.ts`, payment webhooks (`rc-webhook`, `lemonsqueezy-webhook`, `create-checkout`), `sentry.ts`/`sentryScrub.ts`, legal pages; the full uncommitted working tree via `git diff`/`status`.

**Verified independently by main thread (not just trusted from sub-agents):** isRefinement ownership check (`enhance-image:520-539`), tiered rate-limit (`enhance-image:498-517`), daily budget guard (`:546-564`), credit deduction order (`:566-587`), character plan gates (`manage-character:152-160`, `generate-from-character:101-113`), `user_identity_profile` RLS (`20260224000:25-37`), credits default (`20260604002`), price strings across pages, age field (`Auth.tsx:35`), admin role display (`Profile.tsx:259`), showcase asset existence + mock data, absence of monthly-reset cron, absence of RC idempotency table.

**What could NOT be verified (marked UNCLEAR throughout):** whether `pg_cron` is enabled on the production Supabase project; whether payment provider dashboards (LemonSqueezy/RevenueCat) are configured with live keys/variants/secrets; provenance/consent/license of the public showcase images; whether end-to-end payment + deletion tests have actually been run against prod; runtime values of env secrets.

---

## 3. Baseline Audit Follow-Up

Status legend: `CONFIRMED DONE` · `PARTIALLY DONE` · `NOT DONE` · `UNCLEAR` · `MARKED COMPLETE — NOT CONFIRMED BY CODE`

| ID | Requirement | Prior claim | **Code-verified status** | Evidence / remaining risk |
|---|---|---|---|---|
| **P0.1** | Auth gate on enhance-image (block unauth generation) | RESOLVED | ✅ **CONFIRMED DONE** | `enhance-image` verifies JWT via `supabase.auth.getUser(token)` before work; expensive endpoints all gated. |
| **P0.2** | `isRefinement` server-side ownership validation | RESOLVED | ✅ **CONFIRMED DONE** | `enhance-image:303-306` derives server-side (requires non-empty goal); `:520-539` checks `history.user_id == auth.uid()`, returns 403 `INVALID_REFINEMENT`. |
| **P0.3** | Turnstile CAPTCHA + multi-account farming control | PARTIAL (keys user-side) | 🟡 **PARTIALLY DONE** | `TurnstileWidget` + `verify-turnstile` exist (soft-fail). **Requires** `VITE_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` config. UNCLEAR if set in prod. |
| **P0.4** | Reduce signup credits (50→conservative) | RESOLVED (12) | ⚠️ **DISCREPANCY** | Code sets **DEFAULT 10**, not 12 (`20260604002_p0_credits_default_10.sql:9`). Monetization v2 doc said 12. Minor, but docs and code disagree. |
| **P0.5** | GA4 consent gate (GDPR) | RESOLVED | ✅ **CONFIRMED DONE** | `useAnalytics.ts` reads `glowrate_cookie_consent.analytics` before init; `CookieBanner` emits consent-change event. |
| **P0.6** | Disable re-engagement email cron pre-launch | RESOLVED | 🟡 **UNCLEAR** | `send-reengagement` function exists; whether the cron is disabled in prod is config, not code. Verify. |
| **P0.7** | GDPR data-retention cron (right to erasure) | USER-SIDE | 🟡 **UNCLEAR — POTENTIAL BLOCKER** | Migration `20260505004` + `cleanup-stale-character-photos` exist but **no `pg_cron CREATE SCHEDULE` found in migrations**. Retention is non-functional until `pg_cron` is enabled + scheduled in prod. **Must verify.** |
| **P0.8** | Freemium paywall logic (post-gen blur / pre-analysis) | RESOLVED | ✅ **CONFIRMED DONE** | `FreemiumPaywallDialog` (caseA/caseB) + credit pre-check present. |
| **P0.9** | Subscription prices −€2 (→ 7.99/13.99/25.99) + queue text | RESOLVED | 🔴 **MARKED COMPLETE — NOT CONFIRMED BY CODE** | Actual code shows **€9.99 / €15.99 / €29.99** (`Plans.tsx:109,131,152`), NOT the 7.99/13.99/25.99 the baseline said was applied. And `FreemiumPaywallDialog.tsx:53` shows Elite **27,99€** ≠ Plans **29.99€**. Price inconsistency + decision mismatch. **P1.** |
| **P0.10** | Character training gated to Pro+ | RESOLVED | ✅ **CONFIRMED DONE (backend)** | Server gates: `generate-from-character:101-113` + `manage-character:152-160` → `ALLOWED_PLANS=['pro','elite','standard','ultra','trialing']`, 403 otherwise. FE gate `CharactersPage:43-52` with admin bypass. (Caveat: §11 — legacy `user_identity_profile` upsert not plan-gated, but it is not the paid feature.) |
| **P0.11** | Telegram bug-report bot end-to-end | USER-SIDE | 🟡 **UNCLEAR** | `telegram-handler` exists with token check; live test is user-side. |
| **P0.12** | Google Play / Apple IAP via RevenueCat | ARCHITECTURE BLOCKER | 🟡 **PARTIAL — out of scope for web-first** | Backend `rc-webhook` complete; **SDK + Capacitor absent** from `package.json`. Web checkout uses LemonSqueezy instead. Not a web-launch blocker. |
| **P0.13** | GPU cost alerts + monitoring | PARTIAL | 🟡 **UNCLEAR (user-side)** | Daily budget guard exists in code (`enhance-image:546-564`); provider billing alerts are dashboard config. |
| **P0.14** | Go/No-Go checklist + 5 release tests | PARTIAL | ❌ **NOT DONE (E2E)** | Checklist exists as doc; no evidence the 5 E2E tests were executed against prod. |
| **P0.15** | Rollback plan | RESOLVED | ✅ **CONFIRMED DONE** (doc exists) |
| **P0.16-1** | No API keys in frontend bundle | VERIFIED | ✅ **CONFIRMED DONE** | Secrets are server-only env vars; only `VITE_SUPABASE_*` (anon) exposed. |
| **P0.16-2** | Input sanitization (SQL/prompt/XSS) | PARTIAL | 🟡 **PARTIALLY DONE** | RLS + parameterized RPCs strong; free-text prompt-injection bounding not fully verified. |
| **P0.16-4** | Server-side rate limiting | PARTIAL | ✅ **CONFIRMED DONE (core)** | Tiered DB-backed limits on enhance-image + analyze-image. Gaps: promo redemption (client-side only). |
| **P1.1–P1.13** | UI/i18n/copy fixes (square photos, dashes, hardcoded FR, etc.) | RESOLVED | ✅ **MOSTLY CONFIRMED** | Spot-checks pass; i18n new keys present in 6 locales. P1.9 (technician names) deliberately deferred — acceptable. |

---

## 4. What Has Been Completed Since 2026-06-03

Grouped, all **code-confirmed** unless noted:

- **Security:** isRefinement ownership check; tiered server-side rate limiting; daily budget guard (`max_daily_spend_eur`); column-level profile lockdown (`20260605002` — `credits/role/subscription_status/is_blocked` not user-updatable); admin RPCs `admin_set_credits`/`admin_set_blocked` (SECURITY DEFINER); SSRF validation in telegram-handler.
- **Payments (web):** LemonSqueezy integration — `create-checkout`, `lemonsqueezy-webhook` (HMAC fail-closed, idempotent via `lm_orders.idempotency_key`), `lm_orders`/`lm_subscriptions` tables, platform-routed CTA in `Plans.tsx`.
- **Payments (mobile, backend only):** `rc-webhook` (7 events, fail-closed), `recover-purchase`, `admin-simulate-purchase` (dry-run).
- **Pricing/Plans:** desktop 4-col grid; queue copy; "sessions per person" removed; **but** price values diverge from the baseline decision (see P0.9).
- **Scoring/AI:** ADVICE_QUICK block; shot-type aliases; quantum pipeline unchanged (good — no regression).
- **Admin:** dual-source role model (`user_roles` + `has_role()` SECURITY DEFINER), consistently used backend.
- **Character training:** server-side Pro+ gate on both manage + generate; `character-photos` private bucket with per-user-folder RLS.
- **Landing site:** Sprint 1A–2A — manifest, service worker, sitemap, robots, CSP, hreflang ×6, JSON-LD, removed fictitious `aggregateRating` (good catch), hero showcase carousel (untracked — see §6).
- **Legal/privacy:** Privacy Policy, ToS, Cookies, RGPD Register pages (FR+EN); account deletion edge function with 6-bucket purge + PT tax anonymization; Sentry PII scrubbing (FE+BE, 54-key blocklist); cookie banner; per-character biometric consent dialog.
- **Mobile/responsive:** homepage responsive grid; square photo fixes.

---

## 5. What Was Missed by Previous Audits

| # | Missed item | Why it matters | Severity |
|---|---|---|---|
| M1 | ~~No monthly credit-reset mechanism found.~~ **CORRECTED (see Addendum):** `sync_monthly_credits()` + conditional cron exist in `20260502004`. Real risk is only whether **`pg_cron` is enabled in prod**. | Folded into P0 #1 (pg_cron). | ~~P0~~ → resolved-pending-pg_cron |
| M2 | **No age gate** despite collecting `birth_date` (`Auth.tsx:35`) and processing face/biometric-adjacent data. Privacy Policy states 16+ but signup never enforces it. | GDPR Art. 8 non-compliance; minors uploading faces for AI editing is a serious legal exposure. | **P0** |
| M3 | **Price decision not actually applied.** Baseline P0.9 marked "RESOLVED" at 7.99/13.99/25.99; code shows 9.99/15.99/29.99 and a second value 27.99 in the paywall. | Consumer-law / trust risk; users see different prices in different places. | **P1** |
| M4 | **RevenueCat webhook has no idempotency table** (LemonSqueezy does). Confirmed: no `rc_webhook_events`/dedup grep hit. | A re-sent RC event double-grants credits. | **P1** |
| M5 | **Public showcase image provenance undocumented.** `public/assets/examples/landscape-demo/`, `portrait/` have no license/consent record. | If real faces without release, or stock without license → IP/privacy claim on the most visible page. | **P1 (P0 if real people)** |
| M6 | **Hardcoded "10K+ Enhanced Photos"** (`HeroSection.tsx:50`) and **mock scores presented as real** (`heroShowcaseData.ts`). | False-advertising / consumer-protection exposure; erodes trust if discovered. | **P0/P1** |
| M7 | **Whole authenticated app is "mobile-stretched" on desktop** (avg 5.3/10) — settings/upload/history stuck at `max-w-2xl` on 1920px. Prior audits checked homepage only. | Premium homepage → cramped app = conversion/trust drop right after signup. | **P1** |
| M8 | **Schrems II DPIA absent** for Google Gemini / Replicate US image processing. | Required for biometric-adjacent processing of EU users. | **P1** |

---

## 6. New Risks Introduced Since the Last Audit

All from the **uncommitted working tree** (high-risk per founder directive). The committed HEAD (`6312c8e8`) and the working tree disagree.

| # | Risk | Evidence | Severity |
|---|---|---|---|
| N1 | **Landing depends on untracked files.** `Index.tsx`/`HeroSection.tsx` (modified, tracked) import `HeroShowcaseCarousel.tsx`, `components/showcase/*`, `lib/heroShowcaseData.ts` — **all untracked**. A clean checkout of HEAD won't build the new hero; a partial commit could ship a broken landing. | `git status`; imports in `HeroSection.tsx` | **P0** |
| N2 | **Unapproved brand pivot in flight.** H1 copy changed to "Your photos, but better." across all 6 locales; `Logo.tsx` swapped Lucide icon → asset PNG; CSS coral refinement — with an unresolved **coral vs lime** contradiction flagged in `AUDIT_HOMEPAGE_REDESIGN_2026-06-08`. No sign-off recorded. | `git diff` translations, `Logo.tsx`, `index.css`; audit doc | **P0 (sign-off)** |
| N3 | **Mock showcase data on production landing**, not labeled "illustrative." Scores 6.2→8.4 / 5.8→8.9 hardcoded; file header says "TEMPORARY MOCK — Phase 1." | `heroShowcaseData.ts:1` | **P1** |
| N4 | **Repo-hygiene landmines.** Two `backup_*unauthorized*` / experiment patches at root; `visuals/` = **167 files / 39 MB** untracked, **not** in `.gitignore`; ~14 ad-hoc Python scripts at root; deleted `instructions.txt.txt`. If committed wholesale → history bloat + "unauthorized" material in git forever. | `git status`; agent forensics | **P1** |
| N5 | **`.claude/settings.local.json`** broadened permissions (`Bash(cmd *)`, `Bash(py *)`). Local-only, but review. | `git diff` | **P2** |
| N6 | **`HeroComparison.tsx`** heavily modified (308 lines) but no longer imported by the hero → likely dead code / confusing diff. | agent forensics | **P2** |

> **Note on patch labeled "unauthorized":** `backup_unauthorized_hero_showcase_phase1.patch` is **NOT applied** to the current tree (current untracked files are a different, 2-example implementation). The label appears to mark experimental work done outside the approved plan; the backup is superseded and should be deleted, not committed.

---

## 7. Security Audit

**Verdict: STRONG for data-security & privilege; abuse/cost-control needs hardening.** No confirmed data-breach or privilege-escalation blocker. Core is the product's best dimension — but the fresh 4-agent evidence sweep (**§19**) narrows the "strong everywhere" wording: the *abuse-protection surface* has real gaps. Full file:line proof for every row below is in **§19 Security Evidence Appendix**.

| Area | Status | Evidence (proof → §19) |
|---|---|---|
| **Auth on expensive endpoints** | ✅ CONFIRMED-OK | Unauthenticated request **cannot** trigger paid AI: enhance-image 401 before Gemini (`:219-224,445-448`), analyze-image 401 (`:1293-1310`). §19.1 |
| **Credit deduction** | ✅ CONFIRMED-OK | `deduct_credits_atomic` `FOR UPDATE` (`20250104:5-77`); deduction **before** generation (`:578` vs `:3670`); admin bypass in SQL; audit trail. §19.2 |
| **isRefinement bypass** | ✅ CONFIRMED-OK | Server-derived + ownership 403. Refinements free **by design**. |
| **RLS / privilege escalation** | ✅ CONFIRMED-OK | `20260605002` REVOKE+whitelist (`credits/role/subscription_status/is_blocked` not user-writable); `user_roles` INSERT admin-only → **no self-grant admin** (`20251003063744:42-50`). §19.3 |
| **Admin model** | ✅ CONFIRMED-OK | `has_role()` DEFINER + hardened `search_path`; `profiles.role` dropped (single SSOT); admin RPCs check role + REVOKE FROM PUBLIC. §19.6 |
| **Storage / IDOR** | ✅ CONFIRMED-OK (private) / 🟡 NOTE | `character-photos` private + signed URLs (good). **But `generated-images` bucket is public** — enhanced photos are URL-public, not per-user-private. §19.3 |
| **Webhooks** | 🟡 PARTIAL | LemonSqueezy: HMAC fail-closed + idempotent (`lm_orders` unique key) + constant-time compare. RevenueCat: fail-closed but **no idempotency** (M4). §19.4 |
| **Secrets / CORS / logging** | ✅ CONFIRMED-OK | No keys in `src/` bundle; CORS whitelist (no wildcard); logs truncate IDs + omit base64. (Hygiene: `.env` with anon key is git-tracked — P3.) §19.7 |
| **Plan enforcement (server)** | ✅ CONFIRMED-OK | Character gen/manage gated Pro+ (`ALLOWED_PLANS` 403); trial→Nano lock. *Premium model gate is frontend-only except trial — see §17.2 P1.* |
| **Refund/retry caps** | 🟡 PARTIAL | Refund capped ≤20, operationId-guarded (good). **But deduction has no idempotency** — operationId has no UNIQUE constraint → client retry can double-deduct. §19.2 |
| **Rate limiting** | ✅ CONFIRMED-OK (core) / 🟡 gap on char fns | enhance-image tiered limits (`:503-510`) **and analyze-image 5/min (`:1336`) both CONFIRMED** by grep. **Gap:** generate-from-character + manage-character have no rate limit (Pro+ gated → P2); promo limit client-side only. §19.5 |
| **Telegram bot** | 🟡 PARTIAL — **revised** | Webhook path token-gated + SSRF-validated (good). **But the `action:'notify'` branch has no JWT check** (`SupportPage.tsx:49`/`CombisTab.tsx:48` send the public anon key) → unauthenticated channel-spam. §19.7 |

**Residual security actions:** **P1** — add RC idempotency; move promo rate-limit server-side; cap gift-card amount (all already tracked). **P2** — add JWT check to telegram `notify`; rate-limit generate/manage-character; add deduction idempotency (UNIQUE on operationId); audit `search_path` on all SECURITY DEFINER functions; decide whether `generated-images` should stay public. *(No new P0 — the global €30/day guard bounds total abuse exposure. The analyze-image "denial-of-wallet" candidate was checked and **retracted** — it is rate-limited 5/min at `:1336`.)*

---

## 8. Legal / Privacy / GDPR Audit

**Verdict: substantially built (big improvement from the April 4.2/10), but two P0 gaps + lawyer-review items remain.** Classified as risk, not legal advice.

**Confirmed implemented:** Privacy Policy / ToS / Cookies / RGPD Register pages (FR+EN); cookie consent banner gating GA4; per-character biometric consent dialog (`gdpr_consent_given`); account deletion edge function purging 6 storage buckets + PT-tax anonymization of `credit_transactions`; Sentry PII scrubbing FE+BE; data export (`usePrivacyActions`); sub-processors (Google, Replicate, Stripe, Sentry) named in policy; no facial embeddings stored (categorical markers only).

**Policy-vs-reality mismatches:**

| Area | Policy says | Code reality | Status |
|---|---|---|---|
| Minors | "Prohibited <16" | **No age gate at signup** (`Auth.tsx`) | 🔴 **P0 MISMATCH** |
| Retention cron | "90d/365d purge" | Function exists; **no pg_cron schedule in migrations** — activation UNCLEAR in prod | 🔴 **P0 — VERIFY** |
| Schrems II | CCT + DPF referenced | **No formal DPIA** for US Gemini/Replicate processing | 🟠 P1 lawyer review |
| Signup consent | implied via links | **No explicit ToS/Privacy checkbox**, no separate marketing opt-in | 🟠 P1 |
| Biometric scope | "no automatic facial recognition" | 12-dim phenotype + cephalometric indices stored — boundary question | 🟠 P1 lawyer review |
| GA4 / deletion / sub-processors / Sentry scrub | various | ✅ MATCH | OK |

**Items requiring lawyer review:** (1) age-gate sufficiency; (2) whether detailed phenotype crosses the "biometric data" threshold (Art. 9); (3) Schrems II DPIA for US transfers; (4) AI-training-data disclosure for character reference photos; (5) Stripe/LemonSqueezy DPA + PCI posture before heavy payment volume.

---

## 9. Financial / AI Cost Risk Audit

| Risk | Finding | Severity |
|---|---|---|
| **Monthly credit reset** | **Exists** (`sync_monthly_credits` + conditional cron, `20260502004`) — corrected from earlier draft. Non-cumulative via `GREATEST(credits, allocation)`; boosts kept on expiry (matches founder intent, Q1). Only open risk: **pg_cron enablement** (P0 #1). | INFO / P0 (pg_cron) |
| **Denial-of-wallet** | Mitigated: daily budget guard (`max_daily_spend_eur` default €30, `enhance-image:546-564`) + tiered rate limits + credits-before-generation. Good. | INFO (good) |
| **Price inconsistency** | 9.99/15.99/29.99 (Plans) vs 27.99 Elite (paywall) vs 25.99 (baseline decision). | **P1** |
| **Gift card abuse** | Admin can mint a card with **any** credit amount (no cap). Insider/error risk. | P2 |
| **Promo brute-force** | Rate-limit is client-side localStorage only — bypassable. Atomic redemption itself is safe. | P1 |
| **RC double-credit** | No webhook idempotency (M4). | P1 |
| **Free-tier farming** | Signup credits = 10; Turnstile soft-fail pending keys; device fingerprint present. Adequate if Turnstile keys set. | P1 (config) |
| **Refund/SSE** | Capped ≤20, operationId-guarded. | INFO (good) |

---

## 10. Product / Trust / UX Launch Audit

| Risk | Finding | Severity |
|---|---|---|
| **False social proof** | "10K+ Enhanced Photos" hardcoded (`HeroSection.tsx:50`). If untrue → advertising risk + trust collapse if discovered. | **P0/P1** |
| **Mock results as real** | Showcase scores hardcoded, not labeled illustrative (`heroShowcaseData.ts`). Landing implies real before/after. | **P1** |
| **Image provenance** | Showcase/example images lack license/consent record (M5). | **P1 (P0 if real faces)** |
| **Desktop product quality** | Homepage 8/10 premium; internal app avg **5.3/10**, "phone stretched to laptop." Jarring right after the polished landing. | **P1** (see §16) |
| **Admin plan label** | `Profile.tsx:259` shows raw `subscription_status` (could read "freemium") next to an admin shield → confusing. Cosmetic. | P2 |
| **Price clarity** | Conflicting prices across pages (above). | P1 |
| **Error states** | Insufficient-credits handled well; SSE-failure UI minimal but functional. | P2 |
| **Copy pivot unapproved** | New H1 across 6 locales without sign-off (N2). | P0 (sign-off) |

---

## 11. Technical Debt & Hidden Deconstruction Risk

- **Frontend gate vs backend gate (resolved severity):** `CharactersPage:97` upserts to the **legacy** `user_identity_profile` table with only RLS (own-row). A freemium user could write identity-profile data by direct API call — **but the paid feature (character generation/management) is gated server-side** (`generate-from-character:101`, `manage-character:152`). So this is **P2 cosmetic-gate leakage, not a paid-feature bypass.** (Downgraded from a sub-agent's "CRITICAL.")
- **Dual table during migration:** `user_identity_profile` (legacy mono) coexists with `characters` (multi). Reads have legacy fallbacks (`analyze-image`, `enhance-image:740`). Intentional, but a known stale surface.
- **Dead/duplicated components:** `HeroComparison.tsx` (modified, unused), `BackgroundEffect.tsx` (unused) still tracked.
- **Plan-name sprawl:** `freemium/trialing/essential/pro/elite` + legacy `basic/standard/ultra` in the enum. Webhooks only emit new names; legacy retained for back-compat. Acceptable but document it.
- **Off-brand colors** in authenticated pages (`blue-*`, `green-*`, `purple-*`, `amber-*`) — see §16.D.
- **`.claude/settings.local.json`** permission broadening (N5).
- **plan.txt/plan2.txt** mission pivot recorded in tree — cosmetic.

---

## 12. Questions for Founder

> ✅ **All blocking questions below were answered by the founder on 2026-06-10 — see the Addendum at the top.** Only one operational item remains delegated to the team: enabling `pg_cron` in prod (P0 #1). Q6 pricing is locked. The list is kept for traceability.

### Blocking (answer changes launch outcome)
1. **Monthly credit reset:** Is there a Supabase **scheduled job** (outside the repo) that resets subscriber credits each cycle? If not, this is a P0 build item. *(M1)* — **ANSWERED: exists in code, gated on pg_cron.**
2. **`pg_cron` in prod:** Is `pg_cron` enabled and is the retention/cleanup schedule actually running? *(P0.7)*
3. **Showcase images:** Are `landscape-demo/`, `portrait/`, `selfie/` before/after images AI-generated demos you own, licensed stock, or real people? Do you hold consent/release? *(M5)*
4. **"10K+ Enhanced Photos":** Is this number real and substantiable? If not, remove/replace. *(M6)*
5. **Brand direction:** Final primary color — **coral confirmed**, or the lime variant from `WebValidated.png`? Approve the new H1 "Your photos, but better." and the asset logo? *(N2)*
6. **Price decision:** Is the live price 9.99/15.99/29.99 (current code) or the 7.99/13.99/25.99 the baseline recorded? Fix the 27.99/29.99 Elite conflict. *(P0.9)*

### Non-blocking but important
7. Turnstile keys + GPU billing alerts configured in prod? *(P0.3/P0.13)*
8. LemonSqueezy dashboard live (variant IDs, webhook secret)? Have you run a real test purchase? *(P0.14)*
9. Admins bypassing paid gates — intended (confirmed yes by you); accept the cosmetic plan-label quirk for now? *(P2)*
10. Is `visuals/` meant to be tracked, or `.gitignore`'d?

---

## 13. Recommendations by Strength

Each: *reason · risk if ignored · effort · priority · owner.*

### EXTREMELY RECOMMENDED
- **Add age gate (16+) at signup** — *GDPR Art. 8; minors + face AI* — risk: regulatory/legal — ~1h — **P0** — frontend+legal.
- **Verify/implement monthly credit reset** — *core revenue integrity* — risk: mass refunds/chargebacks — verify 0.5h / build ~3h — **P0** — backend.
- **Verify retention cron + run deletion E2E** — *Art. 17* — risk: undeletable user data — ~1h — **P0** — backend/ops.
- **Resolve working-tree integrity before any deploy** — commit hero showcase files together, get copy/logo/color sign-off, `.gitignore` `visuals/`, delete backup patches — risk: broken landing / unapproved brand / repo rot — ~2h — **P0** — founder+frontend.
- **Fix trust claims:** make "10K+" true-or-removed; label showcase as "illustrative"; confirm image rights — *advertising/IP/privacy* — ~1h — **P0/P1** — founder+frontend.

### VERY RECOMMENDED
- **Reconcile prices** across Plans/paywall/baseline — **P1**.
- **RevenueCat webhook idempotency table** — **P1** (deferrable while web-first if RC unused at launch).
- **Explicit signup consent checkbox** (ToS/Privacy + separate marketing) — **P1**.
- **Desktop optimization Pareto pass** (§16) — **P1** — conversion/trust.
- **Schrems II DPIA + lawyer review** of biometric scope — **P1**.

### RECOMMENDED
- Server-side promo rate-limit; gift-card amount cap; remove dead components; off-brand color tokens; admin plan-label fix.

### OPTIONAL
- `HeroComparison` cleanup; settings.local permission trim; plan-enum legacy documentation.

---

## 14. Final Ordered Launch Checklist

Execute one at a time. *(Sev · Strength · Areas · Why · Done-criteria · Validation · Founder-approval?)*

| # | Task | Sev | Strength | Files/Areas | Done criteria | Validation | Founder approval |
|---|---|---|---|---|---|---|---|
| 1 | **Confirm monthly credit-reset exists or build it** | P0 | EXTREME | Supabase cron / new edge fn; `profiles.credits_period_*` | Subscriber balance resets each cycle | Simulate cycle rollover on a test user | Yes (if build) |
| 2 | **Verify `pg_cron` enabled + retention/cleanup scheduled** | P0 | EXTREME | prod Supabase; `20260505004`, `cleanup-stale-character-photos` | Cron runs; `preview_expired_history()` reviewed | Dashboard cron list + dry-run | Yes |
| 3 | **Add age gate (16+) at signup** | P0 | EXTREME | `Auth.tsx`, signup zod schema | Signup blocked without 16+ confirm | Manual signup test | Yes |
| 4 | **Run account-deletion E2E** | P0 | EXTREME | `delete-account-data` | Auth user + DB rows + 6 buckets purged; tx anonymized | Create→delete test user; verify storage empty | No |
| 5 | **Working-tree hygiene + brand sign-off** | P0 | EXTREME | hero showcase files, `Logo.tsx`, translations, `index.css`, `.gitignore`, backup patches | Landing builds from a clean checkout; copy/logo/color approved; `visuals/` ignored; patches deleted | `tsc --noEmit` + prod build + visual QA | **Yes** |
| 6 | **Trust-claim cleanup** ("10K+", showcase label, image rights) | P0/P1 | EXTREME | `HeroSection.tsx:50`, `heroShowcaseData.ts`, asset provenance | Claims true or removed; showcase labeled; rights on file | Visual review + provenance doc | **Yes** |
| 7 | **Reconcile prices** | P1 | VERY | `Plans.tsx`, `FreemiumPaywallDialog.tsx`, translations, LemonSqueezy dashboard | One consistent price set everywhere | Cross-page diff | **Yes (price decision)** |
| 8 | **Turnstile keys + GPU billing alerts** | P1 | VERY | Cloudflare + Supabase secrets; provider dashboard | Turnstile enforced; alerts at 50/75/90% | Trigger CAPTCHA; test alert | Yes |
| 9 | **LemonSqueezy live config + test purchase** | P1 | VERY | dashboard; `create-checkout`, webhook secret | Real purchase grants credits + subscription | One end-to-end paid test | Yes |
| 10 | **Signup consent checkbox** | P1 | VERY | `Auth.tsx` | ToS/Privacy + marketing opt-in recorded | Manual test | legal |
| 11 | **RC webhook idempotency** (if RC live at launch) | P1 | VERY | `rc-webhook`, new dedup table | Duplicate event = no double credit | Replay event test | No |
| 12 | **Desktop Pareto pass** | P1 | VERY | shared tokens/shell (see §16) | Internal pages ≥7/10 desktop | Breakpoint QA | No |
| 13 | **Schrems II DPIA + lawyer review** | P1 | VERY | legal docs | DPIA drafted; counsel sign-off | Legal review | **Yes** |
| 14 | Promo server-side rate-limit; gift-card cap | P2 | RECOMMENDED | promo RPC, admin gift UI | Server-enforced | Abuse test | No |
| 15 | Off-brand color tokens; dead-component cleanup; admin label | P2 | RECOMMENDED | tailwind/index.css; pages | Consistent coral; no dead code | Visual QA | No |

---

## 15. Launch Decision

### **`CONDITIONAL LAUNCH POSSIBLE AFTER P0 FIXES`**

**Why not "LAUNCH READY":** The security spine is excellent, but launching today would mean shipping (a) a landing page that may not build from a clean checkout, (b) unapproved branding, (c) potentially false trust claims on images of unknown provenance, (d) a **possibly non-functional monthly credit cycle** that would generate refunds, and (e) a **GDPR age-gate gap** while processing minors' faces. None are about the AI engine — they are about launch survival, money, and law.

**Why not "NOT RECOMMENDED":** Every P0 is small and well-scoped. There is no architectural rebuild required. The hard parts (security, RLS, payments backend, deletion, consent infrastructure) are already done and verified.

**Path to green:** Complete checklist items **1–6** (the P0 block) + get founder sign-off on **5, 6, 7**. That is realistically a **2–4 day** sprint. After that, web/PWA soft-launch is defensible with P1 items tracked for the following week. The **app-store/IAP launch stays deferred** (RevenueCat SDK + Capacitor absent) — consistent with the web-first decision.

---

## 16. Desktop Web App Optimization Plan

**Context:** The homepage is moving to a premium web-first coral aesthetic (8/10). The authenticated app behind it averages **5.3/10** — most pages are pinned at `max-w-2xl` (42rem) and render as a centered phone-width column on a 1920px monitor. A polished landing followed by a cramped app **damages trust at the worst possible moment — immediately after conversion.** This section is **audit-only**; no redesign performed.

**Classification of the desktop gap overall: `P1 — could seriously harm paid conversion/trust`.** It is **not P0** (the app is fully usable and mobile is fine), but it is the highest-leverage non-blocker for perceived quality. It becomes effectively launch-critical for *paid* conversion.

### 16.1 Current Desktop Diagnosis (per page, code-verified)

| Page | Outer width (file:line) | Desktop layout | Score /10 | Mobile-stretched? | Biggest issue | Risk if shipped |
|---|---|---|---|---|---|---|
| **Index / Hero** (target) | `lg:max-w-[1440px]`, `lg:grid-cols-[48fr_52fr]` (`HeroSection.tsx:33`) | 2-col, full-width | **8** | No | Showcase image lacks subtle frame | — (reference) |
| **Plans** | `lg:grid-cols-2 xl:grid-cols-4 lg:max-w-5xl xl:max-w-6xl` (`Plans.tsx:243`) | Responsive grid ✅ | **8** | No | (gold standard, already good) | Low |
| **Auth** | `max-w-md` (`Auth.tsx:221`) | Single centered column | **6** | Yes | 28rem card on 1920px = phone modal | Brand disconnect at first touch |
| **Upload / Enhance** | inner `max-w-2xl` (`Upload.tsx:618,813,985`) | Single column; no preview+controls split | **5** | Yes | Core workflow never uses width; no 2-col | Looks unfinished on the main paid flow |
| **History** | `container`, no grid (`History.tsx:357+`) | Single-column list | **4** | Yes | No `lg:grid-cols-*` for cards | Lowest score; high-traffic |
| **Profile** | `lg:max-w-2xl` (`Profile.tsx:220`) | Stacked settings | **5** | Yes | Should be 2-col account-settings | Cheap feel post-signup |
| **CharactersPage** | `SettingsPageLayout` `lg:max-w-2xl` | Stacked | **5** | Yes | Pro feature looks narrow | Pro users pay, see least-premium page |
| **BillingPage** | `SettingsPageLayout` `lg:max-w-2xl` | Stacked | **5** | Yes | Same narrow shell | Billing should feel trustworthy |
| **Admin** | `container`, `md:grid-cols-4` (`Admin.tsx:120,124`) | Partial grid | **5** | Partial | Visually raw; no `xl:` expansion | Internal-only; lower priority |
| **Legal/Support/Privacy** | mixed (`SettingsPageLayout`) | Single column | **5** | Yes | Narrow | Acceptable for text pages |

**App average: 5.3/10.** Homepage and Plans are the only desktop-native surfaces.

### 16.2 Homepage Reference Spec (what the app must inherit)

- **Background:** warm off-white `#FBF6F6` (`--background: 0 38% 97.5%`)
- **Text:** near-black `#0F1115` (`--foreground: 220 20% 7%`)
- **Coral:** primary `#FF5B50` (`--primary: 3 100% 66%`), soft surface `#FFEDEA`, accent `#FF8A78`
- **CTA:** gradient `135deg #FF8A7C→#FF6E61→#E85A4D`, warm shadow `0 16px 36px rgba(255,110,97,.28)`, `rounded-full`
- **Card:** white surface, `var(--struct-radius)`, subtle `var(--layout-shadow)`, 1px border
- **Max-width:** 1440px cap, centered; 2-col grids with `lg:gap-x-12`
- **Type:** fluid `clamp()` headings; Inter body

### 16.3 Shared Design-System Gaps (root causes — fix once, fix many)

| Aspect | State | Evidence |
|---|---|---|
| Max-width token | **Fragmented** — md/sm/2xl/5xl/6xl/1440 ad-hoc; no `lg:`-scoped standard | grep `max-w-` across `src/pages` |
| Container padding | Fragmented; sidebar offset (`lg:pl-16`) inconsistent | Upload vs Profile |
| Card component | Partial — `ui/card.tsx` exists but inline `rounded-xl border` still used | Upload, History |
| Button | Partial — `.cta-enhanced` hardcoded gradient vs `ui/button.tsx` variants | index.css |
| Typography | Partial — fonts tokenized, sizes inline ad-hoc | all pages |
| Grid | Fragmented — Plans good; Upload/History/Profile single-column | per page |
| Shared shell | **None for authenticated app** — each page rolls its own header/container | `App.tsx` |
| Loading/empty | Skeletons exist, used inconsistently | History/Upload custom spinners |
| Color | Coral consistent; **off-brand `blue/green/purple/amber` scattered** | §16.4 |
| Breakpoints | `lg:`/`xl:` used rarely → desktop layouts never diverge from mobile | most pages |

### 16.4 Off-Brand Colors in Authenticated Pages (replace with semantic tokens)

`blue-500` `Admin.tsx:128`; `blue-100/700/900` `History.tsx:47`; `blue/green-600` `AdminDiagnostics.tsx:132,233`; `green-500/600` `History.tsx:180`, `Plans.tsx:257`, `BeforeAfter.tsx:113`; `amber-500`/`red-500` thresholds `History.tsx:180`; `purple-500` `Admin.tsx:152`, `AdminOracle.tsx:68`. → Map to existing `--status-success/warning/error/info` vars.

### 16.5 Fastest High-Impact Fix Plan (Pareto — 5 shared changes fix ~7 pages)

**EXTREMELY RECOMMENDED (before paid launch)**
1. **Authenticated layout shell** — wrap protected routes in one `<AppLayout>` applying `lg:max-w-7xl lg:mx-auto lg:px-6` + consistent sidebar offset. Fixes width/padding on **all** authenticated pages at once. *(App.tsx + 1 new component)*
2. **Max-width token standard** — define `desktop-narrow/standard/wide` + adopt `max-w-… lg:max-w-…` so settings pages expand on desktop. Fixes Auth, Profile, Characters, Billing.

**VERY RECOMMENDED**
3. **Settings 2-column** — upgrade `SettingsPageLayout` to `lg:grid-cols-[1fr_2fr]`. Fixes Profile, Characters, Billing, Appearance.
4. **Upload + History 2-column / grid** — Upload: preview left + controls right (`lg:grid-cols-[1fr_380px]`); History: `lg:grid-cols-2 xl:grid-cols-3`. Two highest-traffic pages.

**RECOMMENDED**
5. **Off-brand color → semantic tokens** (§16.4). Card/button consistency pass (force `ui/card` + `ui/button`).

**OPTIONAL** — Admin dashboard polish; Auth subtle desktop widening; showcase frame treatment.

### 16.6 Suggested Desktop Layout Strategy (verify before implementing)
- Authenticated pages → shared premium shell, `lg:max-w-7xl`.
- Settings (Profile/Billing/Characters) → 2-col (summary left, controls right).
- Upload/Generation → preview + controls/results side-by-side on `lg:`.
- History → responsive grid.
- Plans → keep (already homepage-grade).
- Admin → dashboard grid, off-brand colors removed.

### 16.7 Do Not Break Mobile
Every change scoped to `lg:`/`xl:` only — mobile (`375×812`, `390×844`) inherits the existing single-column defaults untouched. No base-class width changes. Validate at `1366×768 / 1440×900 / 1536×864 / 1920×1080` **and** both mobile sizes after each step. Risk is low because Tailwind responsive prefixes are additive above the `lg` breakpoint.

### 16.8 Fast Execution Order

| Step | Work | Files | Effort | Risk | Validation | Screenshots |
|---|---|---|---|---|---|---|
| 1 | Shared `<AppLayout>` shell + max-w tokens | `App.tsx`, new layout, `tailwind.config`, `index.css` | ~1.5h | Low | build + all routes at 4 desktop + 2 mobile widths | all pages, before/after |
| 2 | Settings 2-col | `SettingsPageLayout.tsx`, Profile/Billing/Characters | ~1.5h | Low | settings pages 4 widths | Profile, Billing |
| 3 | Card/button consistency + color tokens | `ui/card`, `ui/button`, §16.4 files | ~1.5h | Low | visual diff | History, Admin |
| 4 | Upload 2-col (preview+controls) | `Upload.tsx` | ~2h | Medium | full enhance flow, all widths | Upload steps |
| 5 | History grid | `History.tsx` | ~1h | Low | grid reflow | History |
| 6 | Characters desktop | `CharactersPage`, `CharactersManager` | ~1h | Medium | Pro flow | Characters |
| 7 | Admin polish | `Admin.tsx`, `admin/*` | ~1.5h | Low | admin tabs | Admin |
| 8 | Auth/Pricing final polish | `Auth.tsx`, `Plans.tsx` | ~0.5h | Low | first-touch | Auth |
| 9 | Final breakpoint QA | — | ~2h | — | 6 widths × all pages | full set |

**Total ≈ 10–13h.** Expected outcome: app desktop quality **5.3 → 8–9/10**, mobile unchanged.

---

## 17. Final AI Model, Cost & Scaling Strategy

> **Audit-only.** Evidence from code (file:line) + external provider research (accessed 2026-06-10). FX used: **$1 ≈ €0.93**. Internal credit anchors from code: `costEur = creditCost * 0.008` (`enhance-image:600`) → the app values **1 credit = €0.008** for its budget guard. Retail credit price (what a user actually pays) is **~€0.024–0.025/credit** at subscription, up to **€0.037/credit** at the smallest boost — *3× the internal anchor.* This gap matters (see §17.3 and §17.4).

### 17.0 Founder decision incorporated (2026-06-10)
> The premium slot is being changed. **Remove `banana-pro` (currently FLUX 2 MAX = `gemini-3-pro-image-preview`) and replace it with "Nano Banana 2" priced at 10 credits/image** (today the premium slot is **20** credits/variant). The audit below treats *Nano Banana 2 @ 10 cr* as the **intended** state and measures the gap against current code. **No code changed in this audit.**

### 17.1 Current Model Architecture (verified)
All image generation now calls the **Google Gemini API directly** — Replicate was removed (v35.4). Two image models are wired:

| Slot (code) | Model id (code) | Provider | Cost/image (research) | Credits charged (code) |
|---|---|---|---|---|
| `banana` (standard) | `gemini-2.5-flash-image` (`aiClient.ts:2576`) | Gemini API direct | **$0.039** (≈€0.036) | **5 / variant** (`enhance-image:333`) |
| `banana-pro` (premium, *to be replaced*) | `gemini-3-pro-image-preview` (`aiClient.ts:2577`) | Gemini API direct | **$0.134–0.24** (≈€0.12–0.22) | **20 / variant** (`enhance-image:333`) |
| analysis + per-variant scoring | `gemini-3-flash-preview` (`aiClient.ts:46`) | Gemini API direct | **≈$0.020/call** (≈€0.019) | analysis **1 cr** (`analyze-image`); scoring **0 cr** (bundled) |

- **Model choice is frontend-sent** (`BananaModelSelector.tsx` → `body.bananaModel`, parsed `enhance-image:274`).
- **Server-side enforcement is PARTIAL.** The only server gate is the **trial lock** (`enhance-image:491-494`): `trialing` users are downgraded `banana-pro → banana`. **Freemium and Essential are NOT blocked server-side** — the `hasFluxAccess` check is **frontend-only** (`BananaModelSelector.tsx:28`). A freemium user can POST `bananaModel:'banana-pro'` and receive the premium model (they are charged 20 cr, so it is not a wallet loss — but it **breaks the intended access matrix** and leaks premium output to non-paying tiers). → **P1 (gating gap).**
- **No "Nano Banana 2" exists in code.** Grep for `nano-banana-2` / `banana-2` = negative (a stale `MEMORY.md` Higgsfield reference is dead). So the founder's intended premium model is **not implemented at all** — the current premium slot is a *different, more expensive* model (Gemini 3 Pro Image).
- **Cost is tracked only globally and under-counted** (see §17.4). No per-generation, per-user, or per-model cost ledger exists.

### 17.2 Intended Model Access Matrix (target) vs current enforcement

| Plan | Nano Banana | Nano Banana 2 | Server-enforced today? |
|---|---|---|---|
| Freemium | ✅ | ❌ | ❌ **No** (frontend-only; premium reachable by direct call) |
| Essential | ✅ | ❌ | ❌ **No** (frontend-only) |
| Pro | ✅ | ✅ | partial (frontend shows it; no positive allow-check) |
| Elite | ✅ | ✅ | partial |
| Trialing | ✅ | ❌ | ✅ **Yes** (`enhance-image:491-494`) |
| Admin | ✅ | ✅ | ✅ (admin bypass, `isAdmin`) |

**Gap:** only the trial row is truly enforced. The matrix must become a **positive server-side allow-list** (Nano-2 allowed ⇔ plan ∈ {pro, elite, standard, ultra} ∨ admin), mirroring the existing character-feature gate pattern (`generate-from-character:101`).

### 17.3 Credit Economics

**Cost of ONE clean enhancement (4 variants, no retouch cascade):**

| Path | Gen calls | Scoring calls | Hard AI cost | Credits charged | Retail revenue @ €0.0246/cr | Gross margin |
|---|---|---|---|---|---|---|
| Nano Banana (5 cr/var) | 4 × €0.036 | 4 × €0.019 | **≈ €0.218** | 20 | €0.492 | **≈ 56%** |
| **Nano Banana 2 @ 10 cr/var (intended)** | 4 × €0.074 | 4 × €0.019 | **≈ €0.370** | 40 | €0.984 | **≈ 62%** |
| banana-pro @ 20 cr/var (current premium) | 4 × €0.125 ($0.134 @1K/2K) | 4 × €0.019 | **≈ €0.574** | 80 | €1.968 | ≈ 71% |

> **The 10-credit price for Nano Banana 2 is sound** — ~62% gross margin on a clean run (~€0.093 full cost vs ~€0.246 retail per image). Note it is *slightly below* the current premium slot's ~71%, but at **half the credit price for the user** (10 vs 20 cr/image) it should materially lift premium adoption — a reasonable margin-for-volume trade, not a loss.

**The real risk is the uncapped retouch cascade, not the headline price.** Each variant can silently trigger **Identity Pass** (0–4) and **Auto-Rescue** (0–4) — extra **generation** calls that are **NOT separately charged** (`enhance-image:3084-3095`, `3448-3475`). So a single paid variant can cost **up to 3 generations** (1 + identity + rescue):

| Worst-case per *1-variant* gen | Gen calls | Hard cost | Credits | Retail rev | Margin |
|---|---|---|---|---|---|
| Nano, 1 variant, identity+rescue fire | 3 × €0.036 + 1 scoring | **€0.127** | 5 | €0.123 | **−3% (UNDERWATER)** |
| Nano-2, 1 variant, identity+rescue fire | 3 × €0.074 + 1 scoring | €0.241 | 10 | €0.246 | +2% (razor) |

**Plan worst-case (burn all monthly credits on the most-generation-dense path = 1-variant Nano with cascade):**

| Plan | Price | Credits | Max 1-var Nano gens | Worst-case AI cost | Margin before infra/fees |
|---|---|---|---|---|---|
| Essential | €9.99 | 400 | 80 | ≈ €10.2 | **≈ −€0.2 (negative)** |
| Pro | €15.99 | 650 | 130 | ≈ €16.5 | **≈ −€0.5 (negative)** |
| Elite | €29.99 | 1250 | 250 | ≈ €31.8 | **≈ −€1.8 (negative)** |

> **Finding (P1):** Under adversarial worst-case use, **every subscription tier can go margin-negative** — driven by the *uncapped, unbilled retouch cascade*, not by the model price. Typical (mostly-clean) use stays ~55–62% margin. **The fix is not to raise prices but to (a) cap retouch generations per variant, (b) count cascade cost against the budget guard, and (c) charge the cascade or fold a realistic cascade-average into the 5/10-credit unit price.**

**Boost packs** (cumulative, survive expiry — verified): S €2.99/80 (€0.0374/cr) … XXL €27.99/1250 (€0.0224/cr). All sit **above** even the cascade hard cost per credit, so **boosts are not negative-margin** at clean/typical use; the same cascade caveat applies under adversarial use. Smallest boost (S) is the safest-margin SKU; XXL the thinnest.

### 17.4 Budget guard is mis-calibrated (new P1)
The global daily guard trips at `max_daily_spend_eur` (default **€30**, `enhance-image:542-564`) but measures spend as **`credits × €0.008`**. Real blended cost is **€0.0109/credit** (Nano clean) to **€0.025+/credit** (cascade) — so the guard **under-counts true spend by ~27% (clean Nano) up to ~69% (cascade)**. The €30 "cap" = 3,750 booked credits, which at real cost permits **€41 (clean) up to ~€96 (full-cascade)** of actual AI spend before tripping. Worse, the guard is **global, not per-user** (§5/§9): a single attacker who burns the cap **denies service to all users** (HTTP 503) — an availability weapon, not just a wallet one. → **P1: recalibrate the anchor to real per-model cost + add a per-user daily ceiling.**

### 17.5 Concurrency & Server Scaling
- **Synchronous, no queue.** Generation runs inside the SSE request as a sequential `for` loop (`enhance-image:3670-3758`); no `pgmq`/worker. Global timeout 120 s, per-call 10 s, circuit breaker 3-fails/60 s (`aiClient.ts:111,142`).
- **Concurrency control is rate-limit only** (per-plan 3/10/20/60 req-min, DB-backed via `enhancement_history`). **No per-user in-flight lock** — one user can fire N simultaneous requests; credits stay safe (`deduct_credits_atomic` `FOR UPDATE`, deducted *before* generation) but N parallel jobs run.
- **Bottleneck at scale = Gemini IPM (images-per-minute) quota**, not Supabase. Tier-1 IPM is low and only visible in the AI Studio dashboard (`UNCLEAR` — verify). At soft-launch volume this is **survivable**; a queue becomes **required** once concurrent generations approach the project's IPM ceiling (429s would otherwise reach users mid-stream).
- **Progressive scaling path (recommended, no over-provisioning):** (1) launch synchronous; (2) add **per-user in-flight lock** (cheap, prevents self-parallel abuse); (3) add **Gemini-tier monitoring** (climb to Tier 2/3 by spend); (4) introduce a **lightweight queue (pgmq)** *only when* observed concurrent demand nears IPM — gate Pro/Elite into a priority lane then. **Classification: P1 for soft launch (acceptable without a queue), P0-on-scale.**

### 17.6 Provider Strategy
- **Current = Google Gemini API direct.** For an **EU-facing, GDPR-sensitive** consumer app this is the **cleanest** option today: standard Google **DPA available**, **no training on paid-tier inputs**, abuse logs transient/cached. **Keep it.**
- **SynthID** invisible watermark is embedded on all API images and **cannot be disabled** — for the EU AI Act transparency obligation this is a **plus**, but disclose it in the ToS/Privacy.
- Alternatives priced for reference: **fal.ai** (+12–25% on premium, "commercial use enabled"); **Replicate** (matches Google on Nano at $0.039 but **weakest public GDPR posture** — no public DPA/subprocessor list — *not recommended for EU launch*). 
- **Vertex AI (EU regional endpoint)** is the natural upgrade if data-residency-in-EU becomes a contractual requirement — same model family, EU processing.
- **`UNCLEAR / NEEDS EXTERNAL PROVIDER RESEARCH`** before scale (exact questions for the founder):
  1. Exact model id + per-image price for **"Nano Banana 2" = Gemini 3.1 Flash Image** on the Gemini API (research: ~$0.067–0.08; confirm the production id — it is **not** `gemini-3-pro-image-preview`, which is the pricier Pro model currently wired).
  2. This project's **actual Tier-1/2/3 IPM & RPM** for both image models (AI Studio dashboard).
  3. Google's **exact abuse-log retention window** + whether the EU (non-global) Vertex endpoint is needed for residency.
  4. p50/p95 **generation latency** at 1K for both models (Pro Image is reported 20–50 s; Flash is seconds — relevant since you are dropping Pro Image).

### 17.7 Gemini Analysis Cost
- Analysis + every per-variant score use `gemini-3-flash-preview` ≈ **€0.019/call**. A clean enhancement makes **1 analysis + 4 scoring = 5 text/vision calls ≈ €0.095** *on top of* generation — **this is the hidden half of unit cost** and was previously uncounted.
- Analysis is charged **1 credit** (retail ≈ €0.0246) vs real ≈ €0.019 → **thin positive at retail, negative at the internal €0.008 anchor.** Freemium can analyze (no monthly cap enforced — `ratings_this_month` column exists but unused), so a fake account's ~30 free credits ≈ €0.25–0.30 of real AI cost.
- **Recommendation:** (a) consider scoring with `gemini-2.5-flash` (≈€0.0055/call, **~3.5× cheaper**) — large saving since scoring runs 4×/enhancement; (b) **cache** analysis by image hash to kill repeat-analysis abuse; (c) fold the 5-call analysis/scoring cost into the credit-unit economics; (d) keep analysis user-visible-free but **rate-limit + require email verification** to blunt farming.

### 17.8 Required Implementation Checklist (to realize Nano Banana 2 @ 10 cr safely — NOT executed)

| # | Item | Sev | Strength | Files likely | Done criteria | Validation |
|---|---|---|---|---|---|---|
| A | Replace premium model id `gemini-3-pro-image-preview` → **Nano Banana 2** (Gemini 3.1 Flash Image, id TBC) | P1 | VERY | `aiClient.ts:2577,2613-2615` | Premium slot calls NB2 | One paid premium gen returns NB2 output |
| B | **Premium credit cost 20 → 10**/variant | P1 | VERY | `enhance-image:333,3543`; `_shared/scoringConstants.ts:44` + FE mirror `src/lib/scoringConstants.ts` | Premium gen charges 10/var | Deduction test |
| C | **Server-side model gate** = positive allow-list (NB2 ⇔ pro/elite/std/ultra/admin), not just trial-lock | **P1** | VERY | `enhance-image:491-510` | Freemium/Essential POSTing NB2 → downgraded or 403 | Direct-call test as freemium |
| D | Rename UI `banana-pro`/"FLUX 2 MAX" → "Nano Banana 2"; fix `hasFluxAccess`; show 10-cr cost | P2 | RECOMMENDED | `BananaModelSelector.tsx` | Selector reflects new model + price + access | Visual + 6-locale i18n |
| E | **Cap retouch cascade** (max identity+rescue gens/variant) + **count cascade cost** in budget guard | **P1** | VERY | `enhance-image:3084-3475,542-564` | ≤ N extra gens/variant; guard sees real €/credit | Worst-case burn test |
| F | **Per-user daily budget ceiling** (keep global as backstop) | P1 | VERY | `enhance-image:542-564`, new counter | One user cannot trip global 503 | Load test |
| G | Re-tune strength matrices for NB2 (v24.0 caps `2522-2645` were tuned for Pro Image/FLUX) | P2 | RECOMMENDED | `enhance-image` model-aware caps; `universalMatrix.ts` | NB2 output identity-safe | Score regression vs Nano |
| H | Switch per-variant scoring to `gemini-2.5-flash`; cache analysis by image hash | P2 | RECOMMENDED | `aiClient.ts:46`, analyze-image | ~3.5× scoring cost cut; repeat-analysis served from cache | Cost diff + cache hit test |
| I | Oracle/doc sync (model names, costs, matrix) | P2 | RECOMMENDED | `oracleKnowledge.ts` | Docs match code | Grep parity |

**No new P0** from §17. New **P1s**: server-side model gate (C), retouch-cascade cap + guard recalibration (E/F). These are **before-paid-scale**, not launch-blockers, *provided* the soft-launch volume stays under the global €30/day guard and the audience is small.

---

## 18. Future Failure Projection — 6 Months / 12 Months / 24 Months

> **Audit-only forecast.** Severity: **P0** survival · **P1** before paid scale · **P2** before scale · **P3** monitor. Likelihood: Low/Med/High. "Root cause" = a *current, code-verified* state, not speculation.

### 18.1 — 6-Month Risk Forecast (early paying users, first abuse, first refunds)

| Risk | Current root cause | Future failure scenario | Impact | Likelihood | Severity | Preventive action (when) |
|---|---|---|---|---|---|---|
| Monthly refill silently not running | `sync_monthly_credits` cron only registers **if pg_cron on at migration** (`20260502004`) | Month-2 subscribers don't get credits → refunds, churn, trust loss | Financial · Trust | Med | **P0** | Verify `cron.job` now (P0 #1, runbook above) — **now** |
| GDPR purge never ran | Purge cron shipped **commented-out** (`20260505004:277-292`) | Old face photos retained past policy → DPA complaint | Legal | Med | **P0** | Dry-run `preview_expired_history()`, then schedule — **now** |
| Free-tier denial-of-wallet | 30 cr/account, **no email gate**, fingerprint client-only, Turnstile soft-fail | Bot farm burns AI budget + global €30 guard 503s real users | Financial · Operational | High | **P1** | Email-verify gate + server fingerprint + Turnstile keys — **≤30 days** |
| Retouch cascade margin bleed | Identity/Rescue gens unbilled & uncapped (§17.3) | Heavy users push tiers negative; AI bill > revenue | Financial | Med | **P1** | Cap cascade + recalibrate guard (§17.8 E/F) — **before paid ads** |
| Price mismatch surfaces | Elite 29.99 (Plans) vs 27.99 (paywall) (`FreemiumPaywallDialog.tsx:53`) | User charged ≠ displayed → chargeback/“dark pattern” claim | Trust · Legal | High | **P1** | Reconcile all price strings — **now (P0 #7 already listed)** |
| RC double-credit | `rc-webhook` no idempotency (M4) | Retried webhook double-grants credits | Financial | Low–Med | **P1** | Idempotency table (if RC live) — **≤30 days** |
| Desktop “phone-stretched” | App pages pinned `max-w-2xl` (§16) | Paid users feel app < landing → refund-on-first-impression | Trust | High | **P1** | §16 Pareto pass — **before paid ads** |
| Mock scores challenged | Showcase scores hardcoded (`heroShowcaseData.ts`) | A user proves before/after is illustrative → trust hit | Trust | Med | **P1** | Label “illustrative” — **now (P0 #6)** |

### 18.2 — 12-Month Risk Forecast (recurring base, compliance exposure, competitors)

| Risk | Current root cause | Future failure scenario | Impact | Likelihood | Severity | Preventive action (when) |
|---|---|---|---|---|---|---|
| No cost/KPI dashboard | Cost tracked only as global counter, under-counted (§17.4) | Can't see which users/models lose money; silent margin erosion | Financial · Operational | High | **P1** | Per-gen/per-model cost ledger — **before 12 mo** |
| Gemini IPM ceiling hit | Synchronous, no queue (§17.5) | Peak concurrency → 429s mid-stream → failed gens, refunds | Product trust · Financial | Med | **P1→P0-on-scale** | In-flight lock now; pgmq queue when near IPM — **before scale** |
| Provider price/model change | Single provider, model ids hardcoded; no abstraction layer | Google deprecates `2.5-flash-image` or raises price → margin shock | Financial · Technical | Med | **P2** | Thin model-abstraction + price-watch alert — **before 12 mo** |
| Consent records thin | Signup has no explicit ToS/marketing consent checkbox (P1) | Can't prove consent for face processing on complaint | Legal | Med | **P1** | Consent checkbox + stored timestamp — **≤30 days** |
| Character-training consent | `characters`/`user_identity_profile` store identity data; consent provenance not recorded | “Withdraw consent” request can’t be honored cleanly | Legal | Med | **P2** | Per-character consent + deletion record — **before 12 mo** |
| Storage orphans accumulate | `purge_expired_history` deletes DB rows, **not Storage** (P1 #10) | Buckets balloon with un-referenced face images → cost + GDPR | Legal · Financial | High | **P1** | Add storage cleanup to purge path — **before 6–12 mo** |
| Plan-name sprawl | new + legacy `basic/standard/ultra` in enum | A mis-mapped legacy plan grants wrong credits | Financial · Technical debt | Low | **P3** | Document/retire legacy enum — **monitor** |
| Promo/gift-card abuse | Promo rate-limit client-side only; gift-card amount uncapped | Coordinated redemption or insider over-mint | Financial · Security | Med | **P2** | Server promo limit + gift cap — **before scale** |

### 18.3 — 24-Month Risk Forecast (serious scale, due diligence, multi-jurisdiction)

| Risk | Current root cause | Future failure scenario | Impact | Likelihood | Severity | Preventive action (when) |
|---|---|---|---|---|---|---|
| No audit trail for money/admin | Credit tx logged, but admin bypass (`isAdmin`) not separately audited | Acquirer can't reconcile credits ↔ revenue ↔ AI cost | Acquisition DD · Financial | High | **P2** | Immutable admin-action + cost audit log — **before funding/DD** |
| Schrems II / DPIA absent | No DPIA for US image processing (P1) | Regulator/acquirer flags unlawful transfer | Legal · Acquisition DD | Med | **P1** | DPIA + counsel review; consider Vertex EU — **before 12–24 mo** |
| Showcase image rights | Examples lack license record (being replaced w/ royalty-free, Q3) | DD asks for licenses; can't produce → valuation haircut | Acquisition DD · Legal | Med | **P2** | Keep license records for every replacement asset — **at replacement** |
| Provider lock-in | Hardcoded Gemini ids, no DPA on file with sub-providers | DD: “show your processor contracts” → none | Acquisition DD · Legal | Med | **P2** | Sign Google DPA; file it — **before DD** |
| Technical debt → acquisition debt | Dual identity tables, dead components, unauthorized working-tree patches | Code review during DD reveals messy history → price/speed hit | Acquisition DD · Technical debt | Med | **P2** | Repo hygiene + migrate off legacy table — **before DD** |
| Minors data exposure | No age gate today (P0) — if launched without it, 2 yrs of minor data may exist | Retroactive minors’ biometric data = severe liability | Legal | Med | **P0(now)→P1(legacy)** | Ship age gate at launch — **now** |
| Scaling/concurrency maturity | No queue, no priority lanes | At scale, no SLA story for enterprise/partners | Operational · Acquisition DD | Med | **P2** | Queue + priority lanes documented — **before scale** |
| No incident-response / SOP | No runbooks for refund, breach, data-access | DD: “show your IR plan” → none | Operational · Acquisition DD | High | **P2** | Lightweight SOPs (refund, breach, DSAR) — **before 12–24 mo** |

### 18.4 — What could hurt GlowRate later if ignored now? (founder summary, top 10)

1. **Monthly credits don't refill.** *Later:* month-2 paying users complain → refunds/churn. *Root cause:* `sync_monthly_credits` cron may not be registered (pg_cron). *Now (cheap):* run the P0 #1 runbook (5 min). *Later (expensive):* refunds + reputation. ✅ cheap-now.
2. **Free-tier bot farming.** *Later:* AI bill spikes; the global €30 guard 503s real users. *Root cause:* 30 cr/account, no email gate, client-only fingerprint. *Now:* email-verify + server fingerprint + Turnstile keys. *Later:* unbounded wallet drain. ✅ cheap-now.
3. **Retouch cascade eats margin.** *Later:* heavy users cost more than they pay. *Root cause:* Identity/Rescue generations are unbilled & uncapped. *Now:* cap cascade + recalibrate budget guard. *Later:* silent, hard-to-diagnose losses. ✅ cheap-now.
4. **Premium model reachable by non-payers.** *Later:* Essential/Freemium use the premium model (matrix only frontend-enforced). *Now:* one server-side allow-list check. *Later:* revenue leak + “why is it free for them.” ✅ cheap-now.
5. **GDPR purge never runs.** *Later:* face photos retained past policy → complaint. *Root cause:* purge cron commented-out by design. *Now:* dry-run + schedule. *Later:* regulatory exposure. ✅ cheap-now.
6. **Storage orphans.** *Later:* buckets full of un-referenced face images → cost + erasure gap. *Root cause:* purge deletes DB rows only. *Now:* add storage cleanup. *Later:* GDPR + storage bill. ◻ moderate-now.
7. **No cost dashboard.** *Later:* you can't see margin erosion until the invoice. *Root cause:* cost is a single under-counted global counter. *Now:* per-gen/per-model logging. *Later:* flying blind at scale. ◻ moderate-now.
8. **Price mismatch (27.99 vs 29.99).** *Later:* charged ≠ shown → chargeback/dark-pattern claim. *Now:* reconcile strings. ✅ cheap-now.
9. **No age gate.** *Later:* up to 2 years of minors' biometric-adjacent data accrued. *Now:* 1-hour signup gate. *Later:* severe, retroactive liability. ✅ cheap-now.
10. **Messy working tree / unlicensed showcase.** *Later:* acquisition DD finds unauthorized patches + no image licenses → valuation haircut. *Now:* repo hygiene + keep license records for replacement assets. *Later:* weeks of cleanup under deal pressure. ✅ cheap-now.

### 18.5 — Future Acquisition / Due-Diligence Risks

| Issue | Current evidence | DD concern (12–24 mo) | Preventive action now | Severity |
|---|---|---|---|---|
| IP / showcase image rights | Examples being replaced w/ royalty-free (Q3) | “Show licenses for marketing assets” | Keep a license record per replacement asset | P2 |
| User consent records | No explicit consent checkbox at signup | “Prove consent for face processing” | Add checkbox + stored timestamp | P1 |
| Data deletion completeness | Account-deletion purges storage; **retention purge does not** (P1 #10) | “Demonstrate full erasure” | Add storage cleanup to retention path | P1 |
| Payment record consistency | LemonSqueezy (web) + RevenueCat (mobile); RC lacks idempotency | “Reconcile every payment ↔ credit grant” | RC idempotency + unified ledger | P1/P2 |
| Credit accounting cleanliness | Atomic RPCs good; allocation numbers differ (600/1200 migration vs 650/1250 webhook) | “Why don't allocations match?” | Unify allocation SSOT | P2 |
| Untracked model costs | Global under-counted counter only (§17.4) | “Per-user/per-model cost?” | Cost ledger + accurate anchor | P2 |
| Audit logs | Credit tx logged; admin actions not separately audited | “Show admin-action audit trail” | Immutable admin/cost audit log | P2 |
| Security shortcuts | Promo limit client-side; gift-card uncapped; fingerprint client-only | “Walk through abuse controls” | Server-side promo/gift/fingerprint | P1/P2 |
| Admin bypass documentation | `isAdmin` bypasses gates (intended) but undocumented | “Document privileged paths” | Written admin-bypass note + separation from plan | P2 |
| Marketing claims substantiation | “10K+” confirmed real (Q4); scores illustrative | “Substantiate every claim” | Label illustrative; keep proof of 10K+ | P1 |
| Biometric/privacy risk | Face AI, no DPIA, no age gate (P0) | “DPIA? minors handling?” | DPIA + age gate + Vertex-EU option | P0/P1 |
| Provider contracts/DPAs | Gemini direct, DPA available but not confirmed signed | “Show processor DPAs” | Sign + file Google DPA | P2 |
| Repo history hygiene | Unauthorized patches/assets in working tree (P0 #5) | Code review reveals mess | Clean tree + meaningful history | P1 |

---

### 🔭 Audit Coverage Correction (honest self-audit, per plan2.txt §9)

1. **Why was final model strategy not covered the first time?** The original audit scoped to launch *blockers* (legal/financial-integrity/trust/working-tree) and treated the AI engine as "verified strong" — so model **economics, provider legal posture, and concurrency-at-scale** were under-weighted as "not day-one blockers." That was a real omission: they are not launch-day blockers, but they are **before-paid-scale** risks and **acquisition** risks, and the credit/cost math directly affects survival.
2. **Could other launch-critical topics have been missed?** Yes — this addendum itself surfaced **3 new P1s** (server-side model gate, retouch-cascade margin bleed + guard mis-calibration, per-user budget ceiling) that the first pass missed. That implies the **economic/abuse-at-scale** lens was the weakest dimension of the original audit.
3. **Extra sweeps performed to reduce omission risk:** parallel evidence agents on (a) model architecture, (b) credit/payment economics, (c) concurrency/abuse, plus (d) external provider pricing/GDPR research — all cross-checked against code file:line.
4. **Categories re-checked after this addendum:** AI provider/model strategy ✅ · concurrency/scaling ✅ · payment economics ✅ · credit economics ✅ · analysis/scoring cost ✅ · plan-based feature access ✅ (found the gating gap) · soft-launch vs scale infra ✅ · provider legal/commercial risk ✅.

**Honest verdict:** the first audit was strong on security/legal/trust but **blind to unit economics and abuse-at-scale**. Neither addendum changes the **launch-day P0 count**, but both **raise the before-scale P1 bar** — and §18 shows several P1s are *cheap now, expensive later.*

---

## 19. Security Evidence Appendix — Verified Code Proof

> **Purpose:** prove whether "the security backbone is genuinely strong" is verified from *current* code, not inherited from earlier audits. Built from a fresh 4-agent sweep on 2026-06-10 (auth/plan-gates · credits/RLS · webhooks/rate-limits/admin · risky-pattern sweep), each line cross-checked against source. **Audit-only — no code modified.** Confidence: **High** = quoted code confirms it; **Medium** = strongly implied but one hop unread; **Low/UNVERIFIED** = not inspected.

### 19.1 Auth gates — can an unauthenticated request trigger paid AI?

| Claim | Evidence file:lines | What was verified | Not verified | Residual risk | Confidence |
|---|---|---|---|---|---|
| enhance-image rejects no-auth **before** any paid call | `enhance-image/index.ts:219-224` (fast-exit no header), `445-448` (`getUser`), `468` (is_blocked) | 401 returned before any Gemini call; watermark forced for non-paid (`478`) | — | None | **High** |
| analyze-image rejects no-auth before analysis | `analyze-image/index.ts:1293-1310` (`getUser`, 401 path) | 401 before the paid Gemini vision call | `isInternal` bypass (`1295`) trusts service-role key | Key-leak only (infra compromise) | **High** |
| Character **generation** gated Pro+ server-side | `generate-from-character/index.ts:87-98` (auth), `108-114` (`ALLOWED_PLANS` → 403) | Freemium/Essential get 403 server-side | — | None | **High** |
| Character **management** gated Pro+ server-side | `manage-character/index.ts:131-142` (auth), `149-163` (`ALLOWED_PLANS` → 403) | Create/update/duplicate require Pro+ | read-only delete allowed all tiers (intended) | None | **High** |
| create-checkout requires auth, injects user server-side | `create-checkout/index.ts:31-49` (`getUser`), `65-69` (SKU allow-list) | JWT verified; SKU validated; user_id not client-trusted | — | None | **High** |
| delete-account-data requires auth | `delete-account-data/index.ts:66-93` | 401 if unauth; erasure scoped to caller | E2E prod run still pending (P0 #4) | None (code) | **High** |
| config.toml JWT flags | `supabase/config.toml` — enhance-image `verify_jwt=true` (28), analyze-image (20), health/telegram `verify_jwt=false` (50,54) | Public functions are intentional (health probe, telegram webhook) | 7 minor functions (consult-oracle, refund-credits, diagnose-*, summarize/validate-improvements, notify-webhook) flagged `verify_jwt=true` in config but bodies not read | Low (runtime enforces JWT when flag true) | **Medium** |

### 19.2 Atomic credits

| Claim | Evidence file:lines | Verified | Not verified | Residual risk | Confidence |
|---|---|---|---|---|---|
| Deduction is atomic (`FOR UPDATE` + balance check + audit) | `migrations/20250104_atomic_credits.sql:5-77` (lock 23-28, check 45-49, audit 57-72) | Row-locked, can't double-spend concurrently | — | None | **High** |
| Deduction happens **before** generation | `enhance-image/index.ts:578` (deduct) vs `3670` (generation loop) | Deduct precedes generation by ~3000 lines | — | None | **High** |
| SSE-failure refund capped ≤20, operationId-guarded | `migrations/20260310_v1_industrial_shield.sql:81-149` (cap 97-101, lock 103-108); calls `enhance-image:3687, 3710` | Full + partial refund paths, audit-trailed | — | None | **High** |
| analyze-image does **not** deduct | `analyze-image/index.ts` (no `deduct` match) — *but charged 1 cr elsewhere?* see §19.5 | Confirmed no deduction in this fn | Cross-ref: analysis credit handling lives in caller | Low | **Medium** |
| Admin credit bypass is intentional + scoped | `20250104_atomic_credits.sql:36-43` (`has_role` → skip); `enhance-image:465` | Admins skip deduction by design | — | None | **High** |
| ⚠️ **Deduction idempotency** | `20250104_atomic_credits.sql` — `operation_id` param exists, **no UNIQUE constraint** | operation_id logged for refunds | A retried deduct with a fresh id double-charges; no DB-level dedup on deduction | **Double-deduct on client retry** (user-harming, not us) | **High** (gap confirmed) |

### 19.3 RLS & column lockdown

| Claim | Evidence file:lines | Verified | Residual risk | Confidence |
|---|---|---|---|---|
| Users can't write own `credits`/`role`/`subscription_status`/`is_blocked` | `migrations/20260605002_lock_profiles_columns.sql:5-15` (REVOKE UPDATE, GRANT only safe cols) | Protected columns excluded from the grant whitelist | None | **High** |
| Users can't self-grant admin | `migrations/20251003063744_…sql:42-50` (`user_roles` INSERT `WITH CHECK has_role(...,'admin')`) | Only existing admins can insert roles | None | **High** |
| `credit_transactions` user-scoped, insert only via DEFINER | `20250104_atomic_credits.sql:165-178` | Users SELECT own; no direct INSERT/UPDATE | None | **High** |
| `characters` / `user_identity_profile` per-user isolation | `20260427002_characters_multi_v1.sql:97-126`; `20260224000_user_identity_profile.sql:25-37` | `auth.uid()=user_id` on all ops | None | **High** |
| `promo_codes` / `gift_cards` public SELECT is safe-by-design | `20250930090212_…sql:100-105, 132-139` | SELECT exposes no other-user PII (claim-by-code model); writes are atomic/admin | brute-force (see §19.5) | **High** |
| `generated-images` bucket is **public** | bucket migration `20250930164854` (public=true) | Anyone with the URL can view a generated image | privacy: enhanced photos are URL-public, not per-user-private | **High** |
| `character-photos` bucket private + signed URLs | bucket `20260427…` (public=false); `generate-from-character:186`, `enhance-image:890` `createSignedUrl` 1h | Source face photos are private, time-limited | None | **High** |

### 19.4 Webhook signatures

| Provider | Evidence file:lines | Verified | Status |
|---|---|---|---|
| **LemonSqueezy** (web, live) | `lemonsqueezy-webhook/index.ts:46-59` (HMAC, fail-closed 401), idempotency `113-148` + `migrations/20260606001_lm_orders.sql` (unique `idempotency_key`); HMAC constant-time `_shared/lemonsqueezyClient.ts:22-40` (XOR loop) | Fail-closed + idempotent + atomic credit grant | ✅ **Production-ready** |
| **RevenueCat** (mobile, later) | `rc-webhook/index.ts:70-79` (shared-secret, fail-closed); 7 event handlers `128-304` | Fail-closed secret, all events handled | ⚠️ **No idempotency table** → replay double-credits (M4, P1) |
| **Stripe** | repo-wide grep | Zero active code (only "coming with Stripe" placeholder text) | ✅ N/A |
| **admin-simulate-purchase** | `admin-simulate-purchase/index.ts:37-45` (`assertAdmin`); `_shared/assertAdmin.ts:24-32` (`user_roles` role=admin → 403) | Admin-only; blocks destructive events on non-test accounts | ✅ Safe |

### 19.5 Rate limits & abuse — the weakest surface

| Claim | Evidence file:lines | Verified | Residual risk | Severity |
|---|---|---|---|---|
| enhance-image tiered rate limit (server-side, DB-backed) | `enhance-image/index.ts:503-510`; `_shared/securityGuards.ts:32-93` (counts `enhancement_history`) | 3/10/20/60 per-min per tier, server-enforced | None | OK |
| Global daily budget guard | `enhance-image/index.ts:542-564`; `migrations/20260503002_…` (`daily_usage_counters`) | €30/day global cap before deduction | global-only; mis-calibrated anchor (§17.4) | P1 (§17) |
| ✅ analyze-image **IS** rate-limited (sweep false-alarm retracted) | `analyze-image/index.ts:10` (import), `:1336-1342` (`checkRateLimit(... DEFAULT_RATE_LIMIT)` → 429) | 5/min server-side, DB-backed — confirmed by targeted grep after a sweep agent wrongly reported "none" (it only read the first 400 lines; the call is at 1336) | — | None | **High** |
| ⚠️ **generate-from-character / manage-character: no rate limit** | grep both files → 0 `checkRateLimit` matches | Confirmed absent across whole files | Pro+ gated (attacker must pay), so flood is self-limited; still uncapped per-account | **P2 (new)** |
| ⚠️ **generate-from-character NO rate limit** | `generate-from-character/index.ts` (no `checkRateLimit`) | Confirmed absent | Pro+ gated, but a paid account can flood generation | **P2 (new)** |
| ⚠️ manage-character: only ref-photo upload throttled (6s) | `manage-character/index.ts:388-394` | create/update have no DB rate limit | character spam within 5-char cap | **P2 (new)** |
| Promo redemption atomic; gift-card atomic | `20260502_p0_launch_fixes.sql:30-89`; `20260414_v16_4_blindage_credits.sql:9-91` (FOR UPDATE) | No double-redeem; per-user dedup | no per-attempt throttle → code brute-force (mitigated by code space) | P2 |
| Promo rate-limit client-side only | `RedeemCodeCard` localStorage (frontend) | Server atomic check is the real guard | bypassable throttle (M, already P1 #12) | P1 (listed) |
| Turnstile soft-fail until keys set | `verify-turnstile/index.ts:13-17` | Off until `TURNSTILE_SECRET_KEY` set | bot signup until configured | P1 (listed) |

### 19.6 Admin security

| Claim | Evidence file:lines | Verified | Residual risk | Confidence |
|---|---|---|---|---|
| `has_role()` is `SECURITY DEFINER` with hardened `search_path` | `20251003063744_…sql:15-28` (DEFINER 19, `SET search_path=public` 20) | Safe definer | — | **High** |
| `profiles.role` removed → single source `user_roles` | same migration, line 95 (`DROP COLUMN role`) | No split-brain admin | — | **High** |
| Admin RPCs check role internally + `REVOKE FROM PUBLIC` | `20260605001_admin_credit_block_rpcs.sql:9-41` (`has_role` 16/29, REVOKE 37-41) | Normal user calling → "NOT_ADMIN" error | — | **High** |
| Edge admin guard centralized | `_shared/assertAdmin.ts:7-36` | One audited gate for admin functions | — | **High** |
| ⚠️ `search_path` not confirmed on **all** DEFINER functions | grep: 15+ DEFINER fns; confirmed on `has_role`, `redeem_gift_card_v2`; others unread | Sample safe | a DEFINER fn missing `SET search_path` = injection surface | **P2 (audit needed)** |

### 19.7 Fresh-sweep findings (things prior audits missed)

1. ⚠️ **telegram-handler `action:'notify'` is unauthenticated** — `SupportPage.tsx:49` / `CombisTab.tsx:48` call it with the **public anon key** as Bearer; the function validates the *Telegram webhook* secret (`index.ts:998-1014`) but the `notify` branch performs **no JWT check**. Anyone hitting the endpoint can spam our Telegram channel. → **P2 (new)** — limited blast radius (our own channel), but should validate the JWT.
2. ⚠️ **`.env` tracked with the anon key** (`.env:2`). Anon keys are public by design (P3 hygiene), but the file should be git-ignored.
3. ✅ **CORS**: whitelist, no wildcard (`_shared/corsHeaders.ts:51-76`). Clean.
4. ✅ **Service-role key**: backend-only, never in `src/` bundle; writes not driven by raw user input. Clean.
5. ✅ **Logging**: user IDs truncated, base64 omitted (`analyze-image:1314`, `telegram-handler/generationTest.ts:420`). Clean.
6. ✅ **SQL injection**: all RPC calls parameterized; no string-built SQL. Clean.
7. ✅ **Frontend `subscription_status` gates** are UI-only; backend is authoritative (cross-checked §19.1). Acceptable.

### 19.8 Coverage matrix

| Security area | Fully inspected? | Evidence count | Highest severity found | Remaining uncertainty |
|---|---:|---:|---|---|
| Auth | ✅ | 7 | — (strong) | 7 minor fns config-only |
| Authorization (plan gates) | ✅ | 4 | — | — |
| RLS | ✅ | 7 | — | — |
| RPC security | ✅ | 6 | P2 (search_path audit) | full DEFINER list unread |
| Edge Functions | ◑ | 14 | P1 (analyze rate-limit) | 7 minor fns bodies unread |
| Storage | ✅ | 3 | P2 (generated-images public) | — |
| Secrets | ✅ | 3 | P3 (.env tracked) | — |
| Payments | ✅ | 4 | P1 (RC idempotency) | — |
| Webhooks | ✅ | 4 | P1 (RC idempotency) | — |
| Credits | ✅ | 6 | P2 (deduct idempotency) | — |
| Rate limits | ✅ | 7 | P2 (char fns) | analyze-image confirmed OK (5/min) |
| Admin | ✅ | 5 | P2 (search_path) | full DEFINER list |
| Character Training | ✅ | 3 | P2 (no rate limit) | — |
| AI generation | ✅ | — | P1 (§17 cascade) | — |
| AI analysis/scoring | ✅ | 3 | — (rate-limited 5/min, `:1336`) | analysis credit-charge path |
| Promo/gift cards | ✅ | 4 | P2 (brute-force) | — |
| Logging/Sentry | ✅ | 3 | — | — |
| Privacy/deletion | ◑ | 3 | P0 #4 (E2E unrun) | prod run pending |
| Frontend-only guards | ✅ | 3 | — (backend authoritative) | — |
| Public assets | ✅ | 2 | P3 | — |

### 19.9 Re-evaluation of the "security backbone is strong" claim

1. **Still accurate?** **Yes, but narrowed.** It is accurate for **data security & privilege control** (auth, RLS, column lockdown, admin model, webhook signatures, atomic credits) — these are strongly proven. It is **overstated for abuse/cost-control**, where real gaps exist (missing rate limits, no deduction idempotency, no per-user cost cap, one unauthenticated notify path).
2. **Strongly proven:** unauthenticated requests can't trigger paid AI; users can't escalate to admin or edit their own credits/plan; LemonSqueezy webhook is fail-closed + idempotent; admin RPCs are server-authoritative; private face photos use signed URLs.
3. **Only partially proven:** 7 minor edge functions verified by config flag, not body; `search_path` confirmed on a sample of DEFINER functions, not all.
4. **Uncertain / gaps:** generate-from-character & manage-character rate limits (absent, but Pro+ gated); credit-deduction idempotency (absent); telegram `notify` auth (absent); generated-images bucket is public. *(Note: a sweep agent claimed analyze-image had no rate limit — a targeted grep **disproved** it; it is limited 5/min at `:1336`. The false positive is retained transparently in §19.5 as a reminder that agent findings were independently verified.)*
5. **Topics under-covered by the first audit:** abuse-protection breadth on the *character* endpoints, deduction-retry idempotency, the unauthenticated telegram `notify` path. The first audit asserted strength from the *presence* of good primitives without testing *coverage* of every endpoint.
6. **Changes to counts:** **P0 unchanged (6)** — no new data-breach/privilege blocker; the global €30/day guard caps total exposure. **P1 unchanged (13)** — the one candidate (analyze-image rate limit) was a false alarm, verified and retracted. **P2 +3 → 15** (telegram `notify` JWT; generate-from-character + manage-character rate limits; deduction-idempotency + DEFINER `search_path` audit + public-bucket review).
7. **Launch decision:** **Unchanged — `CONDITIONAL LAUNCH AFTER P0 FIXES`.** The evidence *confirms* the core is safe to launch behind the existing P0 gate; the new items are pre-paid-scale hardening, not day-one blockers. The honest correction is to the *wording*: "strong **data**-security backbone; abuse/cost-control needs hardening before paid scale."

---

## 20. Payment Processor Risk — Frozen-Funds Resilience & LemonSqueezy Re-evaluation

> **Why this section exists:** the founder asked whether LemonSqueezy should be reconsidered to avoid **frozen funds / held payouts**, and which processor is most "AI-app-friendly." Built from a 3-track cited web-research sweep on 2026-06-10 (MoR processors · direct processors · AI-app frozen-funds best-practice). **Audit-only — no code, no provider switched.** Every load-bearing claim is linked.

### 20.1 The decisive reframe — content policy, not payout mechanics

For an app that **enhances human faces with AI**, the #1 frozen-funds trigger is **content-policy classification**, not the payout schedule. AI face-editing sits one interpretation away from "face manipulation / human likeness / deepfake," exactly the clause Visa/Mastercard tightened in 2024–2026. **This flips the intuitive answer:** switching from LemonSqueezy to the popular "indie" MoRs (Paddle, Polar) would *increase* this risk, because they **explicitly restrict or ban** face-manipulation content, while LemonSqueezy's policy wording does **not** name it. Source: [Paddle AUP — Category 16 "human-like faces (Restricted)", face swaps/deepfakes/likeness-without-consent prohibited](https://www.paddle.com/help/start/intro-to-paddle/what-am-i-not-allowed-to-sell-on-paddle); [Polar Acceptable Use — bans "face swaps or deep fakes," AI content = enhanced scrutiny](https://polar.sh/docs/merchant-of-record/acceptable-use); [Stripe restricted-businesses — only **adult** AI content named](https://stripe.com/legal/restricted-businesses); [PlatformPolicy — "grey-area" enforcement by interpretation](https://platformpolicy.com/resources/prohibited-restricted-businesses-guide).

### 20.2 Comparison (research date 2026-06-10)

| Processor | Model | AI **face-edit** policy | Frozen-funds / reserve behavior | Payout cadence | EU fit / fees | Verdict for GlowRate |
|---|---|---|---|---|---|---|
| **LemonSqueezy** (current) | MoR | ✅ **Cleanest wording** — prohibited list does **not** name AI face-editing/deepfakes ([LS prohibited](https://docs.lemonsqueezy.com/help/getting-started/prohibited-products)) | Clean indie reputation; follows Stripe risk holds. No documented standing reserve | Stripe rolling | 5%+$0.50, +1% intl payout ([LS fees](https://docs.lemonsqueezy.com/help/getting-started/fees)) | **KEEP as primary** — but note Stripe-acquisition uncertainty (20.3) |
| **Stripe (direct)** | You = merchant | ✅ Permissive — only **adult**-AI banned | You bear reserve risk: ~10% / 90d typical, up to 180–210d, can be imposed without warning ([Stripe reserves](https://support.stripe.com/topics/reserves); [terms.law](https://terms.law/2025/03/03/when-stripe-holds-your-money-the-definitive-legal-guide-to-getting-your-funds-released/)) | Rolling | **1.5%+€0.25** EEA cards — cheapest; **but you handle EU VAT** | **Best ALTERNATIVE / backup** (continuity: LS *is* Stripe) |
| **Mollie** (EU-native) | You = merchant | ⚠️ **UNCLEAR** (AUP page 403'd) | Risk-based reserve %, undisclosed; commits to notify | **Daily** (incl. weekends) | €0.25+interchange — best EU economics; **you handle VAT** | EU-native backup **only after written AI approval** |
| **Paddle** | MoR | ❌ **Restricts** human-like faces; bans face swaps/deepfakes/likeness-without-consent | Post-**FTC $5M settlement (Jun 2025)** → stricter; documented **silent permanent suspensions** ([FTC](https://www.ftc.gov/news-events/news/press-releases/2025/06/paddle-will-pay-5-million-settle-ftc-allegations-unfair-payment-processing-practices-facilitation); [Indie Hackers](https://www.indiehackers.com/post/paddle-suspended-my-account-permanently-d73b5cc3f7)) | **Monthly** (paid by 15th) | 5%+$0.50 +2–3% FX | **Higher risk for a face app** — only if pre-approved in writing |
| **Polar.sh** | MoR | ❌ **Bans** face swaps/deepfakes; AI = enhanced scrutiny | ⚠️ Master Terms allow reserve + **hold up to 120 days** on high-risk/suspended ([Polar terms](https://polar.sh/legal/master-services-terms)) | Manual, ~3–9 biz days | 5%+$0.50 (lower at scale) | **Risky** unless explicitly approved |
| **FastSpring** | MoR | ⚠️ UNCLEAR (no public clause) | **45-day new-account hold + 14-day settlement delay on every txn** — funds always lag ~2 wks ([FastSpring payouts](https://developer.fastspring.com/docs/when-and-how-to-receive-payouts)) | 2×/mo, monthly, or weekly | ~5–8.9% +2.5% FX | Stable but **slow cash flow**; ironically *more* money locked up |
| **Gumroad** | MoR | ❌ No protective stance; aggressive auto-moderation | ❌ **Worst** — auto-suspend on a single chargeback, months-long holds ([Gumroad suspension](https://gumroad.com/help/article/160-suspension); [Trustpilot](https://www.trustpilot.com/review/gumroad.com)) | Weekly | 10%+$0.50 (~12.9% effective) | **Avoid** |

### 20.3 Verdict — keep LemonSqueezy as primary; the *alternative* is Stripe, not Paddle/Polar

**Recommendation: do NOT reflexively switch away from LemonSqueezy.** The evidence inverts the intuition:
- **On the dominant risk (face-content classification), LemonSqueezy is among the *safest*** — its prohibited list doesn't name AI face-editing, whereas the popular MoR alternatives (Paddle, Polar) explicitly restrict it. Switching to them would *raise* the freeze/termination risk for a face app.
- **As an MoR, LemonSqueezy already shields the two biggest indie liabilities:** it is the merchant of record, so it **bears chargeback handling and EU VAT/GST** — a major win for a solo EU founder ([LS MoR](https://www.lemonsqueezy.com/reporting/merchant-of-record)). The catch is that on a chargeback it deducts the refund + ~$15 fee from your next payout and will suspend you if your dispute ratio runs hot ([buildmvpfast](https://www.buildmvpfast.com/blog/lemon-squeezy-vs-polar-paddle-merchant-of-record-2026)) — i.e. MoR outsources the *mechanics* of the chargeback problem but not the *ratio discipline*.
- **The one genuine LemonSqueezy concern is strategic, not freeze-related:** Stripe acquired it (Jul 2024) and is steering merchants toward **Stripe Managed Payments**; as of the 2026 update LS still runs standalone and migration is **not forced**, but treat it as on a long-term glide path ([TechCrunch](https://techcrunch.com/2024/07/26/stripe-acquires-payment-processing-startup-lemon-squeezy/); [LS 2026 update](https://www.lemonsqueezy.com/blog/2026-update)).

**Therefore — the best *alternative/successor* to line up is Stripe direct / Stripe Managed Payments**, not another indie MoR: it's the natural continuity path (LS is already Stripe under the hood), it's the most **AI-permissive** policy of the direct processors (only adult-AI banned; >75% of the Forbes AI 50 run on Stripe — [Stripe AI](https://stripe.com/use-cases/ai)), and the trade-off (you'd bear reserve risk + EU VAT) is exactly what Stripe Managed Payments is being built to absorb. For EU-local economics, **Mollie** (daily payouts, cheapest EU debit) is the strongest EU-native backup — **but only after written confirmation that face-enhancement is acceptable** (their AUP was unverifiable). **Avoid Paddle/Polar for a face app; avoid Gumroad outright.**

### 20.4 What actually prevents frozen funds (matters more than the processor)

The research is unanimous: **redundancy + hygiene beats processor choice.** Mandatory before the first real charge / before paid ads:
1. **Get written AUP pre-approval.** Email LemonSqueezy (and any backup) describing the exact use case — *"AI enhancement/retouching of the user's **own** uploaded photos, faces included; no face-swap, no deepfake, no third-party likeness, no NSFW"* — and keep the written "approved" reply. This neutralises the single biggest risk (interpretation-based termination).
2. **Stand up a dormant backup processor, fully KYC'd, day one.** Below ~$250–500k/month, full active-active routing isn't justified ([merchantw](https://merchantw.com/5-redundancy-strategies-for-payment-uptime/)); a *pre-verified, settlement-tested, idle* second account (Stripe direct or Mollie) you can switch to within hours is the right posture ([onrampfunds](https://www.onrampfunds.com/guides/9-proven-strategies-to-mitigate-payment-processor-funding-risks)).
3. **Cash buffer** — keep several weeks of AI/infra costs in a separate account so a 90–180-day hold can't kill the company.
4. **Chargeback discipline** — keep dispute ratio **well under 1%** ([chargeback.io](https://www.chargeback.io/blog/stripe-chargeback-policy)); Visa VAMP threshold drops to **1.5% on 1 Apr 2026** with no warning tier ([Forter](https://www.forter.com/blog/visas-updated-vamp-program/)). Tactics: brand-matching billing descriptor, pre-renewal email, 1-click cancel + self-serve refund, 3-D Secure.
5. **Gradual volume ramp + pre-notify the processor** before any viral/promo spike — an *announced* spike is fine; a surprise 10× from a cold account looks like fraud and triggers holds ([luqra](https://www.luqra.com/blog/why-payment-processors-hold-funds/)).
6. **Branding guardrail** — market strictly as "photo/portrait enhancement," never "AI likeness" or sexualised framing, to stay clear of the deepfake-adjacent prohibited zone.

### 20.5 Classification & effect on counts

- **No processor switch is required to launch.** LemonSqueezy stays primary; the action is to **harden**, not replace.
- **New P1 (before paid scale):** *Payment-resilience pack* — (a) written AUP pre-approval for the face-enhancement use case, (b) a dormant KYC'd backup processor (Stripe direct or Mollie), (c) cash buffer + chargeback-hygiene checklist. Rationale: cheap now, company-ending later; directly addresses the founder's frozen-funds concern. **P1 count 13 → 14.**
- Cross-refs: connects to §9 (price consistency reduces disputes), §17.4 (cost spikes), §18.1 (first chargebacks/refunds), §19.4 (webhook idempotency = no double-charge disputes).
- **Launch decision unchanged** — `CONDITIONAL LAUNCH AFTER P0 FIXES`. This is a pre-paid-scale hardening item, not a day-one blocker; the existing LemonSqueezy integration is production-ready code (§19.4).

**Honest bottom line:** the founder's instinct to question the processor was right to *test*, but the evidence says the answer is **"keep LemonSqueezy, add a Stripe/Mollie backup and written AI approval"** — not "switch." The freeze risk for a face-AI app is reduced far more by **AUP pre-approval + redundancy + chargeback hygiene** than by trading one MoR for another that happens to be *stricter* on faces.

---

*Audit complete — 2026-06-10 — READ-ONLY. No code modified, no commit, no deploy, no push. Single deliverable: this file. §17 (AI model/cost/scaling), §18 (future failure projection), §19 (security evidence appendix) and §20 (payment-processor frozen-funds resilience) added per founder addenda; founder decision to replace banana-pro with Nano Banana 2 @ 10 cr recorded as intended-state. Counts after §20: P0 6 · P1 14 · P2 15. Recommended next step: run P0 #1 runbook, then execute §14 checklist 1–6 (P0 block); schedule §17.8 + §18 + §19 + §20 P1/P2 hardening before paid acquisition.*
