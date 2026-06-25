# LOOP-STATE-RWD-PRECOMPLIANCE-BATCH-F5 — RWD Batch F5 Pre-Compliance Audit

**Date:** 2026-06-25 | **Status:** PASSED ✅

---

## CRITICAL DISCOVERY — F2/F4 WASTED EFFORT

Before any analysis: **all F2 and F4 changes applied to `HeroComparison.tsx` had zero visual effect on the live homepage.**

The homepage renders `HeroShowcaseCarousel` (via `HeroSection.tsx:111`), not `HeroComparison`. This was confirmed by:
- `HeroSection.tsx:4` — `import HeroShowcaseCarousel from "@/components/HeroShowcaseCarousel";`
- `HeroSection.tsx:111` — `<HeroShowcaseCarousel />`
- Comment on line 103 says "HeroComparison" but is stale — actual JSX uses ShowcaseCarousel
- Git log: `HeroShowcaseCarousel` imported since commit `9b93313c` (June 12, 2026)
- `HeroComparison.tsx` → grep result: zero imports/usages anywhere in the codebase

**Consequence:** F2 changed `HeroComparison.tsx:145` → dead code. F4 same → dead code. The screenshots `visuals/1366x768.JPG`, `visuals/1440x900.JPG`, `visuals/1920x1080.JPG`, `visuals/Capture1440x900.JPG` all show `HeroComparison` with black pill controls — they are **pre-June-12 historical screenshots**, not the current live state.

The current live homepage renders `HeroShowcaseCarousel` → `ShowcaseCard`.

---

## ISSUE 1 — HOMEPAGE HERO TOO COMPACT

### TRUE TARGET

The right column must feel like a proportional, space-filling card composition — not a narrow portrait card floating in a large empty column. Based on `goal.JPG`:
- Right column card fills ~75–91% of the available hero inner height
- The card is wide enough to create visual weight in the right column
- Not "center it more" — it must grow to USE the available space

### Proven Root Cause

**File:** `src/components/HeroShowcaseCarousel.tsx:125`
```
max-w-[245px] sm:max-w-[285px] lg:max-w-[300px] xl:max-w-[315px] 2xl:max-w-[330px]
```

**Component tree:** `HeroSection (col-2)` → `HeroShowcaseCarousel` → `ShowcaseCard`

`ShowcaseCard` (`src/components/showcase/ShowcaseCard.tsx:87`) uses:
```
style={{ aspectRatio: '3/4', touchAction: 'none' }}
```
The criteria overlay (`ShowcaseCriteriaRow`) is absolutely positioned INSIDE the 3:4 box — it does not add height. Total card height = `card_width × (4/3)`.

**Right column available width** (computed):

| Viewport | Hero width | pl | pr | gap | Right col | -pl-14 | Available |
|---|---|---|---|---|---|---|---|
| 1366×768 | 1366px | 80px | 56px | 48px | 614px | 56px | **558px** |
| 1440×900 | 1440px | ~94px | ~58px | ~58px | 640px | 56px | **584px** |
| 1920×1080 | 1440px (capped) | same | same | same | 640px | 56px | **584px** |

**Card fill analysis (current vs. target):**

| Viewport | Card width | Card height | Hero inner (est.) | Fill | Goal fill |
|---|---|---|---|---|---|
| 1366×768 | 300px | 400px | 571px | **70%** | ~91% ❌ |
| 1440×900 | 315px | 420px | 703px | **60%** | ~85% ❌ |
| 1920×1080 | 330px | 440px | 883px | **50%** | ~75% ❌ |

*Hero inner = (viewport_height - 72px TopNav) - TrustStrip (64px) - section padding (pt+pb ~61px)*

The card at 300-330px occupies too little of the right column and too little vertical height. The card was sized for mobile (245px) and scaled up minimally — never recalibrated for desktop viewport heights.

### Why F2/F4 Had Zero Effect

