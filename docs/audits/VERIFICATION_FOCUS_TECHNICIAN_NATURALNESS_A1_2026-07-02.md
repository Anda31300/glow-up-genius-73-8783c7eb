# FOCUS × TECHNICIAN PLAYBOOK NATURALNESS — PLAN A1 VERIFICATION

**Date:** 2026-07-02
**Mission:** P0 FOCUS × TECHNICIAN PLAYBOOK NATURALNESS ALIGNMENT — Plan A1 only
**Base commit:** `8c918dc0` (replicate prompt reality alignment)
**Verdict:** ✅ **VERIFIED — PRODUCTION-SAFE, RUNTIME QUALITY VALIDATION PENDING**

---

## Context

Pre-Compliance audit (2026-07-02) established that Faithful/Intense synthetic/waxy output persists because (1) the primary Intense path (Replicate google/nano-banana) consumes ONLY the positive prompt, and (2) that prompt contains un-arbitrated finish directives — Optician "Skin smooth." / "AGGRESSIVE CLARITY", Sculptor "Radiant glow. Luminous skin.", physicsMap glow specs, EXCELLENCE directives without caps — that conflict with realism goals. Plan A1 (validated by user via Universal Loop Pre-Compliance contract) adds one short, positive, terminal **realism arbitration contract** on every provider path, subordinating finish qualities (smoothing, maximum clarity, glow) to microtexture preservation WITHOUT reducing enhancement magnitude. Plan A2 (Gemini/FAL AVOID-list curation) was explicitly NOT implemented. Plan B (Strategic Derogation on `signatureBlend.ts`) remains documented in reserve.

## Implementation summary

Single shared source — `REALISM_ARBITRATION_CONTRACT` exported from `aiClient.ts` (pattern: `buildIntensityContract`), imported by both adapters (no MIRROR copies):

> [REALISM ARBITRATION — final authority on finish]: Execute the requested enhancement fully, at its complete magnitude. Preserve natural human skin microtexture — real pores and natural skin variation must remain visible. Keep eyes anatomically stable: preserve iris color, eyelid geometry, gaze direction, and catchlights. Keep lighting believable and photographic. Glow, clarity, smoothing, or any enhancement finish must never override this realism.

Insertion points (terminal block on each path):
- `aiClient.ts:3430` — Gemini path, after intensity contract, last mutation before `parts.push`
- `falAdapter.ts:186` — FAL path, after intensity contract, before prompt-length warn
- `replicateAdapter.ts:118` — Replicate nano-banana v1, replaces the former local `NANO_BANANA_REALISM_CONTRACT` (superset of its content)

## Post-Resolution Verification (parallel agents)

| Agent | Result |
|---|---|
| **Audit-Source** | ✅ 5/5 PASS — export unique (aiClient.ts:3343), all 7 required contract clauses present, all 3 insertion points confirmed terminal, `buildIntensityContract` textually unchanged |
| **Regression** | ✅ 5/5 PASS — no double-append on any path (geminiAdapter passes prompt through unchanged); out-of-scope paths (FAL Kontext, FAL FLUX i2i, Replicate NB2) untouched; all `callGeminiImageGeneration` callers are human-subject image generation (Master Canvas, composition pass, diagnose-focus) — contract benign everywhere; AVOID lists byte-identical; 19 `_test.ts` files — zero reference to touched symbols; no circular import (aiClient imports no modelAdapter) |
| **Type-Safety** | ✅ inline — `tsc --noEmit` exit 0; no new types; import direction adapters→aiClient pre-existing |
| **Cross-Module** | ✅ folded into Regression — all usage sites enumerated (7), each generation flows through exactly one terminal provider function |

Micro-fix applied during Post-Compliance: stale comment at `replicateAdapter.ts:14` updated to reference the shared contract (comment-only, in-scope file).

## Guarantees confirmed

- **Intensity preserved** — intensity tiers, `buildIntensityContract` text, mode mappings, strength matrices: untouched. Contract's first sentence re-asserts full magnitude.
- **A2 not implemented** — AVOID merge blocks (Gemini `aiClient.ts:3386-3418`, FAL `falAdapter.ts:147-176`, NB2) byte-identical.
- **No sacred files touched** — technician playbooks, source negatives, focus packs, physicsMap: all intact.
- **Dynamic Directive Engine not activated. Provider routing unchanged. Scoring/billing/Freemium Blur Gate untouched.**

## Known in-scope limits

- **Replicate NB2 (premium primary path) does not receive the contract** — listed under Plan A2 in the validated Pre-Compliance contract; deferred.
- FAL Kontext (refinement) similarly out of A1 scope.
- Contract is appended unconditionally (all categories) — consistent with the prior `8c918dc0` behavior on Replicate; irrelevant clauses are ignored by the model on non-human content.

## Runtime validation plan (pending user testing)

Expected logs: `realism_arbitration_appended=true provider=gemini|fal_nano_banana|replicate_nano_banana`. Visual check on Faithful/Intense portrait (2-3 generations — no seed control on any nano-banana path), reading SafetyGuardrails `syntheticAppearance` / `overSharpening` / severity. If residual synthetic finish persists: evaluate Plan A2, then Plan B (Strategic Derogation, `signatureBlend.ts` — 5 documented micro-edits).

## Launch readiness

- **Execution:** ✅ complete (3 files, minimal additive hunks, 30 insertions / 10 deletions)
- **Verification:** ✅ complete (agents above)
- **Readiness:** ✅ safe to deploy — additive prompt-only change, rollback = revert 1 commit

---

`FOCUS TECHNICIAN PLAYBOOK NATURALNESS A1 VERIFIED — PRODUCTION-SAFE, RUNTIME QUALITY VALIDATION PENDING`
