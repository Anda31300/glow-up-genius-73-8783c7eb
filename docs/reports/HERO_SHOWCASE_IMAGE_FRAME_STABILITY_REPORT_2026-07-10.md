# HERO SHOWCASE IMAGE FRAME STABILITY — 2026-07-10

> Tiny visual fix, single file. No Edge Function / AI / scoring / admin / payment code touched.

## Root causes

1. **Black void (idle)** — the previous alignment fix letterboxed the comparison: when before/after natural ratios differ, both layers rendered inside an inner box at the shared most-portrait ratio, **contained** (fit-inside) within the 3/4 frame. The published DB pair is landscape-ish (~1.31) → inner box 380×290 inside a 380×507 frame → huge neutral bars, tiny photo.
2. **Size jump during page-turn** — the fold planes in `HeroShowcaseCarousel` render their image halves as **full-frame `object-cover`** (no letterbox, unchanged code). Idle showed the letterboxed small image; the fold showed the full-bleed large image → sudden zoom during every transition.

## Fix (chosen visual compromise)

`src/components/showcase/ShowcaseCard.tsx` only — the inner shared-ratio box now **COVERS** the 3/4 frame instead of being contained by it:
- Both layers still render inside ONE box at the shared most-portrait ratio with identical `object-cover` + `'center 15%'` → **before/after alignment logic is unchanged** (the two layers can never drift against each other).
- That box now fills the frame and its overflow is cropped: wider-than-frame pairs fill the height and crop the sides symmetrically; taller-than-frame pairs fill the width and bias the crop toward the top (`top:15%; translateY(-15%)` — same anchor as the fold animation's `center 15%`).
- Same-ratio pairs (curated examples): inner box = exact frame, pixel-identical render, as before.
- Letterbox background + flex centering removed. Outer 3/4 frame, badges, pills, criteria row, split/handle, fallback behavior: untouched. Fold animation untouched — it now visually matches idle because idle is full-bleed again.

**Alignment impact:** internal before↔after registration is exactly as strong as before (shared box). What changes is what's *visible*: the outpainted extra canvas at the edges is cropped instead of shown with bars. A small honest crop over a black void — per the launch design direction.

## Verification

| Check | Result |
|---|---|
| `tsc --noEmit` / `vite build` | ✅ / ✅ 14.1 s |
| Idle (Playwright, preview build, real published DB pair) | ✅ inner box 666×507 covers the 380×507 frame — photo fills the card, zero void |
| Split alignment | ✅ face halves register at the split line on both live DB slides |
| Page-turn stability | ✅ consecutive slides render at identical full-bleed framing — no zoom/size/layout jump |
| Capsule sync | ✅ follows each slide (5.1→7.3 +2.2, then 4.2→7.5 +3.3) |
| Console | ✅ zero errors |
| Untouched zones | ✅ only ShowcaseCard.tsx changed; no admin/blur/watermark, Edge Function, AI/scoring/prompt, or unrelated files |

Bonus observed during QA: the two freshly re-imported/published DB examples show **distinct per-slide criteria gains** (+3.5/+3/+3/+3 and +4.5/+4/+4/+4) — the fake repeated "+2.4" pattern is gone from live data.

## Remaining limitation

Without persisted outpainting placement metadata, the crop discards the outpainted margins of the after image in the hero card (they remain fully visible in the FinalResult/History sliders, which keep their own honest dynamic-ratio behavior). True re-projection of the before into the master-canvas coordinates would require storing placement bounds at generation time — out of scope for launch.

HERO SHOWCASE IMAGE FRAME STABILITY COMPLETE — LAUNCH VISUAL QA READY
