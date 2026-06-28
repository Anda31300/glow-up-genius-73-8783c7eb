# VERIFICATION — Slot Picker UX Visibility Fix
## Phase B Core Product Loop: Make technician slot picker visible before generation

**Date:** 2026-06-29
**Mission:** Slot Picker UX Visibility Fix (follow-up to cc1fc6ba)
**Status:** COMMIT + PUSH COMPLETE — SLOT PICKER NOW VISIBLE IN UPLOAD STEP='MODE', READY FOR USER VALIDATION

---

## 1. ROOT CAUSE ANALYSIS

### Why the slot picker was not visible

The slot picker was added to `EnhancementFlow.tsx` with condition:
```tsx
{renderMode === 'faithful' && iterationCount === 0 && enhancedImages.length === 0 && !enhancing && ...}
```

**The problem:** When navigating from Upload → `/enhance/{id}`, the Enhance.tsx page mounts EnhancementFlow with `autoStart={true}`. This triggers:

```typescript
// EnhancementFlow.tsx:238-247
useEffect(() => {
  if (autoStart && hasRequiredProps && !enhancing && iterationCount === 0 && ...) {
    const timer = setTimeout(() => generateEnhancements(enhancementMode), 100);  // ← 100ms
  }
}, [autoStart, hasRequiredProps, currentStrategies]);
```

**Timeline:**
1. Component mounts → renders → slot picker WOULD show (all conditions true)
2. 100ms later → `generateEnhancements()` called → `enhancing = true`
3. React re-renders → `!enhancing` is now false → slot picker DISAPPEARS

The user never sees it because 100ms is too fast to interact with.

### Why it belongs in Upload.tsx

The Upload.tsx `step='mode'` page is where users:
- Choose mode (Faithful / Creative) via DualModeSelector
- Choose intensity (Subtle / Balanced / Intense)
- Choose variant count (1-4)
- Click "Continue" → category → analysis → "Générer"

This is the natural place for Faithful-specific configuration — visible, interactive, with time to make choices.

---

## 2. DIRTY TREE RECONCILIATION

| File | Status | UX Fix scope? | Staged? |
|------|--------|--------------|---------|
| `.claude/settings.local.json` | Pre-existing dirty | NO | NOT staged |
| `Capture.JPG / Capture2.JPG` | Pre-existing dirty | NO | NOT staged |
| `LOOP-STATE-*.md` | Pre-existing dirty | NO | NOT staged |
| `docs/architecture/TECHNICIAN_CREATION_BLUEPRINT.md` | Pre-existing dirty | NO | NOT staged |
| `instructions.txt` | Pre-existing dirty | NO | NOT staged |
| `package.json / package-lock.json` | Pre-existing dirty — FORBIDDEN | NO | NOT staged |
| `supabase/.temp/cli-latest` | Pre-existing dirty | NO | NOT staged |
| `faithfulEngine.ts` 🚨 SACRED | Pre-existing dirty — FORBIDDEN | NO | NOT staged |
| `analyze-image/index.ts` 🚨 HIGH-RISK | Pre-existing dirty — FORBIDDEN | NO | NOT staged |
| `supabase/functions/enhance-image/index.ts` | Already committed (cc1fc6ba) | NO | CLEAN |
| **`src/types/enhancement.ts`** | **Modified — new prop in interface** | YES | **STAGED** |
| **`src/pages/Upload.tsx`** | **Modified — slot picker UI + state + navigate** | YES | **STAGED** |
| **`src/pages/Enhance.tsx`** | **Modified — forward initialTechnicianSlots prop** | YES | **STAGED** |
| **`src/components/EnhancementFlow.tsx`** | **Modified — accept prop, seed initial state** | YES | **STAGED** |
| `docs/audits/VERIFICATION_SELECTED_TECHNICIAN_SLOT_PICKER_UX_VISIBILITY_FIX.md` | New — this report | YES | **STAGED** |

---

## 3. IMPLEMENTATION — FOUR FILE CHANGES

### 3.1 `src/types/enhancement.ts`

Added import and new prop:
```typescript
import { TechnicianSlot } from "@/lib/technicianSlots";

export interface EnhancementFlowProps {
  // ...
  /** Slot Picker v28.x: pre-selected technician per generation slot (Faithful mode only). */
  initialTechnicianSlots?: TechnicianSlot[];
}
```

### 3.2 `src/pages/Upload.tsx`

Added:
1. Import: `TechnicianSlug`, `TechnicianSlot`, `TECHNICIAN_LABELS`, `DEFAULT_SLOT_TECHNICIANS`, `buildDefaultSlots` from `@/lib/technicianSlots`
2. State: `const [technicianSlots, setTechnicianSlots] = useState<TechnicianSlot[]>(() => buildDefaultSlots(4))`
3. Navigate payload in both `navigateToEnhance()` and manual button: `...(renderMode === 'faithful' ? { technicianSlots: technicianSlots.slice(0, requestedVariants) } : {})`
4. **Slot picker UI** in `step='mode'`, after variant count selector, before "Continue" button:
   - Visible only when `renderMode === 'faithful'` → hidden in Creative mode ✅
   - Shows rows V1...V{requestedVariants} — respects variant count ✅
   - Each row: 4 pills (Sculpteur/Coloriste/Opticien/Restaurateur in FR, Sculptor/Colorist/Optician/Restorer in EN)
   - Selected pill highlighted with `bg-primary text-primary-foreground border-primary`
   - Duplicates allowed ✅
   - Updates `technicianSlots` state on click ✅

### 3.3 `src/pages/Enhance.tsx`

Added:
```tsx
initialTechnicianSlots={Array.isArray(location.state?.technicianSlots) ? location.state.technicianSlots : undefined}
```

