# SPRINT 1D — POST-RESOLUTION VERIFICATION + CORRECTION PLAN

**Date:** 2026-06-06
**Status:** Sprint 1D NOT approved — correction + verification phase
**Constraint:** No code. No commit. No deploy. No push. Stop after this report.

---

## TABLE OF CONTENTS

1. [Post-Resolution Verification](#1-post-resolution-verification)
2. [Legal / FAQ / Trust Copy Audit](#2-legal--faq--trust-copy-audit)
3. [Visual Issues List](#3-visual-issues-list)
4. [Interactive Background Correction Plan](#4-interactive-background-correction-plan)
5. [Scoring-Bubble Concept — Feasibility Review](#5-scoring-bubble-concept--feasibility-review)
6. [Minimal Fix Plan](#6-minimal-fix-plan)
7. [Files Affected](#7-files-affected)
8. [Risks](#8-risks)
9. [Validation Plan](#9-validation-plan)

---

## 1. POST-RESOLUTION VERIFICATION

### A. Audit-Source Verification

**New files created by Sprint 1D (untracked — never committed):**

| File | Status | Active / Imported |
|------|--------|-------------------|
| `src/components/landing/BackgroundEffect.tsx` | NEW | ✅ Imported by `Index.tsx` |
| `src/components/landing/TrustStrip.tsx` | NEW | ✅ Imported by `Index.tsx` |
| `src/components/landing/UseCasesSection.tsx` | NEW | ✅ Imported by `Index.tsx` |

**Modified files with Sprint 1D changes:**

| File | Reason |
|------|--------|
| `src/pages/Index.tsx` | Added BackgroundEffect + TrustStrip + UseCasesSection imports and rendering |
| `src/components/HeroSection.tsx` | 2-column CSS Grid layout for desktop (`lg:grid lg:grid-cols-2`) with explicit col/row placement |
| `src/components/HeroComparison.tsx` | Added `lg:max-w-none lg:w-full` + fluid height `lg:h-[clamp(300px,_40vh,_460px)]` |
| `src/components/TrustFaqSection.tsx` | Added FAQ entries q5–q9, updated trust badge block |
| `src/lib/translations/en.ts` | New keys: `faq.q5-q9/a5-a9`, `trust.strip.item1-5`, `useCases.*`, `howItWorks.*` |
| `src/lib/translations/fr.ts` | Same new keys |
| `src/lib/translations/de.ts` | Same new keys |
| `src/lib/translations/es.ts` | Same new keys |
| `src/lib/translations/it.ts` | Same new keys |
| `src/lib/translations/pt.ts` | Same new keys |

**PricingTeaser:** ✅ NOT implemented. No file, no import in Index.tsx. Deferred to Sprint 1E per plan.

**Option B particles:** ✅ NOT implemented. BackgroundEffect uses pure CSS gradients + inline styles only.

**BackgroundEffect scope — current confirmed state:**
- `className="fixed inset-0 pointer-events-none z-0 hidden lg:block"` → **page-wide fixed layer**
- Before/After text at `top: 40%` viewport height = fixed screen position regardless of scroll
- Component only rendered in `Index.tsx` → homepage only ✅
- But within the homepage, it covers ALL sections (HowItWorks, UseCases, FAQ) ❌

**Wand cursor — current confirmed state:**
- Logic: `document.body.classList.toggle('gug-wand', cx > 0.5)` on `window.addEventListener('mousemove')`
- Wand activates when cursor is on right half of window — including FAQ, HowItWorks, UseCases ❌
- Cleanup on unmount: `document.body.classList.remove('gug-wand')` ✅ — no bleed to other routes
- No y-bounds check → wand is not hero-scoped ❌

---

### B. Regression Verification (static analysis — manual browser check still required)

**Mobile (320 / 375 / 430px):**
- All Sprint 1D changes are behind `lg:` prefix → ✅ zero mobile layout impact
- BackgroundEffect: `hidden lg:block` → ✅ not rendered on mobile
- TrustStrip: `hidden lg:flex` → ✅ not rendered on mobile
- UseCasesSection: `grid grid-cols-2` visible at all sizes (intended — 2-col mobile grid) ✅
- HeroSection: mobile layout unchanged (all 2-column additions behind `lg:`) ✅

**Tablet 768px:**
- No `md:` breakpoint additions
- TrustStrip and BackgroundEffect activate at `lg:` (1024px) — not at 768px ✅
- UseCasesSection shows 2-col grid at tablet ✅

**Desktop routes (1024px+):**
- `/` — Sprint 1D changes active. Manual browser validation still required.
- `/auth`, `/plans`, `/upload`, `/history`, `/profile`, `/billing` — BackgroundEffect NOT rendered (Index.tsx only) ✅

**No duplicate header/logo:** ✅ TopNav unchanged
**No raw i18n keys:** ✅ All new keys have JSX fallback strings + defined in all 6 locales
**No click obstruction:** ✅ BackgroundEffect is `pointer-events-none`
**No MobileNav changes:** ✅ Confirmed absent from diff

---

### C. Interactive Background Verification

| Check | Status | Detail |
|-------|--------|--------|
| Background only on homepage | ✅ | BackgroundEffect only rendered in Index.tsx |
| Effect visible only in hero | ❌ | `fixed inset-0` — spans all homepage sections |
| No Before/After behind HowItWorks/FAQ | ❌ | `top: 40% viewport` fixed — visible behind all sections when scrolled |
| No background on /auth, /plans, etc. | ✅ | Component not rendered on other routes |
| Cursor normal on left Before side | ✅ | Wand only when `cx > 0.5` |
| Wand only on right After side (x-axis) | ✅ | Correct on x-axis |
| Wand only in homepage hero area | ❌ | No y-bounds check — fires in right half of FAQ, HowItWorks, etc. |
| Reduced-motion disables effect | ✅ | `prefers-reduced-motion` check before addEventListener |
| Touch/mobile does not activate cursor | ✅ | `(pointer: fine)` media query check |
| Decorative layer pointer-events: none | ✅ | On outer div |
| No React rerender loop on mousemove | ✅ | Uses `style.setProperty` + `classList.toggle` — no setState |
| No memory leak on route change | ✅ | Cleanup in useEffect return |
| Cursor glow = pearly white with coral edge | ❌ | `hsl(340 78% 66% / 0.06)` = visible pink blob |

**3 confirmed bugs:**

| ID | Bug | Code location |
|----|-----|---------------|
| C1 | `fixed inset-0` → Before/After text visible behind all sections as scroll watermarks | `BackgroundEffect.tsx:46` |
| C2 | `cx > 0.5` on window → wand cursor activates outside hero area | `BackgroundEffect.tsx:31` |
| C3 | Glow color is coral pink blob, not pearly white | `BackgroundEffect.tsx:65` |

---

### D. Type-Safety / Build Verification

Previously confirmed in this session:
- `tsc --noEmit` → ✅ zero errors
- `vite build` → ✅ 22s, no new critical warnings

No code changes since those runs. Status unchanged.

---

### E. Cross-Module Verification

Confirmed untouched (verified via `git diff --name-only`):

| Module | Status |
|--------|--------|
| `supabase/functions/` | ✅ Not in diff |
| AI / generation / scoring / prompts | ✅ Not in diff |
| Payment / Stripe / RevenueCat / Telegram | ✅ Not in diff |
| Upload / history / profile / billing logic | ✅ Not in diff (page files have Sprint 1B/1C changes only, already reviewed) |
| MobileNav | ✅ Not in diff |
| `index.css` | ✅ Not in diff |

---

### F. i18n Verification

New keys confirmed present in all 6 locales (en / fr / de / es / it / pt):

| Key group | Status |
|-----------|--------|
| `faq.q5–q9` / `faq.a5–a9` | ✅ All 6 locales |
| `trust.strip.item1–5` | ✅ All 6 locales |
| `useCases.title` + 6 card entries | ✅ All 6 locales |
| `howItWorks.*` | ✅ All 6 locales |

- No EN-only public content ✅
- All JSX has fallback strings → no raw key risk even if translation fails ✅

---

### G. Git Scope Verification

**git diff --name-only (modified tracked files — Sprint 1B+1C+1D combined, no intermediate commits):**

```
docs/audits/WEB_PWA_PRE_LAUNCH_MASTER_PLAN_2026-06-06_EN.md
instructions.txt
instructions.txt.txt
plan2.txt
src/App.tsx
src/components/HeroComparison.tsx
src/components/HeroSection.tsx
src/components/TopNav.tsx
src/components/TrustFaqSection.tsx
src/components/layout/SettingsPageLayout.tsx
src/lib/translations/de.ts
src/lib/translations/en.ts
src/lib/translations/es.ts
src/lib/translations/fr.ts
src/lib/translations/it.ts
src/lib/translations/pt.ts
src/pages/Auth.tsx
src/pages/BeforeAfter.tsx
src/pages/Index.tsx
src/pages/Plans.tsx
src/pages/Profile.tsx
src/pages/Upload.tsx
```

**Untracked new files:**

```
apps/preparation/docs/web_launch_plan.html    ← documentation only
docs/audits/AUDIT_SPRINT1B_DESKTOP_REGRESSION_2026-06-06.md  ← documentation only
src/components/landing/BackgroundEffect.tsx   ← Sprint 1D app code
src/components/landing/TrustStrip.tsx         ← Sprint 1D app code
src/components/landing/UseCasesSection.tsx    ← Sprint 1D app code
```

**Unrelated files included:** None. The 3 documentation files (`web_launch_plan.html`, audit MD, plan files) are not application code and will not be committed as part of Sprint 1D.

---

## 2. LEGAL / FAQ / TRUST COPY AUDIT

### Freemium Credits — Source of Truth

**Claim:** "You start with 10 free credits"
**Source of truth (definitive):**
- `supabase/migrations/20260604002_p0_credits_default_10.sql` line 8:
  `ALTER TABLE public.profiles ALTER COLUMN credits SET DEFAULT 10;`
  Migration comment: "P0.3 / P0.4 — Reduce initial credits: DEFAULT 50 → DEFAULT 10"
- `src/lib/translations/en.ts:1840`: `a3: 'You start with 10 free credits when you create your account.'`

**TRIAL_CREDITS = 120:** Separate concept — 7-day paid subscriber trial (source: `supabase/functions/_shared/creditAmounts.ts:21`). Completely different from freemium initial grant. Must NOT be modified.

**Verdict: 10 credits is correct. Safe to keep in FAQ.**

---

### Claim-by-Claim Audit

---

**CLAIM 1**
- **Claim text:** "No. Photos are processed in-memory and deleted immediately after enhancement. We never store your originals."
- **Source file:** `TrustFaqSection.tsx:8–9`, `en.ts:1836` (key `faq.a1`)
- **Where shown:** FAQ — answer to "Is my photo stored after enhancement?"
- **Risk level:** 🔴 HIGH
- **Supported by legal docs?** NO
- **Issue:** Privacy policy retention table (line 156): *"Original photos (Storage) — Maximum 90 days after last use."* Line 157: *"Enhanced photos (Storage) — 365 days then purge."* Photos ARE stored in Supabase Storage. The claim "in-memory and deleted immediately" is factually false. "We never store your originals" contradicts the 90-day retention period.
- **Recommended wording:**
  > "Standard uploads may be temporarily stored (up to 90 days after last use). Enhanced results are kept for up to 365 days so you can revisit them. You can clear your history at any time from the app. Character reference photos are kept until you delete the character or your account."

---

**CLAIM 2**
- **Claim text:** Trust badge label: `"No photo storage"`
- **Source file:** `TrustFaqSection.tsx:46`
- **Where shown:** Trust badges column (right side of FAQ section)
- **Risk level:** 🔴 HIGH
- **Supported by legal docs?** NO
- **Issue:** Same as Claim 1. Retention table shows originals stored up to 90 days, enhanced photos up to 365 days. This badge is legally indefensible as written.
- **Recommended wording:** Replace with `"No data resale"` or `"Your data, your control"` — both are supported by the privacy policy.

---

**CLAIM 3**
- **Claim text:** "Standard uploads are not stored after processing. Character reference photos (Character Mode) are kept until you delete the character or close your account."
- **Source file:** `TrustFaqSection.tsx:29`, `en.ts:1846` (key `faq.a6`)
- **Where shown:** FAQ — answer to "How long are my photos kept?"
- **Risk level:** 🔴 HIGH
- **Supported by legal docs?** NO
- **Issue:** Same as Claims 1 & 2. "Standard uploads are not stored after processing" is directly contradicted by the retention table. Character reference photo wording is accurate.
- **Recommended wording:** Merge with Claim 1 fix. Keep character ref photo wording. Update "standard uploads" claim to reflect 90-day maximum retention.

---

**CLAIM 4**
- **Claim text:** "We comply with GDPR. Your data is encrypted in transit (TLS 1.3) and at rest via Supabase. We never sell or share your data with third parties."
- **Source file:** `TrustFaqSection.tsx:40`, `en.ts:1852` (key `faq.a9`)
- **Where shown:** FAQ — answer to "How does GlowRate handle my privacy?"
- **Risk level:** 🟡 MEDIUM
- **Supported by legal docs?** PARTIAL
- **Issue:** "Never sell or share with third parties" conflates data sales with authorized sub-processor data sharing. Per GDPR and the privacy policy (section 4), GlowRate explicitly shares data with Supabase, Google Gemini, Replicate, Stripe, Sentry — all under DPA agreements. These are third-party processors. The word "sell" is accurate (never sells). The word "share" is not accurate as written.
- **Recommended wording:**
  > "We comply with GDPR. Your data is encrypted in transit (TLS 1.3) and at rest. We never sell your data. Authorized processing partners (AI providers, payment processor) operate under strict Data Processing Agreements."

---

**CLAIM 5**
- **Claim text:** "No. GlowRate never reuses your photos for model training or displays them publicly."
- **Source file:** `TrustFaqSection.tsx:24`, `en.ts:1844` (key `faq.a5`)
- **Where shown:** FAQ — answer to "Are my photos used for AI training?"
- **Risk level:** 🟡 MEDIUM
- **Supported by legal docs?** MOSTLY — but missing the exception clause
- **Issue:** Privacy policy line 183: *"GlowRate never reuses your photos for model training nor displays them publicly, **except with your explicit consent through the moderation queue**."* The FAQ omits this exception. For a public FAQ, the omission makes the claim technically an overstatement.
- **Recommended wording:**
  > "No. By default, GlowRate never uses your photos for AI model training or displays them publicly. The only exception is if you explicitly choose to contribute to the moderation queue."

---

**CLAIM 6**
- **Claim text:** Trust strip label: `"No training data"`
- **Source file:** `TrustStrip.tsx:6`, `en.ts:1859` (key `trust.strip.item2`)
- **Where shown:** TrustStrip — desktop horizontal strip
- **Risk level:** 🟡 LOW-MEDIUM
- **Supported by legal docs?** MOSTLY SAFE
- **Issue:** Directionally accurate as a short label, but could be read as absolute. Slightly better phrasing exists.
- **Recommended wording:** Keep as-is, or change to `"Never trains on your photos"` for more precise framing. Either is acceptable.

---

**CLAIM 7**
- **Claim text:** Trust tagline: `"We comply with GDPR. Your data stays yours. No ads, no resale, no BS."`
- **Source file:** `TrustFaqSection.tsx:111`, `en.ts:1856` (key `trust.tagline`)
- **Where shown:** Trust column tagline below trust badges
- **Risk level:** 🟢 LOW
- **Supported by legal docs?** YES
  - "No resale" ✅ — privacy policy never mentions data monetization
  - "No ads" ✅ — no ad network referenced anywhere
  - "GDPR compliant" ✅ — extensive GDPR references throughout privacy policy
- **Recommended wording:** Keep as-is.

---

**CLAIM 8**
- **Claim text:** `"Private by design"`
- **Source file:** `TrustStrip.tsx:5`, `en.ts:1858` (key `trust.strip.item1`)
- **Where shown:** TrustStrip — desktop
- **Risk level:** 🟢 LOW
- **Supported by legal docs?** YES — RLS on 100% of personal data tables, TLS 1.3, bcrypt, fingerprint anti-fraud, EU hosting by default
- **Recommended wording:** Keep as-is.

---

**CLAIM 9**
- **Claim text:** `"GDPR compliant"`
- **Source file:** `TrustStrip.tsx:7`, `en.ts:1860` (key `trust.strip.item3`)
- **Where shown:** TrustStrip — desktop
- **Risk level:** 🟢 LOW
- **Supported by legal docs?** YES — DPAs, SCCs, consent mechanisms, CNPD references throughout privacy policy
- **Recommended wording:** Keep as-is.

---

**CLAIM 10**
- **Claim text:** `"TLS 1.3 encrypted"`
- **Source file:** `TrustStrip.tsx:8`, `en.ts:1861` (key `trust.strip.item4`)
- **Where shown:** TrustStrip — desktop
- **Risk level:** 🟢 LOW
- **Supported by legal docs?** YES — privacy policy section 6, line 170
- **Recommended wording:** Keep as-is.

---

**CLAIM 11**
- **Claim text:** `"Under 60 seconds"` (TrustStrip) / `"Stunning edits in under 60 seconds"` (UseCases)
- **Source file:** `TrustStrip.tsx:9`, `en.ts:1862` / `en.ts:1874`
- **Where shown:** TrustStrip + Social Media use case card
- **Risk level:** 🟢 LOW
- **Supported by product behavior?** YES — matches `howItWorks.subtitle: "3 steps. Under 60 seconds."` Already in committed product copy.
- **Recommended wording:** Keep as-is.

---

**CLAIM 12**
- **Claim text:** `"You start with 10 free credits when you create your account. No credit card is required to try GlowRate."`
- **Source file:** `TrustFaqSection.tsx:16`, `en.ts:1840` (key `faq.a3`)
- **Where shown:** FAQ — answer to "How many free credits do I get?"
- **Risk level:** 🟢 LOW
- **Supported by code?** YES — migration `20260604002_p0_credits_default_10.sql` confirms DEFAULT = 10
- **Recommended wording:** Keep as-is.

---

**CLAIM 13**
- **Claim text:** `"Yes. Delete your history directly in the app. For full erasure (GDPR Art. 17), contact support@glowrate.app — we process it immediately."`
- **Source file:** `TrustFaqSection.tsx:32`, `en.ts:1848` (key `faq.a7`)
- **Where shown:** FAQ — answer to "Can I delete my data?"
- **Risk level:** 🟢 LOW
- **Supported by legal docs?** YES — privacy policy section "Your rights" references GDPR Art. 17. Character deletion is immediate cascade. Account deletion referenced.
- **Recommended wording:** Keep as-is. Optionally add: "Account deletion cascade-removes all history, characters, and personal data."

---

**CLAIM 14**
- **Claim text:** `"Yes — GlowRate works on any modern mobile browser and can be added to your home screen."`
- **Source file:** `TrustFaqSection.tsx:36`, `en.ts:1850` (key `faq.a8`)
- **Where shown:** FAQ — answer to "Can I use GlowRate on mobile?"
- **Risk level:** 🟢 LOW
- **Supported by product behavior?** YES — PWA with home screen install support confirmed
- **Recommended wording:** Keep as-is.

---

### Summary Table

| # | Claim | Risk | Action |
|---|-------|------|--------|
| 1 | "Photos processed in-memory, deleted immediately" | 🔴 HIGH | REWRITE — contradicts 90-day retention |
| 2 | Badge: "No photo storage" | 🔴 HIGH | REMOVE + REPLACE — legally false |
| 3 | "Standard uploads not stored after processing" | 🔴 HIGH | REWRITE — same as #1 |
| 4 | "Never sell or share with third parties" | 🟡 MEDIUM | NUANCE — sub-processors exist under DPA |
| 5 | "Never reuses for training" (no exception) | 🟡 MEDIUM | ADD exception clause (moderation queue) |
| 6 | "No training data" (strip) | 🟡 LOW-MED | Keep or rephrase slightly |
| 7 | "No ads, no resale, no BS" | 🟢 SAFE | Keep |
| 8 | "Private by design" | 🟢 SAFE | Keep |
| 9 | "GDPR compliant" | 🟢 SAFE | Keep |
| 10 | "TLS 1.3 encrypted" | 🟢 SAFE | Keep |
| 11 | "Under 60 seconds" | 🟢 SAFE | Keep |
| 12 | "10 free credits" | 🟢 SAFE | Keep — source confirmed |
| 13 | Deletion rights + GDPR Art. 17 | 🟢 SAFE | Keep |
| 14 | Mobile / home screen | 🟢 SAFE | Keep |

**Must fix before commit:** Claims 1, 2, 3, 4, 5 (all 6 locales).

---

## 3. VISUAL ISSUES LIST

Based on code analysis and screenshot descriptions from plan2.txt:

| ID | Component | Issue | Category |
|----|-----------|-------|----------|
| V1 | BackgroundEffect | Before/After text at fixed `top: 40%` — appears behind HowItWorks, FAQ, UseCases when scrolled | Bug (C1) |
| V2 | BackgroundEffect | Cursor glow = coral pink blob — not pearly white with coral edge | Bug (C3) |
| V3 | BackgroundEffect | Wand cursor activates on right half of all homepage sections, not just hero | Bug (C2) |
| V4 | BackgroundEffect | Hero gradients too faint (warm glow 0.08, cool 0.04) — atmosphere not elegant enough | Design |
| V5 | HeroSection | Left column under-composed — no benefit bullets, weak hierarchy under subtitle | Design |
| V6 | HeroSection | LegalFooter visible between subtitle and CTA — visual clutter in first viewport | Design |
| V7 | HeroSection | CTA appears isolated — not visually anchored to surrounding context | Design |
| V8 | TrustStrip | Feels like a technical checklist row — not premium trust proof | Design |
| V9 | HowItWorksSection | Too basic, too spaced — generic feel, weak relationship to hero story | Design |
| V10 | UseCasesSection | Cards too flat, too wide — placeholder feeling, weak hierarchy | Design |
| V11 | TrustFaqSection | Trust badge "No photo storage" — legally inaccurate | Legal/Copy |
| V12 | TrustFaqSection | FAQ a1: "processed in-memory, deleted immediately" — legally false | Legal/Copy |
| V13 | TrustFaqSection | FAQ a6: "not stored after processing" — legally false | Legal/Copy |
| V14 | TrustFaqSection | FAQ a9: "never share with third parties" — conflates processors with sales | Legal/Copy |
| V15 | TrustFaqSection | FAQ a5: missing moderation queue exception for training | Legal/Copy |

---

## 4. INTERACTIVE BACKGROUND CORRECTION PLAN

Three bugs, three targeted fixes. No new architecture, no new files, no refactor.

---

### Fix C1 — Confine BackgroundEffect to hero section

**Problem:** `position: fixed; inset-0` makes the div a permanent 100vh layer. As the user scrolls, Before/After text elements (at `top: 40%` relative to the viewport, not the section) remain locked at ~40% of screen height regardless of scroll position — appearing visually "behind" HowItWorks, UseCases, and FAQ.

**Root cause in code:** `BackgroundEffect.tsx:46` — `className="fixed inset-0 ..."`

**Fix (Option A — Recommended):**
1. Move `<BackgroundEffect />` from `src/pages/Index.tsx` to inside `src/components/HeroSection.tsx`
2. Change outer div className: `fixed inset-0` → `absolute inset-0`
3. HeroSection already uses `relative` positioning → the absolute child will be naturally bounded by hero height

**Effect:** Background gradients + Before/After text are now clipped to the hero section boundaries. When user scrolls past the hero, the entire BackgroundEffect disappears — exactly the desired behavior: "The interactive effect should be a hero brand moment."

**Files touched:** `BackgroundEffect.tsx` (1 className change), `HeroSection.tsx` (add import + 1 JSX line), `Index.tsx` (remove import + 1 JSX line)

---

### Fix C2 — Scope wand cursor to hero area only

**Problem:** `document.body.classList.toggle('gug-wand', cx > 0.5)` uses `cx` computed from `window` width with no y-axis bound. On the homepage, this fires the wand cursor in the right half of every section.

**Root cause in code:** `BackgroundEffect.tsx:31`

**Fix:**
After Fix C1 (BackgroundEffect is now absolute inside HeroSection), use the parent element's bounding rect to gate the y-axis:

```js
const heroEl = bgRef.current?.parentElement; // HeroSection <section> element
const rect = heroEl?.getBoundingClientRect();
const inHero = rect
  ? e.clientY >= rect.top && e.clientY <= rect.bottom
  : false;
document.body.classList.toggle('gug-wand', inHero && cx > 0.5);
```

This restricts the wand to: right half of screen AND inside the hero section vertically.

**Files touched:** `BackgroundEffect.tsx` only — replace 1 line

---

### Fix C3 — Cursor glow: coral pink blob → pearly white with soft coral edge

**Problem:** `background: 'radial-gradient(circle, hsl(340 78% 66% / 0.06) 0%, transparent 60%)'` → single-color pink circle = visible blob.

**Root cause in code:** `BackgroundEffect.tsx:65`

**Fix:**
Replace with a multi-stop ellipse — white luminous core fading into a barely-visible coral outer aura:

```css
radial-gradient(
  ellipse,
  rgba(255, 255, 255, 0.32) 0%,
  rgba(255, 255, 255, 0.12) 28%,
  hsl(340 78% 70% / 0.06) 54%,
  transparent 72%
)
```

This produces: soft white center (retouch light beam feel) → faint coral halo → transparent. No hard edge, no neon, no blob.

**Files touched:** `BackgroundEffect.tsx` only — replace 1 style value

---

### Fix C4 — Hero atmosphere: richer gradient depth

**Problem:** Warm glow at `0.08` opacity and cool base at `0.04` are too faint. The atmosphere doesn't feel intentional or elegant enough.

**Fix:**
- Warm right glow: `0.08` → `0.13`, shift center to `80% 38%`
- Cool left base: `0.04` → `0.07`
- Add a center ambient veil: `radial-gradient(ellipse 30% 60% at 50% 50%, hsl(340 20% 95% / 0.04) 0%, transparent 80%)` — adds a subtle warm cream center to reinforce the transformation line

Before/After text opacity: increase base from `0.04` → `0.06` (Before) and `0.03` → `0.05` (After) at neutral cursor for stronger but still whisper-level presence.

**Files touched:** `BackgroundEffect.tsx` only — update 2 gradient strings + 2 opacity calc expressions

---

## 5. SCORING-BUBBLE CONCEPT — FEASIBILITY REVIEW

### Concept Summary

Three interactive background layers, hero-only desktop:

- **Left zone (Before):** 4–5 dark/translucent score bubbles (4.9/10, 5.3/10…) — persistent, soft drift or physics reaction to cursor
- **Center zone (crossing):** Green (+2.1) or red (−1.8) delta bubbles spawned when cursor crosses midline — fall and fade
- **Right zone (After):** 3–4 coral score bubbles (8.2/10, 8.7/10…) — fade in as cursor moves right, fade out as cursor returns

---

### Layer-by-Layer Assessment

#### Layer 1 — Right-side "After" bubbles (opacity driven by `--cx`)

- Purely driven by the existing `--cx` CSS variable already tracked in BackgroundEffect
- Opacity formula: `calc(max(0, (var(--cx, 0.5) - 0.45) * 2.5))` — invisible below cx=0.45, fully visible at cx=0.85
- Fixed deterministic positions: `right: 12%` / `right: 22%`, various top values
- No animation needed — just opacity response to existing CSS variable
- **Verdict: ✅ trivially feasible — ~20 lines. Recommended for V1.**

#### Layer 2 — Center delta bubbles (crossing detection + fall animation)

- Track `prevCxRef` in a useRef, compare to current `cx` on each mousemove
- Crossing detection: `prevCx < 0.5 && cx >= 0.5` → spawn green delta, `prevCx > 0.5 && cx <= 0.5` → spawn red delta
- Spawn: create a DOM element directly (no React state) → append to `bgRef.current`
- Fall animation: CSS transition `transform: translateY(60px)` + `opacity: 0` over 900ms
- Cleanup: `element.remove()` on `transitionend`
- Debounce: `lastSpawnRef` timestamp — minimum 350ms between spawns
- Max count guard: skip spawn if more than 3 active delta bubbles
- **Verdict: ✅ feasible — ~70 lines. Zero React rerenders. Recommended for V1.**

#### Layer 3a — Left-side "Before" bubbles: CSS float (no cursor physics)

- 4–5 absolutely positioned bubbles with pure CSS `@keyframes` sinusoidal float
- Each bubble drifts gently: `translateY(±8px)` over 5–7s, staggered `animation-delay`
- No JS interaction, no rAF, no cursor reaction
- Looks like softly drifting ambient score elements
- **Verdict: ✅ very simple — ~30 lines CSS + static HTML. Recommended for V1.**

#### Layer 3b — Left-side cursor repulsion physics (V1.1 — defer)

- Each bubble tracks `{x, y, vx, vy}` state in a ref (not React state)
- rAF loop: compute cursor → bubble distance → repulsion force → apply damping `vel *= 0.88` → update `element.style.transform`
- Idle optimization: pause rAF when cursor hasn't moved for 2s
- Zero React rerenders (same DOM ref pattern as existing BackgroundEffect)
- Memory-safe: `cancelAnimationFrame` in useEffect cleanup
- **Concern:** Adds ~100 lines of pure faux-physics math. Not risky, but adds complexity.
- **Verdict: ✅ technically feasible but recommend deferring to V1.1.** The V1 CSS float version already communicates the "Before" feeling without physics.

---

### Integration Architecture

All three layers are **added inside `BackgroundEffect.tsx`** — no new file, no new component. They share:

- The existing `bgRef` container (absolute inset-0 after Fix C1)
- The existing `--cx` CSS variable
- The existing `prefers-reduced-motion` gate (static/disabled when reduced-motion)
- The existing `(pointer: fine)` gate (disabled on touch devices)
- `pointer-events: none` inherited from parent

No additional bundle dependency. No WebGL. No Three.js. ✅

---

### Technical Constraints Checklist

| Constraint | Status |
|-----------|--------|
| Desktop hero only | ✅ Existing `hidden lg:block` on BackgroundEffect |
| Disabled on mobile | ✅ `(pointer: fine)` check + `hidden lg:block` |
| Disabled for prefers-reduced-motion | ✅ Existing check — static bubbles (CSS float only) shown |
| No Three.js / WebGL | ✅ Pure CSS + DOM |
| No heavy physics library | ✅ V1 uses CSS animations. V1.1 uses faux-physics (~100 lines JS) |
| No rerender storm on mousemove | ✅ All animation via DOM refs + `style.transform` directly |
| No memory leak on route change | ✅ useEffect cleanup removes elements and cancels rAF |
| No significant bundle increase | ✅ Zero new dependencies |
| pointer-events: none | ✅ Inherited from parent div |
| No visual competition with headline / CTA / product visual | ⚠️ Requires bubble positioning to avoid right column (constrain left-side bubbles to `left: 0, width: 48%`) |

---

### V1 Recommendation

| Layer | Implement in V1 | Notes |
|-------|----------------|-------|
| Right-side After bubbles (fade with cx) | ✅ Yes | ~20 lines, trivial |
| Center delta bubbles (crossing, fall, fade) | ✅ Yes | ~70 lines, well-bounded |
| Left-side Before bubbles (CSS float, no physics) | ✅ Yes | ~30 lines CSS + DOM |
| Left-side cursor repulsion physics | ⏸ V1.1 | Defer — CSS float achieves 80% of the visual at 20% of the complexity |

**Estimated V1 addition to BackgroundEffect.tsx:** +120–150 lines on top of the bug fixes (C1–C4).

**Hard prerequisite:** Fix C1 (BackgroundEffect moves to `absolute` inside HeroSection) must be implemented first. If `fixed inset-0` remains, score bubbles will appear behind FAQ and HowItWorks.

---

## 6. MINIMAL FIX PLAN

Ordered by priority. No code yet — this is the implementation plan for the next sprint.

---

### BLOCK 1 — Legal/Copy (mandatory — blocks commit)

**Target files:** `TrustFaqSection.tsx` + all 6 translation files

| Action | Details |
|--------|---------|
| Remove badge "No photo storage" | Replace with `"No data resale"` (supported by privacy policy) |
| Rewrite `faq.a1` (all 6 locales) | Accurate retention wording (90 days originals, 365 days enhanced, user-controlled history) |
| Rewrite `faq.a6` (all 6 locales) | Merge nuance or keep as short companion to a1 |
| Update `faq.a5` (all 6 locales) | Add moderation queue exception clause |
| Update `faq.a9` (all 6 locales) | "Never sell your data" + "processing partners under DPA" |

**Scope:** 5 string changes × 6 locales = 30 translation updates + 1 badge array change in TSX.

---

### BLOCK 2 — BackgroundEffect bug fixes (mandatory)

**Target files:** `BackgroundEffect.tsx`, `HeroSection.tsx`, `Index.tsx`

| Action | Fix ID | Details |
|--------|--------|---------|
| Move BackgroundEffect to HeroSection | C1 | Change `fixed inset-0` → `absolute inset-0`, relocate render point |
| Fix wand cursor y-bounds | C2 | Add `parentElement.getBoundingClientRect()` y-check |
| Fix glow color | C3 | Pearly white multi-stop gradient (see Fix C3 above) |
| Strengthen hero gradients | C4 | Warm: 0.08→0.13, Cool: 0.04→0.07, add center cream veil |

**Scope:** 3 files, ~15 lines total.

---

### BLOCK 3 — Scoring bubble system V1 (recommended — enhances hero significantly)

**Target file:** `BackgroundEffect.tsx` only

| Layer | Lines est. |
|-------|-----------|
| Right-side After bubbles (opacity from --cx) | ~20 |
| Center delta bubbles (crossing detection + fall) | ~70 |
| Left-side Before bubbles (CSS float animation) | ~30 |

**Scope:** 1 file, +120–150 lines. Zero new dependencies.

---

### BLOCK 4 — Hero composition improvement (recommended)

**Target file:** `HeroSection.tsx`

| Action | Details |
|--------|---------|
| Add 2–3 benefit micro-bullets under subtitle | Small `✓` list — e.g. "4 AI variants", "16 scoring criteria", "Under 60 seconds" |
| Reposition LegalFooter | Move it below the CTA block or make it `text-[10px] opacity-50` — remove visual weight from first viewport |
| Improve CTA visual anchoring | Ensure CTA button sits directly below the bullet list as a natural flow |

**Scope:** 1 file, ~15–20 lines.

---

### BLOCK 5 — TrustStrip polish (nice-to-have)

**Target file:** `TrustStrip.tsx`

| Action | Details |
|--------|---------|
| Tighten gap | `gap-8 xl:gap-12` → `gap-6 xl:gap-8` |
| Increase text weight | `text-muted-foreground` → add `font-medium` |
| Add subtle dividers | `border-y border-border/20` already present — adjust opacity |

**Scope:** 1 file, ~5 lines.

---

### BLOCK 6 — UseCasesSection polish (nice-to-have)

**Target file:** `UseCasesSection.tsx`

| Action | Details |
|--------|---------|
| Add accent left border to cards | `border-l-2 border-primary/25` |
| Stronger icon container | `rounded-lg bg-primary/8 p-1.5` instead of naked icon |
| Slightly larger title | `text-sm font-semibold` → `text-[13px] font-semibold` |
| Description text size | `text-xs` → `text-[11px]` for tighter card feel |

**Scope:** 1 file, ~10 lines.

---

## 7. FILES AFFECTED

| File | Block | Change type |
|------|-------|-------------|
| `src/components/TrustFaqSection.tsx` | 1 | Badge rewrite, fallback string updates |
| `src/lib/translations/en.ts` | 1 | Rewrite a1, a5, a6, a9; badge fallback |
| `src/lib/translations/fr.ts` | 1 | Same |
| `src/lib/translations/de.ts` | 1 | Same |
| `src/lib/translations/es.ts` | 1 | Same |
| `src/lib/translations/it.ts` | 1 | Same |
| `src/lib/translations/pt.ts` | 1 | Same |
| `src/components/landing/BackgroundEffect.tsx` | 2+3 | `fixed`→`absolute`, glow color, wand scope, gradients, bubble layers |
| `src/components/HeroSection.tsx` | 2+4 | Add BackgroundEffect render, benefit bullets, LegalFooter reposition |
| `src/pages/Index.tsx` | 2 | Remove BackgroundEffect render |
| `src/components/landing/TrustStrip.tsx` | 5 | Spacing/typography tweak |
| `src/components/landing/UseCasesSection.tsx` | 6 | Card visual polish |

**Total: 12 files. All frontend. Zero Supabase functions. Zero AI/scoring. Zero payment.**

---

## 8. RISKS

| Risk | Severity | Mitigation |
|------|----------|------------|
| `absolute inset-0` requires `position: relative` on HeroSection parent | Low | HeroSection already has `relative` in className — verified |
| TypeScript errors from BackgroundEffect move (import path changes) | Low | Straightforward import update — run `tsc --noEmit` after |
| FAQ copy rewrites too long for accordion UX | Medium | Cap each answer at 2–3 sentences. Mobile accordion layout must remain readable. |
| Removing "No photo storage" badge leaves visual gap | Low | Replace with "No data resale" — same slot, same icon, accurate claim |
| Delta bubbles accumulate on rapid line-crossing | Low | 350ms debounce + 3-bubble max count enforced in code |
| Score bubbles overlap HeroComparison product visual | Medium | Constrain left-side bubbles to left half (`left: 0, width: 48%`). Right-side bubbles to right side away from hero image zone. |
| Translation rewrites introduce key/value mismatch | Low | Update all 6 locales in same batch. JSX fallbacks remain as backup. |
| HeroSection height undefined with absolute BackgroundEffect child | Low | HeroSection has explicit `min-h-[calc(100dvh-72px)]` — absolute child fills it correctly |

---

## 9. VALIDATION PLAN

Steps required before Sprint 1D can be approved and committed:

| Step | Check | Method |
|------|-------|--------|
| 1 | Legal copy approved by user | User reads new FAQ a1, a5, a6, a9 + new badge label |
| 2 | BackgroundEffect scope — no watermarks | Manual browser at 1440px: scroll to HowItWorks + FAQ → Before/After text must NOT be visible |
| 3 | Wand cursor scope — hero only | Manual browser: hover over FAQ right column → wand must NOT appear |
| 4 | Glow quality — pearly white | Manual browser: hover over hero right side → light must feel luminous white, not pink blob |
| 5 | Score bubbles V1 — hero only | Manual browser: bubbles visible in hero, invisible in HowItWorks/FAQ |
| 6 | Mobile regression — 375px | Manual: hero, FAQ, HowItWorks, UseCases — no layout breaks |
| 7 | Desktop routes regression | Manual: /auth, /plans, /upload — no background bleed, no visual regressions |
| 8 | tsc | `node_modules/.bin/tsc --noEmit` → zero errors |
| 9 | Build | `npx vite build` → clean build, no new warnings |

**Manual browser validation at localhost:5174 is still required by user before commit.**

---

*Report complete — 2026-06-06*
*No code written. No commit. No deploy. No push.*
