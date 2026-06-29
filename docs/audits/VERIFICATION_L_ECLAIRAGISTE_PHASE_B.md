# VERIFICATION — L'Éclairagiste Phase B Implementation
**Date:** 2026-06-29  
**TECHID:** LUMINIST  
**Slug:** eclairagiste  
**Status:** ✅ COMMIT COMPLETE — DEPLOY REQUIRED

---

## 1. Files Changed

| File | Status |
|------|--------|
| `supabase/functions/_shared/signatureBlend.ts` | ✅ Modified |
| `supabase/functions/_shared/faithfulEngine.ts` | ✅ Modified |
| `supabase/functions/enhance-image/index.ts` | ✅ Modified |
| `src/lib/technicianSlots.ts` | ✅ Modified |

No forbidden files modified.

---

## 2. Implementation Summary

### signatureBlend.ts
- `TechnicianType` extended: `| 'eclairagiste'`
- `SIGNATURE_BLEND_TITLES[4]`: `{ title: "L'Éclairagiste", subtitle: 'Contre-Jour' }`
- `faithfulGoals.v5?: string` added to type
- 12 derivative `v5` faithfulGoals added (all derivatives)
- `Math.min(3, variantIndex)` → `Math.min(4, variantIndex)` (CRITICAL clamp)
- `VARIANT_TECHNICIAN_MAP[4] = 'eclairagiste'`
- `switch case 4`: `buildEclairagisteBlend()`
- `TECHNICIAN_WEAKNESS_AFFINITY`: `eclairagiste` column added to all 16 rows
- `WEAKNESS_VOCABULARY.eclairagiste`: 16 concise phrases
- `EXCELLENCE_DIRECTIVES.eclairagiste`: EV separation + highlight containment mandate
- `buildEclairagisteBlend()`: full function with IRIS_EXPOSURE_LOCK, EV-tier strength, iris+HDR negatives

### faithfulEngine.ts
- `techKey` array: `['v1','v2','v3','v4']` → `['v1','v2','v3','v4','v5']`

### enhance-image/index.ts
- `TECHNICIAN_TO_BLEND_MAP.eclairagiste = 4`
- `techKeyMap` type extended to `'v5'`, `LUMINIST: 'v5'` added
- `makeupByIntensity`: LUMINIST × 3 intensities (iris guard explicit in all 3)
- `hairByIntensity`: LUMINIST × 3 intensities (no artificial rim/halo)
- `backgroundByIntensity`: LUMINIST × 3 intensities (EV containment, no gray output, no HDR)
- `fullImageByIntensity`: LUMINIST × 3 intensities (subject-light separation master)
- `fusionByTech.LUMINIST`: EV recovery + face readable + background contained + iris UNCHANGED
- `technical_focus` ternary: `effectiveBlendIndex === 4 → ['exposure_recovery', 'shadow_lift', 'highlight_containment']`

