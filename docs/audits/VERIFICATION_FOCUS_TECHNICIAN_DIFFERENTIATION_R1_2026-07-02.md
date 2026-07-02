# FOCUS × TECHNICIAN PLAYBOOK DIFFERENTIATION — PLAN R1 VERIFICATION

**Date:** 2026-07-02
**Mission:** P0 FOCUS × TECHNICIAN PLAYBOOK DIFFERENTIATION / NATURALNESS RECOVERY — Plan R1 only
**Base commits:** `8c918dc0` (prompt reality) → `25e9c9dc` (A1 realism arbitration) → `49888534` (A1 docs)
**Verdict:** ✅ **VERIFIED — PRODUCTION-SAFE, RUNTIME DIFFERENTIATION VALIDATION PENDING**

---

## Root cause addressed (from validated Pre-Compliance + Addendum)

`TECHNICIAN_CREATION_BLUEPRINT.md` §1 documents the ⚡ Focus Mandate (position [25], per technicien × focus × intensité, built at `enhance-image/index.ts:2851-2997`) as "la DERNIÈRE INSTRUCTION — poids absolu max" for FLUX/Nano Banana (recency-weighted attention). PROVEN BY CODE: since V34 (AVOID suffix), Plan A intensity contract (2026-06-12) and A1 realism arbitration (2026-07-02), the provider adapters appended 450-1500 chars of COMMON blocks AFTER [25] — demoting the single most differentiating block of the system and making all variants end with identical text. This matches the user-reported symptom "less representative of each technician's own playbook".

## Fix implemented (R1 — terminal echo, non-destructive)

- `GenerationOptions.terminalMandate?: string` (modelAdapters/types.ts:21 + aiClient inline type :3361)
- enhance-image: outer-scope carrier `variantTerminalMandate` (:2441, beside `effectiveBlendIndex` — documented house pattern); captured byte-identical to the existing in-place FOCUS MANDATE line (:3002, original append at :2997 preserved); passed to the dispatcher (:3500)
- Final prompt order on all three provider paths is now: `…[24][25] → AVOID (Gemini/FAL) → intensity contract → realism arbitration → ⚡ FOCUS MANDATE [TECH]` — mandate appended at `aiClient.ts:3438` (before parts.push :3446), `falAdapter.ts:190`, `replicateAdapter.ts:121` (before input :127)
- `geminiAdapter.ts:39` — 1-line explicit-mapping pass-through (**user-approved strictly-required deviation** from the allowed-files list)
- Honest logs: `terminal_mandate_populated techId= focus= intensity=` (enhance-image) + `terminal_mandate_appended=true provider= techId= intensity=` (each adapter)

## Post-Resolution Verification (parallel agents) — 12/12 PASS

| Agent | Result |
|---|---|
| **Audit-Source / Cross-Module** | ✅ 6/6 — types present; scope chain valid (declaration :2441 reaches call :3500, single assignment :3002); byte-identical echo text; mandate is the FINAL prompt mutation on all 3 paths; geminiAdapter mapping present; all 10 repo occurrences enumerated — every consumer uses it; **no double-append across provider fallbacks** (each adapter builds from the original immutable `prompt` param) |
| **Regression** | ✅ 6/6 — creative mode byte-identical (assignment doubly faithful-guarded :2784/:2442, creative else :3011 never assigns); Identity Pass/Biometric Fortress/composition/micro-polish direct calls unchanged (zero terminalMandate); `buildIntensityContract` and `REALISM_ARBITRATION_CONTRACT` textually unchanged; original in-place mandate append preserved (:2997); git diff = exactly the 6 allowed files; 0 of 19 `_test.ts` files touch the changed shapes |
| **Type-Safety** | ✅ inline — `tsc --noEmit` exit 0; optional field, no breaking shape change |

## Guarantees

- R2 / R3 / A2 NOT implemented. Technician playbooks NOT rewritten — mandate text reused verbatim.
- Sacred files untouched. Dynamic Directive not activated. Routing/scoring/billing/Freemium untouched.
- Intensity preserved: intensity tiers, strength values, mode mappings intact; mandates are intensity-aware by construction.
- Naturalness protected: realism arbitration remains on all paths, immediately before the mandate.

## Known in-scope limits

- Replicate NB2 (premium) and FAL Kontext (refinement) receive no echo (consistent with A2 deferral).
- Mandate appears twice in the prompt (original position + terminal echo) — intentional ("echo, not destructive movement"), ~150-400 chars/variant.
- Variants without a focus mandate (unmapped focus) end with the realism arbitration block (A1 behavior).

## Runtime validation plan (pending user testing)

Logs: `terminal_mandate_populated` + `terminal_mandate_appended=true provider=… techId=…` per variant. Visual: Faithful/Intense generation with a mapped focus (Full Image / Make-up / Hairstyle / Background) — variants should read more distinctly per technician; SafetyGuardrails should not regress. If differentiation remains weak → R3 (blueprint §2 language modernization, Strategic Derogation) is the documented next candidate.

---

`FOCUS TECHNICIAN DIFFERENTIATION R1 VERIFIED — PRODUCTION-SAFE, RUNTIME DIFFERENTIATION VALIDATION PENDING`
