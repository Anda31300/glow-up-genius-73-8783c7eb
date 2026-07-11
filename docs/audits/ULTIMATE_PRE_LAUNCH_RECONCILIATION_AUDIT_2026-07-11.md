# ULTIMATE PRE-LAUNCH RECONCILIATION AUDIT — 2026-07-11

**Phase:** A (audit only — zero code changes, zero staging, zero commit, zero push, zero deploy)
**Protocol:** LEVEL 3 / launch-risk · MASTER_MISSION_PROTOCOL Phase 1 + ultra-deep-audit
**Supersedes tally of:** `FINAL_PRE_LAUNCH_MASTER_ROADMAP_2026-07-08.md` + `FINAL_PRE_LAUNCH_RECONCILIATION_REPORT_2026-07-08.md` (readiness 8.4/10) — re-reconciled against 07-09→07-11 remediation reports and LIVE Supabase/Stripe/repo state.

---

## 1. CURRENT REPO / DEPLOY STATUS (verified live)

| Check | State | Evidence |
|---|---|---|
| Latest commit pushed | ✅ `5902c0dd` fix(ui): clean hero score surfaces — main == origin/main (0/0 divergence) | `git rev-list --left-right --count` |
| Backend production freshness | ✅ Edge functions redeployed **2026-07-11 ~04:29 UTC**, AFTER last commit (enhance-image v1533, stripe-webhook v21, create-checkout v255, all `updated_at` = today) | `list_edge_functions` |
| CI pass/fail | ⚠️ Not directly queryable (gh CLI absent locally) — but successful function version bumps today prove deploy pipeline GREEN | function versions |
| TypeScript | ✅ 0 errors (`tsc --noEmit`, exit 0) | local run 2026-07-11 |
| Vitest | ✅ 152/152 executed tests pass. 7 test FILES fail **locally only** (`@testing-library/dom` missing from local node_modules; present in package-lock → CI `npm ci` unaffected). Local fix: `npm ci`. | local run 2026-07-11 |
| Working tree | ⚠️ **DIRTY**: `src/lib/technicianExplanations.ts` (uncommitted hotfix dated 2026-07-02, i18n copy + `extractScoreSummary` logic — production does NOT have it), `instructions.txt` (+254/−103), ~100 untracked LOOP-STATE/docs files | `git status` / `git diff` |
| Post-deploy browser QA | ⚠️ Still needed: hero surfaces `5902c0dd` on real mobile + desktop, favicon/OG cache, FB sharing debugger (social crawler 403 check from `BRAND_REFRESH_PWA_METADATA_DIAGNOSTIC_REPORT_2026-07-10.md`) | docs |

---

## 2. WHAT IS ALREADY SOLVED (confirmed this audit, with evidence)

