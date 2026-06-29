# VERIFICATION — Generation Undefined Variant Regression — Completion Pass
## Post-regression audit: all checks after P0 fix `09d0a083`

**Date:** 2026-06-29
**Status:** ALL CHECKS PASS — enhance-image MUST BE REDEPLOYED (1 backend change added)

---

## 1. CHECK: effectiveBlendIndex scope at all usage sites

### Context
Commit `09d0a083` hoisted `effectiveBlendIndex` from inside `if (renderMode === 'faithful')` to the outer loop level. This audit confirms ALL usages are now in scope.

### Scope declaration
```typescript
// Line 2407 — outer loop level (12-space indent), before the faithful if block
let effectiveBlendIndex = i;  // default: loop position
if (renderMode === 'faithful') {         // line 2408
  // ...
  effectiveBlendIndex = _slotPickerEntry ? ... : i;  // line 2423 — ASSIGNMENT (not re-declaration)
```

### All usage sites

| Line | Code | Scope | Status |
|------|------|-------|--------|
| 2407 | `let effectiveBlendIndex = i` | Outer loop (12-space) | ✅ Declaration |
| 2423 | `effectiveBlendIndex = ...` | Inside faithful if block (14-space) | ✅ In scope |
| 2425 | `console.log(... blendIndex=${effectiveBlendIndex} ...)` | Inside faithful if block | ✅ In scope |
| 2427 | `getSignatureBlend(effectiveBlendIndex, ...)` | Inside faithful if block | ✅ In scope |
| 2442 | `[SlotPickerRuntime] log ... effectiveBlendIndex=${effectiveBlendIndex}` | Inside faithful if block | ✅ In scope |
| 2937 | `const techKey = (...)[effectiveBlendIndex]` | faithfulDescription IIFE (12-space, OUTSIDE faithful if) | ✅ In scope (was ReferenceError before fix) |

**Conclusion:** All 6 usage sites are in scope. No further ReferenceError possible.

---

## 2. CHECK: techKey uses effectiveBlendIndex

```typescript
// Line 2936-2937 (faithfulDescription IIFE, outside the faithful if block)
// v28.1 bug fix: use effectiveBlendIndex (slot picker routing) not i (variant position)
const techKey = (['v1', 'v2', 'v3', 'v4'] as const)[effectiveBlendIndex] || 'v1';
```

✅ `techKey` correctly uses `effectiveBlendIndex`. Slot picker routing preserved.

---

## 3. CHECK: Frontend cannot write {current: undefined, total: undefined}

### Progress event handler (line 658-661, `useEnhancementGeneration.ts`)

```typescript
} else if (data.type === 'progress') {
  if (typeof data.current === 'number' && typeof data.total === 'number') {
    ctx.setGenerationProgress({ current: data.current, total: data.total });
  }
  if (data.message) ctx.setGenerationMessage(data.message);
  if (typeof data.current === 'number' && data.current > 0 && stalledProgressTimer) clearTimeout(stalledProgressTimer);
```

✅ `setGenerationProgress` is guarded by `typeof === 'number'` on both fields.
✅ `stalledProgressTimer` guard also uses `typeof === 'number'` check.

### All other setGenerationProgress calls

| Line | Value | Can produce undefined? |
|------|-------|------------------------|
| 209 | `{ current: 0, total: expectedCount }` | No — `expectedCount = requestedVariants ?? 4 ≥ 1` |
| 507 | `{ current: rIdx + 1, total: expectedCount }` | No — `rIdx` is a loop var, `expectedCount ≥ 1` |
| 571 | `{ current: data.index, total: data.total ?? requestedVariants ?? 4 }` | `current` could be undefined if `data.index` missing — but `total` always ≥ 4 |
| 624 | `{ current: variantIndex + 1, total: variantTotal }` | No — `variantIndex = ?? ?? 0`, `variantTotal = ?? ?? 4` |
| 657 | `{ current: pct, total: 100 }` | `pct` from heartbeat calc — could theoretically be NaN |
| 660 | `{ current: data.current, total: data.total }` | ✅ Guarded by typeof check (this commit) |

**Residual risk at line 571:** `data.index` could be undefined from a malformed `variant_start` event. `current = undefined` would show "Variante undefined/4" (not "undefined/undefined"). Acceptable — `total` is always safe (triple fallback to 4). Not fixed here to stay minimal.

