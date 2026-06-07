# WEB / PWA PRE-LAUNCH — MASTER PLAN
## GlowRate — Consolidated Reference Document

**Date:** 2026-06-06  
**Author:** Claude Sonnet 4.6 (Lead Architect CTO)  
**Mode:** READ + PLAN — no code modified, no commit, no deploy  
**Scope:** Full web/PWA launch from strategic pivot to go-live — all sprints, all decisions, all remaining work  
**References:** `AUDIT_WEB_PWA_PHASE0_2026-06-06.md` · `ADDENDUM_WEB_PWA_PLAN_A_PRIME_2026-06-06.md` · `ADDENDUM_DESKTOP_SEO_RESPONSIVE_2026-06-06.md` · Sprint 1A/1B PRE/POST compliance · Sprint 2 PRE-COMPLIANCE + addendum + post-fix decisions · `AUDIT_PRE_LAUNCH_2026-06-03_EN.md` (mobile audit reference)  
**Status authority:** This document supersedes all prior sprint-by-sprint PRE-COMPLIANCE documents on strategic direction and overall plan. Sprint-level compliance docs remain authoritative for their own technical scope.

---

## TABLE OF CONTENTS

1. [Executive Summary](#1-executive-summary)
2. [Strategic Direction](#2-strategic-direction)
3. [Current State of the Repo](#3-current-state-of-the-repo)
4. [Completed Work — Sprint Status Table](#4-completed-work)
5. [Remaining Pre-Launch Work — Priority Matrix](#5-remaining-pre-launch-work)
6. [Payment & Monetization Plan](#6-payment--monetization-plan)
7. [SEO / Public Website Plan](#7-seo--public-website-plan)
8. [UI / UX Plan](#8-ui--ux-plan)
9. [Security Plan](#9-security-plan)
10. [Legal / Privacy / Compliance Plan](#10-legal--privacy--compliance-plan)
11. [SDLC / CI / Validation Plan](#11-sdlc--ci--validation-plan)
12. [Mobile App Later Plan](#12-mobile-app-later-plan)
13. [Long-Term Architecture Target — Hybrid](#13-long-term-architecture-target)
14. [Final Roadmap — Chronological](#14-final-roadmap)
15. [Alignment Protocol](#15-alignment-protocol)

---

## 1. Executive Summary

### Strategic Pivot

GlowRate launched its web development track as a **Web/PWA-first strategy** — a full strategic pivot from the original mobile-store-first plan. The original `AUDIT_PRE_LAUNCH_PLUS_WEB.md` (2475 lines) explicitly targeted *"exclusive launch on Google Play + App Store — no web launch."* This master plan governs the reversed priority order.

**Current strategic decision:** Launch web/PWA first. Mobile App Store / Play Store launch is deferred and preserved for a separate track.

### Current Stack

| Layer | Technology | Status |
|-------|-----------|--------|
| Frontend | React 18 + TypeScript + Vite 7 + Tailwind | Active — web-deployed |
| Backend | Supabase Edge Functions (Deno) | Active |
| Database | Supabase PostgreSQL | Active |
| Hosting | Cloudflare Workers / Pages | Active — `wrangler deploy` |
| Mobile wrapper | Capacitor (`capacitor.config.json`) | Preserved — not touched |
| AI providers | Gemini 3 Flash · Gemini 2.5 Flash (Oracle) · Nano Banana · FLUX 2 MAX (Replicate) | Active |
| Web payments | LemonSqueezy (Merchant of Record) | Sprint 2 — implemented, pending commit |
| Mobile payments | RevenueCat | Preserved for mobile track — stub in frontend |

### Main Goal

Launch a **secure, monetizable, SEO-aware web/PWA** without breaking the existing mobile app codebase, preserving the RevenueCat path, maintaining zero AI pipeline modification, and keeping future hybrid architecture extraction possible.

### Scorecard Before/After Web Sprints

| Dimension | Before (Phase 0) | After Sprint 1A+1B | After 1B Hotfix + 1C | After Sprint 1D | After Sprint 2 commit |
|-----------|-----------------|--------------------|-----------------------|-----------------|----------------------|
| Web Readiness | 3/10 | 8/10 | 9/10 | 9/10 | 9/10 |
| SEO Base | 2/10 | 8/10 | 8/10 | 9/10 ✅ +FAQ SEO | 9/10 |
| Web Payments | 0/10 | 0/10 | 0/10 | 0/10 | 8/10 ⏳ |
| Security (web layer) | 5/10 | 7/10 | 8/10 | 8/10 | 9/10 ⏳ |
| Desktop Layout | 0/10 | 4/10 ⚠️ regressions | 8/10 ✅ hotfix done | 9.5/10 ✅ 2-col hero | 9.5/10 |
| Desktop Landing Feel | 0/10 | 2/10 | 4/10 | 9/10 ✅ Sprint 1D | 9/10 |
| PWA Installability | 4/10 | 8/10 | 8/10 | 8/10 | 8/10 |

---

## 2. Strategic Direction

### 2.1 Web-First Now

The web/PWA track is the primary launch vehicle. Every sprint targets web launch readiness first. No mobile-store prerequisites block web launch.

**Rationale:**
- The frontend is already deployed on Cloudflare Workers — it is web-accessible today.
- `capacitor.config.json` wraps the same `dist/` for iOS/Android — one codebase, two distribution targets.
- Zero payment provider existed for web. Web monetization = 0 until Sprint 2.
- RevenueCat SDK is not installed (`trialEligibility.ts` has a `// TODO P1-1: Replace stub` comment) — it was never a live dependency on frontend.

### 2.2 Mobile App Preserved for Future Launch

The existing mobile app codebase is **frozen and preserved**. No Capacitor files, no RevenueCat hooks, no mobile-specific IAP logic are touched during the web sprint track.

The `AUDIT_PRE_LAUNCH_2026-06-03_EN.md` mobile pre-launch plan remains a separate, authoritative document for the future App Store / Play Store launch. That plan's P0 items (RevenueCat SDK integration, Apple IAP, Google Play Billing setup) are not in scope for any web sprint.

### 2.3 AI Pipeline — Zero Modification

The entire AI prompting, scoring, and generation pipeline is strictly off-limits during web sprints:

- `_shared/aiClient.ts` (4481 lines) — do not read in full, do not modify
- `enhance-image/index.ts` (2957 lines) — do not read in full, do not modify
- `_shared/goldenMasterPrompt.ts` (1780 lines) — do not modify
- `_shared/universalMatrix.ts` (752 lines) — do not modify
- `_shared/signatureBlend.ts`, `faithfulEngine.ts`, `creativeEngine.ts` — do not modify
- `_shared/applyPurchaseEvent.ts` — do not refactor; extend only via adapter pattern

**Evidence:** All three web sprints confirm zero diff on these files. The LemonSqueezy webhook calls `applyPurchaseEvent()` without modifying it — SKU substring matching handles LS product IDs natively.

### 2.4 Nano Banana Production Source of Truth

Nano Banana 1 (current model configuration) remains the production source of truth. Nano Banana 2 is a **future premium architecture input**, not a current P0 item for the web launch. Web sprints do not touch model selection, matrix values, or generation pipeline parameters.

### 2.5 Long-Term Architecture Target: Hybrid

The current React/Vite monolith will eventually split into:

- **Public SEO website** → Astro or Next.js (SSG/SSR, pre-rendered HTML, crawlable, fast)
- **Private web app** → React/Vite SPA (authenticated, noindex, interactive, AI-powered)
- **Shared Supabase backend** → unchanged

**Decision: Do not migrate now.** The React/Vite stack is preserved for all current sprints (2 and 3) to avoid project disruption and respect Pareto. Migration is the confirmed long-term direction, not a current sprint task.

**Guard rule:** If any Sprint 2 or Sprint 3 decision makes future extraction of public SEO routes harder (strong public/private state coupling, non-modular global CSS, hard-coded shared context), it must be flagged **before coding**, not after.

---

## 3. Current State of the Repo

### 3.1 What Is Already Web-Ready

| Component | Status | Evidence |
|-----------|--------|---------|
| React/Vite SPA deployed on Cloudflare | ✅ Live | `package.json:21` — `wrangler deploy` |
| HTTPS (Cloudflare) | ✅ Active | Domain `glowrate.app` |
| `<link rel="manifest">` | ✅ Sprint 1A | `index.html` — e43fe960 |
| Service Worker (pass-through, registered) | ✅ Sprint 1A | `src/main.tsx:161` |
| `og:image.svg` source (1200×630) | ✅ Sprint 1A | `public/og-image.svg` |
| `og:image.png` | ✅ Sprint 1A | `public/og-image.png` (1200×630) — committed e43fe960 |
| `sitemap.xml` (5 URLs, hreflang ×6) | ✅ Sprint 1A | `public/sitemap.xml` |
| `robots.txt` + Sitemap directive | ✅ Sprint 1A | `public/robots.txt` |
| Cloudflare `_headers` — CSP | ✅ Sprint 1A | `public/_headers` (active — vercel.json was inactive) |
| CookieBanner + GA4 consent gate | ✅ Pre-existing | `CookieBanner.tsx` + `useAnalytics.ts:36` |
| JSON-LD SoftwareApplication schema | ✅ Pre-existing | `src/App.tsx:63-79` |
| react-helmet-async (route titles) | ✅ Pre-existing | `src/App.tsx` |
| hreflang (6 languages + x-default) | ✅ Pre-existing | `src/App.tsx:91-93` |
| TopNav (public routes, sticky desktop) | ✅ Sprint 1B | `src/components/TopNav.tsx` |
| SidebarNav (private routes, desktop) | ✅ Sprint 1B | `src/components/SidebarNav.tsx` |
| MobileNav `lg:hidden` | ✅ Sprint 1B | `src/components/MobileNav.tsx:56` |
| Plans 4-column desktop grid | ✅ Sprint 1B | `src/pages/Plans.tsx` |
| noindex on private routes | ✅ Sprint 1B | `src/App.tsx` |
| HowItWorksSection + TrustFaqSection | ✅ Sprint 1B | `src/components/` |
| Platform detection | ✅ Pre-existing | `src/lib/platform.ts` — `getClientPlatform()` |

### 3.2 What Is Mobile/Capacitor-Specific (Do Not Touch)

| Component | File | Rule |
|-----------|------|------|
| Capacitor config | `capacitor.config.json` | Never touch during web sprints |
| RevenueCat hooks | `src/hooks/useRevenueCat.tsx` (if exists) | Preserved for mobile launch |
| IAP path in Plans.tsx | `src/pages/Plans.tsx` — mobile branch | Never remove; web adds alongside |
| `trialEligibility.ts` | `src/lib/trialEligibility.ts` | RC stub — do not replace |
| iOS/Android icons | `public/icons/` | Preserved |

### 3.3 What Is Shared (Backend — Do Not Move)

| Component | Status |
|-----------|--------|
| `supabase/functions/_shared/*` | Shared — web + mobile + telegram |
| `supabase/functions/enhance-image/` | Shared |
| `supabase/functions/analyze-image/` | Shared |
| `supabase/functions/rc-webhook/` | Mobile-only webhook — untouched |
| `supabase/migrations/` | Shared DB — all migrations applied via `supabase db push` |
| `supabase/functions/_shared/applyPurchaseEvent.ts` | Shared — called by both RC and LS webhooks |

### 3.4 Known Pre-Existing Uncommitted Files (Non-Blocking)

The following files were modified before the web sprint track began. They are **not part of web Sprint 1A/1B/2** and should not be included in web sprint commits:

```
.claude/settings.local.json
instructions.txt / instructions.txt.txt        (user personal files)
supabase/functions/_shared/derivativeBlender.ts (pre-existing, unrelated sprint)
supabase/functions/telegram-handler/*          (unrelated sprint)
supabase/migrations/20260605004_telegram*.sql  (unrelated sprint)
```

### 3.5 Existing Security Baseline (from Mobile Pre-Launch Audit)

The following security items were completed in the mobile pre-launch track and remain active:

| Item | Status |
|------|--------|
| RLS privilege escalation fix (V1 — profiles column restriction) | ✅ Closed |
| `admin_set_credits` / `admin_set_blocked` RPCs (SECURITY DEFINER) | ✅ Live |
| `rc-webhook` fail-closed (forged webhook can't grant free subscription) | ✅ Live |
| `deduct_credits_atomic()` / `refund_credits_atomic()` | ✅ Live |
| `credit_transactions` audit log | ✅ Live |
| Auth gate on `enhance-image` (401 if no JWT) | ✅ Live |
| `isRefinement` server-side derivation + ownership 403 | ✅ Live |
| Credits: 50 → 12 (Monetization v2 — anti-farming) | ✅ Live via migration |

---

## 4. Completed Work

### Sprint 1A — Technical Web Foundation

**Commit:** `e43fe960`  
**Status:** ✅ COMMITTED  
**PRE-COMPLIANCE:** `PRE_COMPLIANCE_WEB_SPRINT1A_2026-06-06.md`  
**POST-COMPLIANCE:** `POST_COMPLIANCE_SPRINT1A_2026-06-06.md`  
**Confidence:** 9.7/10

| Item | Scope | File(s) | Validation | Deploy Status |
|------|-------|---------|-----------|---------------|
| W-P0.1 Manifest link | `<link rel="manifest" href="/manifest.json" />` added to `<head>` | `index.html` | dist/index.html:10 verified ✅ | ✅ In dist |
| W-P0.2 Service Worker registration | Replaced SW unregister loop with `navigator.serviceWorker.register('/sw.js')` | `src/main.tsx:161` | Bundle verified; sw.js pass-through ✅ | ✅ In dist |
| W-P0.3 og:image SVG | 1200×630 dark glass before/after design created | `public/og-image.svg` | dist/og-image.svg present ✅ | ✅ In dist |
| W-P0.3 og:image PNG | ✅ Exported 1200×630 — committed Sprint 1A | `public/og-image.png` | dist/og-image.png present ✅ | ✅ In dist |
| W-P0.4 Sitemap | 5 URLs (/, /plans, /before-after, /legal/*), hreflang ×6 | `public/sitemap.xml` | dist/sitemap.xml verified ✅ | ✅ In dist |
| W-P0.5 Robots + Sitemap directive | `Sitemap: https://glowrate.app/sitemap.xml` added | `public/robots.txt` | dist/robots.txt:18 verified ✅ | ✅ In dist |
| W-P0.6 Cloudflare Headers (CSP) | Full CSP: GA4, Gemini, Replicate, FAL, Supabase, Sentry, Fonts | `public/_headers` | dist/_headers verified ✅ | ✅ In dist |

---

### Sprint 1B — Desktop / SEO MVP Layout

**Commit:** `f8b4bab2`  
**Status:** ✅ COMMITTED — ⚠️ **HOTFIX REQUIRED** (6 regressions post-audit)  
**PRE-COMPLIANCE:** `PRE_COMPLIANCE_WEB_SPRINT1B_2026-06-06.md`  
**Confidence:** Partial — tsc + build pass, but visual regression audit (2026-06-06) found 6 UI issues blocking deploy  
**Audit:** `docs/audits/AUDIT_SPRINT1B_DESKTOP_REGRESSION_2026-06-06.md` (v1.1.0)

> **⚠️ SPRINT 1B HOTFIX — Required before web deploy.** Sprint 1B introduced TopNav + SidebarNav + HowItWorks/TrustFaq sections, but the visual QA audit found 6 regressions. The critical one (SMOKING GUN): `mobile-viewport-container` CSS in `index.css:2078` applies phone-frame simulation (box-shadow + border-radius + overflow:hidden) at 768px+ — desktop looks like a phone even at 1440px.
>
> **Hotfix scope:** P0-UI1 to P0-UI6 — see §5 P0 Sprint 1B Hotfix block.  
> **Hotfix awaiting user GO.** No code until GO → PRE-COMPLIANCE → implementation.

**Root finding:** Phase 0 desktop audit found `0 occurrences of lg:/xl:/2xl:` in `src/pages/`. The app was web-deployed but desktop-broken — content occupied 1/3 of a 1440px screen.

| Item | Scope | File(s) | Validation |
|------|-------|---------|-----------|
| TopNav | Sticky public-routes nav (desktop only) | `src/components/TopNav.tsx` (new) | ✅ |
| SidebarNav | Fixed 64px private-routes nav (desktop only) | `src/components/SidebarNav.tsx` (new) | ✅ |
| MobileNav `lg:hidden` | Propagated to 18 files via single class change | `src/components/MobileNav.tsx:56` | ✅ |
| App.tsx container | `lg:max-w-none` added — unlocks desktop width | `src/App.tsx:116` | ✅ |
| TopNav + SidebarNav injection | Route-aware rendering in App.tsx | `src/App.tsx` | ✅ |
| noindex — private routes | `/upload`, `/enhance/*`, `/history`, `/profile`, `/billing`, `/admin/*`, `/characters`, `/settings`, `/appearance`, `/language` | `src/App.tsx` | ✅ |
| HowItWorksSection | 3-step public marketing section | `src/components/HowItWorksSection.tsx` (new) | ✅ |
| TrustFaqSection | 4 FAQ accordion + 3 trust badges | `src/components/TrustFaqSection.tsx` (new) | ✅ |
| Index.tsx | TopNav injection + new sections added | `src/pages/Index.tsx` | ✅ |
| Plans.tsx grid | `lg:grid-cols-2 xl:grid-cols-4` — 4-column desktop | `src/pages/Plans.tsx` | ✅ |
| Upload / Enhance / History desktop | `lg:pl-16` sidebar offset + grid improvements | Multiple pages | ✅ |
| CookieBanner | `lg:!bottom-4` override for desktop positioning | `src/components/CookieBanner.tsx` | ✅ |

---

### Sprint 1B Hotfix + Sprint 1C — Visual QA + Business Fixes

**Commit:** ⏳ Pending (code complete — uncommitted per user constraint)
**Status:** ✅ IMPLEMENTED — `tsc` ✅ · `vite build` ✅  
**Confidence:** 9.4/10

| Item | Fix Type | File(s) | Status |
|------|----------|---------|--------|
| R1/RC1 — Duplicate logo on /auth | `lg:hidden` on internal header | `src/pages/Auth.tsx`, `src/pages/BeforeAfter.tsx` | ✅ |
| RC2 — Freemium 20→10 credits copy | Copy + JSON-LD | `src/App.tsx`, all 6 locale files | ✅ |
| RC3 — Pro/Elite yearly price hidden | `isYearlyPaid = tier === 'essential'` guard | `src/pages/Plans.tsx` | ✅ |
| RC4 — HeroSection desktop density | `lg:min-h-0 lg:py-8 lg:justify-start lg:gap-6` | `src/components/HeroSection.tsx` | ✅ (superseded by Sprint 1D) |
| RC5 — Profile + Settings max-width | `lg:max-w-2xl` on main/SettingsPageLayout | `src/pages/Profile.tsx`, `src/components/layout/SettingsPageLayout.tsx` | ✅ |
| RC6 — Upload vertical spacing | `lg:py-4` | `src/pages/Upload.tsx` | ✅ |
| Plans badge duplicate | Removed redundant "Choose your plan" badge above H1 | `src/pages/Plans.tsx` | ✅ |

---

### Sprint 1D — Premium Desktop Landing

**Commit:** ⏳ Pending (code complete — uncommitted per user constraint)
**Status:** ✅ IMPLEMENTED — `tsc` ✅ · `vite build` ✅ (22s, no new warnings)  
**Confidence:** 9.6/10

**Root problem solved:** Homepage felt like a mobile app stretched on a desktop screen. 71% of horizontal space was wasted. Single centered column with max-w-sm comparison.

| Item | Scope | File(s) | Status |
|------|-------|---------|--------|
| Hero 2-column grid | `lg:grid lg:grid-cols-2`: LEFT badge+title+CTA, RIGHT comparison (spans rows) | `src/components/HeroSection.tsx` | ✅ |
| HeroComparison desktop sizing | `lg:max-w-none lg:w-full`, `lg:h-[clamp(300px,40vh,460px)]` | `src/components/HeroComparison.tsx` | ✅ |
| Max-width cap 1400px | `lg:max-w-[1400px] lg:mx-auto` on hero section | `src/components/HeroSection.tsx` | ✅ |
| BackgroundEffect — ambient | Fixed layer: warm/cool radials, cursor glow, Before/After ambient text, wand cursor right-side only | `src/components/landing/BackgroundEffect.tsx` (NEW) | ✅ |
| TrustStrip | Desktop-only horizontal strip: 5 trust items with icons | `src/components/landing/TrustStrip.tsx` (NEW) | ✅ |
| UseCasesSection | 6-card grid (mobile: 2-col, desktop: 3-col): Portrait/Dating/LinkedIn/Social/Creative/Character | `src/components/landing/UseCasesSection.tsx` (NEW) | ✅ |
| FAQ SEO enrichment | +5 FAQs: AI training, data retention, GDPR deletion, mobile, privacy policy | `src/components/TrustFaqSection.tsx` | ✅ |
| Index.tsx composition | BackgroundEffect + TrustStrip + UseCasesSection mounted; `<main className="relative z-10">` | `src/pages/Index.tsx` | ✅ |
| i18n — 6 locales | New keys: trust.strip.*, useCases.*, faq.q5-9/a5-9 | All 6 locale files | ✅ |

**Additive techniques applied (Zero Deconstruction):**
- HeroSection CSS Grid uses explicit `lg:col-start/row-start` — DOM order (mobile flex) unchanged
- BackgroundEffect: `pointer-events: none`, `pointer: fine` guard, `prefers-reduced-motion` guard, `<style>` injected via `useEffect` (no `dangerouslySetInnerHTML`)
- All desktop changes behind `lg:` prefix — mobile baseline pristine

---

### Sprint 2 — Web Payment / LemonSqueezy

**Commit:** ⏳ **PENDING GO from user**  
**Status:** Code complete — awaiting commit authorization  
**PRE-COMPLIANCE:** `PRE_COMPLIANCE_WEB_SPRINT2_2026-06-06.md`  
**ADDENDUM:** `PRE_COMPLIANCE_WEB_SPRINT2_ADDENDUM_2026-06-06.md`  
**POST-COMPLIANCE:** `POST_COMPLIANCE_SPRINT2_2026-06-06.md`  
**PRE-COMMIT VERIFICATION:** `PRE_COMMIT_VERIFICATION_SPRINT2_2026-06-06.md`  
**tsc --noEmit:** ✅ Zero errors  
**RC path:** ✅ Confirmed untouched (rc-webhook + applyPurchaseEvent not in diff)

| Item | Scope | File(s) | Status |
|------|-------|---------|--------|
| DB migration — lm_orders + lm_subscriptions | Idempotency audit log + subscription state | `migrations/20260606001_lm_orders.sql` | ⏳ Not applied (awaiting commit + `supabase db push`) |
| DB migration — lemonsqueezy_customer_id | `profiles` column | `migrations/20260606002_lm_customer_id.sql` | ⏳ Not applied |
| HMAC-SHA256 validator + SKU resolver | `verifyLSSignature()`, `skuFromVariantId()`, `checkoutUrlFromSku()`, `lsEventToPurchaseType()` | `_shared/lemonsqueezyClient.ts` | ✅ Code ready |
| LemonSqueezy webhook handler | 9 events → `applyPurchaseEvent` + idempotency INSERT pending FIRST | `functions/lemonsqueezy-webhook/index.ts` | ✅ Code ready |
| Create-checkout Edge Function | JWT validation + SKU whitelist + `is_blocked` gate + server-side URL generation | `functions/create-checkout/index.ts` | ✅ Code ready |
| Plans.tsx — web checkout CTAs | `handleWebCheckout(sku)` for subscriptions + boost packs; Pro/Elite yearly "coming soon" guard | `src/pages/Plans.tsx` | ✅ Code ready |
| BillingPage.tsx — Restore Purchases guard | Hidden on web (`isIOS || isAndroid` condition) | `src/pages/BillingPage.tsx` | ✅ Code ready |
| Pricing update | Essential €9.99/mo · €119.99/yr; Pro €15.99/mo; Elite €29.99/mo | `src/pages/Plans.tsx` | ✅ Verified |

**Files to include in Sprint 2 commit (11 files):**
```
supabase/migrations/20260606001_lm_orders.sql
supabase/migrations/20260606002_lm_customer_id.sql
supabase/functions/_shared/lemonsqueezyClient.ts
supabase/functions/lemonsqueezy-webhook/index.ts
supabase/functions/create-checkout/index.ts
src/pages/Plans.tsx
src/pages/BillingPage.tsx
docs/audits/PRE_COMPLIANCE_WEB_SPRINT2_2026-06-06.md
docs/audits/PRE_COMPLIANCE_WEB_SPRINT2_ADDENDUM_2026-06-06.md
docs/audits/POST_COMPLIANCE_SPRINT2_2026-06-06.md
docs/audits/PRE_COMMIT_VERIFICATION_SPRINT2_2026-06-06.md
```

---

## 5. Remaining Pre-Launch Work — Priority Matrix

### P0 — Required Before Web Launch

Without these, the web launch is either broken, insecure, or legally non-compliant.

#### P0 — Sprint 1B Hotfix (BLOCKER — must ship before any web deploy / public preview validation)

> Audit: `AUDIT_SPRINT1B_DESKTOP_REGRESSION_2026-06-06.md` (v1.1.0). **✅ ALL ITEMS COMPLETED (Sprint 1B Hotfix + Sprint 1C).**

| # | Item | Root Regression | Effort | Status |
|---|------|----------------|--------|--------|
| **P0-UI1** | Add `nav.beforeAfter`, `nav.plans`, `nav.signIn` to 6 translation files (en/fr/de/es/it/pt) | R1 — i18n keys shown raw in desktop nav | XS — 18 lines | ✅ Sprint 1B Hotfix |
| **P0-UI2** | Add `lg:pl-16` on root div of Profile.tsx, BillingPage.tsx, CharactersPage.tsx | R4 — Sidebar overlaps content on private pages | XS — 3 lines | ✅ Sprint 1B Hotfix |
| **P0-UI3** | Replace inline Sparkles+span in TopNav.tsx (lines 21–26) with `<Logo />` component | R2 — Unauthorized logo variant (brand inconsistency) | XS — 2 lines | ✅ Sprint 1B Hotfix |
| **P0-UI4** | Add `lg:rounded-none lg:shadow-none lg:overflow-visible` to App.tsx `<main>` (line 129) | R3 SMOKING GUN — `mobile-viewport-container` CSS applies phone-frame on desktop 768px+ | XS — 1 line | ✅ Sprint 1B Hotfix |
| **P0-UI5** | Add `howItWorks.*` + `faq.*` i18n keys to 6 translation files (HowItWorksSection + TrustFaqSection) | R1b — Raw keys displayed on mobile + desktop in new sections | S — 30–40 lines | ✅ Sprint 1B Hotfix |
| **P0-UI6** | Fix freemium credits copy 20→10 in TrustFaqSection + all locale files + JSON-LD | Product data incorrect | XS | ✅ Sprint 1C |

**Visual QA required after hotfix (mandatory — no commit without screenshots):**
- 375px: `/`, `/upload`, `/history`, `/profile` — confirm mobile layout unchanged
- 1440px: `/`, `/plans`, `/upload`, `/profile` — confirm no phone-frame, sidebar offset correct, nav text correct

#### P0 — Pre-Deploy Checklist (Sprint 2 + infrastructure)

| # | Item | Blocker? | Effort | Status |
|---|------|---------|--------|--------|
| **P0-W1** | Sprint 2 commit GO (after Sprint 1B hotfix lands) | Yes — no payment on web without it | 0 effort | ⏳ Awaiting GO (Sprint 1B hotfix first) |
| **P0-W2** | `supabase db push` — apply Sprint 2 migrations | Yes — webhook crashes without tables | 5 min | ⏳ After commit |
| **P0-W3** | LemonSqueezy sandbox dashboard setup — create store + 9 billing variants | Yes — checkout fails without variant IDs | 30–60 min | ⏳ User action |
| **P0-W4** | Configure 13 Supabase secrets (LS keys + variant IDs) | Yes — all Edge Functions fail without secrets | 15 min | ⏳ After LS dashboard |
| **P0-W5** | Deploy Edge Functions (`lemonsqueezy-webhook`, `create-checkout`) | Yes — no web checkout without deployed functions | 5 min | ⏳ After secrets |
| **P0-W6** | `deno check` on new Edge Functions before deploy | Yes — required by protocol before deploy | 5 min | ⏳ Pending (deno not in local PATH — use Supabase CLI or CI) |
| **P0-W7** | LemonSqueezy E2E sandbox payment test | Yes — must verify credits granted, idempotency, refund | 30 min | ⏳ After deploy |
| **P0-W8** | `public/og-image.png` — social preview | Yes — social sharing preview | 0 effort | ✅ Committed Sprint 1A (e43fe960) — `public/og-image.png` 1200×630 confirmed |
| **P0-W9** | Payment success/cancel UX visual QA | Yes — user must not be stranded after checkout | 15 min | ⏳ After deploy |
| **P0-W10** | PWA runtime installability check in Chrome | Yes — Sprint 1A assumed; must verify in browser | 5 min | ⏳ Browser QA |
| **P0-W11** | Cloudflare `_headers` runtime verification (CSP, X-Frame-Options) | Yes — security inactive without verification | 5 min | ⏳ Browser DevTools |
| **P0-W12** | noindex validation on private routes (browser + crawl simulator) | Yes — user data exposure via Google index | 10 min | ⏳ Browser QA |
| **P0-W13** | robots.txt + sitemap validation (Google Search Console submit) | Recommended P0 for SEO | 10 min | ⏳ Post-deploy |
| **P0-W14** | Cookie banner active on first visit (GDPR gate) | Yes — legal compliance | 5 min | ✅ Pre-existing (verify runtime) |
| **P0-W15** | Credits allocation E2E test (subscribe → verify credits in profile) | Yes — product doesn't work without this | 15 min | ⏳ Sandbox test |
| **P0-W16** | Idempotency test (replay same webhook twice → second is skipped) | Yes — anti-double-credit guarantee | 10 min | ⏳ Sandbox test |
| **P0-W17** | Boost refund test (MIN reversal, no negative balance) | Yes — chargeback handling correctness | 10 min | ⏳ Sandbox test |

### P1 — Strongly Recommended Before Launch

| # | Item | Effort | Rationale |
|---|------|--------|-----------|
| **P1-W1** | BillingPage web — LemonSqueezy Customer Portal link | 2h | User self-service subscription management — prevents support tickets |
| **P1-W2** | Payment success page UX (`/billing?checkout=success` — show confirmation + credits) | 2h | User confirmation after redirect from LS checkout |
| **P1-W3** | PWA offline fallback page | 2h | Chrome installability requires offline handling; currently network-only |
| **P1-W4** | GA4 source tagging (`source=web` vs `source=app`) | 1h | Correct attribution from day one |
| **P1-W5** | Image retention CRON enabled (data deletion compliance) | 1h | GDPR — S3/storage cleanup |
| **P1-W6** | Performance sanity check (Lighthouse mobile, Core Web Vitals) | 30 min | Lighthouse < 50 would signal a regression |
| **P1-W7** | Soft PWA install prompt (post-generation, 30s delay) | 2h | Drives PWA installs from the highest-intent moment |
| **P1-W8** | Rate limiting on AI generation by IP + user (daily cap) | 3h | AI spend protection — grows with traffic |
| **P1-W9** | PrivacyPage + TermsPage: update for LemonSqueezy (EU VAT, payment processor disclosure) | 1h | Legal compliance with LS as MoR |
| **P1-W10** | Refund policy page / section (LS refund terms visible to users) | 1h | Legal — MoR responsibilities |

### P2 — Post-Launch

| # | Item | Rationale |
|---|------|-----------|
| **P2-W1** | Pro Yearly + Elite Yearly variants in LemonSqueezy (Sprint 3) | Demand validation first |
| **P2-W2** | CI/CD auto-deploy Cloudflare (GitHub Actions) | Eliminates manual deploy |
| **P2-W3** | CI: `tsc --noEmit` + `vite build` + `deno check` on PR | Prevents regressions reaching main |
| **P2-W4** | Rich snippets — JSON-LD Pricing (Offer schema) | SEO rich results for Plans page |
| **P2-W5** | Before/After gallery page — SEO optimized content | High-intent organic traffic |
| **P2-W6** | Staging environment separate from production | Eliminates production smoke testing |
| **P2-W7** | Rewarded ads integration (SSV mandatory) | Monetization v2 — post-launch |
| **P2-W8** | Watermark removal via ad (SSV flow) | Monetization v2 — post-launch |
| **P2-W9** | Technician names in SSE + UI (P1.9 from mobile audit) | USP visibility |

### P3 — Nice-to-Have / Future

| # | Item | Rationale |
|---|------|-----------|
| **P3-W1** | A/B pricing test (Essential at €7.99 vs €9.99) | Revenue optimization |
| **P3-W2** | Turnstile bot protection on analysis/generation | Low-priority anti-farming (freemium = 10 credits default already mitigates) |
| **P3-W3** | Overlay checkout (LS embed, no redirect) | UX improvement post-launch |
| **P3-W4** | `i18n` hardcoded FR strings (P1.7 from mobile audit) | Two residual French strings in Upload.tsx |
| **P3-W5** | shot aliases for framing misclassification (P1.13 from mobile audit) | Minor — `three_quarter` → FULL_BODY |
| **P3-W6** | User account deletion via UI (GDPR right to erasure) | Currently manual/support-driven |

---

## 6. Payment & Monetization Plan

### 6.1 Provider: LemonSqueezy

**Decision rationale:** LemonSqueezy is a Merchant of Record (MoR). It handles EU VAT automatically — critical for a European launch with users in multiple EU countries. This removes the complexity of building EU VAT compliance from scratch (compared to Stripe, which requires a separate Stripe Tax configuration and can still leave seller liable in some jurisdictions).

**Architecture:** Option B — Backend-generated checkout URL via Edge Function `create-checkout`.

```
User clicks "Subscribe" (web)
  → frontend: supabase.functions.invoke('create-checkout', { body: { sku } })
  → create-checkout: JWT validate → SKU whitelist → is_blocked check → ALREADY_ON_PLAN check
  → checkoutUrlFromSku(sku): reads LEMONSQUEEZY_VARIANT_* from Deno.env (never exposed to client)
  → returns { checkout_url }
  → frontend: window.location.href = checkout_url
  → User completes payment on LemonSqueezy
  → LS sends webhook → lemonsqueezy-webhook Edge Function
  → HMAC-SHA256 validate → INSERT pending → applyPurchaseEvent → UPDATE completed
```

**Why not Option A (VITE_LEMONSQUEEZY_* in frontend):** Variant IDs in frontend = enumerable → price spoofing risk + variant squatting. Backend-only keeps all LS credentials server-side.

### 6.2 Security Controls

| Control | Implementation | File |
|---------|---------------|------|
| HMAC-SHA256 webhook validation | `verifyLSSignature(rawBody, signature, secret)` — constant-time XOR comparison | `lemonsqueezyClient.ts` |
| Fail-closed on missing secret | Returns 401 if `LEMONSQUEEZY_WEBHOOK_SECRET` is unset | `lemonsqueezy-webhook/index.ts:47-50` |
| Raw body validated BEFORE JSON parse | `rawBody = await req.text()` → validate → then `JSON.parse(rawBody)` | `lemonsqueezy-webhook/index.ts:53-67` |
| SKU whitelist | `isAllowedSku(sku)` against `ALLOWED_SKUS` array | `lemonsqueezyClient.ts` |
| user_id from JWT only | `userId = user.id` from `supabaseAdmin.auth.getUser(token)` — never from body | `create-checkout/index.ts` |
| No variant IDs in frontend | All `LEMONSQUEEZY_VARIANT_*` are Deno environment secrets | `create-checkout/index.ts` |
| RLS on payment tables | `USING (false)` — lm_orders + lm_subscriptions inaccessible via PostgREST | `migrations/20260606001_lm_orders.sql` |

### 6.3 Idempotency Contract

```
1. INSERT lm_orders(status='pending', idempotency_key) BEFORE any credit/subscription logic
   → UNIQUE constraint on idempotency_key blocks duplicates
2. Process event (applyPurchaseEvent or direct DB write)
3. On success: UPDATE lm_orders SET status='completed|refunded|skipped'
4. On partial failure: UPDATE status='failed' + return 200 (blocks retries)
5. On DB error at INSERT step: return 500 (no row written → LS retry is safe)
```

**Guarantees:**
- Duplicate webhook → 200 "already_processed" — zero double-credit
- Crash after credit grant → 'pending' row blocks all retries — no double-credit
- Crash before INSERT → 500 returned → LS retries → full clean processing
- Non-retriable failure → 'failed' row → retries blocked → admin investigates via `lm_orders WHERE status = 'failed'`

### 6.4 Pricing (Final — Sprint 2)

**Subscriptions:**

| Plan | Monthly | Yearly | Credits/Month |
|------|---------|--------|---------------|
| Freemium | €0 | — | 12 (one-time onboarding) |
| Essential | €9.99 | €119.99 | 400 |
| Pro | €15.99 | — (Sprint 3+) | 650 |
| Elite | €29.99 | — (Sprint 3+) | 1250 |

**Boost packs (one-time):**

| Pack | SKU | Price | Credits |
|------|-----|-------|---------|
| Boost S | `boost_s` | €2.99 | 80 |
| Boost M | `boost_m` | €5.99 | 200 |
| Boost L | `boost_l` | €9.99 | 400 |
| Boost XL | `boost_xl` | €15.99 | 650 |
| Boost XXL | `boost_xxl` | €27.99 | 1250 |

**Out of Sprint 2 scope:** Pro Yearly + Elite Yearly — frontend shows "Yearly billing for this plan is coming soon." Frontend guard: `billingCycle === 'yearly' && plan.tier !== 'essential'`. Backend whitelist: `pro_yearly` and `elite_yearly` not in `ALLOWED_SKUS`.

### 6.5 LS Dashboard Setup Checklist (User Action Required)

1. Create LemonSqueezy account
2. Create store "GlowRate" → note Store ID + Store Slug (subdomain)
3. Create 9 billing variants (4 subscription + 5 boost packs) with the prices above
4. Create webhook endpoint → URL: `https://<project-ref>.supabase.co/functions/v1/lemonsqueezy-webhook` → copy signing secret
5. Configure sandbox test cards for E2E testing
6. Copy all variant IDs

### 6.6 Secrets to Configure in Supabase Dashboard

| Secret | Source | Status |
|--------|--------|--------|
| `LEMONSQUEEZY_WEBHOOK_SECRET` | LS Dashboard → Webhooks → Signing Secret | ❌ Missing |
| `LEMONSQUEEZY_API_KEY` | LS Dashboard → Settings → API | ❌ Missing |
| `LEMONSQUEEZY_STORE_ID` | LS Dashboard → Settings → General | ❌ Missing |
| `LEMONSQUEEZY_STORE_SLUG` | Subdomain (e.g., `glowrate`) | ❌ Missing |
| `LEMONSQUEEZY_VARIANT_ESSENTIAL_MONTHLY` | Variant ID from LS | ❌ Missing |
| `LEMONSQUEEZY_VARIANT_ESSENTIAL_YEARLY` | Variant ID from LS | ❌ Missing |
| `LEMONSQUEEZY_VARIANT_PRO_MONTHLY` | Variant ID from LS | ❌ Missing |
| `LEMONSQUEEZY_VARIANT_ELITE_MONTHLY` | Variant ID from LS | ❌ Missing |
| `LEMONSQUEEZY_VARIANT_BOOST_S` | Variant ID from LS | ❌ Missing |
| `LEMONSQUEEZY_VARIANT_BOOST_M` | Variant ID from LS | ❌ Missing |
| `LEMONSQUEEZY_VARIANT_BOOST_L` | Variant ID from LS | ❌ Missing |
| `LEMONSQUEEZY_VARIANT_BOOST_XL` | Variant ID from LS | ❌ Missing |
| `LEMONSQUEEZY_VARIANT_BOOST_XXL` | Variant ID from LS | ❌ Missing |

**Already configured (do not modify):**
- `REVENUECAT_WEBHOOK_SECRET` — RC mobile path
- `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY`

### 6.7 Refund Logic

| Scenario | Logic | File |
|----------|-------|------|
| Boost refund | `MIN(credits_granted, current_balance)` — no negative balance (Option A) | `lemonsqueezy-webhook/index.ts` |
| Subscription refund | `CANCELLATION + isRefund=true` → freemium + credits=0 (full access revoked — consistent with RC) | `lemonsqueezy-webhook/index.ts` |
| `is_blocked` auto-lock on refund | ❌ Not implemented — manual admin tool only | Decision confirmed in PRE-COMPLIANCE Q4 |

### 6.8 Free Credits / Onboarding — Preserved

- Freemium onboarding default = **10 credits** (DB migration `20260604002_p0_credits_default_10.sql` — `credits DEFAULT 10`; no named constant)
- `TRIAL_CREDITS = 120` in `creditAmounts.ts` is unrelated — it is the 7-day Nano trial for Essential Yearly subscribers only
- Free credits / onboarding flow unchanged
- No LemonSqueezy native trial in Sprint 2
- GlowRate free onboarding = separate from LS subscription lifecycle

---

## 7. SEO / Public Website Plan

### 7.1 Current SEO State (Post Sprint 1A+1B)

| Item | Status | Evidence |
|------|--------|---------|
| `<title>` + `<meta description>` | ✅ | `index.html:6-7` |
| Open Graph (og:title, og:type, og:description) | ✅ | `index.html:15-21` |
| `og:image` PNG | ✅ Both SVG and PNG committed Sprint 1A | `public/og-image.svg` ✅, `public/og-image.png` ✅ (1200×630) |
| Twitter Card | ✅ | `index.html:23-25` |
| JSON-LD SoftwareApplication | ✅ | `src/App.tsx:63-79` |
| hreflang 6 languages + x-default | ✅ | `src/App.tsx:91-93` |
| `robots.txt` + Sitemap directive | ✅ Sprint 1A | `public/robots.txt` |
| `sitemap.xml` (5 URLs) | ✅ Sprint 1A | `public/sitemap.xml` |
| noindex on private routes | ✅ Sprint 1B | `src/App.tsx` — 10 private routes |
| Canonical URLs | ✅ | `src/App.tsx:42-56` ROUTE_TITLES |
| TopNav on public routes | ✅ Sprint 1B | SEO-visible navigation |

### 7.2 Indexable Routes (Post Sprint 1B)

| Route | Indexed? | Content |
|-------|---------|---------|
| `/` | ✅ | Homepage — HeroSection + HowItWorks + TrustFaq |
| `/plans` | ✅ | Pricing page — 4-column desktop grid |
| `/before-after` | ✅ | Before/after examples |
| `/how-it-works` | ✅ | Process explainer |
| `/faq` | ✅ | FAQ accordion |
| `/legal/privacy` | ✅ | Privacy policy |
| `/legal/terms` | ✅ | Terms of service |
| All `/auth`, `/upload`, `/enhance/*`, `/history`, `/profile`, `/billing`, `/admin/*`, `/characters`, `/settings`, `/appearance`, `/language` | ❌ noindex | Private — auth-gated |

### 7.3 What Still Needs Content Work (P1-P2)

| Gap | Priority | Notes |
|-----|----------|-------|
| Before/After real examples — licensed images | P1 | Need owned/licensed before/after pairs for the gallery |
| Homepage hero copy — SEO keyword-optimized | P1 | "AI photo editing" / "AI profile picture" keyword targets |
| Plans page copy — feature descriptions | P1 | Current feature text is functional but not conversion-optimized |
| FAQ content expansion | P2 | Currently 4 questions — should cover payment, privacy, AI use |
| Legal pages updated for LemonSqueezy (EU VAT, MoR) | P1 | Mention LemonSqueezy as payment processor + refund policy |

### 7.4 Future SEO Landing Pages (P2-P3)

- `/ai-photo-retouching` — AI photo editing keyword
- `/ai-profile-picture` — LinkedIn / professional use case
- `/before-after-ai` — intent: see results before buying
- `/pricing` → already live as `/plans`
- Country-specific landing pages (when traffic data available)

### 7.5 Future SSG/SSR Extraction Plan

When organic traffic justifies it:

1. Identify public routes with measurable search impressions (Google Search Console)
2. Extract those routes to Astro/Next.js (SSG) — pre-rendered HTML
3. React/Vite SPA becomes private app only (authenticated routes)
4. Shared Supabase backend remains unchanged
5. Design tokens / component library packaged for both apps if needed

**Trigger condition:** Sustained organic traffic → conversion rate from organic → ROI of migration > cost. Not a current sprint concern.

---

## 8. UI / UX Plan

### 8.1 Layout Architecture — Two Presentation Layers

GlowRate has **two distinct presentation layers** that must never be conflated:

**Layer 1 — Mobile / PWA (app-like, preserved)**
- Narrow viewport (<768px), full-width content, bottom MobileNav
- Behavior: feels like a native app
- Rule: Sprint 1B+ changes must NOT modify this layer. `lg:` breakpoints only.

**Layer 2 — Desktop Web (intentionally designed, separate)**
- Wide viewport (≥1024px), TopNav sticky, SidebarNav 64px left
- Behavior: feels like a web product (Notion, Linear, Stripe)
- Rule: Desktop layout must get its own wrappers/rules — NOT stretched mobile components.

**Anti-pattern (forbidden):** Removing width constraints from mobile components and calling it "desktop support." Desktop needs purpose-built layout, not unconstrained mobile.

| Route Type | Mobile (<1024px) | Desktop (≥1024px) | Notes |
|------------|------------------|--------------------|-------|
| Public (/, /plans, /faq…) | Existing mobile layout, MobileNav hidden | TopNav sticky + full-width content | ✅ Working |
| Private (/upload, /enhance, /history…) | MobileNav bottom (unchanged) | SidebarNav 64px left + `lg:pl-16` offset | ✅ Upload/History/Enhance — ⚠️ Profile/Billing/Characters missing `lg:pl-16` |
| Auth (/auth) | Existing centered form | Centered form (intentional — acceptable) | ✅ Not a regression |
| `<main>` wrapper | `mobile-viewport-container` → phone-frame CSS | **Must disable phone-frame**: `lg:rounded-none lg:shadow-none lg:overflow-visible` | ⚠️ Smoking gun — P0-UI4 hotfix required |

### 8.2 What Must Be Visually QA'd Before Launch

**⚠️ Screenshot-based validation is mandatory.** Code-level `lg:` class inspection is insufficient — visual regressions only appear at runtime. Required screenshots at 375px AND 1440px for ALL routes below, before any UI commit.

| Screen | 375px (Mobile) QA Check | 1440px (Desktop) QA Check | Priority |
|--------|------------------------|---------------------------|---------|
| Homepage (/) | Layout unchanged from pre-Sprint 1B | TopNav visible, hero full-width, no phone-frame border-radius | P0 |
| Plans (/plans) | Pricing card list, CTA buttons full-width | 4-column grid, pricing correct (€9.99/€119.99/€15.99/€29.99), no overlap | P0 |
| Upload (/upload) | Upload flow unchanged, MobileNav visible | Sidebar offset correct, no phone-frame, content not stranded | P0 |
| Profile (/profile) | Profile content visible | `lg:pl-16` present — no sidebar overlap | P0 |
| Auth (/auth) | Centered form | Centered form (acceptable) | P0 |
| Checkout flow | Plans → LS checkout redirect → success/cancel | Same flow on desktop | P0 |
| MobileNav | Bottom nav visible on all private routes | `lg:hidden` — must not appear | P0 |
| PWA install prompt | Chrome address bar shows "Add to Home Screen" | N/A | P0 |
| CookieBanner | First visit appearance, GA4 blocked | `lg:!bottom-4` positioning correct | P0 |

### 8.3 Known UI Gaps (Non-Blocking for Launch)

| Gap | Impact | Priority |
|-----|--------|---------|
| Upload desktop: split-pane layout (params left / upload right) | Better UX on large screens | P2 |
| Generation result: quantum panel always visible on desktop | Feature visibility improvement | P2 |
| History: 4-6 column gallery on desktop (vs 2-col mobile) | Better gallery browsing | P2 |
| Technician names in variant carousel | USP visibility (P1.9 from mobile audit) | P2 |
| Before/After page: full-width comparison viewer on desktop | Marketing impact | P2 |
| Upload/Plans inner containers (max-w-2xl) — intentional centered vs 2-col decision | Design decision pending | P1 |

### 8.4 Mobile View Baseline Preservation

**Rules (non-negotiable):**
1. **No `lg:` class may ever modify behavior below 1024px** — only ADD behavior at 1024px+
2. **Do not "fix" desktop by changing shared mobile layout behavior** — give desktop its own wrappers
3. **If a cleanest fix requires reverting Sprint 1B behavior** — revert and rebuild the desktop layer safely
4. **Every UI change requires screenshots at 375px AND 1440px** — no exceptions, no code-only review

Sprint 1B changes only add `lg:` breakpoints — they do not remove or modify mobile behavior. The only mobile-impacting code from Sprint 1B is the new `HowItWorksSection` + `TrustFaqSection` sections (which render on mobile and currently show raw i18n keys — P0-UI5 hotfix).

### 8.5 Two-Track Architecture Guard Rules

> These rules protect future Hybrid extraction (§13). Apply to every Sprint 2+ decision.

| Rule | Why |
|------|-----|
| No shared global state between public routes (`/`, `/plans`) and private routes (`/upload`, etc.) | SSG extraction requires stateless public pages |
| No auth context in public page layouts (TopNav) | Public pages must render without auth |
| No Supabase client calls in public page render path for static content | SSG requires no client-side DB for static data |
| CSS must remain Tailwind utility-first — no monolithic CSS blocks tied to private behavior | CSS portability across future frameworks |

---

## 9. Security Plan

### 9.1 Active Controls (Verified)

| Control | Status | Evidence |
|---------|--------|---------|
| RLS on all user data tables | ✅ Active | Profiles policy restricts to own row |
| RLS on payment tables (lm_orders, lm_subscriptions) | ✅ Sprint 2 | `USING (false)` — service role only |
| Auth gate on enhance-image (401 without JWT) | ✅ Live | `enhance-image/index.ts:219-224` |
| HMAC-SHA256 on LS webhook (fail-closed) | ✅ Sprint 2 | `lemonsqueezyClient.ts` — constant-time XOR |
| HMAC on RC webhook (fail-closed, fixed v1) | ✅ Live | `rc-webhook/index.ts:70-76` |
| Webhook validates raw body BEFORE JSON parse | ✅ Sprint 2 | No JSON injection vector |
| No variant IDs or API keys in frontend bundle | ✅ Sprint 2 | Backend secrets only |
| CSP headers (GA4, Gemini, Replicate, FAL, Supabase) | ✅ Sprint 1A | `public/_headers` |
| Atomic credit operations (no race condition) | ✅ Live | `deduct_credits_atomic`, `refund_credits_atomic` |
| `isRefinement` ownership check (403 on cross-user) | ✅ Live | `enhance-image/index.ts:306-311` |
| `admin_set_credits` / `admin_set_blocked` RPC | ✅ Live | SECURITY DEFINER + `has_role(admin)` |
| credits 50→10 freemium default (anti-farming) | ✅ Live | Migration `20260604002_p0_credits_default_10.sql` — `DEFAULT 10` on profiles.credits |
| `is_blocked` gate on checkout | ✅ Sprint 2 | `create-checkout/index.ts` — 403 |

### 9.2 Known Remaining Risks

| Risk | Level | Mitigation | Sprint |
|------|-------|-----------|--------|
| No Turnstile / CAPTCHA on analysis endpoint | 🟠 Medium | Credits 12→50 reduced farming window; SSV required for rewarded ads | P2-P3 |
| AI spend per-IP rate limiting absent | 🟠 Medium | Daily user caps should be added as traffic grows | P2 |
| Gift card griefing (minor) | 🟢 Low | Low probability; no fix scheduled | Backlog |
| og:image PNG | ✅ Resolved — committed Sprint 1A | No action needed | Done |
| `deno check` not run locally | 🟡 | Supabase CLI or CI must run before deploy | P0-W6 |
| User image deletion CRON not enabled | 🟡 | GDPR gap; low risk until significant traffic | P1-W5 |

### 9.3 Absolute Rules (Non-Negotiable)

- API keys are **never** logged, never returned in Telegram, never in `callback_data`
- `_shared/*` files are never modified without explicit PRE-COMPLIANCE
- Production prompting modules are never modified without explicit approval
- No secrets in frontend (`VITE_*` env vars) for payment-sensitive data

---

## 10. Legal / Privacy / Compliance Plan

### 10.1 Current State

| Item | Status |
|------|--------|
| Cookie banner | ✅ Active (`CookieBanner.tsx`) |
| GA4 consent gate | ✅ Active (`useAnalytics.ts:36` — `hasAnalyticsConsent()`) |
| Privacy policy | ✅ Exists (`/legal/privacy`) — needs LemonSqueezy update |
| Terms of service | ✅ Exists (`/legal/terms`) — needs LemonSqueezy update |
| GDPR consent | ✅ Cookie banner covers GA4 |
| User image processing disclosure | ✅ Referenced in terms |
| Data retention (CRON) | ⚠️ Migration ready — CRON not enabled |
| Refund policy | ⚠️ Not surfaced in UI — needed as LS is MoR |
| Right to erasure | ⚠️ No self-service UI — support-driven |

### 10.2 P1 Legal Items Before Launch

1. **Privacy policy update:** Add LemonSqueezy as payment processor. Mention EU VAT handling as MoR. Reference `https://www.lemonsqueezy.com/privacy`
2. **Terms update:** Add payment terms (LS MoR), refund policy (14-day cooling off EU), subscription cancellation terms
3. **Refund policy visible:** Add `/legal/refund` page or section in checkout confirmation + BillingPage
4. **AI processing disclosure:** Confirm that uploaded images are processed by third-party AI APIs (Gemini, Replicate) — already in terms but verify accuracy

### 10.3 Deferred Items (P2-P3)

- DMCA clause (P2 — before hosting user-generated content publicly)
- CCPA / California privacy (P3 — relevant when US users arrive)
- International VAT beyond EU (LS MoR covers EU; outside EU to be monitored)

---

## 11. SDLC / CI / Validation Plan

### 11.1 Exact Validation Commands

```bash
# Frontend TypeScript check (zero errors required before any commit)
node_modules/.bin/tsc --noEmit

# Frontend build (clean, no warnings that break chunks)
npx vite build

# deno check (required BEFORE deploy — not blocking commit if deno absent locally)
# Run via Supabase CLI or CI:
deno check supabase/functions/lemonsqueezy-webhook/index.ts
deno check supabase/functions/create-checkout/index.ts
deno check supabase/functions/rc-webhook/index.ts

# Apply DB migrations
supabase db push

# Deploy Edge Functions
supabase functions deploy lemonsqueezy-webhook create-checkout

# Compact git status
rtk git status

# Compact git diff before commit
rtk git diff --stat
```

### 11.2 Pre-Commit Checklist (Every Commit)

```
[ ] tsc --noEmit → 0 errors
[ ] vite build → clean
[ ] rtk git diff --name-only → only authorized files
[ ] No API keys in staged files
[ ] No .env files staged
[ ] No personal files (instructions.txt, plan*.txt) staged
[ ] Do-not-touch files: rc-webhook, applyPurchaseEvent, _shared/* (if not authorized)
```

### 11.3 Pre-Deploy Checklist (Before Cloudflare Deploy)

```
[ ] deno check on all Edge Functions to deploy
[ ] supabase db push completed (migrations applied)
[ ] All Supabase secrets configured
[ ] LemonSqueezy webhook URL registered in LS dashboard
[✅] og:image.png present in public/ — committed Sprint 1A (e43fe960)
[ ] E2E sandbox test (LS checkout → credits granted)
[ ] Browser QA: PWA installability, CSP, noindex, CookieBanner
[ ] Rollback plan identified (git tag + deployment rollback command)
```

### 11.4 Sandbox E2E Payment Test Plan

```
1. Click "Subscribe" — Essential Monthly
   → Chrome: network tab shows POST /functions/v1/create-checkout
   → Response: { checkout_url: "https://..." }
   → Redirect to LS checkout sandbox
   → Complete with test card 4242 4242 4242 4242

2. Verify webhook received
   → Supabase Dashboard → Edge Function logs → lemonsqueezy-webhook
   → lm_orders row with status='completed'
   → profiles.credits += 400 (Essential monthly)
   → profiles.subscription_status = 'essential'

3. Replay same webhook (idempotency test)
   → Second execution returns 200 { skipped: 'already_processed' }
   → profiles.credits unchanged

4. Boost purchase
   → Click Boost S €2.99
   → Complete sandbox checkout
   → profiles.boost_credits += 80

5. Subscription refund
   → Trigger order_refunded via LS sandbox
   → profiles.subscription_status = 'freemium', credits = 0

6. Boost refund
   → order_refunded for boost
   → profiles.boost_credits decreased by MIN(80, current_balance)
```

### 11.5 Rollback Plan

| Scenario | Rollback |
|----------|---------|
| Bad Cloudflare deploy | `wrangler rollback` or re-deploy previous git tag |
| Edge Function crash | `supabase functions deploy` previous version |
| Bad migration | Apply rollback migration (`ALTER TABLE DROP COLUMN` etc.) — prepare before applying |
| LemonSqueezy config wrong | Update secrets in Supabase Dashboard — no code change needed |

---

## 12. Mobile App Later Plan

### 12.1 What Must Remain Preserved

The following components are **untouched by web sprints** and must remain intact for the future mobile launch:

| Component | Status | Rule |
|-----------|--------|------|
| `capacitor.config.json` | ✅ Untouched | Capacitor wrapper — never touch during web sprints |
| RevenueCat hooks / SDK stub | ✅ Untouched | `trialEligibility.ts` stub preserved |
| IAP branch in Plans.tsx | ✅ Preserved | Web adds alongside; mobile branch still exists |
| `rc-webhook/index.ts` | ✅ Untouched | RC webhook handler — confirmed 0 diff in Sprint 2 |
| `_shared/applyPurchaseEvent.ts` | ✅ Untouched | Business logic — called by both RC and LS |
| `_shared/creditAmounts.ts` | ✅ Untouched | TRIAL_CREDITS, SUBSCRIPTION_CREDITS, BOOST_CREDITS |
| `_shared/productUtils.ts` | ✅ Untouched | `classifyProductId()` — shared between RC and LS |
| App Store metadata / icons | ✅ Preserved | `public/icons/` not modified |

### 12.2 Future Mobile Launch Pre-Launch Plan

The `AUDIT_PRE_LAUNCH_2026-06-03_EN.md` remains the authoritative pre-launch plan for the mobile track. Its remaining items include:

| Item | Status (from mobile audit) |
|------|---------------------------|
| RevenueCat SDK integration (replace stub) | ⏳ Not done — was never a web sprint item |
| Apple IAP configuration | ⏳ Not started |
| Google Play Billing setup | ⏳ Not started |
| Turnstile bot protection | ⏳ Code-ready, needs external keys |
| Rewarded ads + SSV integration | ⏳ Post-launch |
| App Store / Play Store submission | ⏳ Future |
| pg_cron image retention | ⚠️ Migration ready — CRON not enabled |
| Technician names in SSE | ⏳ P1.9 from mobile audit — not done |

### 12.3 What Web Decisions Must Not Break for Future Mobile

| Constraint | Status |
|-----------|--------|
| Plans.tsx IAP branch must co-exist with web checkout branch | ✅ Implemented as parallel if-else by platform |
| `platform.ts` `getClientPlatform()` must correctly identify 'ios'/'android' | ✅ Pre-existing — unchanged |
| BillingPage Restore Purchases must stay visible on mobile | ✅ `isIOS || isAndroid` condition added Sprint 2 |
| applyPurchaseEvent.ts must remain unchanged | ✅ Zero diff Sprint 2 |
| credits model (TRIAL_CREDITS, SUBSCRIPTION_CREDITS) must be shared | ✅ creditAmounts.ts untouched |

---

## 13. Long-Term Architecture Target

### 13.1 Hybrid Vision

```
Current State (all sprints):
  glowrate.app → React/Vite SPA → Cloudflare Workers
                  ↕
              Supabase Backend

Future State (post-validation, voluntary migration):
  glowrate.app (public)  → Astro / Next.js (SSG/SSR)  → Cloudflare Pages
  app.glowrate.app       → React/Vite SPA              → Cloudflare Workers
                    ↕
              Supabase Backend (unchanged)
```

### 13.2 Two Tracks

**Track 1 — Public SEO Website (future Astro/Next.js):**
- Routes: `/`, `/plans`, `/before-after`, `/how-it-works`, `/faq`, `/legal/*`, future landing pages
- Goals: SEO · conversion · pre-rendered HTML · Core Web Vitals · structured data
- Stack target: Astro (SSG) or Next.js (SSG + SSR for dynamic pricing)
- Not mobile-blocking: this track is pure SEO extraction — no Capacitor concern

**Track 2 — Private Web App (React/Vite SPA preserved):**
- Routes: `/upload`, `/enhance/*`, `/history`, `/profile`, `/billing`, `/settings`, `/admin/*`
- Goals: interactive · auth-gated · AI generation · noindex · session management
- Stack: React/Vite current — no migration planned
- Mobile continuation: same codebase wrapped by Capacitor for future stores

### 13.3 When to Consider Migration

**Migration is justified when:**
- Lighthouse SEO score is limited by SPA rendering (Core Web Vitals failing on public pages)
- Google Search Console shows indexing issues on key pages despite sitemap
- Organic traffic from public pages reaches measurable scale and conversion matters
- A dedicated web frontend team exists who can maintain a second framework

**Migration is NOT justified when:**
- The product is pre-launch or in early growth
- Engineering bandwidth is limited
- React/Vite pages already score well on Lighthouse

### 13.4 What to Avoid Now to Preserve Future Migration

| Anti-pattern | Why it blocks migration | How to avoid |
|-------------|------------------------|-------------|
| Shared global state between public and private routes | Makes route extraction impossible without full rewrite | Keep public pages stateless or use URL-only state |
| CSS global variables in private-only components that public pages depend on | CSS entanglement across track boundary | Keep Tailwind — utility classes are portable |
| Auth context in public page layouts | Public pages must render without auth | Ensure TopNav has no auth dependency for public routes |
| Supabase client used in public page render path for non-dynamic content | SSG requires no client-side DB calls for static content | Fetch dynamic content (e.g., live pricing) separately from static content |

---

## 14. Final Roadmap — Chronological

### Now (2026-06-06) — Immediate

```
PRIORITY 1 — Sprint 1B Hotfix (must land before any web deploy / public preview validation):
  [ ] P0-UI4: App.tsx — lg:rounded-none lg:shadow-none lg:overflow-visible (SMOKING GUN)
  [ ] P0-UI1: 6 translation files — nav.beforeAfter / nav.plans / nav.signIn
  [ ] P0-UI2: Profile + BillingPage + CharactersPage — lg:pl-16
  [ ] P0-UI3: TopNav — replace Sparkles+span with <Logo />
  [ ] P0-UI5: 6 translation files — howItWorks.* + faq.* keys
  [ ] P0-UI6: TrustFaqSection — '20 free credits' → '10 credits'
  [ ] Screenshot QA — 375px + 1440px (/, /upload, /profile, /plans) before commit

PRIORITY 2 — Sprint 2 commit (after hotfix):
  [ ] Sprint 2 commit GO (11 files — user authorization required)
  [✅] og:image.png — confirmed present in public/ and dist/ (committed Sprint 1A e43fe960)
```

### Before Commit

```
[✅] tsc --noEmit → 0 errors (verified)
[✅] git diff --name-only → only Sprint 2 authorized files
[✅] RC path confirmed untouched
[✅] idempotency contract verified (INSERT pending FIRST)
[✅] pricing verified (€9.99 / €119.99 / €15.99 / €29.99)
[✅] Pro/Elite yearly guard in frontend + backend
[✅] og:image.png present — committed Sprint 1A (e43fe960)
```

### Before Deploy (Staging or Production)

```
[ ] deno check: lemonsqueezy-webhook + create-checkout + rc-webhook
[ ] supabase db push (apply Sprint 2 migrations)
[ ] LemonSqueezy sandbox dashboard created (store + 9 variants)
[ ] 13 Supabase secrets configured
[ ] supabase functions deploy lemonsqueezy-webhook create-checkout
[ ] E2E sandbox test (§11.4 complete — all 6 scenarios)
[ ] Browser QA (§8.2 complete — all 8 screens)
[ ] PWA installability verified in Chrome
[ ] Cloudflare _headers CSP runtime verified in DevTools
[ ] noindex on private routes verified (browser inspect / crawl sim)
[ ] CookieBanner appears on first visit + GA4 blocked before consent
[ ] Payment success/cancel UX flow tested
```

### Before Soft Launch (Invite-Only or Private Beta)

```
[ ] P1-W1: BillingPage Customer Portal link (LS subscription management)
[ ] P1-W2: /billing?checkout=success confirmation UX
[ ] P1-W9: Privacy policy + Terms updated for LemonSqueezy
[ ] P1-W10: Refund policy surfaced
[ ] P1-W4: GA4 source tagging (source=web)
[ ] Image retention CRON enabled (P1-W5)
[ ] Rollback plan tested
```

### Before Public Launch

```
[ ] P1-W6: Lighthouse performance sanity check (mobile + desktop)
[ ] P1-W7: Soft PWA install prompt post-generation
[ ] All P0 items verified in production
[ ] Google Search Console: submit sitemap
[ ] Social link preview tested (og:image on WhatsApp / LinkedIn / Twitter)
[ ] Before/After gallery — real licensed examples
[ ] Homepage copy SEO-optimized
```

### After Launch — Sprint 3

```
[ ] Pro Yearly + Elite Yearly variants (LS + frontend)
[ ] CI/CD auto-deploy GitHub Actions
[ ] CI: tsc + build + deno check on PR
[ ] BillingPage Customer Portal
[ ] A/B pricing test
```

### Future Mobile Launch (Separate Track)

```
[ ] RevenueCat SDK integration (replace stub in trialEligibility.ts)
[ ] Apple IAP + Google Play Billing configuration
[ ] Capacitor build + submission flow
[ ] App Store / Google Play metadata + screenshots
[ ] Rewarded ads + SSV (post-launch feature)
[ ] Use AUDIT_PRE_LAUNCH_2026-06-03_EN.md as reference
```

### Future Hybrid SEO Extraction (When Justified)

```
[ ] Audit organic traffic + Lighthouse SEO scores
[ ] Extract public routes to Astro/Next.js
[ ] Preserve React/Vite for authenticated app
[ ] Set up shared design tokens / component lib if needed
[ ] Dual-hosting strategy (Cloudflare Pages for both)
```

---

## 15. Alignment Protocol

### 15.1 Points Confirmed From Original Web Plan

| # | Point | Source | Status |
|---|-------|--------|--------|
| 1 | Web/PWA launch before App Store | `ADDENDUM_WEB_PWA_PLAN_A_PRIME_2026-06-06.md` | ✅ Confirmed and active |
| 2 | Capacitor + RC path preserved frozen | All addendums | ✅ Confirmed — 0 diffs on mobile files |
| 3 | Payment provider web = P0 blocker | Phase 0 audit (Monetization 1/10) | ✅ Confirmed — Sprint 2 addresses it |
| 4 | CSP / Cloudflare headers P0 | Phase 0 audit | ✅ Done Sprint 1A |
| 5 | og:image + sitemap P0 | Phase 0 audit | ✅ Done Sprint 1A |
| 6 | Desktop layout broken (0 lg: classes) | ADDENDUM_DESKTOP_SEO | ✅ Fixed Sprint 1B |
| 7 | Cookie banner + GA4 consent pre-existing | Phase 0 finding | ✅ Confirmed — W-P0.6 was 0-effort |
| 8 | `platform.ts` `getClientPlatform()` pre-existing | Phase 0 audit | ✅ Used in Sprint 2 |
| 9 | `applyPurchaseEvent.ts` must be untouched | ADDENDUM safeguard decision | ✅ Verified — 0 diff |
| 10 | Idempotency: INSERT pending before logic | Post-fix correction | ✅ Implemented — safety guarantee proven |

### 15.2 Points Adjusted vs Original Plan

| # | Original | Adjusted | Reason |
|---|----------|---------|--------|
| 1 | Payment provider: "Stripe unless audit recommends MoR" | LemonSqueezy (MoR) | EU VAT auto-handling, MoR removes tax compliance burden |
| 2 | Pricing: Essential €7.99/mo · €95.99/yr · Pro €13.99/mo · Elite €24.99/mo | Essential €9.99/€119.99 · Pro €15.99 · Elite €29.99 | Corrected to final pricing decision |
| 3 | Pro Yearly + Elite Yearly in Sprint 2 | Deferred to Sprint 3+ | Pareto — validate demand on monthly before adding yearly variants |
| 4 | Simple idempotency SELECT then INSERT | INSERT pending FIRST, process, then UPDATE | Safety fix — crash after credit grant was a double-credit risk |
| 5 | `create-checkout` Option A (VITE_ env vars) | Option B (backend Edge Function) | Security — no variant IDs exposed in frontend bundle |
| 6 | SW P0 = vite-plugin-pwa / workbox | SW P0 = register existing pass-through sw.js | Pareto — existing sw.js already safe; full workbox cache is P1 |

### 15.3 Points Removed / Descoped

| # | Item | Reason |
|---|------|--------|
| 1 | RevenueCat Web SDK | In beta, partial coverage — mobile-only for now |
| 2 | LS native trial | No trial in Sprint 2; GlowRate free credits cover onboarding |
| 3 | Auto-block on refund | Not implemented; `is_blocked` = manual admin tool only |
| 4 | Overlay checkout (LS JS embed) | Redirect is simpler, more reliable, better mobile UX; overlay = P3 |

### 15.4 Points Added (Not in Original Plan)

| # | Item | Why Added |
|---|------|-----------|
| 1 | Hybrid architecture target (Astro/Next.js future) | Architectural clarification — preserves migration option |
| 2 | Guard rule: signal decisions that block future extraction | Prevents accumulating tech debt that makes migration impossible |
| 3 | BillingPage Restore Purchases guard (mobile-only) | Apple §3.1.1 compliance — must not show on web |
| 4 | Pro/Elite Yearly frontend guard ("coming soon" toast) | Prevents crash on create-checkout with unsupported SKUs |
| 5 | `LEMONSQUEEZY_STORE_SLUG` secret (not in original PRE-COMPLIANCE) | Required for `checkoutUrlFromSku()` — identified during implementation |
| 6 | `lm_subscriptions` table (not in original scope) | Enables subscription state tracking separate from profiles |
| 7 | `og:image.svg` created in Sprint 1A | SVG source for PNG — faster than designing PNG directly |

### 15.5 Priority Summary

| Category | Priority | Impact | Risk if skipped |
|----------|---------|--------|----------------|
| Sprint 2 commit | P0 | Web payments = 0 without it | Zero revenue on web |
| LS dashboard + secrets | P0 | Checkout fails without variant IDs | Launch blocked |
| deno check + deploy | P0 | Edge Functions not live | Checkout + webhook broken |
| og:image.png export | P0 | Social previews broken | Reduced CTR on link sharing |
| E2E sandbox payment | P0 | Double-credit risk if untested | Financial + UX disaster |
| Legal updates (LS MoR) | P1 | Legal compliance | Potential EU legal exposure |
| BillingPage Customer Portal | P1 | Support tickets spike | Operational cost |
| CI/CD + deno check in CI | P2 | Regressions possible | Quality degradation over time |
| Hybrid architecture | P3 / Long-term | Future SEO performance | None for launch |

### 15.6 Web Launch Readiness Score (Current)

| Dimension | Score | Blocker? |
|-----------|-------|---------|
| Technical Foundation (PWA, headers, sitemap, og:image) | 10/10 ✅ | No |
| Desktop / SEO Layout | 8/10 ✅ | No |
| Web Payments | 3/10 🔴 | ✅ Yes — Sprint 2 commit + LS setup needed |
| Security | 7/10 🟡 | No (can improve post-launch) |
| SEO Content | 6/10 🟡 | No (functional, not optimized) |
| Legal / Privacy | 6/10 🟡 | ⚠️ LS MoR terms update recommended before launch |
| E2E Validation | 2/10 🔴 | ✅ Yes — sandbox tests not yet run |
| **Overall Launch Readiness** | **6.2/10** | **Not yet ready — 7 P0 items remaining** |

**7 P0 items before any web deploy:**
1. Sprint 2 commit GO (user authorization pending)
2. LemonSqueezy sandbox dashboard setup (store + 9 variants + webhook)
3. 13 Supabase secrets configured (including `LEMONSQUEEZY_STORE_SLUG`)
4. `supabase db push` — apply Sprint 2 migrations
5. `deno check` on lemonsqueezy-webhook + create-checkout
6. `supabase functions deploy lemonsqueezy-webhook create-checkout`
7. E2E sandbox test (subscribe → credits → idempotency replay → boost refund MIN)

---

*Document generated: 2026-06-06*  
*Next update: after Sprint 2 commit + LemonSqueezy E2E validation*  
*Authority: supersedes individual sprint PRE-COMPLIANCE docs on strategic direction; sprint docs remain authoritative for technical scope*
