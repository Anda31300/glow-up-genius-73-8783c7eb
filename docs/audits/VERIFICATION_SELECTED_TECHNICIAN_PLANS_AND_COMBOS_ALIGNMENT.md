# VERIFICATION — Selected Technician Plans + Faithful Combos Tab Alignment

**Date:** 2026-06-29
**Mission:** Fix Faithful mode displaying Creative/Gemini strategy names instead of selected technicians
**Commit target:** `fix(product): show selected technicians in faithful combos`

---

## User-reported issue

After analysis in Faithful mode, the app displayed Creative/Gemini combo recipe names:
- Lumière Studio Pro
- Éclat Naturel
- Clarté Haute Définition
- Profondeur Cinématique
- "4 Analytical Combinations"

Expected: selected technicians in slot order, duplicates preserved, Creative mode unchanged.

---

## Root cause

Two locations rendered Creative strategy names unconditionally regardless of `renderMode`:

1. **`src/pages/Upload.tsx` (primary bug)** — The "Combis" tab in the post-analysis result (`step === 'result'`) rendered `<AnalyticalBlocksDisplay>` with `dynamicStrategies` (Gemini recipe names) regardless of `renderMode`. No Faithful/Creative branch existed.

2. **`src/components/VariantCarousel.tsx` (secondary)** — A prior partial fix (dirty commit) added a Faithful guard checking `variant.selectedTechnician`, but returned `null` when it was absent (backend never sends `selectedTechnician` in SSE events). This caused:
   - No technician header shown in Faithful mode
   - No technician name shown in strategy section
   - Default fallback was missing → blank display instead of technician name

---

## Old data source

- **Upload.tsx Combis tab**: `generateAnalyticalBlocks(dynamicStrategies, ...)` — Gemini recipe names as `block.label`
- **VariantCarousel strategy section**: `strategy.name` from `dynamicStrategies` (Creative path, no Faithful guard)
- **Title "4 Analytical Combinations"**: `t('analysis.blocks.title')` from `AnalyticalBlocksDisplay` legacy mode

---

## New data source

### Faithful mode
- **Upload.tsx Combis tab**: `technicianSlots[slotIdx]?.technician ?? DEFAULT_SLOT_TECHNICIANS[slotIdx]` + `TECHNICIAN_LABELS` + `TECHNICIAN_CATEGORY_LABEL`
- **VariantCarousel header**: `variant.selectedTechnician ?? DEFAULT_SLOT_TECHNICIANS[slotIndex]` — resolved canonical slug → localized label
- **VariantCarousel strategy section**: same slug resolution → passed to `StrategyDetailView` as `name: "${catLabel} ${slotIdx+1} — ${techName}"`

### Creative mode
- **Unchanged** — `AnalyticalBlocksDisplay` with `dynamicStrategies` still used
- **VariantCarousel** — Creative path (`strategy.name` from backend/Gemini) still used

---

## Files changed

| File | Change | Reason |
|------|--------|--------|
| `src/pages/Upload.tsx` | Add `renderMode === 'faithful'` branch in Combis tab | Primary fix — Creative names shown unconditionally |
| `src/components/VariantCarousel.tsx` | Add `DEFAULT_SLOT_TECHNICIANS` fallback in header + strategy section, include slot number | Fix null display + addendum slot labeling |

**Backend:** NOT touched. No Edge Function redeploy needed.
**Forbidden files:** NOT touched (`faithfulEngine.ts`, `analyze-image/index.ts`, `signatureBlend.ts` dirty states are from unrelated previous sessions — not staged).

---

## Faithful behavior

### Upload.tsx Combis tab (post-analysis, pre-generation)

In Faithful mode, the tab shows:
```
Techniciens sélectionnés      (FR)
Selected technicians          (EN)

V1  Technicien — Le Sculpteur
V2  Technicien — Le Sculpteur   ← duplicate preserved
V3  Technicien — Le Coloriste
```

