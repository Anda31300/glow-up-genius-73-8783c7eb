# VERIFICATION — Generation Undefined Variant Regression
## Loop: Generation undefined variant regression (P0)

**Date:** 2026-06-29
**Status:** FIXED — tsc 0 errors, build ✓, root causes identified and resolved

---

## 1. SYMPTOM

After commits cb1063f4 (SlotPickerRuntime) and 53d63d41 (I18N cleanup):
- Frontend displayed "Variante undefined/undefined" under "Generating variant x/x"
- Variants never appeared in carousel ("les variantes ne génèrent plus")

---

## 2. ROOT CAUSES

### Bug A — CRITICAL: Backend ReferenceError (explains "ne génèrent plus")

In `enhance-image/index.ts`, commit cb1063f4 changed the `faithfulDescription` IIFE from:
```typescript
const techKey = (['v1', 'v2', 'v3', 'v4'] as const)[i] || 'v1';
```
to:
```typescript
const techKey = (['v1', 'v2', 'v3', 'v4'] as const)[effectiveBlendIndex] || 'v1';
```

But `effectiveBlendIndex` was declared with `const` at line 2420 **inside** the `if (renderMode === 'faithful')` block (14-space indent, closes at line 2884). The `faithfulDescription` IIFE at line 2927 is **outside** that block (12-space indent — same level as the `if` statement). In JavaScript, `const` is block-scoped: accessing it outside its block throws `ReferenceError: effectiveBlendIndex is not defined` in Deno.

**Execution path:** Backend sends `progress` event (line 1810) → variant loop enters faithful branch → `effectiveBlendIndex` set inside `if` block → `if` block closes → IIFE at line 2927 tries to read `effectiveBlendIndex` → **ReferenceError** → Edge Function crashes → SSE stream closes without sending any `variant_start` or `variant` events → frontend receives `done=true` with 0 delivered variants → no carousel images.

### Bug B — DISPLAY: Progress event with missing current/total (explains "undefined/undefined")

The backend `progress` event at line 1810 sends:
```typescript
{ type: 'progress', message: `Generating variant ${i + 1}/${iterations}...`, variant: i }
```
No `current` or `total` fields. The frontend handler (line 659):
```typescript
ctx.setGenerationProgress({ current: data.current, total: data.total });
```
Sets `{ current: undefined, total: undefined }`. The UI then renders:
`t('combis.variantProgress').replace('{current}', 'undefined').replace('{total}', 'undefined')` → "Variante undefined/undefined".

---

## 3. FIXES

### Fix A — `supabase/functions/enhance-image/index.ts`

**Hoist `effectiveBlendIndex` declaration to outer scope** (before the `if` block):

```typescript
// BEFORE (broken — block-scoped, ReferenceError when accessed after if closes):
if (renderMode === 'faithful') {
  const _slotPickerEntry = technicianSlots ? technicianSlots.find(s => s.slotIndex === i) : null;
  const effectiveBlendIndex = _slotPickerEntry ? (TECHNICIAN_TO_BLEND_MAP[_slotPickerEntry.technician] ?? i) : i;
  // ...
}
// faithfulDescription IIFE at line ~2927 — effectiveBlendIndex OUT OF SCOPE → ReferenceError!

// AFTER (fixed — hoisted, accessible everywhere in loop iteration):
let effectiveBlendIndex = i; // default: loop position
if (renderMode === 'faithful') {
  const _slotPickerEntry = technicianSlots ? technicianSlots.find(s => s.slotIndex === i) : null;
  effectiveBlendIndex = _slotPickerEntry ? (TECHNICIAN_TO_BLEND_MAP[_slotPickerEntry.technician] ?? i) : i;
  // ...
}
// faithfulDescription IIFE — effectiveBlendIndex IN SCOPE ✓
```

Behavior preserved: `effectiveBlendIndex = i` default is exactly what the old code used (before cb1063f4). Slot picker still overrides when active.

### Fix B — `src/hooks/useEnhancementGeneration.ts`

**Guard `progress` event handler** to only update progress state when values are numeric:

```typescript
// BEFORE:
} else if (data.type === 'progress') {
  ctx.setGenerationProgress({ current: data.current, total: data.total });
  if (data.message) ctx.setGenerationMessage(data.message);
  if (data.current > 0 && stalledProgressTimer) clearTimeout(stalledProgressTimer);

// AFTER:
} else if (data.type === 'progress') {
  if (typeof data.current === 'number' && typeof data.total === 'number') {
    ctx.setGenerationProgress({ current: data.current, total: data.total });
  }
  if (data.message) ctx.setGenerationMessage(data.message);
  if (typeof data.current === 'number' && data.current > 0 && stalledProgressTimer) clearTimeout(stalledProgressTimer);
```

Progress state is NOT updated when `current`/`total` are missing — preserving the previous valid state (e.g., `{current: 0, total: 3}` from line 209 init) instead of overwriting with `{current: undefined, total: undefined}`.

---

## 4. PROTECTED STRUCTURES — ALL UNCHANGED

| Area | Status |
|------|--------|
| `signatureBlend.ts` | ✅ UNTOUCHED |
| `faithfulEngine.ts` | ✅ UNTOUCHED |
| `analyze-image/index.ts` | ✅ UNTOUCHED |
| Scoring / quantum scoring | ✅ UNTOUCHED |
| Focus Mandates | ✅ UNTOUCHED |
| Slot picker routing logic | ✅ PRESERVED (effectiveBlendIndex still correctly hoisted) |
| I18N labels (53d63d41) | ✅ UNTOUCHED |

---

## 5. VALIDATION

| Check | Result |
|-------|--------|
| `tsc --noEmit` | ✅ 0 errors |
| `vite build` | ✅ PASS (30.18s) |
| Backend scope fix: `effectiveBlendIndex` in scope at line ~2934 | ✅ Yes (declared before `if` block) |
| Frontend guard: no `{current: undefined, total: undefined}` | ✅ Yes (typeof check) |
| Slot picker routing preserved: `sculptor` overrides `colorist` at V2 | ✅ Yes |
| Non-slot-picker mode: `effectiveBlendIndex = i` (same as before cb1063f4) | ✅ Yes |

---

## 6. EXPECTED BEHAVIOR AFTER FIX

**Manual test — V1=Sculptor, V2=Sculptor, V3=Colorist (Faithful mode):**
- "Variante undefined/undefined" no longer shown (progress state not overwritten by missing fields)
- All 3 variants generate successfully (backend no longer crashes with ReferenceError)
- Variant cards show correct technician labels: "Technicien — Le Sculpteur" (V1, V2) and "Technicien — Le Coloriste" (V3)
- `[SlotPickerRuntime]` log shows correct effectiveBlendIndex: V1=0, V2=0, V3=1

---

*Report created: 2026-06-29 — Generation Undefined Variant Regression P0*
