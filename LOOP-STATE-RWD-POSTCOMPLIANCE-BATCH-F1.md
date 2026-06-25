# LOOP-STATE-RWD-POSTCOMPLIANCE-BATCH-F1 — RWD Batch F1 Post-Compliance

**Date:** 2026-06-25 | **Status:** PASSED ✅

---

## Problem Summary

After Batch B's CSS override widened the `<main>` (`.mobile-viewport-container`) on BeforeAfter at tablet, the user still reported a "smartphone rectangle" visual. Root cause identified in pre-compliance audit: `MobileNav` has `max-w-[480px]` fixed bottom-center (`left-1/2 -translate-x-1/2`) and remains visible up to 1023px (`lg:hidden`). At 768–1023px tablet, the MobileNav dock is a 480px centered pill — visually recreating a phone frame effect even when the main content is wider.

## Root Cause

`MobileNav.tsx:56` — `<nav aria-label="Main navigation" className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] depth-bottom-bar z-50 safe-area-bottom lg:hidden">`. Batch B's CSS override targeted `.mobile-viewport-container` only, not the nav.

## Selector Chosen

**Preferred selector (used):** `body.route-before-after nav[aria-label="Main navigation"].depth-bottom-bar`

| Attribute | Value | Verified |
|---|---|---|
| `nav` element | Root element of MobileNav | ✅ MobileNav.tsx:56 |
| `aria-label="Main navigation"` | Stable ARIA attribute | ✅ MobileNav.tsx:56 |
| `.depth-bottom-bar` | CSS class on nav element | ✅ MobileNav.tsx:56 |
| `body.route-before-after` | Route-scope from BeforeAfter.tsx body class | ✅ BeforeAfter.tsx:49+51 |

No fallback needed — preferred selector is fully valid.

## CSS Added

File: `src/index.css` — appended after existing Batch B block (line 2112+):

```css
/* Batch F1 — BeforeAfter tablet exception: widen MobileNav dock */
@media (min-width: 768px) {
  body.route-before-after nav[aria-label="Main navigation"].depth-bottom-bar {
    max-width: none;
  }
}
```

Rules respected:
- Route-scoped only (`body.route-before-after`) ✅
- Tablet+ only (`@media (min-width: 768px)`) ✅
- No `!important` ✅
- Batch B CSS untouched ✅
- No changes to global `.mobile-viewport-container` ✅
- No changes to `MobileNav.tsx` ✅
- No changes to homepage files ✅
- F2 homepage not touched ✅

## Files Modified

| File | Change | Status |
|---|---|---|
| `src/index.css` | +7 lines (new Batch F1 CSS block) | ✅ Only file touched |

## Diff Verification

| Check | Result |
|---|---|
| Files modified by this loop | `src/index.css` only ✅ |
| Insertions | 7 lines (+7 -0) ✅ |
| Forbidden files newly modified | NONE ✅ |
| `git diff --check -- src/index.css` | Exit 0 — no whitespace errors ✅ |

## TypeScript Result

| Command | Result |
|---|---|
| `node_modules/.bin/tsc --noEmit` | ✅ Exit 0 — zero errors |

## Vite Build Result

| Command | Result |
|---|---|
| `node_modules/.bin/vite build` | ✅ `✓ built in 22.01s` |
| Chunk size warning | Pre-existing — not related to Batch F1 |

## Scope Boundary Confirmation

| File | Status |
|---|---|
| `src/components/MobileNav.tsx` | NOT TOUCHED ✅ |
| `src/pages/BeforeAfter.tsx` | NOT TOUCHED ✅ |
| `src/App.tsx` | NOT TOUCHED ✅ |
| `src/components/HeroSection.tsx` | NOT TOUCHED ✅ |
| `src/components/HeroComparison.tsx` | NOT TOUCHED ✅ |
| `src/components/EnhancementFlow.tsx` | NOT TOUCHED ✅ (pre-existing dirty) |
| Backend / scoring / memory files | NOT TOUCHED ✅ |
| Batch B CSS (lines 2102–2111) | NOT TOUCHED ✅ (preserved) |

## Manual Visual Validation — PENDING (requires deploy + browser)

| # | Viewport | Surface | Expected | Status |
|---|---|---|---|---|
| 1 | 768×1024 | BeforeAfter | No smartphone rectangle. MobileNav spans tablet width (not 480px centered dock). No horizontal scroll. | ⏳ PENDING |
| 2 | 820×1180 | BeforeAfter | Same — nav full-width at tablet. | ⏳ PENDING |
| 3 | 1023×768 | BeforeAfter | Same. | ⏳ PENDING |
| 4 | 390×844 | BeforeAfter | Mobile: MobileNav remains normal 480px (route-before-after has no effect on mobile — `@media(min-width:768px)` not active). | ⏳ PENDING |
| 5 | 1024×768 | BeforeAfter | Desktop: MobileNav hidden (`lg:hidden`). No override needed. Normal desktop layout. | ⏳ PENDING |

## Git State

| Check | Status |
|---|---|
| Files staged | NO ✅ |
| Committed | NO ✅ |
| Pushed | NO ✅ |
| New dirty file from Batch F1 | `src/index.css` |

## Exact Change Summary

| Item | File | Change | Lines |
|---|---|---|---|
| F1 | `src/index.css` | Added Batch F1 CSS block — `body.route-before-after nav[aria-label="Main navigation"].depth-bottom-bar { max-width: none; }` at `@media (min-width: 768px)` | +7 lines |

---

## Final Post-Compliance Verdict

**POST-COMPLIANCE PASSED — RWD BATCH F1 READY FOR GROUPED COMMIT LATER**