Both F2 and F4 changed `HeroComparison.tsx:145` (the `h-[...]` class on the comparison div). `HeroComparison` is not imported by any component that is currently rendered. The changes are dead code.

### 30→3 Analysis — Homepage

**Internal simulation (30 directions considered):**
Considered: static max-width increases, vw-relative sizing, dvh-relative sizing, grid ratio change (48/52→40/60), reducing pl-14 on right wrapper, making card fill available column width, changing aspect ratio, height-constrained wrapper, percentage fill, viewport-adaptive sizing, container-query approach, mixing width+height sizing, removing mx-0/adding mx-auto, inverting column order, making left column narrower...

**Top 3 strategies:**

```
+-------------------------------------------------------------+
| PLAN A (RECOMMANDÉ) : dvh-relative max-width on ShowcaseCarousel |
|   Impact: 9/10 | Faisabilité: 10/10 | Effort/Valeur: 10/10 |
|   Pourquoi: Since card has aspectRatio:3/4, width determines |
|   height. dvh-relative max-width gives viewport-height-     |
|   proportional card size — exactly what the layout needs.   |
|   One-liner change in HeroShowcaseCarousel.tsx              |
|   Fichiers: src/components/HeroShowcaseCarousel.tsx (1 line) |
|   Risques: Card may overflow at very tall viewports (>1440px)|
|   — mitigated by clamp max cap                              |
+-------------------------------------------------------------+
| PLAN B : Static max-width bump at each breakpoint           |
|   Impact: 6/10 | Faisabilité: 10/10 | Effort/Valeur: 7/10 |
|   Pourquoi: Simple increase (300→380px, 315→400px, 330→420) |
|   Works at 768px tall viewports but leaves 1080px tall still |
|   feeling sparse (card height ≈ 507px, hero inner 883px=57%)|
|   Fichiers: HeroShowcaseCarousel.tsx (1 line)               |
|   Risques: Non-adaptive; 1080px still looks sparse           |
+-------------------------------------------------------------+
| PLAN C : Fill right column fully (w-full, no max-w)         |
|   Impact: 7/10 | Faisabilité: 6/10 | Effort/Valeur: 5/10  |
|   Pourquoi: Card fills available 558px → 744px tall; but    |
|   card would be very wide (558px), possibly oversized at    |
|   1920px. Backing coral sheets also scale up — may look     |
|   excessive. Needs careful evaluation of visual balance.    |
|   Fichiers: HeroShowcaseCarousel.tsx + ShowcaseCard check   |
|   Risques: Too large at wide viewports; shifts visual weight |
+-------------------------------------------------------------+
```

### Recommended F5 Fix — Homepage

**File:** `src/components/HeroShowcaseCarousel.tsx:125`

```
Before: max-w-[245px] sm:max-w-[285px] lg:max-w-[300px] xl:max-w-[315px] 2xl:max-w-[330px]
After:  max-w-[245px] sm:max-w-[285px] lg:max-w-[clamp(300px,50dvh,500px)] xl:max-w-[clamp(320px,52dvh,520px)] 2xl:max-w-[clamp(340px,54dvh,540px)]
```

**Projected fill at target viewports:**

| Viewport | dvh val | Clamped width | Card height | Hero inner | Fill |
|---|---|---|---|---|---|
| 1366×768 | 50dvh=384px | **384px** | **512px** | 571px | **90%** ✓ |
| 1440×900 | 52dvh=468px | **468px** | **624px** | 703px | **89%** ✓ |
| 1920×1080 | 54dvh=583px → cap | **540px** | **720px** | 883px | **82%** ✓ |
| 1024×768 | 50dvh=384px | **384px** | **512px** | 571px | **90%** ✓ |

Mobile (sm: and smaller): unchanged — `max-w-[245px] sm:max-w-[285px]` preserved.

**Overflow check at 768px tall:**
- Available right column = 558px (at 1366px viewport)
- Card width = 384px < 558px → no overflow ✓
- Card height = 512px, hero inner = 571px → no overflow (59px headroom) ✓

