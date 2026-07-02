# P0 OVER-SHARPENING / TEXTURE PRESERVATION — PLAN A VERIFICATION

**Date:** 2026-07-01
**Commit tested:** `bd5bbd62363af966c85ba30f34a79fc0c76dc56e` — "fix(quality): add anti-oversharpening texture negatives"
**Final verdict:** ✅ **PRODUCTION-SAFE WITH KNOWN QUALITY WARNING**

---

## Context

Following Phase 1 anti-waxy alignment (see `VERIFICATION_ANTI_WAXY_INTENSITY_ALIGNMENT_2026-07-01.md`), runtime `SafetyGuardrails` testing continued to show `overSharpening: true` alongside `syntheticAppearance: true` on Faithful/Intense portraits. Root-cause audit traced the sharpening behavior to `HARD_SHARPEN_MODE` inside `signatureBlend.ts` (sacred, would require Strategic Derogation — not touched in this mission). Plan A is a symptom-level, non-sacred mitigation: a new anti-over-sharpening negative-prompt block added to `supabase/functions/enhance-image/index.ts`, reusing the same `creativeSkinPolicy.enabled` gate and merge/dedupe pattern as the Phase 1 anti-waxy negatives. Additive only — no numeric strength/intensity value, no sacred file, no `HARD_SHARPEN_MODE` logic was touched.

---

## 1. Mechanism verification — ✅ CONFIRMED

Runtime logs from the deployed commit confirm the fix is live and firing as designed:
- `V34.0 anti-over-sharpening negatives injected`
- `renderMode="faithful"`
- `isHumanCategoryScope=true`
- `+12/12` anti-over-sharpening terms injected (full list applied, none skipped/deduped away)

## 2. Anti-Waxy Phase 1 confirmation — ✅ STILL ACTIVE

Phase 1 mechanism continues to fire alongside Plan A, unaffected by this change:
- `V34.0 anti-waxy skin negatives injected`
- `renderMode="faithful"`
- `isHumanCategoryScope=true`
- `+7/7` anti-waxy terms injected

## 3. Intensity preservation — ✅ CONFIRMED

- `prompt_strength=0.58` — unchanged.
- `intense_strength_applied=true`.
- CM4 final strength remained `0.58`.
- No intensity reduction observed.

## 4. Stability verification — ✅ CONFIRMED

- 3 variants generated, 0 skipped.
- `quantum_scores` saved.
- Stream closed cleanly.
- No runtime regression observed (no `ReferenceError`, no crash, no credit anomaly).

## 5. SafetyGuardrails result — reported honestly, not fully resolved

- `overSharpening` appears mitigated on visible checked variants.
- `syntheticAppearance` remains `true`.
- At least one variant still returned **YELLOW**, severity **35/100**.
- `artifactIntroduction` appeared `true` on one variant.
- Recommendation mentioned synthetic skin textures.
- Recommendation mentioned slight eye-area hallucinations.
- Recommendation mentioned a digital render look.

## 6. Interpretation

Plan A works mechanically. Plan A is safe to keep. Plan A may have mitigated `overSharpening`. Plan A does **not** fully solve `syntheticAppearance`.

The deeper follow-up should target:
- Synthetic skin texture
- Eye-area hallucinations
- Digital render look

## 7. Rollback decision

**No rollback requested. The patch is safe to keep.**

## 8. Deferred next mission

**P0 SYNTHETIC SKIN / EYE-AREA HALLUCINATION ALIGNMENT**

Scope candidates (not implemented here — documentation only):
- Synthetic skin texture suppression
- Eye-area hallucination correction
- Digital render look mitigation

This follow-up is **not implemented in this mission** — scope is recorded here for future planning only.

## 9. Strategic Derogation note

The next deeper fix may require Strategic Derogation if it touches sacred files such as:
- `signatureBlend.ts`
- `faithfulEngine.ts`
- `universalMatrix.ts`
- `goldenMasterPrompt.ts`

**No Strategic Derogation was used for Plan A.**

---

`P0 OVER-SHARPENING TEXTURE PLAN A VERIFIED — PRODUCTION-SAFE WITH KNOWN QUALITY WARNING`
