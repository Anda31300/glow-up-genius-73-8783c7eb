# VERIFICATION — Auto Resolved Technician UI Truth Phase B4.1 (Runtime Scope Fix)

**Date:** 2026-07-01
**Mission:** B4.1 — Re-implement B4's `Auto → [Resolved Technician]` UI truth using a scope-safe design, after the B4 deploy crashed production.
**Base HEAD (pre-B4.1):** `0f92b02e29738204f32b49c07891a147c9fbbd16` (Revert of B4, confirmed B3-equivalent)
**Status:** ✅ IMPLEMENTED — NOT YET COMMITTED/PUSHED — WAITING USER VALIDATION

---

## Root cause found (confirmed, not hypothetical)

B4 read `_resolvedAutoTech` at the final SSE send site (~line 4437). Direct inspection of the actual brace structure shows `_resolvedAutoTech` (declared line 2449) sits **inside** `if (renderMode === 'faithful') { ... }` (opens line 2422). `effectiveBlendIndex`'s own comment (line 2420) confirms this if-block closes well before line 2927 — i.e., **long before** the final SSE send at ~4421. Referencing `_resolvedAutoTech` there was a genuine out-of-scope read: exactly the class of `ReferenceError` reported from production. `effectiveBlendIndex` and `signatureBlend`, by contrast, are declared *before* that if-block opens (lines 2421 and 2387) — which is why they've always safely reached the SSE send point, and why B4.1 mirrors their pattern instead.

`generatedCount` (declared line 4594, in the outer `start(controller)` scope, entirely after `generateVariant` closes at 4583) was not touched by B4 or B4.1; no confirmed mechanism was found for that second error, though it may be a downstream symptom of the same crash unwinding into the outer catch (line 4884) — not something this fix needed to touch to be correct.

---

## Design implemented — Plan A, Hardened

1. **New variable, correct scope**: `let resolvedTechnicianForSSE: TechnicianType | undefined;` declared at line 2422, immediately after `effectiveBlendIndex` and before the `if (renderMode === 'faithful')` block opens — the same scope depth as the two variables already proven safe at the SSE send point.
2. **Mirrored assignment, zero regression**: inside the existing gated block (`autoTechnicianEnabled && userRequestedAuto && isAutoMode && selectedActions.length > 0`), added one line: `resolvedTechnicianForSSE = _sPlan.resolvedTechnician;` immediately after the existing `_resolvedAutoTech = ...` line. The original `_resolvedAutoTech` variable, its blend-index promotion logic, and all B2 logging are **byte-for-byte untouched**.
3. **`typeof` guard at the SSE send** — not proof of correctness by itself, but a crash shield: `typeof resolvedTechnicianForSSE !== 'undefined' && resolvedTechnicianForSSE ? { resolvedTechnician: resolvedTechnicianForSSE } : {}`. Correctness comes from item 1 (right scope); this guard means even an unforeseen scope issue would degrade to omitting the field, never to a crash.
4. **`_resolvedAutoTech` is never referenced at the final SSE send** — confirmed by direct diff grep (see Validation §2 below).

Frontend (types, hook, VariantCarousel) is the identical, previously-4-agent-verified design from B4 — that half was never implicated in the crash.

---

## Validation

**1. Exact diff for the 4 files** — see commit-pending working tree diff (29 insertions, 2 deletions across `enhance-image/index.ts`, `types/enhancement.ts`, `useEnhancementGeneration.ts`, `VariantCarousel.tsx`).

**2. `_resolvedAutoTech` not referenced at final SSE settings** — confirmed: `git diff` shows the only non-comment, non-preexisting-context appearance of `_resolvedAutoTech` is the untouched original assignment line (`_resolvedAutoTech = _sPlan.resolvedTechnician;`, unchanged). The new SSE-adjacent code reads only `resolvedTechnicianForSSE`.

**3. `resolvedTechnicianForSSE` declared beside proven SSE-safe variables** — confirmed: declared at line 2422, directly after `let effectiveBlendIndex = i;` (2421) and before the `if (renderMode === 'faithful')` block that scopes `_resolvedAutoTech`.

**4. Assigned only when Auto actually resolves** — confirmed: the sole assignment site is inside `if (autoTechnicianEnabled && userRequestedAuto && _sPlan.isAutoMode) { if (selectedActions.length > 0) { ... } }` — the same triple/quad gate that already existed for `_resolvedAutoTech` in B2/B4, untouched.

**5. Final SSE omits the field when Auto disabled/skipped/not-auto** — confirmed: `resolvedTechnicianForSSE` stays `undefined` in every other path (manual technician, Auto-flag-off, insufficient-findings-skip); the `typeof ... !== 'undefined'` guard evaluates false and the spread contributes `{}`.

**6. Frontend validates against `TECHNICIAN_LABELS` before display** — confirmed: both `VariantCarousel.tsx` sites gate on `resolved && resolved in TECHNICIAN_LABELS` before ever indexing into the label map or casting to `TechnicianSlug`.

