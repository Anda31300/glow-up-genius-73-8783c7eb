# VERIFICATION — Generation Progress Contract Hardening
## Loop: progress/variant_start 1-based display contract

**Date:** 2026-06-29
**Status:** ALL CHECKS PASS — enhance-image MUST BE REDEPLOYED (2 backend changes)

---

## 1. CONTRACT DEFINITION

| Field | Semantics | Valid values |
|-------|-----------|-------------|
| `current` / `total` | 1-based display ("Variante 1/3") | 1 … N (never 0, never undefined) |
| `index` / `variant` / `variantIndex` | 0-based technical index | 0 … N-1 |

---

## 2. VIOLATIONS FOUND (PRE-FIX)

| Location | Code | Violation |
|----------|------|-----------|
| `enhance-image/index.ts:1810` | `current: i` | 0-based → "0/3" on first variant |
| `enhance-image/index.ts:2966` | no `current` field | Frontend reads `data.index` (0-based) as display value |
| `useEnhancementGeneration.ts:209` | `current: 0` | Initial state shows "0/3" |
| `useEnhancementGeneration.ts:571` | `current: data.index` | 0-based index used directly; can regress "1/3" → "0/3" when `variant_start` fires after `progress` |

---

## 3. FIXES APPLIED

### 3.1 Backend `enhance-image/index.ts` — `progress` event (line 1810)

```typescript
// BEFORE
await sendEvent({ type: 'progress', current: i, total: iterations, message: `Generating variant ${i + 1}/${iterations}...`, variant: i });
// AFTER
await sendEvent({ type: 'progress', current: i + 1, total: iterations, message: `Generating variant ${i + 1}/${iterations}...`, variant: i });
```

`current: i + 1` (1-based display), `variant: i` preserved (0-based technical).

### 3.2 Backend `enhance-image/index.ts` — `variant_start` event (line 2966-2978)

```typescript
// BEFORE
await sendEvent({ type: 'variant_start', index: i, total: iterations, ... });
// AFTER
await sendEvent({ type: 'variant_start', index: i, current: i + 1, total: iterations, ... });
```

`current: i + 1` added (1-based), `index: i` preserved (0-based).

### 3.3 Frontend `useEnhancementGeneration.ts` — initial state (line 209)

```typescript
// BEFORE
ctx.setGenerationProgress({ current: 0, total: expectedCount });
// AFTER
ctx.setGenerationProgress({ current: 1, total: expectedCount });
```

Initial display is "1/N" (about to start variant 1), not "0/N".

### 3.4 Frontend `useEnhancementGeneration.ts` — `variant_start` handler (line 571)

```typescript
// BEFORE
ctx.setGenerationProgress({ current: data.index, total: data.total ?? ctx.requestedVariants ?? 4 });
// AFTER
ctx.setGenerationProgress({ current: typeof data.current === 'number' && data.current > 0 ? data.current : (typeof data.index === 'number' ? data.index + 1 : 1), total: data.total ?? ctx.requestedVariants ?? 4 });
```

Priority: `data.current` (1-based, new backend field) → `data.index + 1` (fallback for old backend) → `1` (worst-case null guard).
`data.current > 0` check prevents accepting a `current: 0` from backend.

---

## 4. FULL PROGRESS SEQUENCE (AFTER FIX — 3-variant session)

| Event | Field values | Display |
|-------|-------------|---------|
| Initial state (line 209) | `{current: 1, total: 3}` | "1/3" |
| `progress` i=0 (line 1810) | `{current: 1, total: 3}` | "1/3" ✅ no regression |
| `variant_start` i=0 (line 2966) | `data.current=1` → `{current: 1, total: 3}` | "1/3" ✅ no regression |
| `variant` i=0 complete (line 624) | `{current: 0+1=1, total: 3}` | "1/3" ✅ |
| `progress` i=1 | `{current: 2, total: 3}` | "2/3" ✅ |
| `variant_start` i=1 | `data.current=2` → `{current: 2, total: 3}` | "2/3" ✅ |
| `variant` i=1 complete | `{current: 1+1=2, total: 3}` | "2/3" ✅ |
| `progress` i=2 | `{current: 3, total: 3}` | "3/3" ✅ |
| `variant_start` i=2 | `data.current=3` → `{current: 3, total: 3}` | "3/3" ✅ |
| `variant` i=2 complete | `{current: 2+1=3, total: 3}` | "3/3" ✅ |

Monotonically increasing. Zero regressions. Zero `undefined`. Zero `0/N`.

---

## 5. UNTOUCHED HANDLERS — ALREADY CORRECT

| Line | Handler | Values | Status |
|------|---------|--------|--------|
| 507 | SSE resume | `current: rIdx + 1` | ✅ 1-based |
| 624 | `variant` complete | `current: variantIndex + 1` | ✅ 1-based |
| 657 | `heartbeat` | `current: pct, total: 100` | ✅ percent-scale (different mode) |
| 659-661 | `progress` handler | guarded `typeof === 'number'` | ✅ already safe |

---

## 6. PROTECTED STRUCTURES — ALL UNCHANGED

| Area | Status |
|------|--------|
| `signatureBlend.ts` | ✅ UNTOUCHED |
| `faithfulEngine.ts` | ✅ UNTOUCHED |
| `analyze-image/index.ts` | ✅ UNTOUCHED |
| Scoring / quantum scoring | ✅ UNTOUCHED |
| Slot picker routing | ✅ UNTOUCHED |
| Generation logic | ✅ UNTOUCHED (only metadata field added/corrected) |
| `package.json` / `package-lock.json` | ✅ NOT STAGED |

---

## 7. VALIDATION

| Check | Result |
|-------|--------|
| `tsc --noEmit` | ✅ 0 errors |
| `vite build` | ✅ PASS (29.19s) |
| Backend `progress`: `current = i + 1` (1-based) | ✅ |
| Backend `variant_start`: `current = i + 1` added | ✅ |
| Frontend init: `current = 1` (not 0) | ✅ |
| Frontend `variant_start` handler: null-safe 1-based lookup | ✅ |
| No `current: 0` possible at any setGenerationProgress call | ✅ |
| No `current: undefined` possible at any setGenerationProgress call | ✅ |
| Regression "1/3 → 0/3" impossible | ✅ (`data.current > 0` guard + 1-based backend field) |

---

## 8. VERDICT

**Code: COMPLETE.** 4 minimal surgical changes enforce the 1-based display contract end-to-end.

**Redeployment required: YES — enhance-image MUST be redeployed.**

Backend changes (lines 1810 and 2966) are live in the git commit but require a fresh Supabase Edge Function deployment to take effect. The frontend changes deploy automatically via CI on push.

**Files changed:**
- `supabase/functions/enhance-image/index.ts` — `progress` event `current: i + 1`; `variant_start` event adds `current: i + 1`
- `src/hooks/useEnhancementGeneration.ts` — initial state `current: 1`; `variant_start` handler uses 1-based `data.current`

---

*Report created: 2026-06-29 — Generation Progress Contract Hardening*
