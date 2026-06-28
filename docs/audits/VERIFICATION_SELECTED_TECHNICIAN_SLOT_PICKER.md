# VERIFICATION — Selected Technician Slot Picker
## Phase B Core Product Loop: Faithful pre-generation slot assignment

**Date:** 2026-06-28
**Mission:** Phase B Core Product Loop — Faithful Technician Slot Picker Implementation
**Status:** COMMIT + PUSH COMPLETE — FAITHFUL TECHNICIAN SLOT PICKER IMPLEMENTED, READY FOR USER VALIDATION

---

## 1. DIRTY TREE RECONCILIATION

| File | Status | Slot Picker scope? | Staged? |
|------|--------|-------------------|---------|
| `.claude/settings.local.json` | Pre-existing dirty | NO | NOT staged |
| `Capture.JPG / Capture2.JPG` | Pre-existing dirty | NO | NOT staged |
| `LOOP-STATE-*.md` | Pre-existing dirty | NO | NOT staged |
| `docs/architecture/TECHNICIAN_CREATION_BLUEPRINT.md` | Pre-existing dirty | NO | NOT staged |
| `instructions.txt` | Pre-existing dirty | NO | NOT staged |
| `package.json / package-lock.json` | Pre-existing dirty — FORBIDDEN | NO | NOT staged |
| `supabase/.temp/cli-latest` | Pre-existing dirty | NO | NOT staged |
| `faithfulEngine.ts` 🚨 SACRED | Pre-existing dirty — FORBIDDEN | NO | NOT staged |
| `analyze-image/index.ts` 🚨 HIGH-RISK | Pre-existing dirty — FORBIDDEN | NO | NOT staged |
| **`src/lib/technicianSlots.ts`** | **NEW — types + config** | YES | **STAGED** |
| **`src/hooks/useEnhancementGeneration.ts`** | **Modified — context type + payload** | YES | **STAGED** |
| **`src/components/EnhancementFlow.tsx`** | **Modified — state + UI + pass** | YES | **STAGED** |
| **`supabase/functions/enhance-image/index.ts`** | **Modified — parse + route + SSE** | YES | **STAGED** |
| `docs/audits/VERIFICATION_SELECTED_TECHNICIAN_SLOT_PICKER.md` | New — this report | YES | **STAGED** |

**Hard blocker checks:**
- Staged files before edits: 0 ✅ (UI reconciliation committed as `37356fb4` in prior session)
- `enhance-image/index.ts` dirty before edits: NO ✅
- `faithfulEngine.ts` not staged: ✅ UNTOUCHED
- `analyze-image/index.ts` not staged: ✅ UNTOUCHED
- `signatureBlend.ts` not staged: ✅ UNTOUCHED (not in scope)

---

## 2. FORENSIC FINDINGS

### 2.1 File Architecture

`enhance-image/index.ts` (4803 lines) structure:
```
~line 323: renderMode parsed from body
~line 370-379: requestedVariants + variantStartIndex parsed
~line 380+: SLOT PICKER parsing inserted here
~line 1784: const generateVariant = async (i: number) => { ... }
~line 2389: if (renderMode === 'faithful') {
~line 2402: signatureBlend = getSignatureBlend(i, ...) → REPLACED with effectiveBlendIndex
~line 2507: } else { // creative
~line 4259-4308: await sendEvent({ type: 'variant', ... SSE event
~line 4411: }; // End of generateVariant
~line 4442: for (let i = startIndex; i < startIndex + effectiveIterations; i++) {
~line 4513: await generateVariant(i);  // loop calls inner function
```

### 2.2 blendIndex Routing (read-only — signatureBlend.ts unchanged)

```
slot 0 → sculptor  → blendIndex 0 → buildSculptorBlend (V1 SCULPTOR)
slot 1 → colorist  → blendIndex 1 → buildColoristBlend (V2 COLORIST)
slot 2 → optician  → blendIndex 2 → buildOpticianBlend (V3 OPTICIAN)
slot 3 → restorer  → blendIndex 3 → buildRestorerBlend (V4 RESTORER)
```