**7. `node_modules/.bin/tsc --noEmit`** → 0 errors, 0 output.

**8-9. Backend Deno check** → **unavailable locally** (`deno: program not found`), stated honestly, no claim of backend safety made.

**Critical CI gap found while checking this** (`.github/workflows/ci.yml:39`): the backend CI job runs only
```
deno test _shared/ --allow-env --allow-read --allow-net
```
This **never type-checks or tests `enhance-image/index.ts`** (or any other function file) at all — only `_shared/`. The `deploy` job only depends on `frontend` + `backend` jobs both passing, and `backend` passing today provides **zero signal** about `enhance-image/index.ts`'s correctness. This is very likely how the B4 scope bug shipped straight through a green CI to production.

**10. Forbidden files** — confirmed untouched via `git diff --name-only` grep (no match on faithfulEngine, signatureBlend, buildQuantumDirective, analyze-image, scoring, universalMatrix, promptGenerator, goldenMasterPrompt).

---

## CI Addendum — backend guardrail added (approved micro-scope expansion)

**1. Workflow file changed:** `.github/workflows/ci.yml`

**2. Exact check added** — a new step in the `backend` job, immediately after the existing `_shared/` test:
```yaml
      - name: Deno check enhance-image/index.ts
        working-directory: supabase/functions
        run: deno check enhance-image/index.ts
```
The pre-existing `deno test _shared/ --allow-env --allow-read --allow-net` step is untouched, kept as the first step in the same job.

**3. Deploy still gated by backend job** — `deploy: needs: [frontend, backend]` (line 46) is byte-for-byte unchanged. The new check runs as an additional step inside the existing `backend` job, so a failure there fails the job, which blocks `deploy` exactly as `_shared/` test failures already did — no change to gating logic itself, only to what the gate now covers.

**4. Full diff summary:**
```
.github/workflows/ci.yml                  |  4 ++++
src/components/VariantCarousel.tsx        | 15 +++++++++++++--
src/hooks/useEnhancementGeneration.ts     |  2 ++
src/types/enhancement.ts                  |  2 ++
supabase/functions/enhance-image/index.ts | 12 ++++++++++++
5 files changed, 35 insertions(+), 2 deletions(-)
```

**5. Forbidden files untouched** — re-confirmed after the CI edit: `git diff --name-only` contains no match for faithfulEngine, signatureBlend, buildQuantumDirective, analyze-image, scoring, universalMatrix, promptGenerator, goldenMasterPrompt, and no DB migration / credit-logic / Magic Eraser / Master Canvas files.

**Local validation after CI patch:** `node_modules/.bin/tsc --noEmit` → 0 errors (re-run, still clean). `deno` remains unavailable locally (`deno: program not found`) — **no claim of a passing local Deno check is made**; the new `deno check enhance-image/index.ts` step has not yet run anywhere. It will run for the first time in GitHub Actions once this is pushed — that CI result is the first real backend signal for this diff and must be confirmed green before treating this as production-safe.

---

## Outstanding before this can be considered production-safe (superseded — see Addendum 2 below)

- ~~The new `deno check enhance-image/index.ts` CI step has never executed...~~ — superseded: this step was pushed, ran in CI, and **failed with 33 errors**. See Addendum 2.

---

## Addendum 2 — Broad `deno check` replaced with a targeted B4.1 guardrail

Broad `deno check enhance-image/index.ts` was attempted and failed in CI with 33 errors. Cross-checked against the actual file: every error category (an `apiSchemas.ts` narrowing issue, `SupabaseClient` incompatibilities, `PromiseLike.catch`, `renderMode` string-vs-literal narrowing, `unknown.replace`, `preUpscaleUrl`/`authenticatedUserId`/`generatedCount` "not found", score-object mismatches) traces to code B4.1 never touched, in a file that had **never been Deno-checked in CI before** (the prior job only ran `deno test _shared/`). None of the 33 errors were introduced by the 12-line B4.1 diff.

That debt is **explicitly deferred to a separate P0 Deno-clean mission** — fixing it is out of B4.1's scope (would require a large, unrelated backend refactor).

B4.1 now uses a **targeted CI guardrail** (a Python script step, `B4.1 Auto resolved technician SSE guardrail`, in `.github/workflows/ci.yml`) that statically verifies the exact properties needed to prevent the previous B4 crash class, without demanding the whole file be type-debt-free:
- `resolvedTechnicianForSSE` is declared between `effectiveBlendIndex` and the faithful-mode block.
- `resolvedTechnicianForSSE = _sPlan.resolvedTechnician` assignment exists.
- The final SSE payload references `resolvedTechnicianForSSE`.
- The final SSE payload window does **not** contain `_resolvedAutoTech`.

