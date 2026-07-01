# VERIFICATION — Auto Resolved Technician UI Truth Phase B4

**Date:** 2026-07-01
**Mission:** B4 — Expose backend-resolved Auto technician metadata to the frontend, honestly, so Auto slots display `Auto → [Resolved Technician]` only when backend actually resolved one.
**Base HEAD (pre-B4):** `ebac34d5488d3200ee645a156e1e5050d0d36495` (chore: rebuild frontend with Auto technician flag — B3 tip)
**Status:** ✅ PHASE B4 COMPLETE — RESOLVED TECHNICIAN UI TRUTH WIRED END-TO-END

---

## Scope

Additive only. No prompt changes, no dynamic directive activation, no scoring/DB/credit changes, no Magic Eraser / Master Canvas changes, no `faithfulEngine.ts`, no `signatureBlend.ts` edits, no `analyze-image` changes.

**Files changed (4):**
- `supabase/functions/enhance-image/index.ts` (+2)
- `src/types/enhancement.ts` (+2)
- `src/hooks/useEnhancementGeneration.ts` (+2)
- `src/components/VariantCarousel.tsx` (+15/-2)

Total: 4 files, +19/-2.

---

## B1/B2/B3 recap

- **B1**: Dynamic Directive Engine shadow-mode only, `DIRECTIVE_ENGINE_SHADOW` logs, zero prompt injection. Unaffected by B4.
- **B2**: Backend resolves `technician: "auto"` to a real technician behind `ENABLE_AUTO_TECHNICIAN`, but explicitly **omitted** `resolvedTechnician` from the SSE payload for auto slots (documented gap, `VERIFICATION_AUTO_TECHNICIAN_SELECTION_PHASE_B2.md:246`, deferred to "Phase B4 (preview label)").
- **B3**: Frontend Auto slot picker live behind `VITE_ENABLE_AUTO_TECHNICIAN`, displays honest plain `Auto` label. Explicitly flagged `B4 preview label "Auto → Technician" ❌ not implemented` (`VERIFICATION_AUTO_TECHNICIAN_UI_PHASE_B3.md:187`).

B4 closes exactly this gap — no more, no less.

---

## Plan implemented

**Plan A** (approved): add `resolvedTechnician` to the existing SSE `settings` object, only when backend Auto actually resolved. `selectedTechnician` (manual mode) stays untouched and semantically separate.

### Backend — `supabase/functions/enhance-image/index.ts`
Final SSE `variant` event, `settings` object (~line 4431-4439):
```ts
...(_resolvedAutoTech !== null ? { resolvedTechnician: _resolvedAutoTech } : {}),
```
`_resolvedAutoTech` (declared line 2449, `TechnicianType | null`) is assigned only inside the existing triple/quad gate: `autoTechnicianEnabled && userRequestedAuto && _sPlan.isAutoMode` (line 2488) **and** `_sPlan.selectedActions.length > 0` (line 2489) — the same gate that already drives the pre-existing `AUTO_RESOLVED` log and `effectiveBlendIndex` promotion. No new gate logic was introduced; B4 only reads a value already computed by B2.

### Frontend types — `src/types/enhancement.ts`
```ts
/** B4: backend-resolved technician when slot value is 'auto'. Present ONLY when backend actually resolved — never a default/inferred value. */
resolvedTechnician?: string;
```

### Frontend parsing — `src/hooks/useEnhancementGeneration.ts`
```ts
resolvedTechnician: typeof data.settings?.resolvedTechnician === 'string' ? data.settings.resolvedTechnician : undefined,
```
Raw passthrough, no cast, no inference — validation deferred to the render layer.

### Frontend rendering — `src/components/VariantCarousel.tsx`
Both Auto-slot label sites (header block, ~line 361-372; strategy detail block, ~line 726-738):
```ts
const resolved = variant.resolvedTechnician;
const autoLabel = (resolved && resolved in TECHNICIAN_LABELS)
  ? `${catLabel} ${slotIndex + 1} — Auto → ${TECHNICIAN_LABELS[resolved as TechnicianSlug][lang] ?? TECHNICIAN_LABELS[resolved as TechnicianSlug]['en']}`
  : `${catLabel} ${slotIndex + 1} — Auto`;
```
Cast to `TechnicianSlug` occurs strictly inside the `in TECHNICIAN_LABELS` guard — never on the unguarded raw value.

