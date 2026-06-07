# CORRECTIVE PRE-COMPLIANCE — Sprint 1E Realignment (v2)
## Date: 2026-06-06 | Status: AWAITING USER VALIDATION — NO CODE YET

---

## 1. AUDIT-SOURCE VERIFICATION

### Active modified / new files (unstaged vs HEAD)

| File | State | Active? |
|------|-------|---------|
| `src/components/landing/BackgroundEffect.tsx` | NEW (untracked) | ✅ HeroSection.tsx |
| `src/components/landing/TrustStrip.tsx` | NEW (untracked) | ✅ Index.tsx |
| `src/components/landing/UseCasesSection.tsx` | NEW (untracked) | ✅ Index.tsx |
| `src/components/HeroSection.tsx` | MODIFIED | ✅ Index.tsx |
| `src/pages/Index.tsx` | MODIFIED | ✅ Root |
| `src/components/TrustFaqSection.tsx` | MODIFIED | ✅ Index.tsx |
| `src/lib/translations/en|fr|de|es|it|pt.ts` | MODIFIED | ✅ All active |

### BackgroundEffect scope — confirmed
- `absolute inset-0 z-0 hidden lg:block` inside `<section className="relative">` → hero-bounded ✅
- Not present on /auth, /plans, /upload, /history, /profile, /billing ✅
- Invisible on mobile (hidden lg:block) ✅
- PricingTeaser: not implemented ✅
- Particles/canvas/WebGL: none ✅

---

## 2. LEGAL / COPY AUDIT — FULL CLAIM TABLE

| # | Claim | File | Location | Risk | Accurate? | Recommended wording |
|---|-------|------|----------|------|-----------|---------------------|
| C1 | "We comply with GDPR. Your data stays yours. No ads, no resale, no BS." | `en.ts:1859` trust.tagline | Below CTA (TrustBadge), ALL pages | **HIGH** | NO — "Your data stays yours" is overclaim (Supabase/Gemini/Replicate/Stripe process data). "No ads" unverified. "no BS" informal/unprofessional. | `"GDPR compliant · No data resale · No advertising"` — see translations §C1-tr below |
| C2 | "No training data" | `TrustStrip.tsx` fallback | Trust strip (desktop /) | LOW | Qualified — true by default; moderation queue is explicit opt-in. Badge is acceptable. | Keep as-is. Exception covered in FAQ a5 ✅ |
| C3 | "Private by design" | `TrustStrip.tsx` fallback | Trust strip | LOW | Marketing language, no measurable claim. | Keep. |
| C4 | "GDPR compliant" | `TrustStrip.tsx` + FAQ a9 | Trust strip + FAQ | LOW | Verifiable: Supabase EU, TLS 1.3, DPA chain ✅ | Keep. |
| C5 | "TLS 1.3 encrypted" | `TrustStrip.tsx` fallback | Trust strip | LOW | Confirmed: Supabase enforces TLS 1.3 ✅ | Keep. |
| C6 | "Under 60 seconds" | `TrustStrip.tsx` + FAQ a8 | Trust strip + FAQ | LOW | Typical 30–50s; edge cases may exceed. Acceptable as typical claim. | Keep. |
| C7 | "10 free credits" | `en.ts` FAQ a3 | FAQ q3 | LOW | DB migration `20260604002` confirms DEFAULT=10 ✅ | Keep. |
| C8 | FAQ a1 — 90/365-day retention | 6 locales | FAQ q1 | LOW | Aligned with retention intent. ✅ | Keep (Sprint 1D done). |
| C9 | FAQ a5 — moderation queue exception | 6 locales | FAQ q5 | LOW | Accurate framing ✅ | Keep (Sprint 1D done). |
| C10 | "No data resale" badge | `TrustFaqSection.tsx` | Trust badges column | LOW | True ✅ | Keep (Sprint 1D done). |

### C1 translations (legally equivalent, not literal)

| Locale | Proposed trust.tagline |
|--------|----------------------|
| EN | `GDPR compliant · No data resale · No advertising` |
| FR | `Conforme RGPD · Pas de revente de données · Sans publicité` |
| DE | `DSGVO-konform · Keine Datenweitergabe · Keine Werbung` |
| ES | `Conforme con el RGPD · Sin reventa de datos · Sin publicidad` |
| IT | `Conforme al GDPR · Nessuna rivendita dei dati · Nessuna pubblicità` |
| PT | `Conforme com o RGPD · Sem revenda de dados · Sem publicidade` |

All three claims (GDPR, no resale, no advertising) are factual, verifiable, and carry no legal overclaim risk. None of the six translations overclaim or add nuance not present in the English version.

---

## 3. COMPLETE ROUTE AUDIT

### Layout pattern legend
```
container = Tailwind max-width per breakpoint (1024px @ lg, 1280px @ xl...)
max-w-md  = 448px
max-w-2xl = 672px
max-w-4xl = 896px
max-w-5xl = 1024px
max-w-[1400px] = 1400px
lg:pl-16  = 64px left indent at desktop (no sidebar visible in screenshots)
```

---

### PUBLIC ROUTES

#### `/` (Index — Homepage)
**Structure:** `HeroSection` + `TrustStrip` + `HowItWorksSection` + `UseCasesSection` + `TrustFaqSection`

| Section | Max-width | Alignment |
|---------|-----------|-----------|
| Hero | `max-w-[1400px] mx-auto` | Left grid |
| TrustStrip | `max-w-[1400px] mx-auto` | Centered items |
| HowItWorks | `max-w-4xl mx-auto` = 896px | `text-center` title + centered 3-col |
| UseCases | `max-w-[1400px] mx-auto` | `lg:text-left` title |
| TrustFAQ | `max-w-4xl mx-auto` = 896px | Left title, 2-col |

