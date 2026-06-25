# LOOP-STATE-RWD-PRECOMPLIANCE-BATCH-F6 — RWD Batch F6 Pre-Compliance

**Date:** 2026-06-25 | **Status:** PRE-COMPLIANCE PASSED ✅

---

## Mission Context

F5 (committed `cf77403a`) correctly fixed the card size by targeting the real rendered component
(`HeroShowcaseCarousel`, not the dead-code `HeroComparison`). The dvh-clamp approach makes the card
proportionally responsive to viewport height.

**What F5 did NOT fix:** the global hero composition. The card is now the right size, but the
surrounding system — left column alignment, inter-column gap, card centering, and TrustStrip
horizontal rhythm — remains unbalanced. These are COMPOSITIONAL problems, not size problems.

---

## System Inventory (as of post-F5)

| Layer | File | Role |
|---|---|---|
| Shell | `src/pages/Index.tsx:33` | `flex flex-col lg:h-[calc(100dvh-72px)]` — constrains total desktop height |
| Hero | `src/components/HeroSection.tsx:24-114` | 2-column grid, left=text, right=card |
| Card | `src/components/HeroShowcaseCarousel.tsx:125` | dvh-clamp max-width, 3:4 aspect ratio |
| Anchor | `src/components/landing/TrustStrip.tsx:14` | Fixed-height pill anchored below hero |
| Page | `src/pages/Index.tsx` | Orchestrates all 4 layers |

---

## Compositional Audit — System Math

### Height budget at critical viewports

At **1366×768**:
- Shell: `calc(100dvh - 72px)` = 696px
- TrustStrip: `pb-6(24px) + py-3.5(28px)` ≈ 52px
- HeroSection available: 696 − 52 = **644px**
- Section padding: `lg:pt = clamp(28px, 5dvh=38.4px, 56px) = 38.4px` + `lg:pb = clamp(16px, 3dvh=23px, 40px) = 23px` = 61.4px
- Grid content area: 644 − 61.4 = **582.6px**
- Card width (F5): `clamp(300px, 50dvh=384px, 500px)` = **384px**
- Card height: 384 × (4/3) = **512px** ← tallest element, sets grid row
- `content-center` margin: (582.6 − 512) / 2 = **35.3px** above+below row

At **1440×900**:
- Shell: 828px total − 52px TrustStrip = 776px HeroSection
- Grid area: 776 − 63px padding = 713px
- Card: `clamp(320px, 52dvh=468px, 520px)` = 468px wide → height **624px**
- `content-center` margin: (713 − 624) / 2 = **44.5px** above+below row

At **1920×1080**:
- Shell: 1008px − 52px = 956px HeroSection
- Grid area: 956 − 86px padding = 870px
- Card: `clamp(340px, 54dvh=583px→cap, 540px)` = 540px wide → height **720px**
- `content-center` margin: (870 − 720) / 2 = **75px** above+below row

---

## Root Cause Analysis — 4 Compositional Failures

### FAILURE 1 — Left Column Dead Space (CRITICAL)

**Class:** `lg:items-start` on HeroSection grid (line 30)

**Effect:** Left column content top-aligns to the grid row start. Since the RIGHT column (card) is always the tallest element, left column content ends hundreds of pixels above the section bottom:

| Viewport | Card height | Left col height (est.) | Dead space below CTAs |
|---|---|---|---|
| 1366×768 | 512px | ~349px | **163px** |
| 1440×900 | 624px | ~380px | **244px** |
| 1920×1080 | 720px | ~430px | **290px** |

Visual result: Left column looks like it's floating in the top-third of the hero. Right column fills vertically. The two columns feel like they belong to different layouts.

**Fix:** `lg:items-start` → `lg:items-center` — left column content centered relative to card height.

---

### FAILURE 2 — Double Horizontal Gap (HIGH)

**Classes:** `lg:gap-x-12` (HeroSection line 31) + `lg:pl-14` on right wrapper (line 107)

- `lg:gap-x-12` = 48px (CSS grid column gap) ← CORRECT, provides visual breathing room
- `lg:pl-14` = 56px (manual extra indent on right column wrapper) ← DOUBLES the gap

