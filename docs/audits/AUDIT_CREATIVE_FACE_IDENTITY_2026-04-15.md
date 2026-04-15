# AUDIT — Creative Mode Face Identity Preservation
**Date:** 2026-04-15
**Scope:** Why Creative (Magic Transform) mode doesn't faithfully reproduce input faces
**Method:** Full pipeline forensic trace (prompt → strength → model → scoring → corrective)

---

## Executive Summary

Creative mode has **extensive text-based identity preservation** in prompts (BIOMETRIC IDENTITY SUFFIX, EXPRESSION ANCHOR, IDENTITY PROTECTION, FACIAL VOLUME LOCK — ~2000 chars of forensic instructions). However, these are **SOFT constraints** that the diffusion model routinely ignores at high `strength` values.

The **real** face preservation comes from 3 mechanisms — all of which are **disabled or absent** during initial 4-variant Creative generation:

| Mechanism | Status during initial Creative generation |
|-----------|------------------------------------------|
| Identity Pass (double-pass at 0.22-0.28 strength) | **NEVER triggered** — requires `isRefinement` or `singleShotMode` |
| Face Lock (per-face biometric data from Gemini) | **Single-person: SKIPPED** — only injected when `face_descriptions.length > 1` |
| Character Lock (saved identity profile) | **Optional** — requires explicit user activation + saved profile |

**Root cause: The system has no structural identity preservation for the initial Creative generation of single-person portraits.**

---

## Pipeline Forensic Trace

### 1. Strength Values — The Hard Constraint

`universalMatrix.ts` FLUX_MATRIX:
```
creative: { subtle: 0.48, balanced: 0.63, intense: 0.68 }
faithful: { subtle: 0.30, balanced: 0.40, intense: 0.50 }
```

At `strength=0.63` (balanced) or `0.68` (intense), 63-68% of the image latent is replaced with noise then regenerated from the text prompt. Faces — being high-frequency detail with small pixel footprint — are the MOST vulnerable to this denoising.

**Comparison:** Faithful mode uses 0.30-0.50, which is why faces are much better preserved there.

Additional boosters can push strength even higher:
- BLUR_BOOST: `+0.08` if image is blurry → creative intense can reach **0.76**
- ERASER_BOOST: `+0.05` per removal point
- OUTPAINTING_MIN_STRENGTH: overrides if too low
- COMPOUND_MAX_STRENGTH: cap exists but **exempts** `creative + intense` (line 1989)

### 2. Model Capabilities — No Face Conditioning

Both generation models are **pure img2img** with zero face-specific technology:

| Model | Type | Face Conditioning |
|-------|------|-------------------|
| Nano Banana (via WebBridge/Gemini) | img2img | None — text + image + strength only |
| FLUX 2 MAX (via Replicate) | img2img | None — text + image + strength only |

**Missing:** IP-Adapter, ControlNet Face, InsightFace embedding, FaceSwap, face-aware inpainting mask, face region protection.

The model receives:
1. `variantPrompt` (text with identity instructions)
2. `workingImage` (the input image)
3. `finalStrength` (how much to change)

At high strength, the text prompt's identity instructions compete with the creative transformation instructions. The model has no way to "know" which pixels are the face vs the background.

### 3. Prompt Identity Instructions — Extensive but Soft

The Creative engine (creativeEngine.ts) has **5 layers** of identity preservation text:

1. **EXPRESSION ANCHOR** (line 84-97/221-234/356-370): "FACIAL VOLUME LOCK: Maintain original face leanness. Do NOT add volume to cheeks."
2. **IDENTITY PROTECTION** (line 1026-1031): Lists forbidden operations: "different person, changed face shape, altered bone structure"
3. **BIOMETRIC IDENTITY SUFFIX** (line 1059-1097): 40+ lines of forensic-level instructions about osteology, myology, skeletal re-alignment
4. **IDENTITY PARASITE NEUTRALIZER** (line 1101-1134): Sanitizes terms like "contoured face" → "naturally shaded face"
5. **Skin tone preservation**: Multiple directives about melanin, SSS, pore preservation

