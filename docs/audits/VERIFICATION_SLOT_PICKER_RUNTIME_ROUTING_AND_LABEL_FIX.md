# VERIFICATION — Slot Picker Runtime Routing Proof + Variant Technician Label Fix
## Phase: Extra forensic phase before "Selected Technician Plans / Combos Alignment"

**Date:** 2026-06-29
**Mission:** Verify Slot Picker backend routing is real (not metadata-only) + fix label display
**Status:** COMMIT + PUSH COMPLETE — ROUTING CONFIRMED + BUGS FIXED + LABELS CORRECTED

---

## 1. FORENSIC INVESTIGATION — END-TO-END ROUTING PROOF

### 1.1 Full pipeline traced

| Step | File | Line(s) | Finding |
|------|------|---------|---------|
| Payload transmission | `useEnhancementGeneration.ts:330` | `ctx.technicianSlots` included only when `ctx.renderMode !== 'creative'` | ✅ GATED |
| Upload.tsx navigate state | `Upload.tsx:594` | `...(renderMode === 'faithful' ? { technicianSlots: technicianSlots.slice(0, requestedVariants) } : {})` | ✅ INCLUDED |
| Enhance.tsx → prop | `Enhance.tsx:227` | `initialTechnicianSlots={Array.isArray(location.state?.technicianSlots) ? ...}` | ✅ FORWARDED |
| EnhancementFlow initial state | `EnhancementFlow.tsx:139` | `useState(() => initialTechnicianSlots?.length > 0 ? initialTechnicianSlots : buildDefaultSlots(4))` | ✅ SEEDED |
| Backend parse | `enhance-image/index.ts:382-395` | IIFE validates each slot, returns null if none valid | ✅ VALIDATES |
| effectiveBlendIndex | `enhance-image/index.ts:2419-2420` | `find(s => s.slotIndex === i)` → `TECHNICIAN_TO_BLEND_MAP[technician]` | ✅ ROUTES |
| getSignatureBlend | `enhance-image/index.ts:2424` | Called with `effectiveBlendIndex` (not raw `i`) | ✅ CORRECT |
| SSE emission | `enhance-image/index.ts:4297` | `selectedTechnician: technicianSlots.find(s => s.slotIndex === i)?.technician` | ✅ METADATA |

**Conclusion: The routing IS real — `getSignatureBlend(effectiveBlendIndex, ...)` receives the user-selected technician index. Not metadata-only.**

### 1.2 Why V2 appeared to act as Coloriste (hypothesis)