**Total visual gap** between left column text edge and card left edge: **104px**

At 1366×768 with `lg:pl-20` section padding:
- Left col left edge: 80px from viewport edge (section pl-20)
- Right col left edge (content): 80px + 567px (left col) + 48px (gap) + 56px (pl-14) = **831px**
- Card starts at 831px from left

With 384px card, the card occupies 831–1215px of a 1366px viewport. That leaves only 151px on the right — but 104px was consumed in the gap alone. The composition is right-heavy.

**Fix:** Remove `lg:pl-14` from right column wrapper → gap = 48px (grid gap only), natural breathing room without canyon.

---

### FAILURE 3 — Card Left-Aligned in Wide Column (MEDIUM)

**Class:** `lg:mx-0` on HeroShowcaseCarousel container (lines 125, 222)

The right column is 52fr of total inner width. After removing `lg:pl-14`, the right column gets:

| Viewport | Right col width | Card width | Unused on right |
|---|---|---|---|
| 1366×768 | 615px | 384px | **231px** |
| 1440×900 | 663px | 468px | **195px** |
| 1920×1080 | 791px | 540px | **251px** |

With `lg:mx-0`, the card is pushed to the LEFT edge of the right column, leaving all unused space on the right. This creates a lopsided right column — the card hangs off the center of the page rather than occupying its column's visual center.

**Fix:** `lg:mx-0` → `lg:mx-auto` — card centered in its column. At 1366×768: 115px each side of card within column. Balanced.

---

### FAILURE 4 — TrustStrip Horizontal Misalignment (MEDIUM)

**Class:** `px-10 xl:px-16` on TrustStrip outer div (TrustStrip.tsx:14)

TrustStrip pill left edge: `px-10` = **40px** from viewport edge at desktop.
HeroSection content left edge: `lg:pl-20` = **80px** from viewport edge.

Gap between them: 40px — TrustStrip pill starts 40px to the LEFT of the hero text baseline.

At xl breakpoints, TrustStrip `xl:px-16` = 64px, while HeroSection uses `min-[1440px]:pl-[clamp(5rem,6.5vw,10rem)]` = up to 124px. Gap grows to **~60px** at 1920px.

The result: the trust bar looks like it belongs to a wider layout than the hero above it, breaking the horizontal rhythm of the page.

**Fix:** Mirror HeroSection's horizontal padding on TrustStrip: `lg:px-20 min-[1440px]:pl-[clamp(5rem,6.5vw,10rem)] min-[1440px]:pr-[clamp(3.5rem,4vw,7rem)]`

---

## 30→3 F6 Plan

### PLAN A (RECOMMENDED) — 4 targeted class changes, 3 files

| # | File | Line | Current | Proposed | Effect |
|---|---|---|---|---|---|
| 1 | `HeroSection.tsx` | 30 | `lg:items-start` | `lg:items-center` | Left col vertically centered relative to card |
| 2 | `HeroSection.tsx` | 107 | `lg:pl-14` | *(remove)* | Gap: 104px → 48px |
| 3 | `HeroShowcaseCarousel.tsx` | 125, 222 | `lg:mx-0` | `lg:mx-auto` | Card centered in right column |
| 4 | `TrustStrip.tsx` | 14 | `px-10 xl:px-16` | `lg:px-20 min-[1440px]:pl-[clamp(5rem,6.5vw,10rem)] min-[1440px]:pr-[clamp(3.5rem,4vw,7rem)]` | Left edge aligns with hero content |

**Impact:** 9/10 | **Feasibility:** 10/10 | **Effort:** 1/10

Addresses all 4 compositional failures. Every change is CSS-only, no logic, no data flow.
All forbidden files (HeroComparison, index.css, backend) untouched.

### PLAN B — Minimal critical (items-center only)

Change only `lg:items-start` → `lg:items-center` on HeroSection:30.

**Impact:** 6/10 | **Feasibility:** 10/10 | **Effort:** 0.1/10

Fixes the most visible issue (dead space below CTAs) but leaves 3 secondary issues unresolved.