---

## Post-Resolution Verification — 4 Parallel Agents (mandatory per glow-up-protocol, FE↔BE contract change)

| Agent | Verdict | Key finding |
|---|---|---|
| **Audit-Source** | ✅ CONFIRMED (4/4 claims) | All 4 file edits exist exactly as designed, with correct file:line evidence; gate logic on `_resolvedAutoTech` confirmed non-null only on genuine resolution. |
| **Regression** | ✅ NO REGRESSION RISK | Manual-mode fallback chain (`selectedTechnician → technicianSlots[slot] → DEFAULT_SLOT_TECHNICIANS[slot]`) byte-identical to pre-B4; `resolveTechnicianSlug()` untouched; `variant_start` handler untouched; no existing test asserts on `settings` shape. |
| **Type-Safety** | ✅ PASS (4/4 items) | `tsc --noEmit` exit 0, zero output; camelCase `resolvedTechnician` consistent across all 3 files (no `resolved_technician` drift — V25.0 casing lesson respected); cast strictly guarded; zero `any` introduced. |
| **Cross-Module** | ✅ WIRED CORRECTLY (4/4 items) | Field name/casing identical backend↔frontend; value flows from SSE parse into the pushed variant object without being dropped; `TECHNICIAN_LABELS`/`TechnicianSlug` in scope at both render sites; backend `TechnicianType` (`_shared/signatureBlend.ts:1172`) and frontend `TechnicianSlug` (`technicianSlots.ts:3`) are byte-identical 5-way unions (`sculptor\|colorist\|optician\|restorer\|eclairagiste`) — no vocabulary mismatch that would silently defeat the `in TECHNICIAN_LABELS` guard. |

No blocker, no forbidden-file touch, no scope expansion surfaced by any of the 4 agents.

---

## Forbidden-file proof

```
git diff --name-only | grep -iE "faithfulEngine|signatureBlend|buildQuantumDirective|analyze-image|scoring|universalMatrix|promptGenerator|goldenMasterPrompt"
→ no matches (exit 1)
```
No DB migration files, no credit-logic files, no Magic Eraser / Master Canvas files touched.

---

## Label Truth Invariant — proof

- Manual slot → unchanged, renders `TECHNICIAN_LABELS[slug][lang]` (untouched code path).
- Auto slot + `resolvedTechnician` present and valid → `Auto → [Resolved Technician]`.
- Auto slot + no `resolvedTechnician` (flag off, or insufficient findings) → plain `Auto` (identical to pre-B4 behavior).
- No default-technician fallback reachable from the Auto branch — `DEFAULT_SLOT_TECHNICIANS[slotIndex]` is only referenced in the non-auto branch, structurally unreachable once `ctxSlugRaw === 'auto'` is true.
- `resolvedTechnician` is never emitted as `null`, `""`, or a hardcoded default by the backend (confirmed by Audit-Source).

---

## Validation results

- `node_modules/.bin/tsc --noEmit` → **0 errors** (fallback command per project CLAUDE.md, since the rtk-wrapped `tsc` is unavailable in this environment).
- `deno check` → **unavailable locally** (`deno: program not found` — pre-existing environment limitation, not introduced by this change). **Action required post-push: verify the backend GitHub Actions CI run is green** (deno check/test runs there); if it fails, this is a genuine signal to investigate, not a false positive.
- No dev server / manual browser smoke test was run in this session (no `dangerouslyDisableSandbox`, no local Supabase/Vite invoked). Recommend a manual pass through the 4 runtime scenarios (manual / auto-off / auto-resolved / auto-skipped) at the next opportunity to interact with a running instance.

---

## Rollback plan

Single commit, additive-only, no schema/migration, nothing persisted to DB (SSE-only field). Revert = `git revert <this-commit-hash>`. No data-migration risk.

---

## Launch Readiness

- **Execution completeness:** ✅ all 4 files match the approved Plan A design.
- **Regression safety:** ✅ confirmed by dedicated parallel agent.
- **Type/contract integrity:** ✅ tsc clean, vocabulary parity confirmed cross-module.
- **Outstanding dependency:** ⚠️ Deno CI check pending (must be confirmed green post-push before considering the backend leg fully verified).
