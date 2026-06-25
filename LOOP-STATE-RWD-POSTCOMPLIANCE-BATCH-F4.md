# LOOP-STATE-RWD-POSTCOMPLIANCE-BATCH-F4 — RWD Batch F4 Post-Compliance

**Date:** 2026-06-25 | **Status:** PASSED ✅

---

## F3 Interpretation Correction

F3 concluded that F1/F2 were live with no proven remaining issues. This was incorrect in interpretation: the user confirmed via `goal.JPG` and the existing viewport screenshots that F2's `clamp(350px,45dvh,520px)` was not sufficient — the homepage remained "trop compact" (too compact) at 1366×768, 1440×900, and 1920×1080 viewports even after F2 deployed.

**Screenshots treated as post-fix evidence:**
- `visuals/Capture1440x900.JPG` — confirmed current live state at 1440×900 (50% DevTools zoom), showing top-bunched hero content and small comparison image
- `visuals/1366x768.JPG`, `visuals/1440x900.JPG`, `visuals/1920x1080.JPG` — all treated as representative of post-F2 state (same issue persists)

---

## Reference: `goal.JPG`

The reference design (`./goal.JPG`, logged-in state) demonstrates:
- Comparison image + metrics card below fills ~75% of the viewport height on the right column
- Left text content is prominent, not cramped
- Trust bar appears at the very bottom of the first screen
- The spatial distribution "occupies space intelligently" (user: "ça occupe mieux l'espace intelligemment")

Key measurement from `goal.JPG` (approx. 1366×720px viewport):
- Right column (comparison + metrics card): ~450px of ~600px content area = 75%

---

## Root Cause Audit — Why F2 Was Insufficient

### F2 Change That Failed to Help
`lg:h-[clamp(350px,45dvh,520px)]` in HeroComparison.tsx

| Viewport | 45dvh | Clamped to | Previous (F1 state) | Delta |
|---|---|---|---|---|
| 1366×768 | 346px | **350px (min hit)** | 350px | **+0px — NO CHANGE** |
| 1440×900 | 405px | 405px | 350px | +55px (marginal) |
| 1920×1080 | 486px | 486px | 350px | +136px |

**At 1366×768 (the most common laptop viewport), F2's clamp hit the 350px minimum — the comparison image did not grow at all.**

At 1440×900 and 1920×1080, the +55/+136px increase was insufficient to fill the viewport meaningfully:
- 1440×900: 405px comparison in 828px hero = 49% fill (goal.JPG target: ~75%)
- 1920×1080: 486px in 1008px hero = 48% fill

### `content-center` Impact Analysis

`lg:content-center` (applied in F2) centers the grid row block in the container. At 1366×768:
- Right column: 350px image + 80px pills = 430px
- Inner container: 635px  
- Centering: (635-430)/2 = 102px each side

The centering DID shift content down ~102px — but visually, the hero still felt sparse because the comparison image was too small to fill the space. Centering empty space doesn't create visual density.

---

## F4 Fix

### Change

**File:** `src/components/HeroComparison.tsx:145`

```
Before: lg:h-[clamp(350px,45dvh,520px)]
After:  lg:h-[clamp(350px,70dvh,700px)]
```

### Effect at Each Viewport

| Viewport | Before (F2) | After (F4) | Delta | % of hero height |
|---|---|---|---|---|
| 1366×768 | 350px (min hit) | **538px** | +188px (+54%) | 77% of 696px hero |
| 1440×900 | 405px | **630px** | +225px (+56%) | 76% of 828px hero |
| 1920×1080 | 486px | **700px** (capped) | +214px (+44%) | 69% of 1008px hero |

With `content-center` (from F2) still active:
- 1366×768: right col = 618px in 635px → centering: 8px (essentially full-height fill)
- 1440×900: right col = 710px in 765px → centering: 27px each side
- 1920×1080: right col = 780px in 942px → centering: 81px each side

The comparison image now fills the viewport proportionally to the reference design.

### Why 70dvh/700px

Goal.JPG shows the right column occupying ~75% of viewport height (comparison + metrics card). Since our design has category pills ABOVE (not below) the comparison, the comparison itself must be taller to achieve similar visual density.

70dvh gives:
- 1366×768: 77% hero fill ✓ (matches goal reference)
- 1440×900: 76% hero fill ✓
- 1920×1080: 69% hero fill ✓ (capped at 700px — prevents excessive scale)

---

## Files Modified

| File | Change |
|---|---|
| `src/components/HeroComparison.tsx:145` | `clamp(350px,45dvh,520px)` → `clamp(350px,70dvh,700px)` |

Only 1 file. No forbidden files touched.

---

## Diff Verification

| Check | Result |
|---|---|
| Files newly modified by F4 | `src/components/HeroComparison.tsx` only ✅ |
| Lines changed | +1/-1 ✅ |
| Forbidden files | NONE ✅ |
| Staged files | NONE ✅ |

---

## TypeScript Result

| Command | Result |
|---|---|
| `node_modules/.bin/tsc --noEmit` | ✅ Exit 0 — zero errors |

---

## Vite Build Result

| Command | Result |
|---|---|
| `node_modules/.bin/vite build` | ✅ `✓ built in 11.78s` |
| Chunk size warning | Pre-existing — unrelated to F4 |

---

## Scope Boundary Confirmation

| File | Status |
|---|---|
| `src/components/HeroComparison.tsx` | MODIFIED (line 145 only) ✅ |
| `src/components/HeroSection.tsx` | NOT TOUCHED (F2 `lg:content-center` preserved) ✅ |
| `src/pages/Index.tsx` | NOT TOUCHED ✅ |
| `src/index.css` | NOT TOUCHED (F1 dirty, preserved) ✅ |
| `src/components/EnhancementFlow.tsx` | NOT TOUCHED ✅ |
| Backend / scoring / memory | NOT TOUCHED ✅ |

---

## Manual Visual Validation — PENDING

| # | Viewport | Expected post-F4 | Status |
|---|---|---|---|
| 1 | 1366×768 | Comparison image 538px — fills 77% of hero height. No top-bunching. Matches goal.JPG spatial density. | ⏳ |
| 2 | 1440×900 | Comparison 630px — fills 76% of hero. Right column large and prominent. | ⏳ |
| 3 | 1920×1080 | Comparison 700px (capped) — fills 69% of hero. Excellent visual weight. | ⏳ |
| 4 | 1024×768 | Comparison 538px — fills 77% of 696px hero. Category pills still visible above. | ⏳ |
| 5 | 375×812 | Mobile: h-[220px] unchanged (lg: scoped). Layout unaffected. | ⏳ |
| 6 | 768×1024 | Tablet: `sm:h-[270px]` (no lg: active below 1024px). Layout unaffected. | ⏳ |

---

## Git State

| Check | Status |
|---|---|
| Files staged | NO ✅ |
| Committed | NO ✅ |
| Pushed | NO ✅ |
| New dirty file from F4 | `src/components/HeroComparison.tsx` |

---

## Final Verdict

**POST-COMPLIANCE PASSED — RWD BATCH F4 READY FOR GROUPED COMMIT LATER**