Source priority:
1. `technicianSlots[slotIdx]?.technician` (user's slot-picker selection)
2. `DEFAULT_SLOT_TECHNICIANS[slotIdx]` (sculptor/colorist/optician/restorer)

### VariantCarousel (post-generation)

In Faithful mode, each variant card shows:
- **Header**: `Technicien 1 — Le Sculpteur` (localized catLabel + slot number + techName)
- **Strategy section**: `StrategyDetailView` with `name: "Technicien 1 — Le Sculpteur"`

Source priority:
1. `variant.selectedTechnician` (SSE metadata, if backend sends it)
2. `DEFAULT_SLOT_TECHNICIANS[variant.index ?? displayIdx]` (documented fallback)

---

## Creative behavior

**Unchanged.** The `AnalyticalBlocksDisplay` with `dynamicStrategies` still renders for Creative mode in Upload.tsx. VariantCarousel Creative path (strategy names from backend/Gemini) still active.

---

## Duplicate technician proof

Example: user selects V1=Sculpteur, V2=Sculpteur, V3=Coloriste (`requestedVariants=3`)

Upload.tsx Combis tab renders:
```tsx
Array.from({ length: 3 }, (_, slotIdx) => ...)
// slotIdx=0 → technicianSlots[0]?.technician = 'sculptor' → "Le Sculpteur"
// slotIdx=1 → technicianSlots[1]?.technician = 'sculptor' → "Le Sculpteur"  (duplicate preserved)
// slotIdx=2 → technicianSlots[2]?.technician = 'colorist' → "Le Coloriste"
```

No collapsing, no renaming, no inferred different technicians.

---

## requestedVariants proof

Upload.tsx uses `Array.from({ length: requestedVariants }, ...)` — exactly `requestedVariants` entries rendered.
VariantCarousel iterates over actual `variants` array (length = requestedVariants after generation).

---

## Variant naming proof (addendum)

Old behavior: variant cards showed no label (null) or Creative recipe name.
New behavior in Faithful mode:
- Header: `Technicien 1 — Le Sculpteur`, `Technicien 2 — Le Sculpteur`, `Technicien 3 — Le Coloriste`
- Strategy card: same label

Slot number uses `variant.index` (original SSE slot, 0-based) → `+1` for display.
Creative mode keeps existing `Variant 1` / `Variant 2` behavior (unchanged).

---

## i18n behavior

Uses `TECHNICIAN_LABELS[slug][lang]` and `TECHNICIAN_CATEGORY_LABEL[lang]` from `technicianSlots.ts`:

| Lang | catLabel | Le Sculpteur |
|------|----------|--------------|
| FR | Technicien | Le Sculpteur |
| EN | Technician | Sculptor |
| DE | Techniker | Bildhauer |
| ES | Técnico | Escultor |
| IT | Tecnico | Scultore |
| PT | Técnico | Escultor |

Upload.tsx title uses inline `language === 'fr' ? ... : ...` chain (no new translation key needed).

---

## Recommendations: intentionally excluded

The current user flow is: upload → choose technicians → analysis → generation.
A real recommendation system would require: upload → analysis → recommendation → choice → generation.
Since technician selection happens BEFORE analysis, recommendations would be fake/generic.
**No recommendation logic was implemented.** Explicitly out of scope per Instructions3.txt.

---

## tsc / build results

```
tsc --noEmit: 0 errors
vite build: ✓ built in 21.10s (chunk size warning is pre-existing, unrelated)
git diff --check: WHITESPACE OK
```

---

## Manual validation checklist

- [ ] Hard refresh / private window
- [ ] Faithful mode selected
- [ ] requestedVariants = 3
- [ ] V1 = Sculpteur, V2 = Sculpteur, V3 = Coloriste
- [ ] Analyze
- [ ] Combis tab: shows "Techniciens sélectionnés" with 3 rows (Le Sculpteur × 2, Le Coloriste)
- [ ] No "Lumière Studio Pro", "Éclat Naturel", "Clarté Haute Définition", "Profondeur Cinématique", "4 Analytical Combinations"
- [ ] Generate → variants show "Technicien 1 — Le Sculpteur", "Technicien 2 — Le Sculpteur", "Technicien 3 — Le Coloriste"
- [ ] Creative mode: Combis tab still shows AnalyticalBlocksDisplay with strategy blocks
- [ ] Creative mode: VariantCarousel still shows Creative strategy names
- [ ] Progress not regressed

---

---

## ADDENDUM — Custom slot preservation in VariantCarousel (commit 2)

**Issue identified post-commit:** The fallback `DEFAULT_SLOT_TECHNICIANS[slotIndex]` was wrong for custom duplicate selections. Example: user selects V1=sculptor, V2=sculptor, V3=colorist. Without the user's actual `technicianSlots`, fallback gives V2=colorist (default order), not V2=sculptor.

**Root cause of addendum:** `technicianSlots` was not available in `VariantCarousel` — it lived in `EnhancementFlow` state only and was not propagated to the context.

**Correction applied:**

| File | Change |
|------|--------|
| `src/contexts/EnhancementContext.tsx` | Added `TechnicianSlot` import + `technicianSlots: TechnicianSlot[]` to `EnhancementContextValue` interface |
| `src/components/EnhancementFlow.tsx` | Added `technicianSlots` to useMemo context value + deps array |
| `src/components/VariantCarousel.tsx` | Read `technicianSlots` from `useEnhancement()` context, added as priority 2 in slug resolution |

**New slug resolution priority in VariantCarousel (Faithful mode):**
```
1. variant.selectedTechnician     (SSE metadata from backend — correct when sent)
2. technicianSlots[slotIndex]     (user's slot picker selection — catches duplicates)
3. DEFAULT_SLOT_TECHNICIANS[slot] (only when both above are absent/invalid)
```

**Duplicate technician proof (addendum):**
With V1=sculptor, V2=sculptor, V3=colorist — `technicianSlots` in context = `[{slotIndex:0, technician:'sculptor'}, {slotIndex:1, technician:'sculptor'}, {slotIndex:2, technician:'colorist'}]`

- Variant index 0: ctxSlug = 'sculptor' → "Technicien 1 — Le Sculpteur" ✅
- Variant index 1: ctxSlug = 'sculptor' → "Technicien 2 — Le Sculpteur" ✅ (not colorist!)
- Variant index 2: ctxSlug = 'colorist' → "Technicien 3 — Le Coloriste" ✅

**Backend note:** `enhance-image` DOES send `settings.selectedTechnician` per variant (line 4310) when `technicianSlots` is provided. So priority 1 (`variant.selectedTechnician`) is normally populated. The context fallback (priority 2) guards against edge cases where the backend data is missing.

---

## Deploy note

**Only frontend changed.** Frontend redeploy required. No Edge Function redeploy needed (`enhance-image`, `analyze-image`, `faithfulEngine` were NOT touched in either commit).