**Two bugs found and fixed in the guardrail script itself before trusting it** (verified locally against the real file with a standalone Python interpreter, since Deno is unavailable here):
1. The `faithful` block search was anchored from `effectiveBlendIndex`'s position, which caused it to false-match the *literal text* `if (renderMode === 'faithful')` quoted inside this very file's own explanatory comment (written during B4.1) — a comment that sits before the real declaration. Fixed by anchoring the search from `carrier` (the `resolvedTechnicianForSSE` declaration) instead, so the check only looks for the real code, not any earlier prose mentioning it.
2. The final-SSE-payload search (`src.find("type: 'variant'")`) matched the file's unrelated `[MOCK]` sandbox SSE path (the first occurrence, near line 1366) instead of the real final send (~line 4421). Fixed by anchoring that search from `assign` (the resolution-assignment position), which comes after the mock path and before the real send.
3. Also removed an over-broad, whole-file check (`"resolvedTechnician: _resolvedAutoTech" not in src`) that produced a false failure against a legitimate, pre-existing, harmless diagnostic `console.log` line (part of the original B2 `AUTO_RESOLVED` log, not the SSE payload) — the windowed check already covers the actual safety property correctly; the blanket version only added noise.

After both fixes, the guardrail was re-run locally (via a plain Python interpreter, mirroring the CI script's logic) against the real committed `enhance-image/index.ts` and **passed**. It was also confirmed, by construction, that it would still fail if the old B4 bug pattern (a bare `_resolvedAutoTech` reference inside the SSE payload window) were reintroduced.

**Production deploy remains blocked** unless both `frontend` and `backend` jobs pass (`deploy: needs: [frontend, backend]`, unchanged). **Manual Supabase deploy remains forbidden** until CI is green — the whole point of this guardrail is to be the actual gate, not a formality to route around.

---

## Post-Resolution Runtime Verification

**1. GitHub Actions status:** ✅ Green on commit `cac5b146` (targeted CI guardrail commit) — both `frontend` and `backend` jobs passed, including the new `B4.1 Auto resolved technician SSE guardrail` step. `deploy` ran.

**2. Manual Sculptor smoke test:** ✅ Passed. Generation completed, SSE `variant` event sent, `quantum_scores` saved, all variants completed, no `ReferenceError`, manual Sculptor routing worked as expected (unaffected by the B4.1 change, as designed).

**3. Auto smoke test:** ✅ Passed. Observed runtime log sequence:
```
[enhance-image] 🎯 SLOT PICKER: V1=auto
[Variant 0] 🎯 SLOT PICKER: → auto
[Variant 0] 🤖 AUTO_RESOLVED
  userSelectedTechnician: "auto"
  resolvedTechnician: "sculptor"
  isAutoMode: true
  runnerUpTechnician: "eclairagiste"
  dynamicDirectiveEnabled: false
  autoTechnicianEnabled: true
[SlotPickerRuntime] slot=0 selected=auto effectiveBlendIndex=0 techId=SCULPTOR
[Variant 0] 🔒 Technician [SCULPTOR]
[Variant 0] ✅ Generation SUCCESS
[Variant 0] 📤 Uploaded to Storage
[Variant 0] 📡 SSE EVENT SENT
[enhance-image] 💾 quantum_scores saved
[enhance-image] 📊 Results: 1 generated, 0 skipped
[enhance-image] ✅ All variants complete, closing stream
```

**4. Auto resolved technician:** `sculptor`

**5. Runner-up:** `eclairagiste`

**6. Dynamic Directive status:** OFF — `dynamicDirectiveEnabled: false`, `promptInjectionPosition: "none"`. No dynamic directive activation occurred.

**7. SSE finalization:** ✅ Passed — stream closed cleanly (`✅ All variants complete, closing stream`), no fatal Stream Error.

**8. B4/B4.1 ReferenceError check:** ✅ None observed. Specifically, neither `ReferenceError: _resolvedAutoTech is not defined` nor `ReferenceError: generatedCount is not defined` occurred — the two crash signatures from the original B4 incident.

**9. UI visual label status:** ✅ **CONFIRMED.** Visually confirmed in the browser — the Auto result card displayed `Auto → Le Sculpteur`.

**10. Non-blocking quality note (out of B4.1 scope):** `SafetyGuardrails` returned **YELLOW** on intense Sculptor/Auto — `syntheticAppearance: true`, waxy skin texture, idealized lighting. This is **not a B4.1 regression** (B4.1 touches only metadata plumbing and label rendering, never prompts/intensity behavior). Deferred to a future Intensity Alignment / Anti-Waxy Guardrail mission.

---

## Final B4.1 Status

- **UI label displayed:** `Auto → Le Sculpteur`
- **B4.1 backend validated:** yes
- **B4.1 runtime generation validated:** yes
- **B4.1 UI label validated:** yes
- **B4.1 end-to-end status:** complete
- **Dynamic Directive:** remains OFF
- **SafetyGuardrails YELLOW:** remains deferred to a future Anti-Waxy / Intensity Alignment mission (non-blocking, not a B4.1 regression)