**Problem:** All of these are TEXT instructions. In diffusion models, text is a conditioning signal — it guides the denoising process but does NOT hard-lock pixel regions. At strength 0.63-0.68, the model has enough freedom to substantially alter the face despite these instructions.

### 4. Identity Pass — The Missing Safety Net

`enhance-image/index.ts:2282-2284`:
```typescript
const shouldRunIdentityPass =
  (singleShotMode && shouldReinforceIdentity && hasOriginalReference) ||
  (isRefinement && shouldReinforceIdentity && hasOriginalReference) ||
  identityDriftDetected;
```

During initial 4-variant Creative generation:
- `singleShotMode` = **false**
- `isRefinement` = **false**
- `identityDriftDetected` requires `isRefinement` = true → **false**

**Result: Identity Pass NEVER runs during initial generation.** A variant with identity_preservation=4.0 goes directly to the user.

### 5. Identity Scoring Without Action

Each variant IS scored on `identity_preservation` via Gemini (line 2236). But during initial generation, there is **NO corrective action** taken on low scores:

- Score < 8.0 after upscale → reverts upscale (line 2251), but keeps the bad face
- Score < 7.0 → Identity Drift Guard triggers ONLY during refinement (line 2277)
- **No retry, no rejection, no auto-fix for initial generation**

### 6. Face Lock — Single-Person Gap

`enhance-image/index.ts:1513`:
```typescript
if (isHumanCategoryScope && geminiAnalysisData?.face_descriptions?.length > 1) {
```

Face Lock with per-face biometric data (bone_structure, skin_tone, distinguishing_features, hair_description) is ONLY injected when there are 2+ people. For single-person portraits — the most common use case — there is NO Face Lock.

### 7. Angle Freedom — Identity-Hostile Instructions

`contextualDerivatives.ts:295`:
```
Creative Intense: "VERY DIFFERENT viewing angles and dramatic portrait lighting allowed"
Creative Balanced: "MODERATELY DIFFERENT subtle angle refinements"
```

When the viewing angle changes, the face geometry naturally appears different, compounding the identity drift.

---

## Scorecard

| Factor | Impact on Face Identity | Fixable? |
|--------|------------------------|----------|
| High strength (0.63-0.68) | **CRITICAL** — 63-68% noise injection | Yes — reduce or cap |
| No face-specific model conditioning | **CRITICAL** — model can't isolate face | Hard — requires IP-Adapter support |
| Identity Pass disabled for initial gen | **HIGH** — no corrective safety net | Yes — activate it |
| No action on low identity scores | **HIGH** — bad faces reach user | Yes — reject/retry |
| Face Lock single-person gap | **MEDIUM** — no per-face biometrics | Yes — always inject |
| Angle freedom in Creative prompts | **MEDIUM** — compounds drift | Yes — restrict |
| Character Lock optional | **LOW** — user must activate | Acceptable |

---

## Root Cause Summary

**The system invested heavily in TEXT-BASED identity preservation (5 layers, ~2000 chars) but has ZERO STRUCTURAL identity preservation for initial Creative generation:**

1. No face-aware strength (face area gets same 0.68 strength as background)
2. No face embedding/conditioning (model doesn't know where the face is)
3. No corrective pass (Identity Pass disabled for initial generation)
4. No quality gate (low identity scores don't trigger retry)
5. No per-face biometrics for single-person (most common case)

Text prompts saying "preserve identity" are like asking a painter to repaint a photo from scratch but keep the face identical — without a reference photo pinned next to the canvas.

---

## Conclusion

The face identity problem is NOT a missing instruction — the prompts are exhaustive. It's a **structural gap**: no hard mechanism enforces face preservation during initial Creative generation. The system relies entirely on soft text conditioning at strength levels where the model has too much freedom to deviate.
