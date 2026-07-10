# TRUE LIQUID GLASS CORRECTIVE PASS — 2026-07-10

> Corrective to `4c06f343` (too CSS-conservative). Real SVG refraction now runs on the high-value bounded surfaces, runtime-verified in Chromium.

## Skill check
`liquid-glass` skill loaded (SKILL.md content active in session since Phase 1; files verified: `~/.claude/skills/liquid-glass/SKILL.md`, `src/lib/vendor/liquid-glass.js`, `src/hooks/useLiquidGlass.ts`, `src/components/ui/liquid-glass-panel.tsx`).

## Why the previous pass looked unchanged
1. **Zero new JS instances by design** — everything was backdrop-blur CSS, i.e. exactly the "cheap blur" the request excluded.
2. **Tints too opaque** (criteria 0.90–0.96 white, dialogs 0.90–0.97) — visually indistinguishable from solid surfaces.
3. Two real technical traps found while fixing:
   - **React inline-style clobbering**: the criteria overlay's `backdropFilter` lived in the React `style` prop — every re-render (split drag, fold) would have overwritten the vendor's inline `backdrop-filter: url(#lg-…)`. Fixed by moving the base filter into a CSS class (`.showcase-criteria-glass`); the vendor's inline style now wins and survives re-renders.
   - **Radix presence timing**: Dialog/Popover content nodes mount only on open — a plain `useRef` was null when the hook's effect ran, so refraction never initialized (verified live: dialog had no `url()` filter). Fixed by extending `useLiquidGlass` to accept a **state-held element** (`useState` + callback ref) so the effect re-runs when the node appears; destroy runs when it disappears.

## True JS refraction surfaces (runtime-verified `url(#lg-filter-…)` in computed style)

| Surface | Preset / tuning | Verified |
|---|---|---|
| Hero Score Delta Capsule | `card` (existing) | ✅ |
| **Hero subscore panel** (4 gains) | `card` + `{scale:-55, chroma:3, blur:8}`; tint lowered to 0.80→0.90 so the photo reads through and the rim shows; labels stay legible via interior blur | ✅ `url(#lg-filter-2)` |
| **DialogContent** (shared) | `modal` (scale -70, chroma 4, blur 9, sat 1.4); `.lg-dialog` base lightened 0.84→0.92 | ✅ `url(#lg-filter-3)` when open |
| **AlertDialogContent** (shared) | `modal` + `{scale:-45, chroma:2, blur:8}` — rim-only over the near-opaque 0.97 tint (destructive/legal readability absolute) | applied via same mechanism |
| **PopoverContent** (shared) | `card` | applied via same mechanism |

## Kept CSS-only (with reason)
- **Tooltip** — mounts/unmounts on every hover; vendor init is O(w×h) canvas work per mount → churn. Keeps `.lg-popover` frost.
- **Rear hero sheets** — decorative + transform-animated; per mission "CSS-only acceptable". Upgraded further: diagonal specular streak layered over the raspberry/coral token gradients — reads as lit glass panes.
- **`.glass-card` fleet** — repeated/list surfaces (explicitly excluded from JS); keeps the upgraded V41 material values.
- **Sheet/Drawer** — full-screen, > 800px: deferred (unchanged).
- **Fold planes** — moving carousel surfaces: never JS-glassed (explicit rule).

## Instance budget
- Homepage idle: **2** JS instances (capsule + criteria panel) — runtime-counted 2 SVG filters.
- With one dialog/popover open: **3** max simultaneous.
- No nesting, no surface > 800px/side, no per-list-item instances.
- All instances desktop pointer-fine only (hook gating unchanged); mobile + Safari/Firefox get the frosted fallbacks.

## Files changed (7 + report)
`src/hooks/useLiquidGlass.ts` (state-element support), `src/index.css` (`.showcase-criteria-glass` base + `.lg-dialog` lightened), `src/components/showcase/ShowcaseCard.tsx` (true glass on criteria overlay), `src/components/ui/dialog.tsx` / `alert-dialog.tsx` / `popover.tsx` (refraction via state-held refs), `src/components/HeroShowcaseCarousel.tsx` (sheet specular streaks).

## Visual QA (Chromium, production preview, live DB data)
- Criteria panel: photo visible through the glass, rim present, 4 real gains readable ✅
- Dialog (GDPR settings opened): living glass — hero content reads through the translucent surface, text crisp, overlay/focus/z-index intact, no click-through ✅
- Image frame: still covers (no void), no fold size jump, split aligned, capsule synced (4.2→7.5 +3.3) ✅
- Console: zero errors across all runs ✅
- `tsc --noEmit` + `vite build` ✅
- Safety: zero Edge Function / admin blur-watermark / AI / scoring / payment / migration / token changes ✅

## Deferred
Sheet/Drawer, nav bars, /plans pricing cards, per-popup fine-tuning (all inherit the shared treatment), draggable dialogs.

## Risks
- AlertDialog/Popover refraction verified by mechanism (same code path as Dialog) but not opened in this QA run — one manual glance recommended.
- If any specific dialog's backdrop makes text swim, raise that dialog's tint via className override (mechanism preserved by `cn` merge order).

TRUE LIQUID GLASS CORRECTIVE PASS COMPLETE — READY FOR REAL WOW CHECK