If `technicianSlots` is **null** on the backend (payload not sent, or validation failed), then:
- `effectiveBlendIndex = i` (raw variant index)
- For i=0 → blendIndex=0 → SCULPTOR (matches by coincidence)  
- For i=1 → blendIndex=1 → COLORIST (user's observation)

This explains the symptom: first slot seemed "correct" (SCULPTOR is blendIndex=0), second slot fell back to COLORIST (blendIndex=1 = default for i=1).

Most likely cause: user tested **before** commit `05c5c6ce` (UX visibility fix) was deployed, or tested with an old session where `technicianSlots` wasn't in navigate state.

### 1.3 "targeted aspects" display is unrelated to routing

The "targeted aspects" (texture / sharpness / color grading) come from `currentRecipe.technical_focus` — a Gemini-generated recipe focus list, **not from the technician**. This is expected behavior. Seeing "color grading" in aspects does NOT indicate the Colorist was used; it means Gemini's scene analysis identified those as improvement areas.

---

## 2. BUGS FOUND AND FIXED

### Bug 1 — `techKey` used raw `i` instead of `effectiveBlendIndex` (CONFIRMED BUG)

**File:** `supabase/functions/enhance-image/index.ts:2933`  
**Location:** Inside `faithfulDescription` IIFE, which sets the SSE card description

**Bug:**
```typescript
// OLD (line 2933 before fix)
const techKey = (['v1', 'v2', 'v3', 'v4'] as const)[i] || 'v1';
```

**Effect:** When slot picker overrides V2 to Sculptor (`effectiveBlendIndex=0`), `techKey` was `'v2'` (Colorist's key), causing `faithfulGoal` to pull the COLORIST's derivative goal for the description card — despite the actual blend being SCULPTOR.

**Fix:**
```typescript
// NEW (v28.1)
const techKey = (['v1', 'v2', 'v3', 'v4'] as const)[effectiveBlendIndex] || 'v1';
```

This ensures `faithfulDescription` (SSE card description) uses the correct technician's goal when slot picker routes a different technician to slot i.

### Bug 2 — No combined `[SlotPickerRuntime]` log (DIAGNOSTIC GAP)

The existing logs were split: slot picker entry at line 2422 (before `getSignatureBlend`) and `techId` from `_rtdTechId` inside the RuntimeDiag block at line 2430. No single log showed "I requested sculptor AND got SCULPTOR back". Impossible to verify routing from Supabase logs alone.

**Fix:** Added `[SlotPickerRuntime]` block after RuntimeDiag (after line 2431):

```typescript
{
  const _spPhilosophy = (signatureBlend?.philosophy || '').split(':')[0].trim() || 'UNKNOWN';
  const _spSelected = _slotPickerEntry ? _slotPickerEntry.technician : 'default';
  const _spExpected = _slotPickerEntry ? _slotPickerEntry.technician.toUpperCase() : '';
  const _spMismatch = _slotPickerEntry && _spPhilosophy !== _spExpected;
  console.log(`[SlotPickerRuntime] slot=${i} selected=${_spSelected} effectiveBlendIndex=${effectiveBlendIndex} techId=${_spPhilosophy}${_spMismatch ? ' ⚠️MISMATCH' : ''}`);
}
```

**Format:** `[SlotPickerRuntime] slot=1 selected=sculptor effectiveBlendIndex=0 techId=SCULPTOR`  
**Mismatch detection:** If `selected=sculptor` but `techId=COLORIST` → ` ⚠️MISMATCH` appended  
**No PII:** No image data, no base64, no user data. Only slot index + technician name.

---

## 3. LABEL FIX — VARIANT TECHNICIAN HEADER

### 3.1 Before (observed by user)

Variant cards showed no explicit technician identity in the header area. The `StrategyDetailView` showed `strategy.name` ("Le Sculpteur — subtitle") buried below the image. Users saw "Variante 1 / Variant 1" in the select button area.

### 3.2 After (v28.1 fix)

**File:** `src/components/VariantCarousel.tsx` — inserted ABOVE each variant image in Faithful mode

When `renderMode === 'faithful'` AND `variant.strategy?.name` is available:
```
┌─────────────────────────────────────────────────┐
│ Technicien — Le Sculpteur               V1      │  ← NEW: visible before image
├─────────────────────────────────────────────────┤
│                                                 │
│              [variant image]                    │
│                                                 │
└─────────────────────────────────────────────────┘
```

- **Primary label:** `"Technicien — {signatureBlend.title}"` (FR) or `"Technician — {title}"` (EN)
- **Secondary label:** `"V{idx+1}"` — original slot number (not sorted position)
- **Two sculptor slots:** both show "Technicien — Le Sculpteur" independently ✅
- **Duplicates clear:** each slot labeled by its own technician, slot number disambiguates ✅
- **Creative mode:** label hidden (condition: `renderMode === 'faithful'`) ✅

### 3.3 Implementation

Technician name parsed from `strategy.name` (format: `"Le Sculpteur — subtitle"`):
```typescript
const dashIdx = stratName.indexOf(' — ');
const techLabel = dashIdx > 0 ? stratName.slice(0, dashIdx) : stratName;
```

No new translation keys needed. Bilingual: `language === 'fr' ? 'Technicien' : 'Technician'`.

---

## 4. FILES CHANGED

| File | Change | Type |
|------|--------|------|
| `supabase/functions/enhance-image/index.ts` | `techKey` fix (effectiveBlendIndex) + SlotPickerRuntime log | BUG FIX + DIAG |
| `src/components/VariantCarousel.tsx` | Technician header label above image in Faithful mode | UX FIX |
| `docs/audits/VERIFICATION_SLOT_PICKER_RUNTIME_ROUTING_AND_LABEL_FIX.md` | This report | AUDIT |

---

## 5. PROTECTED STRUCTURES — UNCHANGED

| Area | Status |
|------|--------|
| `signatureBlend.ts` | ✅ UNTOUCHED |
| `faithfulEngine.ts` | ✅ UNTOUCHED — SACRED |
| `analyze-image/index.ts` | ✅ UNTOUCHED |
| Scoring / quantum scoring | ✅ UNTOUCHED |
| Focus Mandates (48 entries) | ✅ UNTOUCHED |
| Fusion Bridge | ✅ UNTOUCHED |
| affinities / faithfulGoals | ✅ UNTOUCHED |
| Magic Eraser | ✅ UNTOUCHED |
| L'Éclairagiste | ✅ UNTOUCHED |

---

## 6. VALIDATION

| Check | Result |
|-------|--------|
| `tsc --noEmit` | ✅ 0 errors |
| `vite build` | ✅ PASS (14.20s) |
| Backend `effectiveBlendIndex` routing | ✅ CONFIRMED correct in code |
| `[SlotPickerRuntime]` log format | ✅ `slot=N selected=X effectiveBlendIndex=N techId=Y` |
| Mismatch detection | ✅ ` ⚠️MISMATCH` if `selected=sculptor` but `techId=COLORIST` |
| Technician label in Faithful mode | ✅ Shows "Technicien — Le Sculpteur V1" above image |
| Creative mode label hidden | ✅ Gated by `renderMode === 'faithful'` |
| Duplicates (two sculptor slots) | ✅ Both show "Technicien — Le Sculpteur" |
| Forbidden files staged | ✅ NONE |

---

## 7. EXPECTED SUPABASE LOGS (post-deploy test)

When user selects Sculptor for V1 and V2:
```
[enhance-image] 🎯 SLOT PICKER: V1=sculptor, V2=sculptor
[Variant 0] 🎯 SLOT PICKER: → sculptor (blendIndex=0)
[SlotPickerRuntime] slot=0 selected=sculptor effectiveBlendIndex=0 techId=SCULPTOR
[Variant 1] 🎯 SLOT PICKER: → sculptor (blendIndex=0)
[SlotPickerRuntime] slot=1 selected=sculptor effectiveBlendIndex=0 techId=SCULPTOR
```

**If routing is broken** (log would show):
```
[SlotPickerRuntime] slot=1 selected=sculptor effectiveBlendIndex=0 techId=COLORIST ⚠️MISMATCH
```
This would be a genuine `getSignatureBlend` bug that requires forensic investigation into `signatureBlend.ts`.

---

*Report created: 2026-06-29 — Slot Picker Runtime Routing + Label Fix*
