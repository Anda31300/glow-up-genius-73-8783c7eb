# LIQUID GLASS WOW CALIBRATION — 2026-07-11

> Reference-video calibration: stronger optical distortion, visible rim, motion (draggable dialogs + rail slide), and background contrast so the glass has something to bend.

## Phase A — diagnosis

**Production was already on TRUE refraction, not fallback** (runtime-verified `backdrop-filter: url(#lg-filter-…)` on capsule, criteria panel, DialogContent). The effect looked unlike the reference because:
1. **Presets were deliberately conservative** — scale −55/−70, chroma 2–4 (the "premium subtle / zero rainbow" tier), while the reference look lives around the library's showy zone (≈ −110/6).
2. **Static surfaces** — refraction reads mostly in motion; nothing moved.
3. **Flat porcelain background** — the capsule refracted a near-uniform white field: mathematically active, visually invisible.
4. **Mobile/touch is CSS-gated by design** (`pointer: fine`) — phones can never show the JS effect as-is. **Unchanged this mission** (explicitly stated limitation; changing it needs a measured perf decision).
5. No clipping/reduced-motion issue found — gates behaved correctly.

## Changes

### Presets (`useLiquidGlass.ts`)
Existing `subtle/card/panel/modal` untouched. New reference-calibrated tiers:
- `showcaseWow` — scale −110, chroma 6, blur 10, sat 1.4
- `modalWow` — scale −95, chroma 5, blur 14, sat 1.4
- `draggableGlass` — scale −115, chroma 6, blur 14, sat 1.4

### Hero (Phase C + F)
- **Subscore panel** → `showcaseWow` (sits over the photo = the surface where curved refraction is most visible; readability held by interior blur 10 + 0.52→0.66 tint).
- **AI Score capsule** → `showcaseWow`, and a new **`.lg-glow-field`** contrast layer behind it (soft raspberry/coral/white radial glows, `aria-hidden`, extends past the capsule) — the glass finally has brand-colored light to bend. Visible halo + refraction in QA screenshots.
- Rear sheets, image frame, crop, slider, fold: untouched.

### Draggable dialogs (Phase D)
- New `src/hooks/useDraggableDialog.ts` — pointer-fine only, drag by top 56px strip, interactive elements excluded, viewport-clamped (24px margin), pointer-capture (no accidental clicks), position auto-resets on reopen (Radix unmounts), focus trap/a11y/z-index untouched (transform-only = zero refraction cost while moving).
- `DialogContent` gains **opt-in** `draggableGlass` prop (default false; custom name avoids the HTML `draggable` attr). When set: `draggableGlass` preset + drag behavior + grab-pill affordance (`.lg-draggable::before`) + deeper shadow while dragging (`.lg-dragging`).
- Standard dialogs upgraded `modal` → `modalWow` (still readable, tint unchanged).
- **Opted in:** `FeedbackDialog` (report/feedback utility) and `CharacterLockIntroDialog` (informational). **Explicitly NOT draggable:** CookieBanner (GDPR), ImageViewer/BeforeAfterSlider (fullscreen), Profile/account, all AlertDialogs (destructive/legal), payment/auth.

### Right rail (Phase E)
`SidebarNav` (desktop-only, fixed right, hover-expands 56→224px) is **full-height ≈ 850px → JS refraction forbidden (>800px rule)**. Its near-opaque `bg-background/98` became **`.lg-rail`** CSS liquid glass (0.62→0.78 tint, blur 20 sat 1.3, inset edge light, left glow shadow) — the hover slide/expansion is the motion that reveals the material. Mobile untouched (rail is `hidden lg:flex`). No separate right drawer exists beyond this rail + MobileNav settings hub; a future drawer could take `modalWow` if bounded.

## QA

| Check | Result |
|---|---|
| `tsc --noEmit` / `vite build` | ✅ / ✅ 19.5s |
| `vitest run` | **152/152 tests pass**; 7 suites fail to LOAD locally on `Cannot find module '@testing-library/dom'` — pre-existing LOCAL node_modules drift (package present in lockfile; CI installs it). The CI `CSS.supports` crash remains fixed (vendor guard `2b655fa5`). |
| Refraction runtime check | ✅ capsule + criteria `url(#lg-filter-…)`, dialog `url(#lg-filter-3) blur(14) saturate(1.4)` |
| Hero visuals | ✅ glow field visible behind capsule, refraction over it; criteria panel distorts the photo at its rim; gains readable; no layout shift |
| Frame stability | ✅ image covers frame, no void, no fold jump (logic untouched) |
| Console | ✅ zero errors |
| JS instances | **2 idle homepage / 3 max with one dialog open** — no nesting, no >800px JS surface |
| Safety | ✅ no Edge Functions / migrations / AI / scoring / prompts / payment / auth / legal / admin blur-watermark / brand tokens |

## Remaining limitations
- **Mobile/touch cannot show the reference effect** — JS refraction is desktop pointer-fine only (deliberate perf gate, unchanged). Phones get the frosted CSS fallbacks.
- Safari/Firefox: vendor auto-fallback to frosted blur (no SVG backdrop refraction in those engines — platform limit, not a bug).
- Chroma is at 5–6 on wow tiers; if any surface reads rainbow/gaming to the user's eye, the first dial to lower is chroma (one number per preset).
- Drag QA was mechanical (hook logic + affordance classes); FeedbackDialog requires auth to open — one manual drag check recommended.

LIQUID GLASS WOW CALIBRATION COMPLETE — READY FOR USER VISUAL APPROVAL