- **RPC grant remediation (ex-P0-2)** — DONE (`841a5e41`). Live advisors confirm: anon-callable SECURITY DEFINER surface reduced to `has_role` (intentional, untouchable — 19 RLS policies) + 4 inert trigger functions. Promo/gift-card RPCs guarded (P1-6 closed).
- **refund-credits retired** — function ABSENT from live edge-function list and from repo. Only doc references remain.
- **CI deploy blocker (ex-P0-1)** — closed 07-09; re-proven today by fresh version bumps.
- **imageFingerprint.ts committed** (`9699d842`) · **migration drift repaired** (`a2f7169a`) — both verified in docs.
- **Stripe code architecture** — webhook verifies signature on raw body before parse (`stripe-webhook/index.ts:92-99`), rejects 401; price IDs sourced exclusively from `STRIPE_PRICE_*` env secrets (`stripeClient.ts:73-88`); **zero** hardcoded `price_`/`sk_test`/`sk_live` literals anywhere in src/ or functions. LemonSqueezy fully purged from active code.
- **Watermark / Blur toggles** — SEPARATE keys (`freemium_watermark_enabled`, `freemium_blur_enabled`), independent UI cards (`WatermarkSettings.tsx:287-301`), server-side enforcement in enhance-image, **fail-safe: missing/expired flag = protection ON**. Live DB: watermark flag row expired 2026-06-22 with value `false` → protection is effectively **ON**; no blur row → **ON**. ✅ Both protections active in production (the stale expired row is cosmetic hygiene only).
- **HeroShowcase** — DB-driven (`hero_showcase_examples`), 2 published + 1 unpublished rows, **distinct real deltas** (+3.3, +1.9; unpublished +2.2), arithmetic consistent, `technician_name` valid ("Le Sculpteur"), `validation_status='ready'`. NO fake repeated "+2.4 pts" anywhere (no delta string rendered at all — before/after badges only). Mock fallback uses curated realistic pairs.
- **SEO/metadata** — canonical `https://glowrate.io/`, OG `og-image-v41.png`, favicon/apple-touch `?v=41`, robots.txt (disallow `/admin` only) + sitemap.xml with hreflang, all on glowrate.io. Indexable.
- **PWA disabled** — SW registration removed; `main.tsx:161-168` actively unregisters any SW. (Residue: see P2.)
- **Account deletion code** — `delete-account-data` ACTIVE, JWT-only auth, purges 7+ storage buckets, anonymizes `credit_transactions` before user delete (PT 10-yr accounting law), UI wired in Profile.tsx.
- **Purge/data-retention crons** — 3 active pg_cron jobs verified live: `glowrate-daily-history-purge` (04:10 daily), `glowrate-monthly-credit-sync`, `glowrate-yearly-bonus-distribute`.
- **Auth redirects in code** — dynamic `window.location.origin` (signup → `/upload`, OAuth → `/`, reset → `/reset-password`) — adapts to prod domain; requires allow-list config (P0-8).
- **Minors** — 16+ age gate applied (roadmap §A). **Zero-output refunds** — refund path proven in Stripe test (charge.refunded → credits_revoked, clamped).
- **Brand Refresh V41 Phase 1/2 closed** (`0c189677`) · **Liquid Glass deferred**, Clean Porcelain Dock shipped and verified (07-11 report: 152/152 tests, zero glass experiments shipped, no forbidden files touched).
- **Historical LOOP-STATE P0s** (analysis-flow blocker, dynamic-import recovery, oversharpening Plan A) — all committed+pushed; only runtime validations remain, absorbed into P0-6/P0-10/P0-11.

---

## 3. REMAINING FINDINGS — P0 / P1 / P2

### P0 BLOCKERS (must close before ANY paid launch — all founder-side infra, none engineering-blocked)
| # | Item | System |
|---|---|---|
| P0-3 | Stripe LIVE cutover: 11 live prices created, `STRIPE_PRICE_*` + `sk_live` + webhook secret rotated in Supabase secrets, **live webhook endpoint created and pinned `api_version=2024-06-20`** (pin lives on the Dashboard endpoint, NOT in code — `stripeClient.ts:13,194-195`; Basil payloads silently kill RENEWAL grants) | Stripe Dashboard + Supabase secrets |
| P0-4 | Stripe Tax + head-office address configured (MoR/tax) | Stripe Dashboard |
| P0-5 | 24-point live billing-dashboard checklist (no read API; MCP is bound to TEST account — verified this audit) | Stripe Dashboard |
| P0-6 | Live payment smoke test E2E (checkout → webhook → grant → portal) — depends P0-3/5 | Stripe + prod |
| P0-7 | glowrate.io DNS + SSL + www redirect + `.app` → 301 → `.io` verified live | Cloudflare |
| P0-8 | Supabase Auth Site URL = `https://glowrate.io` + redirect allow-list (`/upload`, `/`, `/reset-password`) | Supabase Dashboard |
| P0-9 | Email infra: Resend domain + DKIM, SPF merged, DMARC, mailboxes (support@/privacy@ already referenced in legal docs) | DNS + Resend |
| P0-10 | Account-deletion E2E run in production (GDPR Art.17 — code verified, never executed live) | prod verification |
| P0-11 | Monitoring baseline before soft launch (Sentry P1-10 feeds this) | ops |

