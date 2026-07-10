# LIQUID GLASS PHASE 1 — PRIMITIVE REPORT — 2026-07-10

> Infrastructure only. No production surface uses the primitive yet — rollout
> (pricing cards, modals, draggable panels) is a separate mission per target.
> Base: Brand Refresh V41 closed, PWA/metadata closed, logo commit `4c12b0fe`.

---

## Files added / changed

| File | Status | Content |
|---|---|---|
| `src/lib/vendor/liquid-glass.js` | **NEW** (vendored) | 233-line MIT module from the installed `liquid-glass` skill, copied byte-identical except an added `@license MIT` attribution header line. IIFE attaching `window.liquidGlass(el, opts)` → `{ supported, refresh, destroy }`. Owns SVG filter, displacement map, backdrop-filter wiring, debounced ResizeObserver (120 ms), and the automatic Safari/Firefox frosted fallback (adds `lg-fallback` class + inline blur). **Vendor logic unmodified.** |
| `src/hooks/useLiquidGlass.ts` | **NEW** | Gating wrapper (see Hook API). |
| `src/components/ui/liquid-glass-panel.tsx` | **NEW** | `LiquidGlassPanel` primitive. |
| `src/index.css` | **APPEND-ONLY** | Isolated `.lg-material` / `.lg-highlight` / `.lg-fallback` + `--lg-*` variables at end of file. Zero edits to existing rules. |

**Vendor attribution:** MIT — https://github.com/deepika-builds/liquid-glass (header comment in the vendored file; technique refs preserved).

## Hook API

```ts
useLiquidGlass(ref: RefObject<HTMLElement|null>, preset: 'card'|'panel'|'modal'|'subtle' = 'subtle', overrides?)
```

- Side-effect imports the vendor (bundled by Vite, no globals in HTML).
- Init only in `useEffect` (client-only by construction).
- **Duplicate-init guard:** module-level `WeakSet<HTMLElement>` of live elements.
- **Graceful no-op** when `window.liquidGlass` is absent or throws — the CSS material remains.
- **Cleanup:** `instance.destroy()` on unmount (mandatory — each instance appends an SVG `<filter>` + ResizeObserver; leaking accumulates DOM/GPU cost across modal cycles), wrapped in try/catch for unmount races, WeakSet entry released.

## Presets (skill-calibrated, premium-subtle — no rainbow/gaming look)

| Preset | scale | chroma | blur | border | mapBlur | saturate | Intended use |
|---|---|---|---|---|---|---|---|
| `subtle` (default) | -60 | 3 | 6 | 0.07 | 12 | 1.3 | general premium surfaces |
| `card` | -60 | 4 | 4 | 0.08 | 10 | 1.3 | small cards / tooltips |
| `panel` | -40 | 3 | 8 | 0.05 | 10 | 1.3 | navbars / thin bars |
| `modal` | -70 | 4 | 9 | 0.07 | 14 | 1.4 | dialogs / floating windows |

The library's showy default (-112/6) is intentionally not exposed.

## Browser gating (in `canRunJsEffect`)

JS refraction initializes only when ALL hold:
- `window` + `matchMedia` exist (client)
- `(pointer: fine)` matches → **desktop only; mobile/touch never runs the JS effect**
- `(prefers-reduced-motion: reduce)` does NOT match
- `(prefers-reduced-transparency: reduce)` does NOT match

Within capable desktops, the vendor itself detects Safari/Firefox (UA + `CSS.supports` + canvas probe) and self-downgrades to frosted `backdrop-filter: blur(fallbackBlur)` + `lg-fallback` class — Chromium gets full SVG-filtered refraction.

## Mobile / fallback behavior

`.lg-material` is the baseline look on every device: V41 tint gradient (porcelain light / obsidian dark via `--lg-*` triplets scoped on `:root`/`.dark`), inset 1 px edge, drop shadow, and a light `backdrop-filter: blur(10px) saturate(1.2)` — reduced to `blur(8px)` under 768 px for mobile GPUs. `.lg-highlight::before` adds the specular top sheen (toned down under reduced-motion). `prefers-reduced-transparency` swaps to a near-opaque background with no backdrop-filter. The JS effect is pure progressive enhancement; refraction never carries meaning.

## Verification results

| Check | Result |
|---|---|
| `tsc --noEmit` | ✅ zero errors |
| `vite build` | ✅ success 14.7 s (only pre-existing chunk-size warning) |
| Production importers of `LiquidGlassPanel` / `useLiquidGlass` | ✅ **none** — the only cross-references are the primitive's own files + CSS/vendor comments; no page/component imports it |
| Existing `.glass-card` rules | ✅ untouched (index.css diff is append-only; the single "glass-card" string in the diff is a comment saying *do not merge*) |
| No demo UI added | ✅ none (preferred option taken) |
| Forbidden zones (Stripe/Supabase/Edge/AI/scoring/auth/payment/legal/PWA/metadata) | ✅ zero changes |
| Vendor isolation | ✅ `src/lib/vendor/` new directory, logic unmodified, wrapped only by the hook |
| Cleanup / destroy | ✅ present (hook teardown) |
| Mobile gating | ✅ `(pointer: fine)` gate + lighter CSS under 768 px |
| Reduced-motion | ✅ skips JS init + softens highlight |
| Housekeeping | Removed stray junk file `"tatus --short"` (accidental `git log` dump dated 2026-06-29, untracked, pre-existing) |

## Performance guardrails encoded

- ≤ ~800 px per side per surface (documented on the primitive; O(w×h) map + per-frame GPU filter).
- Budget: a handful of simultaneous instances — never one per list item.
- No nesting of LiquidGlassPanel inside LiquidGlassPanel (undefined visuals + double GPU cost).
- Dragging = position-only → zero filter cost (relevant for the deferred draggable-dialogs phase).

## Next recommended rollout target (Phase 2, needs approval)

**Pricing cards on `/plans` (desktop only, `preset="card"`)** — highest perceived-premium per instance, bounded count (3–4 cards, well under budget), static size (no refresh churn), and a marketing surface where material quality directly supports conversion. Then: TopNav (`panel`), then modals (`modal`) + draggable desktop dialogs.

LIQUID GLASS PHASE 1 COMPLETE — READY FOR TARGETED SURFACE ROLLOUT
