# LOOP-STATE-RWD-POSTCOMPLIANCE-BATCH-F8 — RWD Batch F8 Post-Compliance

**Date:** 2026-06-25 | **Status:** PASSED ✅

---

## 1. Objective

Revert all homepage hero composition changes introduced by F5/F6/F7b that were collectively deemed "trop larges" at the laptop baseline. Keep ONLY the App.tsx tablet `md:` phone-frame removal fix from F5.

---

## 2. Changes Reverted vs Committed State (`e61aa0c8` F7b HEAD)

| File | Reverted From (F5/F6/F7b) | Restored To (pre-F5 baseline) |
|---|---|---|
| `HeroShowcaseCarousel.tsx:125` | `min-[1440px]:max-w-[clamp(300px,45dvh,500px)] min-[1800px]:max-w-[clamp(380px,48dvh,520px)] mx-auto` | `xl:max-w-[315px] 2xl:max-w-[330px] mx-auto lg:mx-0` |
| `HeroShowcaseCarousel.tsx:222` | same clamp sequence, `mx-auto` only | `xl:max-w-[315px] 2xl:max-w-[330px] mx-auto lg:mx-0` |
| `HeroSection.tsx:30` | `lg:items-center` (F6) | `lg:items-start` |
| `HeroSection.tsx:107` | missing `lg:pl-14` (F6) | `lg:pl-14` restored |
| `TrustStrip.tsx:14` | `lg:pl-20 lg:pr-14 min-[1440px]:pl-[clamp(...)] min-[1440px]:pr-[clamp(...)]` (F6) | `px-10 xl:px-16` |

---

## 3. What Is Preserved (NOT reverted)

| File | Change Kept | Batch | Reason |
|---|---|---|---|
| `src/App.tsx:141` | `md:max-w-none md:rounded-none md:shadow-none md:overflow-visible` | F5 | Tablet phone-frame removal — user-approved ✅ |

---

## 4. Exact Diff

### HeroSection.tsx
```diff
- 'lg:min-h-0 lg:flex-1 lg:grid lg:grid-cols-[48fr_52fr] lg:items-center lg:content-center',
+ 'lg:min-h-0 lg:flex-1 lg:grid lg:grid-cols-[48fr_52fr] lg:items-start lg:content-center',

- className={`order-2 relative z-10 w-full lg:col-start-2 lg:row-start-1 lg:mt-0 mt-[10px] ${STAGGER}`}
+ className={`order-2 relative z-10 w-full lg:col-start-2 lg:row-start-1 lg:mt-0 lg:pl-14 mt-[10px] ${STAGGER}`}
```

### HeroShowcaseCarousel.tsx
```diff
- <div className="relative w-full max-w-[245px] sm:max-w-[285px] lg:max-w-[300px] min-[1440px]:max-w-[clamp(300px,45dvh,500px)] min-[1800px]:max-w-[clamp(380px,48dvh,520px)] mx-auto" data-showcase-carousel>
+ <div className="relative w-full max-w-[245px] sm:max-w-[285px] lg:max-w-[300px] xl:max-w-[315px] 2xl:max-w-[330px] mx-auto lg:mx-0" data-showcase-carousel>

- <p className="... lg:max-w-[300px] min-[1440px]:max-w-[clamp(300px,45dvh,500px)] min-[1800px]:max-w-[clamp(380px,48dvh,520px)] mx-auto">
+ <p className="... lg:max-w-[300px] xl:max-w-[315px] 2xl:max-w-[330px] mx-auto lg:mx-0">
```

### TrustStrip.tsx
```diff
- <div className="hidden lg:flex items-center justify-center pt-0 pb-6 lg:pl-20 lg:pr-14 min-[1440px]:pl-[clamp(5rem,6.5vw,10rem)] min-[1440px]:pr-[clamp(3.5rem,4vw,7rem)]">
+ <div className="hidden lg:flex items-center justify-center pt-0 pb-6 px-10 xl:px-16">
```

---

## 5. Final Responsive Progression (after F8 revert)

| Breakpoint | Range | Card max-width | Notes |
|---|---|---|---|
| default | 0–639px | 245px | mobile |
| `sm:` | 640–1023px | 285px | tablet/phablet |
| `lg:` | 1024–1279px | 300px | laptop baseline (goal.jpg reference) |
| `xl:` | 1280–1535px | 315px | large laptop |
| `2xl:` | 1536px+ | 330px | wide monitor |

---

## 6. Scope Boundary Confirmation

| File | Status |
|---|---|
| `src/components/HeroShowcaseCarousel.tsx` | MODIFIED (lines 125, 222) ✅ |
| `src/components/HeroSection.tsx` | MODIFIED (lines 30, 107) ✅ |
| `src/components/landing/TrustStrip.tsx` | MODIFIED (line 14) ✅ |
| `src/App.tsx` | NOT TOUCHED (md: fix preserved) ✅ |
| `src/components/HeroComparison.tsx` | NOT TOUCHED ✅ |
| `src/pages/Index.tsx` | NOT TOUCHED ✅ |
| `src/index.css` | NOT TOUCHED ✅ |
| All backend / scoring files | NOT TOUCHED ✅ |

---

## 7. TypeScript Result

| Command | Result |
|---|---|
| `node_modules/.bin/tsc --noEmit` | ✅ TSC_EXIT:0 — zero errors |

---

## 8. Vite Build Result

| Command | Result |
|---|---|
| `node_modules/.bin/vite build` | ✅ `✓ built in 25.99s` |
| Chunk size warning | Pre-existing — unrelated to F8 |

---

## 9. Git State

| Check | Status |
|---|---|
| Files staged | NO ✅ |
| Committed | NO ✅ |
| Pushed | NO ✅ |
| Dirty F8 files | `HeroSection.tsx`, `HeroShowcaseCarousel.tsx`, `TrustStrip.tsx` |

---

## 10. Manual Visual Validation — PENDING (after grouped commit + deploy)

Validate at https://glowrate.io after deploy (~2-3 min).

| # | Viewport | Expected |
|---|---|---|
| 1 | 1024×768 | 300px card — matches goal.jpg laptop baseline |
| 2 | 1280×720 | 315px card — gentle step up |
| 3 | 1366×768 | 315px card |
| 4 | 1920×1080 | 330px card |
| 5 | 375×812 | Mobile 245px unchanged |
| 6 | 768×1024 | Tablet — no phone-frame (App.tsx md: fix active) |

---

## Final Verdict

**POST-COMPLIANCE PASSED — RWD BATCH F8 READY FOR COMMIT**
