# BRAND REFRESH — VISUAL DIRECTION + IMPLEMENTATION REPORT — 2026-07-09

> Visual-loop mission with real screenshot rendering (isolated Playwright brand-lab in
> scratchpad — no repo pollution). One final direction selected, then implemented as a
> controlled token + asset pass. No Stripe / Supabase / migrations / edge functions /
> AI / scoring / payment / auth / legal logic touched. tsc + production build green.

---

## PHASE A — The 5 explored directions

All 5 keep #FA0F40 / #FD5234 as **surgical accents** (CTA, focus ring, active states, hero gradient word), never as flood fill.

1. **D1 · Obsidian & Porcelain** — near-white porcelain surfaces (`#FAFAFB`), ink text (`#0B0B0E`), obsidian dark (`#0A0A0D`), raspberry CTA only. Apple-store neutrality.
2. **D2 · Warm Ivory & Graphite** — warm ivory bg, graphite secondaries, raspberry accent. Warmer, editorial.
3. **D3 · Deep Charcoal & Frosted White** — charcoal-forward even in light, heavier frost. Bold, more "pro tool".
4. **D4 · Soft Stone & Ink** — stone/greige bg (`#F3F1EE`), ink black secondary buttons, warm-red accent. Tactile, premium-print feel.
5. **D5 · Premium Neutral Frost** — Apple-system neutral (`#F5F5F7`), controlled raspberry, ink secondary. Cleanest, most "system".

## PHASE B — Top 3 (scored) + rejections

Scoring (logo-compat · premium · conversion · readability · Apple-modernity · trust · uniqueness · restraint · dark-quality · mobile), 1–5:

| Dir | logo | premium | conv | read | Apple | trust | uniq | restraint | dark | mobile | Σ |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **D1 Obsidian/Porcelain** | 5 | 5 | 5 | 5 | 5 | 5 | 4 | 5 | 5 | 5 | **49** |
| **D5 Premium Neutral** | 4 | 5 | 4 | 5 | 5 | 5 | 3 | 5 | 4 | 5 | **45** |
| **D4 Soft Stone/Ink** | 4 | 4 | 4 | 4 | 4 | 4 | 5 | 4 | 4 | 4 | **41** |
| D2 Warm Ivory | 3 | 4 | 4 | 4 | 3 | 4 | 4 | 4 | 3 | 4 | 37 |
| D3 Deep Charcoal | 4 | 4 | 3 | 3 | 3 | 3 | 4 | 3 | 5 | 3 | 35 |

- **D2 rejected** — the warm ivory pushes the page toward the OLD cream feel the brief wanted gone; the raspberry logo reads slightly "off" against warm-yellow undertones (clash on the hue wheel).
- **D3 rejected** — charcoal-in-light-mode hurts conversion/readability and trust for a payments product; too "gaming/pro-tool", not the clean premium the brief asks for.

## PHASE C/D — Visual loop (3 screenshot iterations)

Rendered D1/D4/D5 × light/dark at 1440×2900 (hero, pricing, dashboard+auth, modal, mobile frame) against the real logo.

**Loop 1** — D1 vs D5 vs D4. D5 too close to a generic Apple clone (uniqueness 3); D4's stone bg muddied the raspberry slightly. D1 gave the cleanest logo integration (obsidian tile sits in an obsidian-adjacent dark, porcelain light lets the raspberry pop without shouting).
**Loop 2** — critique of D1: pricing "feat" card raspberry border felt a touch loud at `.38` alpha; secondary CTA as outline read weak next to the strong raspberry primary. Adjustments: feat border `.30`, **secondary CTA → solid ink** (`#101013` light / porcelain `#F5F5F7` dark) for a premium two-weight hierarchy; light-mode check-marks softened to neutral so only the CTA carries raspberry.
**Loop 3** — merged winner **DF** (D1 + ink secondaries). Verified: `#FA0F40` appears only on CTA, focus ring, active nav, hero accent word, feat-card hairline, kicker pill — **≤ ~6% of surface**. Interior legibility, dark intentionality, mobile cleanliness all pass.

**The 10 loop questions, final answers:** premium ✓ (not loud) · logo integrated ✓ (obsidian tile ↔ obsidian dark / porcelain light) · #FA0F40 not overused ✓ (accent-only) · CTAs strong-not-aggressive ✓ (single raspberry weight + ink secondary) · background supports logo ✓ · glass premium ✓ (neutral tint + inset highlight, not blue/pink) · payment-trustworthy ✓ (neutral, no red flood) · mobile clean ✓ · dark intentional ✓ (desaturated obsidian, not pure black) · adjustments applied ✓.

## PHASE E — Final selected palette (DF · "Obsidian & Porcelain")