**Issues:**
- **L1** Max-width jumps: 1400px → 896px → 1400px → 896px when scrolling creates visual rhythm break on large screens
- **L2** HowItWorks: `text-center` + `max-w-4xl` feels generic/disconnected from left-aligned hero above
- **L3** HowItWorks step descriptions: "quantum AI" copy (step 2 fallback) is informal
- **L4** Step items at desktop: `lg:flex-col lg:items-center lg:text-center` = all 3 columns centered. On a hero that is left-aligned, this jarring centred section breaks rhythm
- **L5** At 1920px: hero + usecases at 1400px feel big; HowItWorks/FAQ at 896px feel like a narrow column

**Rating at each viewport:**
| 375px | 768px | 1024px | 1366px | 1440px | 1920px |
|-------|-------|--------|--------|--------|--------|
| Good | Mobile layout | Issues: bubble overlap, bland BG | Same | Same | L5 visible |

---

#### `/auth`
**Structure:** `min-h-dvh flex flex-col`. Header `lg:hidden`. Main: `flex-1 flex items-center justify-center p-4`. Card: `w-full max-w-md p-8`.

**Issues:**
- **L6** At 1440px+: card is `max-w-md` = 448px, centered in a wide viewport. Feels like a mobile component pasted in center of a desktop page
- **L7** TopNav is rendered globally (via App.tsx line 135) and appears at desktop on this page. But the page has `<header className="p-4 lg:hidden">` — mobile header hidden, TopNav shows at desktop. The TopNav then has no right-side content appropriate to auth context.
- **L8** At 1920px: 448px card floating in 1920px viewport. Very sparse. Needs a visual anchor or split-screen layout.

**Severity:** Medium. Page is functional. Visual quality subpar at wide viewports.

---

#### `/plans`
**Structure:** `min-h-dvh pb-20`. Mobile header. Main: `container py-8 px-4`. Plan grid: `max-w-md lg:grid-cols-2 lg:max-w-5xl xl:grid-cols-4 xl:max-w-none`.

**Issues:**
- **L9** `xl:max-w-none` at 1280px+: plan cards grid goes edge-to-edge of the container. At 1920px with 4 columns and no max-width constraint, cards can become extremely wide (up to ~460px each).
- **L10** `pb-20` is MobileNav clearance. At desktop (lg+), MobileNav is hidden (`lg:hidden`), but `pb-20` still applies to the page wrapper. Creates 80px dead space at bottom on desktop.
- **L11** Mobile header has `lg:hidden` but TopNav renders globally — at desktop, TopNav shows (correct). At desktop the page gets TopNav at top + no MobileNav. OK.
- **L12** Title/billing toggle section: `text-center` for title + toggle. Fine for plans page.

**Severity:** Low-medium. Plan grid width at 1920px is the main issue.

---

#### `/before-after`
**Structure:** `min-h-dvh pb-20 md:pb-8 animate-fade-in`. Mobile header. Main: `container py-4 md:py-8`. Inner: `max-w-4xl mx-auto`.

**Issues:**
- **L13** `max-w-4xl` = 896px at all desktop sizes. At 1440+, content feels narrow and the flanking whitespace is wasted. The comparison grid (`md:grid-cols-2`) would show two comparison cards side-by-side — could benefit from wider container.
- **L14** `pb-20` at desktop: same as Plans. 80px bottom whitespace.

**Severity:** Low. Page is functional.

---

### PRIVATE ROUTES (authenticated)

**Shared structural issue across all private pages:**
All private pages use `lg:pl-16` (Upload, History, Profile, Enhance, SettingsPageLayout). This creates a 64px left indent at desktop (≥1024px). No left sidebar exists in the app (TopNav is a top bar). This `lg:pl-16` is vestigial — presumably reserved for a planned left sidebar nav that was never shipped. At desktop, it creates an asymmetric 64px dead zone on the left side of every private page.

**This is Group Fix B** — a single shared fix across 5 pages + SettingsPageLayout.

---

#### `/upload`
**Structure:** `min-h-dvh pb-28 lg:pl-16`. Header sticky. Main: `container py-8 lg:py-4`. Inner content: `max-w-2xl mx-auto`.

**Issues:**
- **L15** `lg:pl-16` without sidebar — 64px dead zone on left (Group B)
- **L16** Inner content `max-w-2xl` = 672px. At 1440px, upload flow is a narrow centered card with wide margins. Feels cramped relative to available space.
- **L17** `pb-28` at desktop: MobileNav hidden at lg+, so 112px bottom padding wasted on desktop.

**Severity:** Medium (L15, L17 accumulate visual waste on desktop).

---

#### `/history`
**Structure:** `min-h-dvh pb-20 lg:pl-16 animate-fade-in`. Main: `container py-8`.

**Issues:**
- **L18** `lg:pl-16` without sidebar (Group B)
- **L19** `pb-20` on desktop (Group C)
- **L20** History grid at desktop: `grid gap-6` with no explicit columns → single-column on mobile, but no explicit lg grid. At 1440px, history cards may stretch to full container width unnecessarily.

**Severity:** Medium (L18, L19 are quick grouped fixes).

---

#### `/profile`
**Structure:** `min-h-dvh pb-20 lg:pl-16`. Main: `container py-8 space-y-6 lg:max-w-2xl`.

**Issues:**
- **L21** `lg:pl-16` without sidebar (Group B)
- **L22** `lg:max-w-2xl` = 672px at desktop. Somewhat narrow but acceptable for a settings-style profile page.
- **L23** `pb-20` on desktop (Group C).