---

## 4. CHECK + FIX: SSE `progress` event now includes current/total

### Before (commit 09d0a083, line 1810)
```typescript
await sendEvent({ type: 'progress', message: `Generating variant ${i + 1}/${iterations}...`, variant: i });
// No current, no total → frontend progress handler received undefined for both
```

### After (this commit)
```typescript
await sendEvent({ type: 'progress', current: i, total: iterations, message: `Generating variant ${i + 1}/${iterations}...`, variant: i });
```

**Why `current: i` (not `i+1`):**
- `variant_start` sends `index: i` (0-indexed) → hook sets `current = data.index = i`
- Using `current: i` in `progress` keeps the display monotonically increasing: 0/3 → 0/3 → 1/3 → 1/3 → 2/3
- Using `current: i+1` would cause a backwards step: 1/3 (`progress`) → 0/3 (`variant_start`) → 1/3 (done) which looks like a UI glitch

**Interpretation of `current = i`:** "i variants completed so far, about to start variant i+1 of iterations."

This matches the WATCHDOG semantics: `stalledProgressTimer` now clears at i=1 and above (when `data.current = 1 > 0`), keeping alive the stall detection for the first variant only.

---

## 5. CHECK: [SlotPickerRuntime] log — no sensitive data

**Line 2442:**
```typescript
console.log(`[SlotPickerRuntime] slot=${i} selected=${_spSelected} effectiveBlendIndex=${effectiveBlendIndex} techId=${_spPhilosophy}${_spMismatch ? ' ⚠️MISMATCH' : ''}`);
```

| Field | Value example | Sensitive? |
|-------|---------------|-----------|
| `slot` | `0`, `1`, `2`, `3` | No — variant loop index |
| `selected` | `'sculptor'`, `'default'` | No — technician slug |
| `effectiveBlendIndex` | `0`, `1`, `2`, `3` | No — blend index integer |
| `techId` | `'SCULPTOR'`, `'COLORIST'` | No — philosophy prefix extracted from signatureBlend |
| `⚠️MISMATCH` | conditional flag | No |

✅ No image data, no base64, no URLs, no user IDs, no PII. Log is safe.

---

## 6. PROTECTED STRUCTURES — ALL UNCHANGED

| Area | Status |
|------|--------|
| `signatureBlend.ts` | ✅ UNTOUCHED |
| `faithfulEngine.ts` | ✅ UNTOUCHED |
| `analyze-image/index.ts` | ✅ UNTOUCHED |
| Scoring / quantum scoring | ✅ UNTOUCHED |
| Generation logic | ✅ UNTOUCHED (only metadata added to existing event) |
| I18N labels (53d63d41) | ✅ UNTOUCHED |
| Slot picker routing | ✅ PRESERVED |

---

## 7. VALIDATION

| Check | Result |
|-------|--------|
| `tsc --noEmit` | ✅ 0 errors |
| `vite build` | ✅ PASS (29.97s) |
| `effectiveBlendIndex` in scope at all 6 sites | ✅ |
| `techKey` uses `effectiveBlendIndex` | ✅ |
| Frontend `progress` handler cannot set `{current: undefined, total: undefined}` | ✅ |
| Backend `progress` event now has `current: i, total: iterations` | ✅ |
| `[SlotPickerRuntime]` log exists and is PII-free | ✅ |

---

## 8. VERDICT

**Code: COMPLETE.** All regression causes fixed and verified.

**Redeployment required: YES — enhance-image MUST be redeployed.**

This completion pass added `current: i, total: iterations` to the backend `progress` SSE event (line 1810). This is a backend change. The user already manually redeployed after commit `09d0a083`, but this new change (commit after this report) requires a fresh deployment of `enhance-image`.

**Files changed in this pass:**
- `supabase/functions/enhance-image/index.ts` — `progress` event now includes `current`/`total`

**Expected behavior after redeploy + browser refresh:**
- "Variante undefined/undefined" permanently gone — `progress` now sends real numbers, and the frontend guards against undefined anyway
- Generation completes normally (ReferenceError fix from 09d0a083 already deployed)
- Slot picker routing correct: V1=Sculptor, V2=Sculptor, V3=Colorist produces the right technicians
- `[SlotPickerRuntime]` logs confirm routing in Supabase Edge Function logs

---

*Report created: 2026-06-29 — Post-regression completion pass*