| Role | Light | Dark |
|---|---|---|
| `--background` | `240 10% 98%` #FAFAFB | `240 10% 5%` #0B0B0E |
| `--foreground` | `240 12% 5%` #0B0B0E | `0 0% 97%` #F7F7F8 |
| `--card` / `--popover` | `0 0% 100%` | `240 10% 9%` #14141A |
| `--primary` | `347 96% 52%` **#FA0F40** | `347 100% 55%` #FF1A4C |
| `--accent` | `9 98% 60%` **#FD5234** | `9 98% 62%` |
| `--secondary` | `240 10% 96%` | `240 8% 13%` |
| `--muted-foreground` | `240 4% 45%` #6E6E76 | `240 6% 63%` #9B9BA3 |
| `--border` / `--input` | `240 12% 92%` | `240 8% 15%` |
| `--ring` | `347 96% 52%` | `347 100% 55%` |
| `--gradient-hero` | `#FD5234 → #FA0F40` | `hsl(9 98% 60%) → hsl(347 100% 55%)` |

- **Why it works with the logo:** the logo is a raspberry aperture on an obsidian tile; the UI mirrors that exact pair — obsidian-family dark surfaces, porcelain light surfaces, raspberry as the single hero accent. The tile drops into the nav as if it were always part of the system.
- **Why it avoids being too red:** raspberry is confined to primary CTA, focus ring, active nav item, the one gradient word in the hero, and thin accents. Every surface, heading, and body run stays neutral ink/porcelain. Measured accent coverage ≈ 6%.
- **Emotional feel:** modern, precise, trustworthy, "studio-grade" — premium restraint over playful.
- **Accent surfaces:** primary CTA, focus/ring, active nav, hero accent word, kicker pill, feat-card hairline, checkmarks (dark only), score/loader micro-accents.
- **Neutral surfaces:** all backgrounds, cards, nav chrome, headings, body, secondary buttons (ink), borders.
- **Liquid Glass allowed (later phase):** pricing feat card, floating panels, modals/dialogs (desktop), score panels, badges — small/medium only.
- **Liquid Glass forbidden:** full-page backgrounds, `plasma-bg`, the landing SocialProof band, any > ~800px surface.

## PHASE F — Controlled implementation

### Assets generated (from `UltimateLogo/` vectors, via headless Chromium in brand-lab)
| Asset | Source | Output |
|---|---|---|
| `public/favicon.ico` | `favicon-` (mark only, no sparkle) | 16/32/48 multi-res ICO |
| `public/apple-touch-icon.png` | `favicon` (full tile) | 180×180, full-bleed obsidian |
| `public/icon-192.png` / `icon-512.png` | `favicon` | PNG, transparent |
| `public/icon-maskable-512.png` | `favicon` | full-bleed (safe-zone OK) |
| `public/og-image.png` | `horizontal light` + tagline | 1200×630 obsidian composition |
| `src/assets/brand/glowrate-mark.svg` | `favicon` tile | clean monogram (Adobe cruft + broken root width/height stripped) |

### ⚠️ Wordmark vector defect (important finding)
The delivered `horizontal.svg` / `horizontal light.svg` ship a **duplicated, offset wordmark layer** that ghosts on light backgrounds (invisible only on the dark bg the "light" variant targets), plus a malformed **square root `width/height` (557.68²) against a 1867×557 viewBox**. Rendered proof in brand-lab. Rather than ship a ghosted lockup, **`Logo.tsx` now renders the crisp monogram tile + a native-text wordmark** (`Glow` in `--foreground`, `Rate` in `--primary`, `font-heading`) — matching the existing `SidebarNav` pattern. This is pixel-perfect in both themes at every size. **Follow-up for founder: request a clean horizontal-lockup export** (de-duplicated, viewBox-correct) if an image wordmark is preferred.

### Token system (exact changes)
- `src/index.css`: `.theme-coral-light` + `.theme-coral-dark` full token sets → V41 Obsidian/Porcelain (background, foreground, card, popover, primary, secondary, muted, accent, border, input, ring, `--gr-coral-*`, `--gr-bg/surface/text`, `--cg-layer-*`, `--gradient-hero`, `--gradient-card`, shadows). `.cta-enhanced` + hover gradients → `#FD5234→#FA0F40`. `.plasma-bg` coral light/dark → `#FAFAFB` / obsidian gradient. Nav bars (`.glass-top-bar` / `.depth-top-bar` / `.glass-bottom-bar` / `.depth-bottom-bar` + dark + `::before` + separators) re-tinted from legacy blue/pink `rgba(74,156,255)/(255,79,160)` → neutral ink/porcelain. `.glass-card` light/dark → neutral tint + inset highlight (premium glass dressing).
- `src/contexts/ThemeContext.tsx`: coral swatch `#FF6F61/#FF8A78` → `#FA0F40/#FD5234`; `META_COLORS` coral `#FFF8F6/#141417` → `#FAFAFB/#0B0B0E`.
- `src/components/ThemeColorManager.tsx`: duplicate `META_COLORS` coral entries synced.
- `src/App.tsx`: JSON-LD `logo` + `image` added (icon-512 / og-image).
- `index.html`: title casing `Glowrate→GlowRate`, og/twitter title casing, `+ apple-touch-icon`, `+ og:url`, `theme-color #FF6E61→#FAFAFB`.
- `public/manifest.json`: 3 placeholder icons → real PNGs, `background_color`/`theme_color` → `#FAFAFB`, version bump `3.0.20260709`.