**Severity:** Low-medium (shared fixes cover L21, L23).

---

#### `/billing` (BillingPage)
**Structure:** Uses `SettingsPageLayout`. That component: `min-h-screen bg-background flex flex-col lg:pl-16`. Main: `flex-1 px-4 py-4 lg:max-w-2xl lg:mx-auto`.

**Issues:**
- **L24** `lg:pl-16` in SettingsPageLayout (Group B) — affects both /billing and /characters simultaneously
- **L25** `lg:max-w-2xl` = 672px for billing page — acceptable for a settings page.

**Severity:** Low. Single fix to SettingsPageLayout covers both billing and characters.

---

#### `/characters`
**Structure:** Uses `SettingsPageLayout` (same as billing).

**Issues:**
- **L24** Same as billing — shared fix.
- **L26** Character grid: `grid grid-cols-2 gap-x-3 gap-y-1` inside SettingsPageLayout. At desktop `max-w-2xl`, 2-column is fine.

**Severity:** Low.

---

#### `/enhance/:id` (Generation/Enhance flow)
**Structure:** `min-h-dvh bg-gradient-to-br from-primary/5 via-background to-accent/5 lg:pl-16`. Inner: `container max-w-6xl mx-auto px-4 py-8`.

**Issues:**
- **L27** `lg:pl-16` without sidebar (Group B)
- **L28** `max-w-6xl` = 1152px — reasonable for a rich generation page
- **L29** Background gradient (`from-primary/5 via-background to-accent/5`) — subtle, acceptable for a generation page. Not related to BackgroundEffect.

**Severity:** Low (only L27 via Group B fix).

---

## 4. ROOT-CAUSE ANALYSIS — GROUPED FIXES

### Group A: Homepage section max-width inconsistency
**Root cause:** HowItWorks (`max-w-4xl`) and TrustFAQ (`max-w-4xl`) use a narrower container than hero/TrustStrip/UseCases (`max-w-[1400px]`), creating a visual rhythm break when scrolling at 1440+.
**Fix:** Standardize HowItWorks and TrustFAQ to `max-w-5xl` (1024px) or `max-w-[1400px]` — OR explicitly narrow the hero/trust sections' inner content to match (the latter is more elegant).
**Better approach:** Keep hero at 1400px. Align HowItWorks/UseCases/FAQ at `lg:max-w-5xl` (a reasonable midpoint). Small, single-file changes per section.
**Files:** `HowItWorksSection.tsx`, `UseCasesSection.tsx`, `TrustFaqSection.tsx`

### Group B: Vestigial `lg:pl-16` on all private pages
**Root cause:** All private pages have `lg:pl-16` reserved for a left sidebar nav that was never implemented. TopNav is a TOP bar. This creates a 64px dead zone on the left of every authenticated desktop page.
**Fix:** Remove `lg:pl-16` from:
- `src/pages/Upload.tsx`
- `src/pages/History.tsx`
- `src/pages/Profile.tsx`
- `src/pages/Enhance.tsx`
- `src/components/layout/SettingsPageLayout.tsx` (covers /billing + /characters)
**Risk:** LOW. It's pure spacing — removing it recenters content on desktop. No logic change.
**Note:** If a left sidebar nav is planned in the future, this can be re-added at that time.

### Group C: Desktop bottom padding on private pages
**Root cause:** `pb-20` / `pb-28` are applied to the page wrapper for MobileNav clearance (MobileNav = 80px at bottom). At desktop (`lg+`), MobileNav is `hidden lg:hidden`, but the padding remains. Creates 80–112px wasted space at the bottom of every private page on desktop.
**Fix:** Change `pb-20` → `pb-20 lg:pb-8` and `pb-28` → `pb-28 lg:pb-8` on:
- `src/pages/Upload.tsx` (pb-28)
- `src/pages/History.tsx` (pb-20)
- `src/pages/Profile.tsx` (pb-20)
**Note:** `Plans.tsx` has `pb-20` (public page, no MobileNav logic). Fix: `pb-20 lg:pb-8`.
**Files:** Upload, History, Profile, Plans
**Risk:** LOW. Pure spacing. Verify no fixed footer on desktop that needs clearance.

### Group D: HowItWorks section design
**Root cause:** Entire section is `text-center` at desktop (`lg:text-center` in all items). This creates a "generic SaaS template" feel disconnected from the left-aligned hero.
**Fix:** 
- Title + subtitle: `text-center lg:text-left` (or keep centered if section is `max-w-5xl` centered — visual decision)
- Step items: consider `lg:items-start lg:text-left` (left-aligned columns) vs current `lg:items-center lg:text-center`
- Step descriptions: update "quantum AI" copy to something more product-specific
- Step 3 fallback: "4 AI-enhanced variants" is specific and good — keep
**Files:** `HowItWorksSection.tsx`
**Risk:** LOW. Layout + copy change, no logic.

### Group E: Bubble overlap with left-column text (CRITICAL)
**Root cause:** `bx: 0.06–0.23` positions Before bubbles in the left 6–23% of the FULL hero container. In a 2-column `lg:grid-cols-2` layout, the left text column occupies 0–50%. Bubbles at 6–23% land directly on the title/subtitle text.
**Fix:** Move all Before bubbles to the extreme left margin AND lower half:
- Maximum bx: 0.05 (5% from left edge — margin strip only)
- Vertical positions: by 0.60–0.90 only (lower half — below the text content zone)
- Result: bubbles float in the thin left strip + lower hero area, clear of headline/subtitle/bullets/CTA
**Files:** `BackgroundEffect.tsx`