### 3.4 `src/components/EnhancementFlow.tsx`

Added `initialTechnicianSlots` to prop destructuring.

Updated initial state:
```typescript
const [technicianSlots, setTechnicianSlots] = useState<TechnicianSlot[]>(
  () => (initialTechnicianSlots && initialTechnicianSlots.length > 0) ? initialTechnicianSlots : buildDefaultSlots(4)
);
```

The slot picker card in EnhancementFlow remains as a fallback for direct `/enhance` navigation (not via Upload), but the primary UX is now in Upload.tsx.

---

## 4. DATA FLOW

```
Upload.tsx step='mode'
  User selects: renderMode='faithful', requestedVariants=3
  User configures: V1=sculptor, V2=optician, V3=optician (via slot picker)
  ↓
  navigate('/enhance/{id}', { state: { ..., technicianSlots: [{slotIndex:0,technician:'sculptor'},{slotIndex:1,technician:'optician'},{slotIndex:2,technician:'optician'}] }})
  ↓
Enhance.tsx
  reads: location.state.technicianSlots
  passes: initialTechnicianSlots={[...]} to EnhancementFlow
  ↓
EnhancementFlow.tsx
  initial state: technicianSlots = initialTechnicianSlots (seeded from navigate state)
  generateEnhancements() → executeGeneration({ technicianSlots: [...] })
  ↓
enhance-image backend (cc1fc6ba)
  technicianSlots parsed → slotIndexToBlend map → getSignatureBlend(effectiveBlendIndex, ...)
```

---

## 5. BEHAVIORAL INVARIANTS

| Scenario | Behavior |
|----------|----------|
| Faithful mode, user at step='mode' | Slot picker card visible, below variant count selector ✅ |
| Creative mode, user at step='mode' | Slot picker card HIDDEN (conditional on renderMode==='faithful') ✅ |
| User changes mode Faithful→Creative | Picker disappears reactively ✅ |
| User changes mode Creative→Faithful | Picker appears reactively ✅ |
| requestedVariants=2 | Only V1+V2 rows shown ✅ |
| requestedVariants=4 | All V1-V4 rows shown ✅ |
| Duplicate technicians (V1=optician, V2=optician) | Allowed, no deduplication ✅ |
| Navigate without going through Upload (direct /enhance URL) | Falls back to buildDefaultSlots(4) = default behavior ✅ |
| Creative mode payload | technicianSlots NOT sent (gated in both Upload and hook) ✅ |

---

## 6. PROTECTED STRUCTURES — ALL UNCHANGED

| Area | Status |
|------|--------|
| `signatureBlend.ts` | ✅ UNTOUCHED |
| `faithfulEngine.ts` | ✅ UNTOUCHED — SACRED |
| `analyze-image/index.ts` | ✅ UNTOUCHED |
| `enhance-image/index.ts` | ✅ CLEAN (cc1fc6ba already committed) |
| Scoring / quantum scoring | ✅ UNTOUCHED |
| Focus Mandates (48 entries) | ✅ UNTOUCHED |
| Fusion Bridge | ✅ UNTOUCHED |
| IRIS IDENTITY LOCK | ✅ UNTOUCHED |
| Credits/billing | ✅ UNTOUCHED |
| Magic Eraser | ✅ UNTOUCHED |
| B1/B3/B4 fixes | ✅ PRESERVED |
| Affinity rebalance | ✅ PRESERVED |

---

## 7. VALIDATION MATRIX

| Check | Result |
|-------|--------|
| `node_modules/.bin/tsc --noEmit` | ✅ 0 errors |
| `vite build` | ✅ PASS (19.86s, pre-existing chunk warning) |
| Forbidden files | ✅ NONE staged |
| `faithfulEngine.ts` / `analyze-image` not staged | ✅ CONFIRMED |
| Slot picker visible at step='mode' in Faithful | ✅ CONFIRMED (condition: `renderMode === 'faithful'`) |
| Slot picker hidden in Creative | ✅ CONFIRMED (same condition) |
| Navigate state carries technicianSlots | ✅ CONFIRMED (both navigate paths updated) |
| Enhance.tsx forwards to EnhancementFlow | ✅ CONFIRMED |
| EnhancementFlow seeds from prop | ✅ CONFIRMED |
| Backend routing unchanged from cc1fc6ba | ✅ CONFIRMED |

---

## 8. TARGET UX TEST INSTRUCTIONS

1. Upload any photo
2. **Step='mode'** screen appears: select **Faithful** mode
3. **Expected:** Slot picker card appears below the 1/2/3/4 variant buttons
   - Shows "Techniciens assignés aux variantes" (FR) / "Technicians assigned to variants" (EN)
   - Shows V1/V2/V3/V4 rows (matching selected variant count)
   - Each row: Sculpteur, Coloriste, Opticien, Restaurateur pills
   - Default: Sculpteur selected on V1, Coloriste on V2, Opticien on V3, Restaurateur on V4
4. Switch to **Creative** mode → **Expected:** Slot picker card disappears
5. Switch back to **Faithful** → picker reappears with previous selections
6. Change variant count to **2** → only V1+V2 rows visible
7. Assign V1=Opticien, V2=Opticien (duplicate) → both pills highlighted
8. Click **Continue** → select zone → click **Générer**
9. **Expected (Supabase logs):**
   - `[enhance-image] 🎯 SLOT PICKER: V1=optician, V2=optician`
   - `[Variant 0] 🎯 SLOT PICKER: → optician (blendIndex=2)`
   - `[Variant 1] 🎯 SLOT PICKER: → optician (blendIndex=2)`
   - Both V1 and V2 generated by OPTICIAN school

---

*Report created: 2026-06-29 — Slot Picker UX Visibility Fix — target user validation pending*