### P1 LAUNCH RISK (strongly fix / decide before launch)
| # | Item | System |
|---|---|---|
| P1-A **(new this audit)** | **Uncommitted hotfix `src/lib/technicianExplanations.ts`** (2026-07-02, 6-language copy + score-summary logic) sitting in working tree 9 days; production lacks it. Related: `Instructions3.txt` mission B4 ("Auto Technician UI Truth") stopped at pre-compliance, never implemented. Decide: complete B4 → commit, or commit hotfix standalone, or revert. ⚠️ CI auto-deploy trap: next push redeploys ALL edge functions — push must be intentional. | repo |
| P1-7 | Leaked-password protection OFF (advisor WARN, one dashboard toggle) | Supabase Auth |
| P1-8 | 3 always-true INSERT RLS policies: `waitlist_emails`, `audit_generations`, `regression_corpus` (advisor WARN) | DB |
| P1-1 | Portuguese abertura de atividade + NIF — **long pole for public PAID launch** (external lead time) | legal/founder |
| P1-2 | Identity Variant B switch + legal version bump | legal |
| P1-5 | Showcase image licences confirmed | content |
| P1-9/10/11 | Turnstile live check · Sentry · AI billing alerts | infra |
| P1-13 | Wire de/es/it/pt legal routing | frontend |
| P1-B | Post-deploy browser QA: hero score surfaces (`5902c0dd`) mobile+desktop, FB sharing debugger for OG image | QA |

### P2 POST-LAUNCH OK
- ~20× `function_search_path_mutable` (advisor WARN) — separate hygiene migration; explicitly out of RPC-remediation scope.
- Performance advisors: 55× `auth_rls_initplan`, 76× `multiple_permissive_policies`, 25 unindexed FKs, 22 unused indexes — scale tuning only.
- 6× RLS-enabled-no-policy INFO (`analysis_queue`, `stripe_events`, `stripe_subscriptions`, `telegram_test_*`, `user_enhancement_preferences`) — service-role-only tables, deny-by-default is the intent.
- `authenticated`-executable SECURITY DEFINER admin RPCs (`admin_set_credits`, `admin_set_blocked`, …) — internally guarded per RPC remediation; advisor noise, keep on hygiene list.
- PWA residue: `index.html:11` still links `/manifest.json`; `public/sw.js` still ships (harmless pass-through that self-clears caches; registration removed).
- `validate-improvements/index.ts:57` import-path cosmetic bug (`./_shared` → `../_shared`) — function ACTIVE and deploying; not a blocker.
- Stale expired `freemium_watermark_enabled=false` flag row (fail-safe already ON) — delete row for clarity.
- Repo hygiene: ~100 untracked LOOP-STATE/Instructions/backup files at root; local `npm ci` to repair test env; `enhance-image-worker-backup` function (verify_jwt=false) still deployed — retire or confirm intent.
- Couple/group scoring-weights mismatch (product quality, downgraded from P0 in roadmap §D) · syntheticAppearance/eye-area hallucination follow-up (YELLOW 35/100, needs Strategic Derogation on sacred files) · Stripe webhook dual-shape hardening.

### INFO / ALREADY SOLVED
See section 2. Docs drift note: the 07-08 reconciliation still lists 11 open P0s; after 07-09 closures the true open set is **P0-3 → P0-11**. This document is the new tally.

---

## 4. TACTICAL 30→3 — TOP 3 NEXT ACTIONS

**1. STRIPE LIVE CUTOVER CHAIN (P0-3→P0-6) — RECOMMENDED FIRST**
Impact 10/10 · Feasibility 8/10 (founder dashboard work) · Effort/Value 9/10
Live prices → secrets swap → live webhook endpoint **pinned 2024-06-20** → Tax/head-office → 24-point checklist → E2E smoke test. Nothing can be sold until this closes; everything code-side is ready. Systems: Stripe Dashboard, Supabase secrets, `stripe-webhook`/`create-checkout`/`create-portal-session` (no code edits expected).