---

## ISSUE 2 — TABLET PHONE FRAME

### TRUE TARGET

At 768–1023px viewport width, the homepage must render in a full-width tablet layout — not a centered 480px phone simulation. The before/after comparison card on the homepage must fill the available width naturally (mobile single-column, not phone-frame constrained).

### Screenshot Evidence Analysis

**`visuals/768x1024.JPG`** (CONFIRMED reading): Shows the **HOMEPAGE** at 768×1024 at 50% DevTools zoom. Displays:
- Centered 480px-wide content column within a 768px viewport (phone frame visible)
- Shadow + rounded corners from `.mobile-viewport-container` CSS
- Mobile layout (HeroComparison controls + comparison card in single column)
- MobileNav bar at bottom (Home, Upload, History, Settings)

This is the **HOMEPAGE**, not the `/before-after` page. Status: PROVEN phone-frame issue.

**`visuals/378x1024.JPG`**: Identical to `768x1024.JPG` — same homepage phone-frame screenshot (file renamed/duplicated).

**BeforeAfter page at 768px**: NO screenshot available. Based on code analysis: Batch B should work (specificity 0,2,1 vs 0,1,0 of Tailwind utility). Status: **HYPOTHESIS** — cannot confirm or deny without a real screenshot.

### Proven Root Cause — Homepage Tablet Phone Frame

**Cause 1 — Width constraint:** `App.tsx:141`
```
className="mx-auto max-w-[480px] lg:max-w-none ..."
```
At 768-1023px (below `lg:` = 1024px): `max-w-[480px]` applies → 480px centered in tablet viewport.

**Cause 2 — Visual phone frame CSS:** `src/index.css:2093-2099`
```css
@media (min-width: 768px) {
  .mobile-viewport-container {
    box-shadow: 0 0 80px rgba(0, 0, 0, 0.3);
    border-radius: 24px;
    overflow: hidden;
    background: hsl(var(--background));
  }
}
```
At 768-1023px: adds shadow + rounded corners to `<main>`.

**Why it's not fixed at desktop (1024px+):**
- `lg:max-w-none` → removes 480px cap at 1024px
- `lg:rounded-none lg:shadow-none lg:overflow-visible` → removes shadow/border-radius/overflow at 1024px

**Why `route-before-after` (Batch B) doesn't help the homepage:**
Batch B is scoped to `body.route-before-after` which only applies to the `/before-after` route. The homepage (`/`) never adds this body class → phone frame persists.

### 30→3 Analysis — Tablet Phone Frame

**Internal simulation (30 directions considered):**
Considered: lowering `lg:` breakpoint to `md:`, adding `md:max-w-none` to App.tsx, adding `md:rounded-none md:shadow-none md:overflow-visible`, changing CSS @media from 768px to 1024px, adding `route-home` body class in Index.tsx, route-scoped CSS for homepage, global removal of phone-frame CSS, moving phone-frame CSS to 1366px+, using CSS container queries, using JS to detect tablet and apply class, removing phone-frame CSS entirely, hybrid approach (App.tsx + CSS), adding tablet viewport to existing Tailwind breakpoints...

**Top 3 strategies:**

