# HERO SCORE DELTA + ALIGNMENT + REAL SUBSCORE GAINS — 2026-07-10

> Pareto implementation. Frontend/display only — **no Edge Function change, no migration, no deploy needed.**

---

## Phase A — Recovered evidence & root causes (within 15-20 min budget)

**Previous alignment fix RECOVERED — and found intact where it lives:**
- `2ea7b4c8` (2026-06-24) — container ratio = `Math.min(beforeRatio, afterRatio)` + identical `objectPosition` on both layers → pixel-perfect alignment in `BeforeAfterSlider`.
- `e7024e52` — `objectPosition 'center 15%'` restored (safe because the Math.min container guarantees zero vertical overflow).
- `526494d0` — after-image as ground truth + dynamic ShowcaseCard ratio… **reverted by `7fd7c72f`** ("restore hardcoded 3/4"), because the hero's RWD system (dvh-clamp card sizing, batches F5/F6) needs a stable card aspect.

**Root cause of the remaining misalignment:** only `ShowcaseCard` (hero carousel) regressed — hardcoded `3/4` frame + `object-cover` with **no ratio reconciliation**: when before/after natural ratios differ (master-canvas/outpainted afters), each image crops differently → subject drift at the split line. `FinalResult`, `History`, `BeforeAfter` page and `OverviewTab` all use the shared `BeforeAfterSlider`, which still carries the full fix — those surfaces were already honest.

**Root cause of fake subscore gains:** `ShowcaseManagement.tsx:114` computed every criterion's gain as `subscoreAfter − GLOBAL beforeScore` — one shared baseline → all 4 gains cluster around the same value (the "+2.4 repeated" symptom). The Edge Function `admin-import-showcase` just passes `criteria` through — client-side fix suffices.

**Data availability:** variants' 16 subscores exist in `history.quantum_scores.variants`. The ORIGINAL's 16 subscores were produced at analysis time (`initialQuantumScores`) but **never persisted** — only 4 per-category aggregates (`score_preservation/theme/aesthetic/technical`) + global `score_original` reach the DB. No outpainting placement metadata is persisted anywhere (grep hits are prompt-engineering text).

## Files changed (11 + report)

| File | Change |
|---|---|
| `src/components/HeroSection.tsx` | `BENEFITS` array + 4-bullet `<ul>` removed → `<ScoreDeltaCapsule example={currentExample} />`; carousel now feeds `onExampleChange` |
| `src/components/landing/ScoreDeltaCapsule.tsx` | **NEW** — the capsule (below) |
| `src/components/HeroShowcaseCarousel.tsx` | optional `onExampleChange` prop; effect fires once per slide change |
| `src/components/showcase/ShowcaseCard.tsx` | honest inner alignment box (below) |
| `src/components/admin/ShowcaseManagement.tsx` | real per-criterion deltas (below) |
| `src/hooks/useEnhancementGeneration.ts` | persists `quantum_scores.original` (16 original subscores) alongside `variants` — additive JSONB key, History display reads `.variants` explicitly so unaffected |
| `src/lib/translations/{fr,en,de,es,it,pt}.ts` | +`hero.scoreCaption` ×6 |

## Score Delta Capsule (Phase B)

- `AI SCORE` letterspaced label · `6.8 → 9.2` (before muted 20px serif, after 30px serif ink, tabular-nums) · raspberry `+2.4` chip · caption `Analyse 16 points · chaque photo` (i18n ×6).
- **Data = real showcase values** (`beforeScore/afterScore/totalGain` from `heroShowcaseData` / `hero_showcase_examples`) — **synced live with the carousel slide** via `onExampleChange`; mock example #1 covers first paint. Nothing invented, no hardcoded gains.
- Count-up: after-score climbs from before-score (600ms ease-out cubic, rAF), once per slide change; gain chip follows. `prefers-reduced-motion` → fully static.
- **Desktop-only (`hidden lg:block`)** — exactly the footprint of the block it replaces; mobile hero untouched (zero regression by construction).
- `hero.benefit1..4` i18n keys left in place (orphaned) to minimize i18n churn; removable in a later hygiene pass.

## Liquid Glass usage scope

`LiquidGlassPanel preset="card"` (radius tightened to 20px via `--lg-radius`) used by **ScoreDeltaCapsule ONLY** — verified: sole importer repo-wide. This is the approved first production surface; no other rollout.

## Alignment strategy (Phase C)