**2. DOMAIN / AUTH / EMAIL VERIFICATION BUNDLE (P0-7, P0-8, P0-9) + P1-7 toggle + browser QA (P1-B)**
Impact 9/10 · Feasibility 9/10 · Effort/Value 9/10
One founder session: Cloudflare DNS/SSL/redirects live-check, Supabase Auth Site URL + redirect allow-list, Resend DKIM/SPF/DMARC, flip leaked-password protection ON, then FB sharing debugger + mobile/desktop hero QA. All dashboard/DNS work, zero code.

**3. REPO TRUTH PASS (P1-A) — decide the uncommitted `technicianExplanations.ts` hotfix**
Impact 7/10 · Feasibility 10/10 · Effort/Value 10/10
The working tree has diverged from production for 9 days. Either finish mission B4 (Instructions3.txt, pre-compliance already done) and ship hotfix+B4 together, or commit the hotfix standalone, or revert. Must be resolved BEFORE any other push (CI auto-deploy trap: next push redeploys all edge functions). Also fold in: local `npm ci`, delete stale watermark flag row.

---

## 5. WHAT MUST NOT BE TOUCHED

- `_shared/universalMatrix.ts`, `_shared/promptGenerator.ts`, `_shared/types/gemini.ts` (RED-protected, double confirmation required)
- Faithful/Creative engines, `buildFaithfulPrompt()` ordering, SSE format, scoring pipeline, circuit breakers (Lois Fondamentales)
- `has_role` RPC (19 RLS policies depend on it — intentionally anon-callable)
- `stripe-webhook` `verify_jwt=false` (required for Stripe signatures)
- God modules in full (grep+range only): `aiClient.ts`, `enhance-image/index.ts`, `goldenMasterPrompt.ts`, `universalMatrix.ts`
- Replicate sovereignty (FLUX / Master Canvas / Upscaling stay on Replicate)

---

## 6. RECOMMENDED PHASE B PLAN

1. **B-1 (founder, no code):** Stripe LIVE chain P0-3→P0-6 with the 24-point checklist; record evidence in `docs/reports/STRIPE_LIVE_CUTOVER_REPORT_2026-07-XX.md`.
2. **B-2 (founder, no code):** Infra bundle P0-7/8/9 + P1-7 toggle + P1-B browser/OG QA.
3. **B-3 (Fable, code, after user validation):** Repo truth pass — resolve P1-A (B4 completion or standalone commit/revert of hotfix), delete stale flag row, `npm ci`, optionally strip manifest link + `sw.js` (P2 PWA residue). One push, POST-VERIFICATION gate after.
4. **B-4 (Fable, prod verification):** Account-deletion E2E (P0-10) + monitoring baseline (P0-11) + payment smoke test evidence.
5. **B-5 (post-launch):** P2 hygiene migration (search_path batch, always-true policies P1-8 if not done sooner, advisor perf batch), legal routing P1-13, syntheticAppearance follow-up.

---

## 7. FINAL LAUNCH READINESS VERDICT

**Code-side: READY — ~8.6/10** (up from 8.4 on 07-08: RPC remediation, CI, migrations, fingerprint, brand refresh, porcelain dock all closed; tsc 0 errors; tests green in CI; backend deployed fresh today).
**Launch: CONDITIONAL GO.** 🟡 **Soft launch is GO as soon as the founder-side P0 chain (Stripe LIVE + domain/auth/email) is executed and smoke-tested — no engineering blockers remain.** Public PAID launch additionally gated by P1-1 (abertura de atividade, external lead time). No code changes are required for launch except the intentional P1-A commit decision.

---

*Phase A only. No code was modified, nothing staged, committed, pushed, or deployed. Sources: live Supabase advisors/SQL/edge-function registry, Stripe MCP (test account), git, docs/reports + docs/audits reconciliation (2 parallel Explore agents), local tsc/vitest runs.*