Default behavior (no slot picker): `effectiveBlendIndex = i` → identical to before.

### 2.3 Payload Flow

Frontend → Backend:
```
technicianSlots: [
  { slotIndex: 0, technician: 'sculptor' },
  { slotIndex: 1, technician: 'optician' },  // example: user put Optician in slot 2
  { slotIndex: 2, technician: 'colorist' },
  { slotIndex: 3, technician: 'restorer' },
]
```

Retry compatibility: slot lookup uses absolute `i` (same as slotIndex), so retry with `variantStartIndex=2` correctly picks up slots 2 and 3.

---

## 3. IMPLEMENTATION — FOUR FILE CHANGES

### 3.1 `src/lib/technicianSlots.ts` (NEW — 30 lines)

- `TechnicianSlug` type + `TechnicianSlot` interface
- `TECHNICIAN_TO_INDEX`: slug → blendIndex map (for frontend reference)
- `DEFAULT_SLOT_TECHNICIANS`: `['sculptor', 'colorist', 'optician', 'restorer']`
- `TECHNICIAN_LABELS`: bilingual labels (fr/en) per slug
- `buildDefaultSlots(count)`: builds default slot array for N variants

### 3.2 `supabase/functions/enhance-image/index.ts`

**Change A — Parsing (after variantStartIndex, ~line 380):**
```typescript
const TECHNICIAN_TO_BLEND_MAP: Record<string, number> = { sculptor: 0, colorist: 1, optician: 2, restorer: 3 };
const technicianSlots: Array<{ slotIndex: number; technician: string }> | null = (() => {
  if (renderMode !== 'faithful' || !Array.isArray(body.technicianSlots)) return null;
  // Validates: object shape, slotIndex 0-3, technician in allowed slugs
  const valid = (...).slice(0, 4);
  return valid.length > 0 ? valid : null;
})();
```

**Change B — Routing (inside generateVariant, faithful block, ~line 2416):**
```typescript
const _slotPickerEntry = technicianSlots ? technicianSlots.find(s => s.slotIndex === i) : null;
const effectiveBlendIndex = _slotPickerEntry ? (TECHNICIAN_TO_BLEND_MAP[_slotPickerEntry.technician] ?? i) : i;
signatureBlend = getSignatureBlend(effectiveBlendIndex, ...);  // was: getSignatureBlend(i, ...)
```

**Change C — SSE metadata (settings object, ~line 4297):**
```typescript
...(renderMode === 'faithful' && technicianSlots ? { selectedTechnician: technicianSlots.find(s => s.slotIndex === i)?.technician } : {}),
```

### 3.3 `src/hooks/useEnhancementGeneration.ts`

- Added `import { TechnicianSlot } from "@/lib/technicianSlots"`
- Added `technicianSlots?: TechnicianSlot[]` to `EnhancementContext` interface
- Added payload: `...(ctx.renderMode !== 'creative' && Array.isArray(ctx.technicianSlots) && ctx.technicianSlots.length > 0 ? { technicianSlots: ctx.technicianSlots } : {})`

### 3.4 `src/components/EnhancementFlow.tsx`

- Added import of `TechnicianSlug`, `TechnicianSlot`, `TECHNICIAN_LABELS`, `DEFAULT_SLOT_TECHNICIANS`, `buildDefaultSlots`
- Added state: `const [technicianSlots, setTechnicianSlots] = useState<TechnicianSlot[]>(() => buildDefaultSlots(4))`
- Passed `technicianSlots` to `executeGeneration`
- Added Slot Picker UI: shown when `renderMode === 'faithful' && iterationCount === 0 && enhancedImages.length === 0 && !enhancing`
  - Renders one row per active slot (1 to requestedVariants)
  - Each row: V1/V2/V3/V4 label + 4 pill buttons (Sculpteur/Coloriste/Opticien/Restaurateur fr, Sculptor/Colorist/Optician/Restorer en)
  - Selected pill highlighted with `bg-primary text-primary-foreground`
  - Defaults: V1=sculptor, V2=colorist, V3=optician, V4=restorer (mirrors current behavior)
  - Duplicates allowed (user can assign same technician to multiple slots)
  - No deduplication

