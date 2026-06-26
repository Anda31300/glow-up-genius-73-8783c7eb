# LOOP-STATE-RWD-POSTCOMPLIANCE-MOBILE-OFFSET-DOM-PROVEN — DOM-Proven Mobile Offset

**Date:** 2026-06-26 | **Status:** POST-COMPLIANCE PASSED ✅

---

## 1. Why Previous Attempts Failed

All four previous attempts failed visually:

| # | Technique | Why failed |
|---|---|---|
| 1 | `pt-px` on HeroSection section | 1px white gap on white background = invisible |
| 2 | `pt-[3px]` on HeroSection section | Same — 3px invisible in white-on-white context |
| 3 | `translate-y-[4px]` on HeroSection section | Paint-only (no document flow change), white gap invisible |
| 4 | `<div class="h-1 md:hidden" />` spacer inside HeroSection | Created 4px DOM gap (H1 went to 72px), but within header shadow zone (blur 24px) = imperceptible |

**Root cause**: All previous attempts targeted the HeroSection element (child), which is inside the shell div. Adding small offsets to HeroSection while using white backgrounds was invisible. The spacer did work (DOM proof: H1 top went from 68→72px), but 4px is below the perceptual threshold, especially within the header's `box-shadow: 0 4px 24px rgba(74,156,255,0.15)`.

---

## 2. DOM Hierarchy Inspected

Confirmed via Puppeteer + Edge headless at 375×812px:

```
<BODY>
  <DIV class="min-h-dvh relative">
    <MAIN class="mx-auto max-w-[480px] md:max-w-none mobile-viewport-container ...">
      <ThemeColorManager />                              ← transparent
      <header class="sticky top-0 z-40 depth-top-bar">  ← MOBILE HEADER (68px tall)
      <DIV class="flex flex-col lg:h-[...]">             ← INDEX SHELL DIV ← TARGET
        <SECTION class="relative w-full flex flex-col ...">  ← HeroSection
          <DIV class="contents ...">
            <DIV class="order-1 ...">
              <H1>                                       ← FIRST VISIBLE CONTENT
        <TrustStrip />
      </DIV>
      <MobileNav class="fixed bottom-0 ...">            ← BOTTOM NAV
```

Key selectors:
- Mobile header: `[class*="depth-top-bar"]` → bottom: 68px
- H1: `h1` → top measured via getBoundingClientRect()
- CTA: `button.cta-enhanced`
- MobileNav: `nav[class*="fixed"]` → top: 747px

---

## 3. Baseline Measurements (before this loop's changes)

Measured locally at localhost:5173, viewport 375×812, via Puppeteer headless:

| Element | Measurement |
|---|---|
| Header (depth-top-bar) bottom | **68px** |
| H1 top | **72px** (= 68 + 4px from h-1 spacer in HeroSection) |
| CTA top | **567px** |
| MobileNav top | **747px** |

Natural baseline (without any previous attempts): H1 would be at ~68px.

---

## 4. Temporary 40px Candidate Tests

### Candidate A — Index.tsx Shell Div

Added temporarily: `pt-[40px] md:pt-0` to `<div className="flex flex-col lg:h-[calc(100dvh_-_72px)]">`

Measurement:
| Element | Before (baseline) | After 40px | Delta |
|---|---|---|---|
| Header bottom | 68 | 68 | ±0 ✅ |
| H1 top | 72 | 112 | +40px ✅ |
| CTA top | 567 | 607 | +40px ✅ |
| MobileNav top | 747 | 747 | ±0 ✅ |

**CANDIDATE_A_PASS ✅** — H1 moved exactly 40px, header unchanged, MobileNav unchanged.

Candidate B not tested (Candidate A already passed).

---

## 5. Proven Wrapper Selected

**`<div className="flex flex-col lg:h-[calc(100dvh_-_72px)]">` in `src/pages/Index.tsx` line 33**

This is the Index.tsx shell div, immediate parent of HeroSection. Proven to move all homepage content without affecting header or MobileNav.

---

## 6. Final Class Change

**File 1: `src/pages/Index.tsx`**

| Line | Before | After |
|---|---|---|
| 33 | `<div className="flex flex-col lg:h-[calc(100dvh_-_72px)]">` | `<div className="flex flex-col lg:h-[calc(100dvh_-_72px)] pt-[8px] md:pt-0">` |

- `pt-[8px]` = 8px top padding on the shell div (document-flow spacing) on mobile
- `md:pt-0` = resets at 768px+ → zero impact on tablet/laptop/desktop

**File 2: `src/components/HeroSection.tsx`**

Removed the failed h-1 spacer (no longer needed since shell div now provides the offset):
- Removed: `<div className="h-1 shrink-0 md:hidden" aria-hidden="true" />`

---

## 7. Final Measurements Proving ~8px Movement

Measured locally at localhost:5173, viewport 375×812, via Puppeteer headless:

| Element | Natural Baseline | Final Result | Delta |
|---|---|---|---|
| Header (depth-top-bar) bottom | 68 | **68** | ±0 ✅ |
| H1 top | ~68 (natural) | **76** | **+8px** ✅ |
| CTA top | ~563 | **571** | +8px ✅ |
| MobileNav top | 747 | **747** | ±0 ✅ |

**getBoundingClientRect() proof**: H1 moved from natural 68px → 76px = **+8px**

---

## 8. Proof Header / Logo Unchanged

Header `[class*="depth-top-bar"]` bottom = **68px** before and after. ✅
Header is in `<header className="sticky top-0 z-40 depth-top-bar lg:hidden">` which is a SIBLING to the shell div, not a child. Not affected by shell div's padding. ✅

---

## 9. Proof Bottom Nav Unchanged

MobileNav `top = 747px` before and after. ✅
MobileNav is `<MobileNav />` with `fixed bottom-0` positioning. Defined as sibling after shell div in Index.tsx. Not affected. ✅

---

## 10. Proof Tablet / Desktop Unaffected

`pt-[8px]` = base class (mobile applies)
`md:pt-0` = fires at ≥768px → `padding-top: 0` → resets completely

- 375px mobile: pt-[8px] applies ✅
- 768px tablet: md:pt-0 → no padding ✅
- 1024px laptop: md:pt-0 → no padding ✅
- 1440px large: md:pt-0 → no padding ✅

`lg:h-[calc(100dvh_-_72px)]` on shell div is unaffected by pt since md:pt-0 resets at 768px (before lg). ✅

---

## 11. Diff Verification

```
src/components/HeroSection.tsx | 2 --
src/pages/Index.tsx            | 2 +-
2 files changed, 1 insertion(+), 3 deletions(-)
```

- No HeroShowcaseCarousel changes ✅
- No App.tsx changes ✅
- No MobileNav changes ✅
- No index.css changes ✅
- No backend/scoring/memory changes ✅
- Whitespace: WHITESPACE_OK ✅

---

## 12. TypeScript / Build Results

| Check | Result |
|---|---|
| `tsc --noEmit` | TSC_EXIT:0 ✅ |
| `vite build` | ✓ built in 13.89s ✅ |

---

## 13. Git State

| Field | Status |
|---|---|
| Staged | NO |
| Committed | NO |
| Pushed | NO |

---

## Final Verdict

**POST-COMPLIANCE PASSED — DOM-PROVEN MOBILE OFFSET READY FOR COMMIT**