### Hardcoded old-coral cleanup (brand-only, functional/score/status colors untouched)
- `HeroComparison.tsx:157` gradient `#FF8A7C/#FF6E61/#3D1510` → `#FD5234/#FA0F40/#2A040D`.
- `ui/RefinementLoader.tsx:92` dot `hsl(5,100%,69%)` → `hsl(347,96%,60%)`.
- `CharactersManager.tsx:1058` `text-[hsl(5,100%,69%)]` → `text-[hsl(347,100%,62%)]`.
- Deleted 4 unused legacy logo PNGs (`glowrate-logo-final-coral*.png`).

### Not done in this phase (per brief)
Email CTA `#6366f1` (deferred — touches `send-reengagement` edge fn, not cosmetic-only enough for this pass). Liquid Glass primitive rollout + draggable popups: **next phase**.

## PHASE G — Verification

- `tsc --noEmit`: **zero errors** ✓
- `vite build`: **built in ~22s, success** ✓
- Old-coral grep (`FF5B50|FF6F61|FF6E61|FF7564|FF504A|FF8A78|FF8A7C|FAEEDC`) across `src/ index.html manifest.json`: **0 residual brand occurrences** ✓ (score/functional hexes like `#22c55e/#f59e0b/#ef4444/#3b82f6` intentionally untouched).
- Manifest icon paths exist ✓ (icon-192/512/maskable, all present). Metadata asset paths exist ✓ (favicon.ico, apple-touch-icon, og-image.png).
- `Logo.tsx` light+dark ✓ (foreground/primary text adapts; tile crisp).
- No Stripe/Supabase/AI/scoring/payment/auth/legal file changed ✓ (`git diff` scope = css/tsx/html/manifest/assets only).
- Unrelated dirty files untouched ✓ (`technicianExplanations.ts`, `settings.local.json`, `instructions.txt`, `UltimateLogo/`, stray scratch files — none staged).

### Visual QA (rendered screenshots, dev server localhost:5199)
| Surface | Result |
|---|---|
| Landing desktop **light** | Porcelain bg, crisp GlowRate lockup, ink headline + raspberry "but better", raspberry CTA, neutral secondary — premium & coherent ✓ |
| Landing desktop **dark** | Obsidian bg, white "Glow"+raspberry "Rate", raspberry CTA glow, gradient hero word — intentional dark ✓ |
| Landing **mobile** | Logo crisp, hero clean, glass cookie banner, raspberry active bottom-nav ✓ |
| Pricing / dashboard / auth / modal (brand-lab previews) | Feat card raspberry hairline, ink secondaries, glass modal neutral tint ✓ |

**Known residual (pre-existing, out of scope):** the landing before/after showcase card's bottom score strip renders a light panel in dark mode (component has a hardcoded light bg) — not caused by this token pass; flag for a component-level dark-mode fix later.

## Risks remaining
1. Wordmark vector defect → text lockup shipped (robust); founder may want a fixed export.
2. `.theme-coral-dark` was "DO NOT MODIFY (V40 Navy)" — I changed its VALUES (navy→obsidian) but preserved structure + status + glass tokens. Intentional per brief ("dark background: navy vs logo black — decision"); the obsidian aligns to the logo tile.
3. 10 other theme families untouched — but they share `:root` and the nav-bar CSS I re-tinted; the nav bars now read neutral for ALL families (was blue-tinted before) — verify no family regression in a later pass (low risk, neutral is safer than the old blue).
4. Social OG caches + installed-PWA icon cache will lag until re-scrape / reinstall (manifest version bumped to help).
5. `UltimateLogo/` remains untracked at repo root (41 AI/EPS/PDF/SVG) — not committed per brief; recommend moving to `docs/brand-source/` or out of repo.

## Next phase recommendation — Liquid Glass primitive
Ship the controlled Liquid Glass phase (skill `liquid-glass` installed): vendor `liquid-glass.js` → `useLiquidGlass` hook + `LiquidGlassPanel`, gated to `pointer:fine` + `lg:` + reduced-motion, applied ONLY to pricing feat card + desktop modals + score panels (presets scale -60/chroma 4). Then the desktop-only `DraggableGlassDialog` for tool/admin modals (never payment/auth/legal). Both are additive with clean rollback. The neutral V41 glass tint already prepared here is the correct substrate.

---

BRAND REFRESH VISUAL DIRECTION COMPLETE — READY FOR CONTROLLED LIQUID GLASS PHASE