---

## 4. BEHAVIORAL INVARIANTS

| Scenario | Behavior |
|----------|----------|
| No technicianSlots in payload | `effectiveBlendIndex = i` — **identical to prior behavior** ✅ |
| Faithful mode + 4 defaults | V1=sculptor(0), V2=colorist(1), V3=optician(2), V4=restorer(3) — same as before ✅ |
| Faithful mode + custom | User's selection overrides blendIndex per slot ✅ |
| Creative mode | `technicianSlots` never sent (hook gated on `ctx.renderMode !== 'creative'`), backend gated on `renderMode !== 'faithful'` ✅ |
| Retry with variantStartIndex=2 | Backend uses i=2 and i=3, looks up slots 2 and 3 correctly ✅ |
| Invalid slug in payload | Filtered by `in TECHNICIAN_TO_BLEND_MAP` check ✅ |
| Out-of-range slotIndex | Filtered by `slotIndex >= 0 && slotIndex <= 3` check ✅ |
| More than 4 slots sent | `.slice(0, 4)` cap ✅ |

---

## 5. PROTECTED STRUCTURES — ALL UNCHANGED

| Area | Status |
|------|--------|
| `signatureBlend.ts` | ✅ UNTOUCHED — not in scope |
| `faithfulEngine.ts` | ✅ UNTOUCHED — SACRED |
| `analyze-image/index.ts` | ✅ UNTOUCHED — HIGH-RISK |
| `getSignatureBlend()` function signature | ✅ UNTOUCHED — first arg is now `effectiveBlendIndex` (same type: number) |
| VARIANT_TECHNICIAN_MAP | ✅ UNTOUCHED — signatureBlend.ts not touched |
| Focus Mandates (48 entries) | ✅ UNTOUCHED |
| Fusion Bridge | ✅ UNTOUCHED |
| IRIS IDENTITY LOCK | ✅ UNTOUCHED |
| Quantum scoring | ✅ UNTOUCHED |
| Credits/billing | ✅ UNTOUCHED |
| OPTICIAN warm-derivative fix (B4) | ✅ PRESERVED |
| Builder naming fix (B3) | ✅ PRESERVED |
| Magic Eraser guard (v27.x) | ✅ PRESERVED |
| B1 affinity rebalance | ✅ PRESERVED |

---

## 6. VALIDATION MATRIX

| Check | Result |
|-------|--------|
| `node_modules/.bin/tsc --noEmit` | ✅ 0 errors |
| `vite build` | ✅ PASS (23.02s, pre-existing chunk warning) |
| Pre-existing dirty files untouched | ✅ CONFIRMED |
| Forbidden files (faithfulEngine, analyze-image, package) | ✅ NOT staged |
| Backend: old `getSignatureBlend(i, ...)` removed | ✅ CONFIRMED (diff shows `-` line) |
| Backend: new `getSignatureBlend(effectiveBlendIndex, ...)` added | ✅ CONFIRMED (diff shows `+` line) |
| `technicianSlots` creative guard (hook + backend) | ✅ Double-gated |
| Slot picker UI: Faithful-only visibility | ✅ `renderMode === 'faithful'` condition |
| Slot picker UI: pre-generation only | ✅ `iterationCount === 0 && enhancedImages.length === 0 && !enhancing` |

---

## 7. TARGET GENERATION TEST INSTRUCTIONS

After auto-deploy (~3-5 min after push to main):

