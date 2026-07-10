# HERO CAPSULE + SHOWCASE RELIABILITY + FREEMIUM BLUR TOGGLE — 2026-07-10

> Pareto fix, Phase A diagnosis ≤15 min. **Edge Functions changed (enhance-image, admin-settings) — commit made, push HELD pending GO** (pushing main auto-deploys edge functions via CI).

---

## Root cause — hero carousel disappearance

`HeroShowcaseCarousel.tsx` treated an **empty published set as "admin intentionally cleared → show nothing"**: the query returns `[]` when zero rows have `is_published=true`, and the component `return null`-ed the whole right hero column. Sequence that triggered it: user deleted the old published example → imported a new one → the import stayed **draft** because publish validation (`admin-import-showcase`) requires an allowlisted `technician_name` for Pro Retouch (`['Le Sculpteur','Le Coloriste',"L'Opticien",'Le Restaurateur']`) and the source History row had `technician_name = null` → 0 published rows → carousel gone. Two independent bugs: no import fallback for technician, and no homepage fallback for zero published examples.

(The `google/nano-banana (replicate)` line in the admin draft is the **model** field, not the technician — model normalization to "Nano Banana" already exists in `ShowcaseCard.normalizeModelLabel` and is unchanged.)

## Fixes

### 1. Hero capsule layout — `ScoreDeltaCapsule.tsx`
Old: compact stacked card (~200×90), too tall/left. New: **single horizontal strip, `w-full max-w-[440px]`, measured 440×56 px** — `AI SCORE · 5.3 → 7.2 · [+1.9] │ 16-point analysis · every photo`, radius 16, aligned with the hero text/CTA column. Raspberry only on the gain chip. Real synced carousel data, count-up, reduced-motion, desktop-only — all preserved. No new copy, no new stats.

### 2. technician_name import fallback — `ShowcaseManagement.tsx`
Import from History now sets `technician_name = row.technician_name ?? 'Le Sculpteur'` for Pro Retouch (canonical allowlisted default; creative stays `null`). A History technician, when present, is preserved. Publish validation itself untouched — broken cards still can't publish; imports simply stop producing unpublishable drafts.

### 3. Homepage fallback — `HeroShowcaseCarousel.tsx`
`[]` (zero published) now falls back to curated `SHOWCASE_MOCK` instead of hiding the carousel. DB examples remain exclusive when ≥1 valid published example exists. **Verified live on the preview build: with the DB currently at 0 published, the carousel renders mock case-01 (5.3 → 7.2, distinct real criteria gains) — the hero column can no longer disappear.**

### 4. Freemium Blur toggle — split from Watermark
- **`supabase/functions/admin-settings/index.ts`** — `KNOWN_KEYS` + `freemium_blur_enabled` (1 line). No migration: `set` upserts the row on first use; `get` of an absent row → UI fail-safe default ON.
- **`supabase/functions/enhance-image/index.ts`** — three variables now: `isFreemiumUser` (tier fact), `shouldApplyWatermark`, `shouldApplyBlur`. Single flags query reads both keys (`.in('key', […])`); each flag disables only its own step. The freemium gate is split: Step 1 blur runs `if (shouldApplyBlur)`, Step 2 watermark runs `if (shouldApplyWatermark)` — all four ON/OFF combinations behave independently. Consumers remapped by semantics: `is_blurred → shouldApplyBlur` (paywall popup), `is_freemium → isFreemiumUser` ×2 (ledger metadata), RefineGate retry skip → `watermark || blur`, `watermarkApplied` unchanged. **Fail-safe preserved everywhere**: flag read failure/missing/expired → both protections ON; the flags can only ever *disable* protection for freemium — paid/admin are excluded before the flags are even read (blur-error path stays fail-CLOSED).
- **`src/components/admin/WatermarkSettings.tsx`** — refactored into a generic `FeatureFlagCard` rendered twice (Watermark 💧 / Blur 🙈): identical UX per card — ON/OFF badge, Disable 1h / 24h / indefinite (reason required + confirm step), expiry display, audit info, warning banners. Copy per requirement: "Blur protection applied to freemium generated images. Paid users and admins are never blurred regardless of this flag." Net code ~same size as the old single card (no duplication).

## Verification

| Check | Result |
|---|---|
| `tsc --noEmit` / `vite build` | ✅ zero errors / ✅ 12.1 s |
| Capsule (Playwright, preview build) | ✅ 440×56 strip, aligned, real values 5.3→7.2 +1.9, `.lg-material` still the only LG usage |
| Mobile | ✅ untouched (`hidden lg:flex`) |
| Carousel fallback | ✅ visually confirmed with 0 published DB examples |
| Console | ✅ zero errors |
| Technician fallback | `'Le Sculpteur'` ∈ edge allowlist ✅; raw model slug never used as technician ✅ |
| Safety | ✅ no Stripe/payment/auth/legal/scoring/prompt-engine changes; no migration; no `git add .`; unrelated dirty files untouched |

## Deploy — WAITING FOR GO

⚠️ **Do not push until GO**: pushing `main` auto-deploys ALL edge functions via CI (known trap). The commit is local-only. On GO I will `git push` — that alone deploys `enhance-image` + `admin-settings`; no manual `supabase functions deploy` needed (CI covers it). Manual equivalent if ever needed: `supabase functions deploy enhance-image admin-settings`.

## Remaining manual steps (after GO + deploy)
1. **Existing invalid draft**: re-import it from History (new code auto-fills `Le Sculpteur`), or delete it — the old draft row in DB still has `technician_name = null` and cannot be auto-repaired client-side. Re-import is the clean path (also regenerates real criteria gains from the previous mission's fix).
2. Publish the re-imported example → carousel switches from mock fallback to DB example.
3. Admin Controls: open once and confirm both cards render; the Blur card shows ON (fail-safe default) until first toggled.
4. Optional freemium QA: toggle blur OFF 1h → generate as freemium → image watermarked but sharp; toggle watermark OFF too → clean image; re-enable both.

HERO SHOWCASE + BLUR TOGGLE FIX COMPLETE — READY FOR FINAL QA