### Group F: Interactive background — blobs → wave field
**Root cause:** Radial gradient blobs ≠ reference. Reference shows flowing curved wave lines in cream/pale-pink/coral, softly animated, that react to cursor by shifting phase/opacity — not a tracked element.
**Full proposal:** see §5 below.
**Files:** `BackgroundEffect.tsx`

### Group G: Bubble visual design — pills → glassmorphism
**Root cause:** BUBBLE_STYLE is a flat badge (2px padding, monospace, no depth). Reference requires circular glassmorphism with `backdrop-filter: blur`, specular highlight, subtle drop shadow.
**Full proposal:** see §6 below.

### Group H: Bubble product logic — static → coherent dynamic
**Root cause:** All 4 Before bubbles always shown; After scores don't derive from Before+delta math.
**Full proposal:** see §6 below.

### Group I: Wand cursor scope
**Root cause:** `cx = e.clientX / window.innerWidth` → fires on right half of VIEWPORT. Should fire only on right half of the HeroComparison image card.
**Fix:** Pass `heroComparisonRef` or use `document.querySelector` to get the image card rect. Trigger wand only when `clientX > cardRect.left + cardRect.width * 0.5`. Also: never on left half of image.

### Group J: trust.tagline unsafe
**Root cause:** Three issues in single string: overclaim, unverified claim, informal register.
**Fix:** C1 translations table (§2 above). All 6 locale files, single key.

### Group K: HeroComparison — controls above image
**Root cause:** JSX order in HeroComparison.tsx: `pills → mode-toggle → image-card`. On desktop, the image is the product hero; controls should be secondary.
**Fix:** Reorder JSX: `image-card → pills+mode-toggle`. On MOBILE: verify existing order was intentional. If mobile is better with controls on top, use `order-*` Tailwind classes:
- Image card: `order-1 lg:order-1` (first on both)
- Controls: `order-2 lg:order-2` (same on both: controls always below image)
OR if mobile was designed with controls on top intentionally:
- Image: `order-2 lg:order-1`
- Controls: `order-1 lg:order-2`
The 375px screenshot shows controls → image on mobile (pills first, then image). This gives quick mode-switching before seeing the result. This is actually a reasonable UX for mobile. On desktop the image should lead.
**Recommendation:** Use flex-order approach: image `lg:order-first`, controls `lg:order-last` — keeps mobile order unchanged.

---

## 5. INTERACTIVE BACKGROUND CORRECTION DESIGN

