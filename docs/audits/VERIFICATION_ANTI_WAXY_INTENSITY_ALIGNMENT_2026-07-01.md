# ANTI-WAXY / INTENSITY ALIGNMENT — PHASE 1 VERIFICATION

**Date:** 2026-07-01
**Commit tested:** `3591e6840b7d54591b7388f028223c229f058e9a` — "fix(quality): extend anti-waxy skin negatives to faithful mode"
**Final verdict:** ✅ **PRODUCTION-SAFE WITH KNOWN QUALITY WARNING**

---

## Context

Runtime tests repeatedly showed `SafetyGuardrails` YELLOW with `syntheticAppearance: true` (waxy skin, over-smoothed texture, idealized lighting) concentrated on Faithful-mode portrait outputs. Root-cause audit (Pre-Compliance, 2026-07-01) found Faithful mode's initial generation never received the anti-waxy negative-prompt reinforcement (`V34_CREATIVE_SKIN_NEGATIVES`) that Creative mode already had — that array was gated `renderMode === 'creative'` only. Phase 1 broadened this existing, non-sacred mechanism to also cover Faithful mode, without touching any numeric strength/intensity value or any sacred file.

---

## 1. Mechanism verification — ✅ CONFIRMED

Runtime logs from the deployed commit confirm the fix is live and firing as designed:
- `V34.0 SKIN POLICY enabled` with `renderMode="faithful"`
- `V34.0 anti-waxy skin negatives injected` with `renderMode="faithful"`
- `isHumanCategoryScope=true`
- `+7/7` anti-waxy terms injected (full list applied, none skipped/deduped away)

## 2. Intensity preservation — ✅ CONFIRMED

- Faithful / Intense kept `prompt_strength=0.58` — the same numeric value as before this fix, untouched.
- `intense_strength_applied=true`.
- No numeric strength was reduced; no intensity mapping was changed (verified in the Compliance diff and re-confirmed here at runtime).
- User visually confirmed the output did not feel weaker.
- Intense still felt intense.

## 3. Stability verification — ✅ CONFIRMED

- 2 variants generated, 0 skipped.
- SSE event sent.
- `quantum_scores` saved.
- Stream closed cleanly.
- No runtime regression observed (no `ReferenceError`, no crash, no credit anomaly).

## 4. SafetyGuardrails result — reported honestly, not fully resolved

**Variant 0:**
- YELLOW
- Severity: 35/100
- `syntheticAppearance: true`
- `overSharpening: true`
- Recommendation mentioned slightly waxy skin texture, aggressive sharpening, and a synthetic/airbrushed look.

**Variant 1:**
- YELLOW
- Severity: 25/100
- `syntheticAppearance: true`
- Recommendation said skin texture was slightly too uniform/smooth, but within usable range.

**Note on methodology:** this is a single post-fix observation, not a controlled before/after A/B on the same seed/image. It confirms the mechanism is active and did not make anything worse; it does not by itself quantify how much improvement (if any) it produced versus a specific pre-fix baseline.

## 5. Interpretation

This phase validates that the non-sacred anti-waxy mechanism works and does not weaken intensity. **It does NOT prove that waxy/synthetic appearance is fully solved.** It should be considered a safe Phase 1 improvement, not a complete anti-waxy resolution.

## 6. Rollback decision

**No rollback requested. The patch is safe to keep.**

## 7. Deferred follow-up scope

**Potential next mission: P0 OVER-SHARPENING / TEXTURE PRESERVATION ALIGNMENT**

Scope candidates (not implemented here — documentation only):
- `overSharpening` control
- Aggressive facial sharpening language
- Colorist texture preservation
- Sculptor texture preservation
- Airbrushed/synthetic skin suppression
- Preserve selected intensity
- Avoid weakening intense mode

This follow-up is **not implemented in this mission** — scope is recorded here for future planning only.

## 8. Strategic Derogation note

The next deeper fix may require Strategic Derogation if it touches sacred files such as `signatureBlend.ts`, `faithfulEngine.ts`, `universalMatrix.ts`, or `goldenMasterPrompt.ts` — in particular, Sculptor's own mandate (in `signatureBlend.ts`) currently has zero texture-preservation language, which was identified in the Phase 1 Pre-Compliance audit as the highest-value remaining fix, deferred pending explicit sign-off.

**No Strategic Derogation was used in Phase 1.**

---

`ANTI-WAXY INTENSITY ALIGNMENT PHASE 1 VERIFIED — PRODUCTION-SAFE WITH KNOWN QUALITY WARNING`