### PLAN C — Hybrid (items-center + remove pl-14 only)

Only changes 1+2 from Plan A. Skips card centering and TrustStrip alignment.

**Impact:** 7/10 | **Feasibility:** 10/10 | **Effort:** 0.2/10

Fixes the dominant failures but TrustStrip and card centering remain off-rhythm.

**SELECTED: PLAN A** — all 4 changes are minimal (1-2 words each), collectively address every identified failure, and zero risk.

---

## Risk Assessment (Top 3 of 30)

| # | Risk | Impact | Mitigation | Guard |
|---|---|---|---|---|
| 1 | `lg:items-center` changes vertical baseline for left col — badge may visually "float" higher relative to card | LOW | The badge is `hidden sm:inline-flex` and already first-child. items-center centers the ENTIRE left col content as a unit, not individual items. Visual test at 1366×768 required. | Only 1 class changes; mobile (flex-col, items-center) already in place |
| 2 | Removing `lg:pl-14` may make card feel too close to left column text | LOW | Grid `gap-x-12` = 48px remains. At 1366×768: left col ends at ~567px + 80px (pl-20) = 647px. Card starts at 647+48 = 695px. Card is 384px wide, ends at 1079px. Right gutter to viewport: 1366-1079=287px. Visual balance is adequate. | Math confirms no visual collision |
| 3 | `lg:mx-auto` on card + `lg:mx-0` on disclaimer paragraph must both change (2 lines) | LOW | Lines 125 AND 222 must be updated identically (as in F5 where both were updated together). F5 proved the pattern. | Grep confirms both instances on lines 125+222 |

---

## Files Scope for F6

| File | Status | Change |
|---|---|---|
| `src/components/HeroSection.tsx` | MODIFY | Lines 30 (`lg:items-start` → `lg:items-center`) + 107 (remove `lg:pl-14`) |
| `src/components/HeroShowcaseCarousel.tsx` | MODIFY | Lines 125, 222 (`lg:mx-0` → `lg:mx-auto`) |
| `src/components/landing/TrustStrip.tsx` | MODIFY | Line 14 (padding alignment) |
| `src/pages/Index.tsx` | READ ONLY | Shell structure unchanged |
| `src/components/HeroComparison.tsx` | FORBIDDEN | Dead code, do not touch |
| `src/index.css` | FORBIDDEN | Do not touch |
| All backend/scoring | FORBIDDEN | Do not touch |

**New file count:** 3 files, max 6 line-level changes. Zero new code — only class string edits.

---

## Expected Outcome by Viewport

| Viewport | Failure 1 (items) | Failure 2 (gap) | Failure 3 (mx) | Failure 4 (trust) |
|---|---|---|---|---|
| 1024×768 | Left col centered ✓ | Gap 48px ✓ | Card centered in col ✓ | Strip aligned ✓ |
| 1280×720 | ✓ | ✓ | ✓ | ✓ |
| 1366×768 | ✓ | ✓ | ✓ | ✓ |
| 1440×900 | ✓ | ✓ | ✓ | ✓ |
| 1920×1080 | ✓ | ✓ | ✓ | ✓ |
| 375×812 mobile | UNCHANGED (lg: not active) | UNCHANGED | UNCHANGED | UNCHANGED |
| 768-1023px tablet | No grid (mobile layout) | No grid | `mx-auto` already active | `hidden lg:flex` not shown |

---

## Pre-Compliance Checklist

| Check | Result |
|---|---|
| System audited as coordinated whole (Index+Hero+Carousel+TrustStrip) | ✅ |
| Root causes proven with math (not assumptions) | ✅ |
| 30→3 methodology applied | ✅ |
| Plan A is minimal (CSS-only, no logic changes) | ✅ |
| No forbidden files in scope | ✅ |
| Mobile unchanged | ✅ |
| New code: none | ✅ |
| TypeScript impact: none (class strings only) | ✅ |

---

## Final Verdict

**PRE-COMPLIANCE PASSED — READY FOR COMPLIANCE LOOP BATCH F6**