- **FinalResult / History / BeforeAfter page:** already correct via shared `BeforeAfterSlider` (recovered fix verified in place — `Math.min` ratio container, identical `objectPosition 'center 15%'`, documented invariant). **No change needed.**
- **ShowcaseCard (hero carousel):** outer **3/4 frame kept** (RWD ground truth — re-revert of `7fd7c72f` avoided). Inside it, a new inner comparison box:
  - both natural ratios measured (`useImageNaturalRatio`);
  - ratios equal (≤2% delta — all curated pairs): inner box = full frame → **pixel-identical to today's render**;
  - ratios differ (master-canvas/outpainted afters): inner box letterboxes to the most-portrait of the two ratios, centered on a neutral `#101014` field — both images fill it exactly, `'center 15%'` anchors identically → the BeforeAfterSlider invariant, honest neutral bars instead of a misaligned crop. **No stretching, no distortion, no meaningful-canvas cropping.**
  - split %, split line and handle now computed/rendered inside the inner box (line matches clip exactly); drag still works from the whole card surface; badges/pills/criteria overlay untouched on the outer frame.
- **Outpainting/master canvas behavior & limitation:** no placement/bounds metadata is persisted, so the before cannot be re-projected into the after's canvas coordinates; the shared-most-portrait-ratio letterbox is the best honest fallback (both subjects anchored at the same top band). If placement metadata is ever persisted, the inner box can upgrade to true re-projection without touching the outer layout.

## Real top-4 subscore gains (Phase D)

`deriveShowcaseCriteria` now computes, per criterion: `delta = afterSubscore − baseline`, with baseline precedence:
1. **Exact:** `quantum_scores.original[cat].subScores[sub]` — available for all enhancements generated from now on (persisted by `useEnhancementGeneration`);
2. **Honest fallback (older records):** the original's per-category aggregate from history columns (`score_preservation/theme/aesthetic/technical`, now fetched in the import query);
3. Last resort: global `score_original` (previous behavior).

Positive deltas only, sorted desc, top 4 — matching existing UX (`gainPts <= 0 continue` + `.slice(0,4)` preserved; fewer than 4 positives → fewer chips render, `ShowcaseCriteriaRow` already handles short arrays). Canonical labels/icons from `CRITERION_META` unchanged; curated static examples untouched (their `criteria` are stored literals). Variant selection unchanged (`sourceVariantIndex`). **Scoring algorithm untouched — display/import mapping only.**

## Verification (Phase E)

| Check | Result |
|---|---|
| `tsc --noEmit` | ✅ zero errors |
| `vite build` | ✅ 13.0 s (pre-existing chunk warning only) |
| `object-cover` classification | BeforeAfterSlider ×2 + ShowcaseCard ×2 — all inside ratio-reconciled boxes with identical objectPosition (the proven invariant); zero unreconciled usages |
| Hardcoded `2.4` in showcase/hero files | ✅ none |
| Capsule data source | ✅ real `heroShowcaseData` values, carousel-synced, mock-first-paint documented |
| `LiquidGlassPanel` importers | ✅ ScoreDeltaCapsule only |
| i18n coverage test | ✅ 20/20 passed (scoreCaption ×6 consistent) |
| BeforeAfterSlider unit test | ⚠️ fails to RUN on a pre-existing env issue (`@testing-library/dom` module missing — resolution error, file untouched by this mission) |
| Forbidden zones | ✅ no Stripe/Supabase-migration/payment/auth/legal/AI-prompt/scoring changes; `admin-import-showcase` Edge Function untouched |
| Staging | ✅ explicit files only; pre-existing dirty files untouched |

**Deploy needed: NO.** All changes are frontend; the next push's CI edge-function redeploy is a content no-op.

## Manual QA checklist (post-deploy)
1. Hero desktop: capsule replaces bullets, numbers match the visible slide and re-animate on slide change. 2. Mobile hero: unchanged. 3. Hero carousel with a differing-ratio pair: letterboxed, subjects aligned at split. 4. Final result + History comparisons: unchanged (already aligned). 5. Admin: import a fresh enhancement → 4 distinct real gains; import an old record → distinct per-category-baseline gains (approximate but honest — limitation documented above).

## Remaining risks
- Old-record fallback gains are per-category approximations (original per-criterion scores don't exist in DB) — exact for all new enhancements.
- Letterbox appears on the hero only for differing-ratio imports; if the neutral field ever feels off against the porcelain card, tint is a one-line change.
- `hero.benefit1..4` keys now orphaned (intentional, minimal churn).

HERO SCORE DELTA + ALIGNMENT FIX COMPLETE — READY FOR LAUNCH QA