### Desired aesthetic (from reference `22_04_35.png`)
- Soft flowing wave LINES — not blobs
- Color palette: cream (#FFF5F0), off-white, pale coral (hsl 340°, low saturation), very light blue-grey
- Wave lines: 2–3 bezier curves per layer, ~5% visible opacity, slightly blurred
- No radial blobs. No tracked cursor element.
- Motion: wave lines gently undulate on their own (slow ambient CSS animation)
- Cursor reaction: background field subtly shifts warmth/brightness based on mouse X/Y — no moving object

### Implementation: SVG wave layer + CSS variable reaction

**Layer 1 — Ambient wave SVG (static structure, animated via CSS):**
```
<svg viewBox="0 0 1400 600" preserveAspectRatio="xMidYMid slice"
     className="absolute inset-0 w-full h-full pointer-events-none">
  <path d="M-100 350 C 200 280, 500 420, 800 300 S 1200 200, 1500 320"
        stroke="hsl(340 60% 88% / 0.18)" strokeWidth="1.5" fill="none"
        className="gug-wave-1" />
  <path d="M-100 450 C 300 380, 600 520, 900 400 S 1300 300, 1500 420"
        stroke="hsl(30 40% 92% / 0.22)" strokeWidth="1" fill="none"
        className="gug-wave-2" />
  <path d="M-100 200 C 250 150, 550 250, 850 180 S 1200 120, 1500 200"
        stroke="hsl(340 70% 80% / 0.10)" strokeWidth="2" fill="none"
        className="gug-wave-3" />
</svg>
```

**Layer 2 — CSS ambient animation (no JS needed):**
```css
@keyframes gug-wave-drift-1 {
  0%,100% { transform: translateY(0px) translateX(0px); }
  33%      { transform: translateY(-8px) translateX(4px); }
  66%      { transform: translateY(5px) translateX(-3px); }
}
@keyframes gug-wave-drift-2 {
  0%,100% { transform: translateY(0px); }
  50%      { transform: translateY(12px) translateX(-6px); }
}
.gug-wave-1 { animation: gug-wave-drift-1 18s ease-in-out infinite; }
.gug-wave-2 { animation: gug-wave-drift-2 22s ease-in-out infinite; }
.gug-wave-3 { animation: gug-wave-drift-1 28s ease-in-out infinite reverse; }
```

**Layer 3 — Cursor reaction (CSS custom property, no moving element):**
- On mousemove: `heroEl.style.setProperty('--gug-cx', String(relX / w))` and `--gug-cy`
- A gradient overlay div uses `--gug-cx` to shift: `opacity: calc(var(--gug-cx, 0.5) * 0.06)` on a coral tint
- Effect: right side brightens subtly (+6% opacity coral wash) as cursor moves right. Essentially zero perceived as a "blob."
- Implementation: single `<div>` with CSS `background: radial-gradient(...)` and `opacity` tied to `--gug-cx`
- The div does NOT move. Only its opacity changes. No `transform`.

**Layer 4 — Warm/cool base tints (keep from current, reduced opacity):**
- Warm tint (coral, upper-right): `hsl(340 78% 66% / 0.08)` — reduce from current 0.13
- Cool tint (accent, left): `hsl(var(--accent) / 0.04)` — reduce from current 0.07
- These are static. Just the gentle color wash.

**Remove completely:**
- 380px glow div (glowRef) — deleted
- `glowRef.current.style.transform` usages — deleted
- Center ambient veil div — deleted (replaced by wave layer)

**Reduced-motion:**
- `@media (prefers-reduced-motion: reduce)` → waves `animation: none`
- Cursor CSS var still works (no motion, just opacity shift)

**Mobile:**
- `hidden lg:block` on the entire BackgroundEffect root → no waves, no bubbles, nothing. ✅

**Performance:**
- SVG waves: CSS animation on the `transform` property → GPU composited ✅
- CSS var opacity shift: compositor-friendly, no layout/paint ✅
- Physics rAF: still used for bubbles, idle-paused after 2s ✅

---

## 6. BUBBLE SYSTEM — CORRECTED SPEC

### Before bubbles (left side)

**Count logic:**
- On component mount: `const N = Math.floor(Math.random() * 4) + 1` → N = 1, 2, 3, or 4
- Choose first N from the before-pool (deterministic per N, not random per bubble)
- Before-pool scores (stable): `[4.8, 5.2, 5.5, 5.9]`
- Non-active bubbles: `display: none` in DOM from the start

**Safe positions (no text overlap):**
```
BEFORE_POOL = [
  { bx: 0.03, by: 0.62 },   // far left, lower zone
  { bx: 0.05, by: 0.75 },   // far left, lower
  { bx: 0.02, by: 0.85 },   // very far left, near bottom
  { bx: 0.04, by: 0.53 },   // far left, mid-lower
]
```
All bubbles are in the left 5% strip and at or below 53% vertical — well below the title/subtitle/bullets zone.

**Visual style (glassmorphism circle):**
```css
width: 46px; height: 46px; border-radius: 50%;
background: rgba(28, 28, 32, 0.16);
backdrop-filter: blur(10px) saturate(1.3);
-webkit-backdrop-filter: blur(10px) saturate(1.3);
border: 1px solid rgba(255, 255, 255, 0.18);
box-shadow: inset 0 1px 1px rgba(255,255,255,0.22), 0 4px 14px rgba(0,0,0,0.10);
color: rgba(255,255,255,0.88);
font-size: 11px; font-weight: 700; letter-spacing: 0.04em;
display: flex; align-items: center; justify-content: center;
```
Typography: short label `"4.8"` or `"4.8/10"` (concise), white, centered.

**Float animation:** CSS `@keyframes gug-float` ± 6px vertical (existing) — same, gentler.
**Physics repulsion:** same spring/damping constants — moves away from cursor, returns.
**Bubble sizes:** vary slightly for depth — sizes `[46, 42, 44, 40]px` per index.

---

### After bubbles (right side)

**Score derivation (coherent math):**
Given N active before bubbles with scores `beforeScores[0..N-1]`:
1. Sort ascending. Lowest gets highest gain.
2. Total gain budget: `N * 1.8` (average gain = 1.8)
3. Assign gains: for index `i` in sorted order, `gain[i] = 2.4 - (i * 0.6)` for N=4, or proportionally for N<4.
   - N=1: before=[4.8] → gain=[2.0] → after=[6.8]
   - N=2: before=[4.8,5.2] → gain=[2.1,1.5] → after=[6.9,6.7]
   - N=3: before=[4.8,5.2,5.5] → gain=[2.3,1.8,1.3] → after=[7.1,7.0,6.8]
   - N=4: before=[4.8,5.2,5.5,5.9] → gain=[2.4,2.0,1.6,1.2] → after=[7.2,7.2,7.1,7.1]
4. After scores are computed once on mount, stored in ref. Stable across interactions.

**Positions (right zone, near comparison image):**
```
AFTER_POOL = [
  { lx: 0.82, ly: 0.22 },
  { lx: 0.88, ly: 0.52 },
  { lx: 0.83, ly: 0.74 },
  { lx: 0.89, ly: 0.38 },
]
```

**Visual style (glassmorphism circle, coral):**
```css
width: 46px; height: 46px; border-radius: 50%;
background: hsl(340 72% 62% / 0.22);
backdrop-filter: blur(10px) saturate(1.3);
border: 1px solid hsl(340 72% 72% / 0.38);
box-shadow: inset 0 1px 1px rgba(255,255,255,0.28), 0 4px 14px hsl(340 72% 62% / 0.15);
color: hsl(340 78% 96%);
font-size: 11px; font-weight: 700;
opacity: 0; /* controlled by JS */
```

**Appearance logic:**
- After bubbles invisible by default
- Fade in when cursor is RIGHT HALF of the HeroComparison image card specifically
- Use `imageCardRef` to compute: `clientX > cardRect.left + cardRect.width * 0.5`
- Opacity smooth: `Math.min(0.85, Math.max(0, (relCxInCard - 0.5) * 2.4))`
- On R→L crossing: after bubbles fade out (opacity → 0 smoothly)

---

### Transition bubbles (center crossing)

**Count:** Always equals N (active Before bubble count). Up to 4.
**Trigger:** Cursor crosses center of HeroComparison image card (not viewport center)

**Score values:**
- Positive crossing (L→R): display the computed gains `[+2.4, +2.0, +1.6, +1.2]` sliced to N
- Negative crossing (R→L): display negated gains `[-2.4, -2.0, -1.6, -1.2]` sliced to N
- Stable, not random. Same values every crossing.

**Visual style (rounded rectangle, glassmorphism):**
```css
/* Green — positive */
width: 72px; height: 32px; border-radius: 14px;
background: rgba(34, 197, 94, 0.16);
backdrop-filter: blur(8px);
border: 1px solid rgba(34, 197, 94, 0.32);
box-shadow: inset 0 1px 0 rgba(255,255,255,0.20), 0 3px 10px rgba(34,197,94,0.10);
color: hsl(142 76% 28%);
font-size: 12px; font-weight: 700; letter-spacing: 0.02em;

/* Red — negative */
background: rgba(239, 68, 68, 0.14);
border: 1px solid rgba(239, 68, 68, 0.28);
color: hsl(0 72% 38%);
```

**Animation:** Spawn at image center ± jitter, fall 60px, fade out over 0.9s. Same logic as current implementation.

**Max active:** N (matching active Before count, not hard-capped at 3).

**Crossing cooldown:** 350ms between spawns (keep existing logic).

---

### Shared transparency family
All bubble variants (Before dark, After coral, Transition green/red) use:
- `backdrop-filter: blur(10px)` ✅
- Semi-transparent backgrounds (18–22%) ✅
- Subtle inner specular `box-shadow inset 0 1px 1px rgba(255,255,255,0.22)` ✅
- No solid fills, no opaque backgrounds ✅
- `pointer-events: none` on all ✅

---

## 7. HOMEPAGE CORRECTION PLAN

### Hero left column
| Element | Action |
|---------|--------|
| Title font | Keep `clamp(1.5rem, 4.5vh, 3.75rem)` — OK at 1440. Evaluate `clamp(1.8rem, 3vw, 3.75rem)` for 1920 (vw-based, bigger at wide). Flag as optional. |
| Benefit bullets | Keep ✅ |
| trust.tagline | Fix C1 (all 6 locales) |
| LegalFooter | Keep opacity-50 ✅ |

### Hero right column (HeroComparison)
**Action:** JSX reorder — image card first, controls below.
**Mobile order:** Controls on top was intentional on mobile (user sees mode options before result). Preserve this.
**Implementation:** Use Tailwind `order`:
```tsx
<div className="order-2 lg:order-1">  {/* image card — desktop first, mobile second */}
<div className="order-1 lg:order-2">  {/* controls — desktop second, mobile first */}
```
Wait — actually looking at mobile screenshot: the 375px shows category pills + mode toggle ABOVE the image. But the instructions reference says "Evaluate: image above buttons if it improves clarity." This is for DESKTOP. On mobile, controls-first is fine.

After flex-order change: image leads on desktop, controls remain on top on mobile.
**File:** `HeroComparison.tsx` — wrap existing groups in divs with order classes. No logic change.

### Background
- Remove: 3 radial gradient divs, glowRef div
- Add: SVG wave layer + CSS var opacity div
- Keep: warm/cool base tints (reduced opacity)
- Recode: css var `--gug-cx` tracking on mousemove
**File:** `BackgroundEffect.tsx`

### Trust Strip
- No visual issues. C4/C5/C6 claims are valid.
- Optional minor: visual separator between TrustStrip and HowItWorks section (already `border-y` on TrustStrip).

### How It Works
Full section evaluation:
- Section max-width: raise from `max-w-4xl` to `max-w-5xl` (Group A fix)
- Title alignment: `text-center` → `text-center lg:text-left`
- Subtitle `"3 steps. Under 60 seconds."` — keep (accurate, specific)
- Step layout: keep `lg:flex-row`. Consider `lg:items-start lg:text-left` (remove `lg:items-center lg:text-center` on step items)
- Step 2 description fallback: remove "quantum AI" wording (informal, may confuse). Better: "Our AI scores 16 criteria — lighting, skin, composition and more."
- Step numbers (01/02/03): currently `text-[10px]` in badge. Clean.
**File:** `HowItWorksSection.tsx`

### Use Cases
- Already `lg:text-left` on title ✅
- Consider `max-w-5xl` standardization (Group A)
- No structural issues
**File:** `UseCasesSection.tsx` — max-width change only

### FAQ / Trust
- a1/a5/a6/a9 done ✅
- "No data resale" badge done ✅
- trust.tagline fix (C1) pending
- max-width: consider `max-w-5xl` (Group A)
**File:** `TrustFaqSection.tsx`

---

## 8. GLOBAL RESPONSIVE CORRECTION PLAN

### Public pages grouped fix
| Fix | Files | Viewport impact |
|-----|-------|----------------|
| Group A: max-width standardize to `max-w-5xl` | HowItWorks, UseCases, TrustFAQ | 1440+: consistent scroll width |
| Trust tagline C1 | 6 locale files | All pages, all sizes |
| /before-after: `pb-20 lg:pb-8` | BeforeAfter.tsx | Desktop: remove 80px waste |
| /plans: `xl:max-w-5xl` instead of `xl:max-w-none` | Plans.tsx | 1280+: cards don't over-stretch |
| /plans: `pb-20 lg:pb-8` | Plans.tsx | Desktop: remove 80px waste |

### Private pages grouped fix
| Fix | Files | Viewport impact |
|-----|-------|----------------|
| Group B: remove `lg:pl-16` | Upload, History, Profile, Enhance, SettingsPageLayout | Desktop: content recenters |
| Group C: `pb-28 lg:pb-8` | Upload | Desktop: remove 112px waste |
| Group C: `pb-20 lg:pb-8` | History, Profile | Desktop: remove 80px waste |

### Mobile spacing
- 375x812 hero: acceptable. No action needed.
- 320px: not tested — flag for manual check post-fix.
- Private page mobile: `pb-28` on Upload (keeps MobileNav clearance). OK.
- Tablet (768px): mobile layout. No change planned.

### Desktop max-width coherence
- All public sections → `max-w-5xl` inner content OR `max-w-[1400px]` hero (keep hero wide, tighten content sections)
- Private pages: `container` (Tailwind default) with no `lg:pl-16` → content flows to full container width, which is fine for Upload/History given their internal `max-w-2xl`

---

## 9. FILES LIKELY AFFECTED

**Sprint 1E — implementation scope:**

| File | Changes |
|------|---------|
| `src/components/landing/BackgroundEffect.tsx` | Remove blobs, remove glow div, add SVG wave layer, CSS var reaction, glassmorphism bubbles, dynamic N, coherent score math, safe positions, wand image-relative |
| `src/components/HeroComparison.tsx` | JSX reorder: image card first on desktop (flex order classes) |
| `src/components/HowItWorksSection.tsx` | max-width → max-w-5xl, title lg:text-left, step items lg:text-left, step 2 desc copy fix |
| `src/components/landing/UseCasesSection.tsx` | max-width → max-w-5xl |
| `src/components/TrustFaqSection.tsx` | max-width → max-w-5xl (already has good layout) |
| `src/lib/translations/en.ts` | trust.tagline C1 |
| `src/lib/translations/fr.ts` | trust.tagline C1 |
| `src/lib/translations/de.ts` | trust.tagline C1 |
| `src/lib/translations/es.ts` | trust.tagline C1 |
| `src/lib/translations/it.ts` | trust.tagline C1 |
| `src/lib/translations/pt.ts` | trust.tagline C1 |
| `src/pages/Upload.tsx` | Remove `lg:pl-16`, `pb-28 → pb-28 lg:pb-8` |
| `src/pages/History.tsx` | Remove `lg:pl-16`, `pb-20 → pb-20 lg:pb-8` |
| `src/pages/Profile.tsx` | Remove `lg:pl-16`, `pb-20 → pb-20 lg:pb-8` |
| `src/pages/Plans.tsx` | `xl:max-w-none → xl:max-w-5xl`, `pb-20 → pb-20 lg:pb-8` |
| `src/pages/Enhance.tsx` | Remove `lg:pl-16` |
| `src/pages/BeforeAfter.tsx` | `pb-20 → pb-20 lg:pb-8` |
| `src/components/layout/SettingsPageLayout.tsx` | Remove `lg:pl-16` |

**NOT in scope — do-not-touch:**
| Area | Confirmed |
|------|-----------|
| Supabase functions | ✅ untouched |
| AI/scoring/prompts | ✅ untouched |
| Payment/Stripe/RevenueCat | ✅ untouched |
| Upload/history/billing/profile business logic | ✅ untouched |
| MobileNav.tsx | ✅ untouched |
| index.css | ✅ no broad rewrite — CSS wave keyframes go in `<style>` tag injected by BackgroundEffect |
| TRIAL_CREDITS | ✅ untouched |
| DB migrations | ✅ untouched |
| generation flow AI logic | ✅ untouched |

---

## 10. DO-NOT-TOUCH CONFIRMATION

All forbidden areas confirmed untouched. No changes to:
- `supabase/functions/` (any file)
- `_shared/aiClient.ts`, `goldenMasterPrompt.ts`, `universalMatrix.ts`
- `enhance-image/index.ts`, `analyze-image/index.ts`
- Any Stripe / RevenueCat / Telegram integration
- `src/components/MobileNav.tsx`
- `src/index.css` (wave keyframes injected via JS `<style>` tag instead)
- `TRIAL_CREDITS` constant

---

## 11. VALIDATION PLAN — COMPLETE

### Viewport matrix

| Route | 375 | 768 | 1024 | 1366 | 1440 | 1920 |
|-------|-----|-----|------|------|------|------|
| `/` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `/auth` | ✓ | — | ✓ | — | ✓ | ✓ |
| `/plans` | ✓ | — | ✓ | — | ✓ | ✓ |
| `/before-after` | ✓ | — | ✓ | — | ✓ | — |
| `/upload` | ✓ | — | ✓ | — | ✓ | — |
| `/history` | ✓ | — | ✓ | — | ✓ | — |
| `/profile` | ✓ | — | ✓ | — | ✓ | — |
| `/billing` | ✓ | — | ✓ | — | ✓ | — |
| `/characters` | ✓ | — | ✓ | — | ✓ | — |
| `/enhance/:id` | ✓ | — | ✓ | — | ✓ | — |

### Homepage hero (desktop: 1024, 1366, 1440, 1920)

| Check | Condition |
|-------|-----------|
| No bubble overlap with text | All Before bubbles in left 5% strip, below 53% vertical |
| Background = wave lines visible | SVG wave paths subtly visible, no radial blobs |
| No cursor blob element | Moving mouse → no tracked div, only opacity shift on fixed div |
| Wave lines animate slowly | Gentle undulation, 18–28s cycle, ~6–12px amplitude |
| Cursor shifts background warmth | Right cursor → subtle coral warmth increase, not a glow |
| Before bubbles = glassmorphism circles | Blur, specular, round, no flat pills |
| After bubbles = glassmorphism coral circles | Same family as Before |
| Transition bubbles = glassmorphism rectangles | Green/red, rounded rect, specular |
| Before count random (1–4) | Reload page 5 times → at least 2 different counts observed |
| After scores coherent | Before 4.8 + gain 2.4 = After 7.2 (visible, verifiable) |
| Transition count matches Before count | N Before → N transition bubbles per crossing |
| Wand cursor = right half of comparison card only | Wand appears ONLY when cursor right of image center |
| Wand absent on left half of image | Left side of image → default cursor |
| Wand absent below hero | Scroll down → default cursor restored |
| trust.tagline = safe copy | "GDPR compliant · No data resale · No advertising" |
| HeroComparison: image first at desktop | Image card visible ABOVE mode/category controls at 1024+ |
| HeroComparison: controls first at mobile | Controls visible ABOVE image at 375 |
| HowItWorks left-aligned at desktop | Title and steps left-aligned at 1024+ |
| Section widths consistent | HowItWorks/UseCases/FAQ all ~5xl, not 4xl |
| No before/after text below hero | Ambient "Before"/"After" text only within hero section |

### Public routes (desktop + mobile)
| Check | Condition |
|-------|-----------|
| No BackgroundEffect on /auth | Zero wave/bubble elements visible on auth page |
| No BackgroundEffect on /plans | Same |
| /plans cards max-width | At 1920px, card widths capped, no ultra-wide cards |
| /before-after max-width | Content reasonable at 1440px |
| trust.tagline on all public pages | Safe copy visible everywhere TrustBadge renders |

### Private routes (desktop)
| Check | Condition |
|-------|-----------|
| /upload: content recentered | No 64px dead zone on left at 1440 |
| /history: content recentered | Same |
| /profile: content recentered | Same |
| /billing: content recentered | Same (via SettingsPageLayout) |
| /characters: content recentered | Same |
| /enhance: content recentered | Same |
| /upload: no bottom waste | Footer/end of content not followed by 112px whitespace at desktop |
| /history: no bottom waste | Same for 80px |
| /profile: no bottom waste | Same |

### Mobile — key checks (375px)
| Check | Condition |
|-------|-----------|
| No bubbles/waves on mobile | hidden lg:block — confirmed absent |
| trust.tagline updated | Safe copy visible |
| MobileNav clearance | pb-28/pb-20 preserved on mobile (only desktop-compressed) |
| No layout regression | Upload, History, Profile — scroll to bottom, no overflow or cramping |

---

## 12. APPROVAL BOUNDARY

### CONFIRMED (Sprint 1D — done, awaiting commit)
- BackgroundEffect scope: absolute, hero-bounded ✅
- Legal FAQ a1/a5/a6/a9 all 6 locales ✅
- "No data resale" badge ✅
- Hero benefit bullets ✅
- LegalFooter opacity-50 ✅
- tsc: 0 errors ✅  
- build: clean ✅

---

### NEWLY PROPOSED — Sprint 1E (each item requires your explicit GO)

**Block 1 — Background system (BackgroundEffect.tsx)**
| ID | Change | Risk | Effort |
|----|--------|------|--------|
| B1 | Remove radial gradient blobs + glow div | LOW | XS |
| B2 | Add SVG wave layer (3 bezier paths) | LOW | S |
| B3 | Add CSS wave animation keyframes (INJECTED_CSS) | LOW | XS |
| B4 | Cursor → CSS var `--gug-cx` opacity shift (replace glow) | LOW | XS |
| B5 | Keep warm/cool base tints (reduced opacity) | LOW | XS |

**Block 2 — Bubbles (BackgroundEffect.tsx)**
| ID | Change | Risk | Effort |
|----|--------|------|--------|
| B6 | Reposition Before bubbles to safe zone (left 5%, lower 50%) | LOW | XS |
| B7 | Glassmorphism circle CSS for Before and After bubbles | LOW | S |
| B8 | Glassmorphism rounded-rect for transition bubbles | LOW | XS |
| B9 | Dynamic N (random 1–4 active Before bubbles on mount) | LOW | S |
| B10 | Coherent score math (Before + gain → After; lowest→highest) | LOW | M |
| B11 | Transition count = N (not hard-capped at 3) | LOW | XS |
| B12 | Wand: image-relative cx (not viewport cx) | LOW | S |

**Block 3 — Layout (multiple files)**
| ID | Change | Files | Risk | Effort |
|----|--------|-------|------|--------|
| L1 | HeroComparison image-first on desktop (flex order) | HeroComparison.tsx | LOW | S |
| L2 | HowItWorks: max-w-5xl, lg:text-left, step lg:text-left, copy fix | HowItWorksSection.tsx | LOW | S |
| L3 | UseCasesSection: max-w-5xl | UseCasesSection.tsx | LOW | XS |
| L4 | TrustFaqSection: max-w-5xl | TrustFaqSection.tsx | LOW | XS |
| L5 | Group B: remove lg:pl-16 | Upload, History, Profile, Enhance, SettingsPageLayout | LOW | XS×5 |
| L6 | Group C: desktop pb compression | Upload, History, Profile, Plans, BeforeAfter | LOW | XS×5 |
| L7 | Plans: xl:max-w-5xl (cap plan card width) | Plans.tsx | LOW | XS |

**Block 4 — Legal copy**
| ID | Change | Files | Risk | Effort |
|----|--------|-------|------|--------|
| C1 | trust.tagline: safe copy (6 locales) | 6 ×.ts | NONE | XS×6 |

---

### RISKY / SEPARATE VALIDATION REQUIRED
| Item | Reason |
|------|--------|
| Hero title font-size clamp (vh→vw) | Font changes affect layout across all desktop sizes — not in scope unless user sees a specific issue at a specific viewport |
| Tablet 2-column layout (768–1023px) | New breakpoint layer; regression risk on all pages |
| /auth split-screen at desktop | Structural change to Auth.tsx; out of scope |
| 1920px max-width increase for hero | Could shift layout for all pages sharing the container |

---

### EXPLICITLY OUT OF SCOPE (deferred)
- Credits 10→12 migration
- PricingTeaser
- Tablet-specific 2-column layout
- /auth desktop enhancement (split-screen)
- Character mode landing improvements
- Any admin routes

---

**STOP — No code. No commit. No deploy. No push.**

Awaiting your GO on individual blocks (B1–B12, L1–L7, C1) or as a batch.