### src/lib/technicianSlots.ts
- `TechnicianSlug` extended: `| 'eclairagiste'`
- `TECHNICIAN_TO_INDEX.eclairagiste = 4`
- `TECHNICIAN_LABELS.eclairagiste` × 6 languages (fr/en/de/es/it/pt)
- `DEFAULT_SLOT_TECHNICIANS` unchanged (4 defaults, L'Éclairagiste is optional)

---

## 3. Source Completeness (3 Sources Never Empty)

| Source | Location | Status |
|--------|----------|--------|
| Source 1 — `faithfulGoals.v5` | All 12 derivative entries in `getDerivativeZonePriority()` | ✅ Non-empty |
| Source 2 — Fusion Bridge | `techKeyMap.LUMINIST = 'v5'` + `fusionByTech.LUMINIST` | ✅ Non-empty |
| Source 3 — Focus Mandates | 4 focuses × 3 intensities in enhance-image | ✅ Non-empty (12 entries) |

---

## 4. 12 Derivative faithfulGoals.v5 — Coverage

All 12 derivatives confirmed to have `v5` entry:

| Derivative | v5 theme |
|------------|----------|
| linkedin | Corporate face readability from backlight |
| dating | Natural face readability from warm window |
| vacation | Outdoor backlight rescue |
| wedding | Bridal backlight softening |
| fitness | Athletic subject readable from glare |
| social | Exposure normalization from overlit source |
| cyberpunk | Backlight rim retained as artistic element |
| editorial | Editorial subject readability from fashion backlight |
| family | Group backlight equalization |
| supercar | Product exposure corrected from backlight |
| party | Flash recovery and ambient normalization |
| default template | Dynamic: `Exposure rescue for ${safeName} context` |

---

## 5. Focus Mandates — 4 Focuses × 3 Intensities

| Focus | intense | balanced | subtle |
|-------|---------|----------|--------|
| makeup | LUMINIST iris guard + eyelid only | LUMINIST iris guard + recover what's there | LUMINIST iris guard + imperceptible |
| hair | LUMINIST backlight recovery + no rim glow | LUMINIST natural balance | LUMINIST minimal correction |
| background | LUMINIST EV containment + not gray/not blown | LUMINIST moderate containment | LUMINIST minimal containment |
| full_image | LUMINIST subject-light separation master | LUMINIST natural balance | LUMINIST minimal correction |

All 12 mandates use conditional language ("where underexposed", "where genuinely blown", "only where clearly blown") — Selective Application Doctrine compliant.

---

## 6. Critical Clamp Fixed

```
signatureBlend.ts:1681
const blendIndex = Math.max(0, Math.min(4, variantIndex));
```

Was: `Math.min(3, variantIndex)` — would silently route index 4 to Restorer.  
Now: `Math.min(4, variantIndex)` — index 4 correctly reaches `buildEclairagisteBlend()`.

---

## 7. faithfulEngine v5 Support

```
faithfulEngine.ts:1269
const techKey = (['v1', 'v2', 'v3', 'v4', 'v5'] as const)[variantIndex] || 'v1';
```

techKey for variantIndex=4 → `'v5'` → `faithfulGoals.v5` → Source 1 non-empty.

---

## 8. TECHNICIAN_TO_BLEND_MAP

```
enhance-image/index.ts:381
{ sculptor: 0, colorist: 1, optician: 2, restorer: 3, eclairagiste: 4 }
```

Routing confirmed: slug `eclairagiste` → `effectiveBlendIndex = 4` → `buildEclairagisteBlend()`.

---

## 9. Frontend Slot Picker

```
technicianSlots.ts
TechnicianSlug = 'sculptor' | 'colorist' | 'optician' | 'restorer' | 'eclairagiste'
TECHNICIAN_TO_INDEX.eclairagiste = 4
TECHNICIAN_LABELS.eclairagiste = { fr: "L'Éclairagiste", en: 'The Luminist', ... }
```

L'Éclairagiste is selectable in the Slot Picker but NOT in `DEFAULT_SLOT_TECHNICIANS` — 4-slot default unchanged.

---

## 10. No 5-Output UX Change

The following are unchanged:
- `requestedVariants` cap
- Variant loop count
- Default 4 slots
- SSE format
- `slotIndex <= 3` guard
- `.slice(0, 4)` guard

L'Éclairagiste replaces any of the 4 slots when the user explicitly assigns it via Slot Picker. The 4 outputs are unchanged.

---

## 11. Iris Guards + HDR Guards + EV Guards

### signatureBlend.ts buildEclairagisteBlend() negativePrompts:
- `eye color change`, `iris color shift`, `colored contacts`, `contact lenses`, `unnatural eye color`, `iris tinting` (Blueprint Section 14.1 mandatory 6)
- `golden eyes`, `amber eyes`, `glowing iris`, `brightened iris`, `artificial iris glow`, `synthetic limbal ring`
- `HDR effect`, `fake HDR`, `tone mapping HDR`, `dramatic HDR`, `hyper-contrast`, `over-processed exposure`
- `waxy skin`, `artificial rim light`, `halo effect`, `fake backlight rim`, `warm color cast`, `orange tint`

### DEPTH_MASKING / IRIS_EXPOSURE_LOCK:
- `depthMaskingEclairagiste` injected in `technicalDirectives` when `renderMode === 'faithful' && isHumanCategory`
- Mandate: "IRIS_EXPOSURE_LOCK: Iris zone excluded from all EV recovery and shadow lifting..."

### Focus mandate iris guards:
- All 3 makeup mandates explicitly state iris color/hue/saturation + pupil/sclera UNCHANGED + no contact lens effect

---

## 12. TypeScript

```
node_modules/.bin/tsc --noEmit
```

Result: **0 errors** (confirmed after each file modification)

---

## 13. Runtime Validation Checklist

- [ ] Assign LUMINIST to slot 0 → V1 uses `effectiveBlendIndex=4`
- [ ] Duplicate LUMINIST slots → both route to v5
- [ ] Backlit portrait → face more readable, no iris change, no golden eyes, no HDR
- [ ] `technical_focus` for LUMINIST → `['exposure_recovery', 'shadow_lift', 'highlight_containment']`
- [ ] All 4 focus mandates testable (full_image + background especially)
- [ ] Makeup iris guard visible in prompt logs

---

## 14. Deploy Requirement

Backend changed — `enhance-image` edge function must be deployed:

```bash
npx -y supabase@latest functions deploy enhance-image --use-api --project-ref edokwhbnurvgirjtzmyf
```

Frontend deploy required — `src/lib/technicianSlots.ts` changed (Vite rebuild).