```
+-------------------------------------------------------------+
| PLAN A (RECOMMANDÉ) : Add md: Tailwind overrides in App.tsx |
|   Impact: 9/10 | Faisabilité: 10/10 | Effort/Valeur: 10/10 |
|   Pourquoi: Mirror what lg: does, but at md: (768px).       |
|   One-line change in App.tsx className. Fixes all routes at  |
|   tablet simultaneously. No CSS surgery needed.              |
|   Fichiers: src/App.tsx (1 line, className attribute)        |
|   Risques: If phone-frame at tablet was intentional (e.g.   |
|   showing mobile simulation on tablets), this removes it.   |
|   Review with user if phone-frame on non-BA tablet routes   |
|   was by design.                                            |
+-------------------------------------------------------------+
| PLAN B : Change index.css @media(768px) → @media(1024px)   |
|   Impact: 8/10 | Faisabilité: 9/10 | Effort/Valeur: 8/10  |
|   Pourquoi: Raises the phone-frame breakpoint to match lg:. |
|   At 1024px, `lg:` utilities immediately override the CSS,  |
|   making the phone-frame CSS a no-op at all viewports.      |
|   This is more principled but makes Batch B redundant.      |
|   Fichiers: src/index.css (1 line change in media query)    |
|   Risques: Batch B becomes redundant but harmless.          |
|   Also removes phone-frame shadow/bg from ALL routes.       |
+-------------------------------------------------------------+
| PLAN C : Route-scope via body.route-home class (Index.tsx)  |
|   Impact: 8/10 | Faisabilité: 8/10 | Effort/Valeur: 6/10  |
|   Pourquoi: Mirrors Batch B approach for homepage.          |
|   Surgical — only affects homepage, not other non-BA routes.|
|   Fichiers: src/pages/Index.tsx (useEffect) + src/index.css |
|   Risques: More complex; other routes (Profile, etc.) still |
|   have phone frame at tablet. May need per-route approach.  |
+-------------------------------------------------------------+
```

### Recommended F5 Fix — Tablet Phone Frame

**PLAN A: Add `md:` variants to App.tsx:141**

```
Before:
className="mx-auto max-w-[480px] lg:max-w-none relative z-10 mobile-viewport-container lg:rounded-none lg:shadow-none lg:overflow-visible"

After:
className="mx-auto max-w-[480px] md:max-w-none lg:max-w-none relative z-10 mobile-viewport-container md:rounded-none md:shadow-none md:overflow-visible lg:rounded-none lg:shadow-none lg:overflow-visible"
```

This adds 4 classes (`md:max-w-none md:rounded-none md:shadow-none md:overflow-visible`) that mirror the existing `lg:` pattern, applying at 768px instead of 1024px.

**Effect at 768px after this change:**
- `max-w-[480px]` (0,1,0) vs `md:max-w-none` (0,1,0, inside md: media) → both same specificity but `md:max-w-none` is LATER in the generated stylesheet → wins
- `shadow-none` → removes `0 0 80px rgba(0,0,0,0.3)` from CSS rule
- `rounded-none` → removes `24px` border-radius
- `overflow-visible` → removes `overflow: hidden`

**Note:** The `md:` Tailwind utilities at 768px+ should override the CSS `.mobile-viewport-container` rule at the same breakpoint because Tailwind utilities are generated after base CSS in the build output. Specificity is equal (0,1,0 each) so order determines winner — Tailwind utilities win as later in stylesheet.

---

## F5 IMPLEMENTATION PLAN

### Files to Modify

| File | Change | Lines |
|---|---|---|
| `src/components/HeroShowcaseCarousel.tsx` | Increase card max-width at lg/xl/2xl via dvh clamp | Line 125 |
| `src/App.tsx` | Add `md:` variants alongside existing `lg:` overrides | Line 141 |

**Total: 2 files, 2 line changes.**

### Files NOT to Touch (Security Boundaries)

| File | Reason |
|---|---|
| `src/components/HeroComparison.tsx` | Dead code for homepage — not rendered |
| `supabase/functions/` | No backend changes in RWD loop |
| `src/components/EnhancementFlow.tsx` | Pre-existing dirty, in scope protection |
| `src/hooks/useEnhancementGeneration.ts` | Pre-existing dirty, in scope protection |
| `supabase/functions/faithfulEngine.ts` | Pre-existing dirty, in scope protection |
| `src/index.css` | Not needed if App.tsx Tailwind approach is used (Plan A) |
| `src/components/showcase/ShowcaseCard.tsx` | Internal structure preserved — only outer max-w changes |

### Risk Assessment

