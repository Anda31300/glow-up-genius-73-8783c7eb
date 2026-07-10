# LIQUID GLASS VISUAL POLISH — 2026-07-10

> Wow rollout, launch-safe. CSS-first strategy: **zero new JS refraction instances** — the hero capsule remains the only `LiquidGlassPanel` in production.

## Surface audit summary (Phase A, ≤15 min)

| Surface | Class | Decision |
|---|---|---|
| Hero subscore panel (criteria overlay) | animated carousel layer | **B — CSS-only glass** (skill rule: no JS/heavy blur on re-rendering carousel items; also lives inside overflow-hidden + transform) |
| Rear stacked sheets | decorative, behind card | **B — CSS-only brand-tinted glass** |
| `Dialog` (shared primitive) | functional popups (settings, upload, info, account) | **A — shared upgrade** `.lg-dialog` (readable-first) |
| `AlertDialog` (shared primitive) | destructive/legal confirmations | **A — shared upgrade** `.lg-dialog-subtle` (near-opaque) |
| `Popover` / `Tooltip` | small ephemeral surfaces | **A — shared upgrade** `.lg-popover` (prettier, more translucent) |
| `Sheet` / `Drawer` | full-screen panels | **D — deferred** (too large for glass per ~800px guidance; scroll/mobile risk) |
| `.glass-card` (app-wide) | existing normal glass | **A — CSS value upgrade in place** |
| Nav bars (`glass-top/bottom-bar`) | already V41-retinted | **D — deferred** (recent V41 work, don't churn) |
| Pricing cards / modals-draggable / big sections | — | **D — out of scope per mission rules** |

## Files changed (7 + report)

1. **`src/index.css`** (append-only + `.glass-card` value upgrade)
   - `.lg-dialog` — functional glass: porcelain/obsidian tint gradient 0.90→0.94, `blur(16px) saturate(1.25)`, lg edge ring + specular inset. Readability-first.
   - `.lg-dialog-subtle` — destructive/legal: 0.97 near-opaque, `blur(10px)`, whisper of glass only.
   - `.lg-popover` — small surfaces: 0.82→0.90 tint, `blur(14px) saturate(1.3)` — prettier because glanceable.
   - All three: theme-aware via existing `--lg-*` variables (light porcelain / dark obsidian automatically), `prefers-reduced-transparency` → opaque 0.98.
   - `.glass-card` (light+dark) upgraded to the V41 material language: gradient tint, `saturate(1.3)`, inset edge ring + stronger top highlight. Same opacity band and layout — value-only change, every existing usage upgrades at once.
2. **`src/components/ui/dialog.tsx`** — `bg-background` → `lg-dialog` on shared `DialogContent` (one token swap; a11y/focus/z-index/animations untouched).
3. **`src/components/ui/alert-dialog.tsx`** — `bg-background` → `lg-dialog-subtle`.
4. **`src/components/ui/popover.tsx`** + **`tooltip.tsx`** — `bg-popover` → `lg-popover`.
5. **`src/components/showcase/ShowcaseCard.tsx`** — criteria overlay upgraded: white 0.97 flat + blur(6) → porcelain gradient 0.90→0.96 + `blur(12px) saturate(1.35)` + luminous top edge + soft lift shadow. Labels/gains/raspberry accents, translateY animation, data flow: unchanged.
6. **`src/components/HeroShowcaseCarousel.tsx`** — rear sheets: legacy flat coral `rgba(255,110,97,…)` hardcodes → **token-based** raspberry/coral glass (`hsl(var(--primary)/…)` → `hsl(var(--accent)/…)` gradients at 0.10–0.30 alpha), `blur(8px) saturate(1.2)` frost, thin primary-tinted border, white inset top highlight, soft primary glow shadow. Geometry, rotations, fold transitions untouched.

## Transparency / intensity decisions
- Marketing/decorative (sheets, popovers, tooltips): most translucent.
- Functional dialogs (settings/upload/account): 0.90–0.94 — glassy but text-first.
- Destructive/legal/payment confirmations (AlertDialog): 0.97 — glass is a whisper.
- No chroma/rainbow anywhere — the JS prism exists only on the hero capsule (chroma 4).

## Performance budget
- **JS LiquidGlassPanel instances on homepage: 1** (hero capsule; verified at runtime — 1 `.lg-material`, 1 SVG filter). No nesting. No JS surface > 800px.
- Everything else CSS-only; carousel layers use CSS backdrop-filter at existing cost levels (blur 6→12 on one static-size overlay; sheets gain blur(8) on two decorative panes).

## Visual QA (Playwright, production preview build, live DB examples)

| Check | Result |
|---|---|
| Subscore panel premium glass, gains unchanged | ✅ (real distinct per-slide gains still shown) |
| Rear sheets = raspberry-tinted glass, on-palette, not neon/plastic | ✅ |
| Image fills frame, no black void | ✅ re-verified (inner box covers frame) |
| No page-turn size jump | ✅ (frame logic untouched this mission) |
| Split alignment | ✅ |
| Capsule sync (4.2 → 7.5 +3.3) | ✅ |
| Shared Dialog glass (GDPR cookie preferences opened) | ✅ readable, overlay+focus intact, no z-index/click-through issue |
| Console | ✅ zero errors |
| Mobile | carousel/dialog primitives shared — no layout change by construction (CSS values only); heavy JS still desktop-gated |
| Safety | ✅ zero Edge Function / Supabase / admin blur-watermark / AI / scoring / payment / token / logo changes |

## Deferred (and why)
- `Sheet`/`Drawer` full-screen panels — exceed sensible glass size, scroll+mobile QA needed.
- Nav bars — freshly V41-tinted, churn risk > gain.
- Per-popup fine-tuning (paywall, upload result…) — they inherit `.lg-dialog` now; dedicated pass only if a specific popup reads poorly.
- Draggable desktop dialogs — explicitly out of scope.

## Remaining risks
- Safari/Firefox render the CSS frost (no SVG refraction) — by design, verified fallback classes.
- Any bespoke popup that overrode `bg-*` via className keeps its override (cn merge order) — visually consistent audit of rare custom popups can be a later micro-pass.

HeroShowcase image frame stability from `7d2b4fa2` confirmed intact.

LIQUID GLASS VISUAL POLISH COMPLETE — READY FOR FINAL WOW CHECK