### Test A — Default slots (regression)
1. Upload a photo → Faithful mode → any derivative
2. Do NOT change any slot (defaults = sculptor/colorist/optician/restorer)
3. Run enhancement
4. **Expected:** Supabase logs show `🎯 SLOT PICKER` absent — behavior identical to pre-slot-picker

Actually, with default slots, the hook WILL send `technicianSlots` (non-empty array). Backend will receive it and resolve:
- V1=sculptor → blendIndex=0 → same as old i=0 ✅
- V2=colorist → blendIndex=1 → same as old i=1 ✅
- V3=optician → blendIndex=2 → same as old i=2 ✅
- V4=restorer → blendIndex=3 → same as old i=3 ✅

Log expected: `[enhance-image] 🎯 SLOT PICKER: V1=sculptor, V2=colorist, V3=optician, V4=restorer`
Per-variant: `[Variant 0] 🎯 SLOT PICKER: → sculptor (blendIndex=0)` etc.

### Test B — Custom slot assignment
1. Upload a portrait → Faithful mode
2. Assign: V1=optician, V2=optician, V3=sculptor, V4=colorist
3. Run enhancement
4. **Expected Supabase logs:**
   - `[enhance-image] 🎯 SLOT PICKER: V1=optician, V2=optician, V3=sculptor, V4=colorist`
   - `[Variant 0] 🎯 SLOT PICKER: → optician (blendIndex=2)`
   - `[Variant 1] 🎯 SLOT PICKER: → optician (blendIndex=2)`
   - `[Variant 2] 🎯 SLOT PICKER: → sculptor (blendIndex=0)`
   - `[Variant 3] 🎯 SLOT PICKER: → colorist (blendIndex=1)`
   - V1 and V2 both produced by OPTICIAN ✅, V3 by SCULPTOR ✅, V4 by COLORIST ✅

### Test C — Creative mode (regression — slot picker invisible)
1. Upload → Creative mode → any derivative
2. **Expected:** Slot picker card NOT rendered (conditional on `renderMode === 'faithful'`)
3. `technicianSlots` NOT in payload (hook guard: `ctx.renderMode !== 'creative'`)

---

## 8. RESIDUAL RISKS

| Risk | Level | Note |
|------|-------|------|
| User assigns same technician to all 4 slots | ZERO | Duplicates explicitly allowed per spec |
| Retry flow with custom slots | ZERO | Uses absolute slotIndex (same as i), retry picks up correct slots |
| Creative mode contamination | ZERO | Double-gated (hook + backend) |
| signatureBlend fallback for invalid blendIndex | ZERO | `Math.max(0, Math.min(3, effectiveBlendIndex))` in getSignatureBlend clamps input |
| UI: slot picker visible during generation | ZERO | `!enhancing` guard prevents display |
| UI: slot picker visible in Creative mode | ZERO | `renderMode === 'faithful'` condition |

---

## 9. REMAINING PHASE B ROADMAP

| Batch | Description | Priority | Status |
|-------|-------------|----------|--------|
| **B1** | Affinity rebalance + selective doctrine | P1 | ✅ COMPLETE |
| **B2** | DENOISE/denoise_quality key alignment | — | ✅ RESOLVED (not a bug) |
| **B3** | Function naming cleanup | LOW | ✅ COMPLETE |
| **B4** | OPTICIAN warm-derivative compatibility | MEDIUM | ✅ COMPLETE |
| **Core Product** | Faithful Technician Slot Picker | HIGH | ✅ COMPLETE |
| B5 | EXPOSURE_EQUALIZER upgrade (vision-based trigger) | MEDIUM | PENDING — faithfulEngine scope |
| B6 | Creative mode backlight protection | MEDIUM | PENDING — enhance-image scope |
| B8 | Technician Recommendation display | HIGH | PENDING — frontend |

---

*Report created: 2026-06-28 — Phase B Core Product Loop complete — pending user generation test*