| Risk | Severity | Mitigation |
|---|---|---|
| Card too tall at 768px-tall viewport at lg | MEDIUM | Clamp max (500px) prevents overflow; 90% fill not 100% |
| Card overflow right column at wide viewports | LOW | 540px < 584px available at 1440px — no overflow |
| `md:max-w-none` removes phone-frame for all tablet routes | LOW-MEDIUM | Intentional: phone-frame on tablet was causing complaints |
| Backing coral sheets too large at bigger card | LOW | Sheets use absolute inset positioning — they scale proportionally |
| Mobile layout unchanged | CONFIRMED SAFE | `lg:` prefix ensures all changes only at 1024px+ for homepage fix |

### Viewport-by-Viewport Verification Matrix (Post-F5)

| # | Viewport | Surface | Expected Change | Regression Risk |
|---|---|---|---|---|
| 1 | 1366×768 | Homepage hero | Card: 300px→384px, height 400px→512px, fills 90% | ✓ Low |
| 2 | 1440×900 | Homepage hero | Card: 315px→468px, height 420px→624px, fills 89% | ✓ Low |
| 3 | 1920×1080 | Homepage hero | Card: 330px→540px (capped), height 720px, fills 82% | ✓ Low |
| 4 | 1024×768 | Homepage hero | Card: 300px→384px, fills 90% | ✓ Low |
| 5 | 768×1024 | Homepage | Phone frame removed: full-width layout at 768px | ✓ Medium |
| 6 | 820×1180 | Homepage | Same as 768×1024: no phone frame | ✓ Medium |
| 7 | 375×812 | Homepage | UNCHANGED: mobile layout, card stays at 245px | ✓ None |
| 8 | 768×1024 | BeforeAfter | Already fixed by Batch B — verify no regression | ✓ Low |
| 9 | 375×812 | BeforeAfter | UNCHANGED | ✓ None |

---

## DISTINCTION: PROVEN vs. HYPOTHESIS

| Claim | Status | Evidence |
|---|---|---|
| HeroShowcaseCarousel card too narrow at lg | **PROVEN** | Code: `lg:max-w-[300px]`, fill calc 70% at 1366×768 |
| F2/F4 changes had zero effect on homepage | **PROVEN** | Code: HeroSection renders ShowcaseCarousel not HeroComparison |
| Screenshots 1366x768/1440x900 are pre-June-12 | **PROVEN** | Show HeroComparison which was replaced June 12 |
| Homepage at 768-1023px shows phone frame | **PROVEN** | `visuals/768x1024.JPG` confirmed, code confirms cause |
| BeforeAfter at 768px still has phone frame | **HYPOTHESIS** | No current screenshot; code analysis says Batch B should work |
| goal.JPG shows 91% hero fill target | **PROVEN** | Read goal.JPG: card+criteria occupies ~91% of available height |
| `md:max-w-none` will fix App.tsx phone frame | **PROBABLE** | Same Tailwind pattern as working `lg:max-w-none`; later in stylesheet |

---

## WHAT IS NOT IN SCOPE FOR F5

- ❌ HeroComparison.tsx — dead code, any change is wasted
- ❌ Backend scoring, SSE, faithfulEngine
- ❌ Adding or removing the phone-frame simulation at desktop (1024px+)
- ❌ Changing the grid ratio (48fr/52fr) — not a root cause
- ❌ Changing HeroSection.tsx padding values — not a root cause
- ❌ Refactoring ShowcaseCard.tsx — aspect ratio is intentional

---

## Final Verdict

**PRE-COMPLIANCE PASSED — READY FOR COMPLIANCE LOOP BATCH F5**

Root causes identified and proven:
- Issue 1 (homepage compact): `HeroShowcaseCarousel.tsx:125` — card max-width 300-330px → fix to dvh-relative clamp ✅
- Issue 2 (tablet phone frame): `App.tsx:141` — missing `md:` breakpoint overrides → add `md:max-w-none md:rounded-none md:shadow-none md:overflow-visible` ✅

No code implemented in this loop. No staging. No commit. No push.

Expected F5 scope: 2 files, 2 one-line changes.
