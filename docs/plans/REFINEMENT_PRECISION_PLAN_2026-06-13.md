# MASTER MISSION — Refinement Precision & Preservation Overhaul
**Date:** 2026-06-13 | **Status:** AWAITING USER GO (no code written)

---

## STATE 1 — Evidence Inventory (10 hypotheses A-J)

### A — Multi-criteria dilution (3 targets dilute focus across technicians)
**Status: CONFIRMED (partial)**

Affinity matrix for the user's exact case (depth_bokeh + exposure + skin_texture):

| Technician | DEPTH_BOKEH | EXPOSURE | SKIN_TEXTURE |
|------------|-------------|----------|--------------|
| sculptor   | PRIMARY     | PRIMARY  | SUPPORT      |
| colorist   | AWARE ⚠️   | SUPPORT  | SUPPORT      |
| optician   | SECONDARY   | SECONDARY | AWARE ⚠️  |
| restorer   | AWARE ⚠️  | SUPPORT  | PRIMARY      |

**Problems identified:**
- Sculptor carries 2 PRIMARY directives simultaneously (depth_bokeh + exposure) — competing spatial operations (bokeh = depth plane separation, exposure = global luminance) in one technician
- Colorist gets AWARE (skip) for DEPTH_BOKEH → no directive written for the most visual criterion
- Optician gets AWARE (skip) for SKIN_TEXTURE → zero optical refinement of skin
- In buildQuantumDirective synthesis path (signatureBlend.ts:1485), AWARE entries are silently skipped — colorist for depth_bokeh, optician for skin_texture produce empty lines

**Severity: MEDIUM** — technicians DO have vocabulary entries, but sculptor is overloaded and colorist is near-blind for this target set.

---

### B — No preservation mandate for non-targeted criteria
**Status: DISPROVEN**

`faithfulEngine.ts:1747-1750` has an explicit STABILITY LOCK:
```
🔒 STABILITY LOCK [v31.0] — the 13 criteria listed below must remain IDENTICAL to the input:
color_harmony, visual_pop, composition, ...
```
The mechanism EXISTS. But visual_pop -1.5 and color_harmony -0.5 STILL regressed.
→ Root cause is NOT absence of the lock; it is the lock's prose format not being enforced at model execution level.

---

### C — Creative mode blindness (buildCreativeEngine has zero refinement awareness)
**Status: DISPROVEN**

`useEnhancementGeneration.ts:1039` hardcodes `renderMode: 'faithful'` for ALL refinements:
```typescript
enhancementMode: 'subtle',
renderMode: 'faithful',   // ← hardcoded, line 1039
```
Every refinement — regardless of the original variant's mode — goes through the faithful path. The creative path asymmetry is a future concern, not the current bug.

---

### D — refinementTargetsForDirective not passed to quantum directive in creative mode
**Status: DISPROVEN** (same reason as C — refinements always take faithful path)

---

### E — Strength starvation (enhancementMode: 'subtle' hardcoded)
**Status: PARTIALLY CONFIRMED**

`useEnhancementGeneration.ts:1038` hardcodes `enhancementMode: 'subtle'` in the refinement request body. However, `selectMultiGoalStrength` at `enhance-image/index.ts:2771-2780` overrides the main `modelAwareStrength` with the MAX across all 3 targets.

For depth_bokeh + exposure + skin_texture:
- `fix_depth_bokeh` → 'intense' (aesthetics category → line 745 universalMatrix)
- `fix_exposure` → 'balanced' (technical other)
- `fix_skin_texture` → 'balanced' (identity)
- **MAX = 'intense'** → dominant = depth_bokeh

So the generation strength IS elevated to 'intense'. BUT: the biometric lock, scene lock, pose lock, and identity lock collectively consume transformation budget. Net effective budget for aesthetic/technical changes may still be small. **This hypothesis is secondary — strength exists but is spent on identity preservation first.**

---

### F — Empty quantum directive for low-affinity technicians
**Status: CONFIRMED**

For colorist + targets (DEPTH_BOKEH=AWARE, EXPOSURE=SUPPORT, SKIN_TEXTURE=SUPPORT):
- In synthesis path (signatureBlend.ts:1485): `if (affinity === 'AWARE') continue` → DEPTH_BOKEH skipped for colorist
- Colorist directive lines: SUPPORT: exposure, SUPPORT: skin_texture — NO PRIMARY, NO SECONDARY
- signatureBlend.ts:1525-1530: AWARE entries are silently dropped; only PRIMARY/SECONDARY/SUPPORT added
- A colorist variant with only SUPPORT entries has the weakest surgical signal of the 4 technicians
- **Risk: colorist variant effectively behaves like an unguided generation for this target set**

---

### G — WEAKNESS_VOCABULARY too abstract for image gen models
**Status: CONFIRMED (structural concern)**

Current vocabulary entries for the 3 targets:
```
DEPTH_BOKEH sculptor: 'Sculpt depth planes via luminosity gradient. Foreground pop, background recession.'
EXPOSURE sculptor:    'Extend dynamic range via luminosity masking. Recover blocked shadows, tame highlights.'
SKIN_TEXTURE restorer:'Frequency separation: preserve high-frequency texture 100%. Smooth base tones via low-pass.'
```

These are Photoshop/darkroom technique descriptions. AI image generation models (Nano Banana, FLUX) are conditioned on outcome descriptions, not processing methodology. "Luminosity masking", "frequency separation", "luminosity gradient" are post-processing concepts that may not activate meaningful prompt attention in diffusion models.

**Root concern**: The model knows WHAT TECHNIQUE a human retoucher would use, but not WHAT VISUAL OUTCOME is expected.

---

### H — Stability lock prose compliance (model can't honor "IDENTICAL" constraint)
**Status: CONFIRMED as PRIMARY ROOT CAUSE**

The stability lock text (faithfulEngine.ts:1750):
```
must remain IDENTICAL to the input (zero regeneration)
```

Two structural problems:
1. **Binary constraint impossible for diffusion**: "IDENTICAL" is physically impossible in a diffusion denoising pass. The model can approximate stability but cannot literally freeze dimensions.
2. **No quantified anchor**: The model doesn't know whether it's trying to hold `color_harmony` at 7.2 or at 2.0. A floor of "hold above 7.0" is actionable. "IDENTICAL to the input" is not.

**Proof**: visual_pop -1.5, color_harmony -0.5 despite both being listed in the STABILITY LOCK. The lock text is being read but is semantically ambiguous → model drift occurs.

---

### I — No do-not-change constraints in the prompt
**Status: DISPROVEN** (stability lock exists — see H above)
The constraints exist. The issue is their format, not their absence.

---

### J — granularDiagnostic sub-score VALUES never reach the prompt
**Status: CONFIRMED as MISSING LINK**

Critical data flow gap:

```
useEnhancementGeneration.ts:1047-1052  → sends granularDiagnostic (full 16 sub-scores)
enhance-image/index.ts                 → receives granularDiagnostic
buildFaithfulPrompt(...)               → does NOT receive granularDiagnostic
faithfulEngine.ts                      → builds STABILITY LOCK with sub-score KEYS only
                                         (no values — "color_harmony" not "color_harmony: 7.2/10")
```

The backend has all 16 current sub-score values in `granularDiagnostic` at generation time — but ZERO of these values are injected into the refinement prompt. The model receives:
- TARGETS: "fix depth_bokeh" — but doesn't know the current value is 6.2/10
- STABILITY: "hold color_harmony IDENTICAL" — but doesn't know it's at 7.2/10

**This is the single highest-leverage fix**: inject what we already have.

---

### Summary Table

| Hypothesis | Status | Severity |
|------------|--------|----------|
| A — Multi-criteria dilution | CONFIRMED (partial) | MEDIUM |
| B — No preservation mandate | DISPROVEN | — |
| C — Creative mode blindness | DISPROVEN | — |
| D — refinementTargetsForDirective missing in creative | DISPROVEN | — |
| E — Strength starvation | PARTIAL (secondary) | LOW |
| F — Empty directive for colorist | CONFIRMED | MEDIUM |
| G — Vocabulary too abstract | CONFIRMED (structural) | MEDIUM |
| H — Stability lock prose compliance | PRIMARY ROOT CAUSE | HIGH |
| I — No do-not-change constraints | DISPROVEN | — |
| J — granularDiagnostic values not in prompt | MISSING LINK | HIGH |

**Primary root cause: H + J combined** — the stability lock says "IDENTICAL" without knowing the value it's protecting, and the target directive says "fix depth_bokeh" without knowing the current score or goal.

---

## STATE 2 — 30→3 Solution Planning

### Simulated options (30 candidates)

| # | Option | Impact | Effort | Risk |
|---|--------|--------|--------|------|
| 1 | Inject current sub-scores into stability lock text | HIGH | LOW | LOW |
| 2 | Inject target current score into directive ("currently 6.2/10") | HIGH | LOW | LOW |
| 3 | Inject minimum achievement floor ("target ≥7.5") | HIGH | LOW | LOW |
| 4 | Add negative prompt entries for non-target drift prevention | MED | MED | MED |
| 5 | Sequential single-criterion passes (3 passes of 1 target) | HIGH | HIGH | HIGH |
| 6 | Cap refinement at 1 primary target, drop secondaries | MED | MED | MED |
| 7 | Cap refinement at 2 targets max | MED | LOW | LOW |
| 8 | Auto-escalation retry on ±0 result (2nd pass) | MED | MED | LOW |
| 9 | Replace "IDENTICAL" with score-anchored floor ("≥6.8") | HIGH | LOW | LOW |
| 10 | Add "BEFORE STATE" annotation for all 16 criteria | MED | MED | MED |
| 11 | Add "AFTER TARGET STATE" annotation for 3 targets | HIGH | LOW | LOW |
| 12 | Per-technician restriction: PRIMARY target only | MED | HIGH | MED |
| 13 | Increase strength beyond selectMultiGoalStrength MAX | LOW | LOW | HIGH |
| 14 | Switch to FLUX for multi-criteria refinements | MED | MED | HIGH |
| 15 | Gemini validates prompt before image gen | LOW | HIGH | MED |
| 16 | Post-refinement auto-retry if target_outcomes all STABLE | MED | MED | LOW |
| 17 | Supplemental PRECISION ANCHOR block after faithfulEngine output | HIGH | LOW | LOW |
| 18 | Build dedicated buildRefinementPrecisionAnchor() utility | HIGH | LOW | LOW |
| 19 | Reduce max targets from 3 to 1 (UX breaking change) | HIGH | HIGH | HIGH |
| 20 | Per-target isolated single-technician mini-pass | HIGH | HIGH | HIGH |
| 21 | Spatial zone isolation per target in prompt | MED | MED | MED |
| 22 | Gemini self-check on expected improvement per criterion | LOW | HIGH | HIGH |
| 23 | Score in both 0-10 AND 0-100 (redundancy) | LOW | LOW | LOW |
| 24 | Add FAILURE CONDITION annotation | MED | LOW | LOW |
| 25 | Combine 2+3+9+11+17+18 into unified PRECISION ANCHOR | HIGH | LOW | LOW |
| 26 | Disable quality goal for non-targeted (already done) | DONE | — | — |
| 27 | Change stability lock emoji format to plain text | LOW | LOW | LOW |
| 28 | Remove 8-line cap in buildQuantumDirective for refinements | LOW | LOW | MED |
| 29 | Add "You are refining, not generating" instruction at prompt TOP | MED | LOW | LOW |
| 30 | Replace numeric scores with qualitative descriptors | LOW | MED | MED |

### Selected Top 3

---

### PLAN A — Refinement Precision Anchor Block ⭐ RECOMMENDED P0

**What:** Inject a compact `REFINEMENT PRECISION ANCHOR` block in `enhance-image/index.ts`, inserted AFTER `buildFaithfulPrompt()` output, BEFORE the Fusion Bridge injection. Also augment `refinementDiagnosis` with current score + target floor BEFORE calling `buildFaithfulPrompt`.

**Combines:** Options 2 + 3 + 9 + 11 + 17 + 18 + 24

**What the prompt gains:**
```
REFINEMENT PRECISION ANCHOR [v32.0]
TARGETS — must measurably improve vs input:
  • depth_bokeh: 6.2/10 → achieve ≥7.5  (Simulate f/2.8 bokeh plane separation)
  • exposure: 6.1/10 → achieve ≥7.0  (Recover blocked shadows, tame highlights)
  • skin_texture: 5.8/10 → achieve ≥7.0  (Preserve pore-level micro-texture)

STABILITY FLOORS — no regression tolerated:
  • color_harmony: 7.2/10 → hold ≥6.8
  • visual_pop: 6.5/10 → hold ≥6.2
  • composition: 7.8/10 → hold ≥7.5
  [... remaining 10 non-target criteria with scores + floors]

FAILURE CONDITIONS: all 3 targets at ±0 = generation failure. Any floor breach = degradation.
```

**Files:**
- `enhance-image/index.ts` — 2 insertion points:
  1. After parsing granularDiagnostic: augment `refinementDiagnosis` with "(current: X.X/10 → target: ≥Y.Y)"
  2. After buildFaithfulPrompt result, before Fusion Bridge: append PRECISION ANCHOR block
- `supabase/functions/_shared/refinementPrecisionAnchor.ts` — NEW non-sacred utility file

**Safety:**
- ✅ faithfulEngine.ts not touched (sacred)
- ✅ signatureBlend.ts not touched (sacred)
- ✅ universalMatrix.ts not touched (sacred)
- ✅ isRefinement-gated (initial generations unaffected)
- ✅ Fusion Bridge remains LAST (v18.11 quarantine preserved)
- ✅ Additive only (no existing code deleted)
- ✅ Non-blocking (if granularDiagnostic missing → anchor skipped)
- ✅ granularDiagnostic already available in enhance-image at generation time

**Impact:** HIGH — directly addresses root cause H + J
**Effort:** LOW — 1 new file, 2 insertion points in enhance-image/index.ts
**Risk:** LOW

---

### PLAN B — Auto-Escalation Retry on ±0 Result (P1 Fallback Safety Net)

**What:** In `useEnhancementGeneration.ts`, after receiving a refinement SSE completion event, check `target_outcomes`. If ALL target_outcomes are STABLE (delta=0 or delta<0.1) AND non-target criteria regressed, trigger a silent 2nd refinement pass with:
- Primary target only (drop secondaries)
- Strength escalated +20% beyond Plan A's strength
- Simplified `refinementDiagnosis` with explicit "RETRY — previous pass produced zero improvement" annotation

**Files:** `useEnhancementGeneration.ts` only

**Safety:**
- ✅ No sacred files touched
- ✅ 2nd pass is hidden from user (appears as "still loading")
- ✅ Credits deducted for 2nd pass (existing billing logic)
- ⚠️ 2x latency for failed refinements (user waits longer)
- ⚠️ 2x API cost on failed cases

**Impact:** MEDIUM — compensates without fixing root cause
**Effort:** MEDIUM — loop logic + target_outcomes check
**Risk:** LOW (but UX regression on latency)

---

### PLAN C — Sequential Single-Target Passes (P2 Maximum Precision, Future Session)

**What:** Instead of 1 pass with 3 targets, run 3 sequential img2img passes:
- Pass 1: primary target only, full strength
- Pass 2 (if needed): secondary target on output of pass 1
- Pass 3 (if needed): tertiary target on output of pass 2

**Files:** `useEnhancementGeneration.ts` + `enhance-image/index.ts` (pass counter/billing guards)

**Safety:**
- ✅ No sacred files touched
- ✅ Each pass is semantically clean (1 target = no dilution)
- ⚠️ 3x API calls, 3x latency, 3x credits
- ⚠️ Breaking change to refinement UX
- ⚠️ Out of scope for this session — significant architecture change

**Impact:** HIGH — eliminates dilution problem at source
**Effort:** HIGH — major refactor of refinement orchestration
**Risk:** MEDIUM

---

## STATE 3 — P0/P1/P2 Split Decision

| Priority | Plan | Scope | What it fixes |
|----------|------|-------|---------------|
| **P0** | Precision Anchor Block | enhance-image/index.ts + new _shared utility | Root cause H+J: adds quantified anchors + stability floors |
| **P1** | Auto-Escalation Retry | useEnhancementGeneration.ts | Safety net: catches ±0 failures at runtime |
| **P2** | Sequential passes | Multi-file + UX | Eliminates dilution at source — future session |

**Recommended execution order:** P0 only this session. P1 only if P0 proves insufficient after observing 5+ real refinements. P2 future session after P0+P1 data.

---

## STATE 4 — Refinement Path Architecture Validation

**Full data flow for a 3-target refinement after P0:**

```
[Frontend]
useEnhancementGeneration.ts:984 → calculateRefinementGoal(before, after, ctx.renderMode)
    → { goal: 'fix_depth_bokeh', secondaryGoals: [fix_exposure, fix_skin_texture] }

useEnhancementGeneration.ts:1039 → renderMode: 'faithful'  (hardcoded — always faithful)
useEnhancementGeneration.ts:1047 → granularDiagnostic: { identity, theme, aesthetics, technical }

[Backend — enhance-image/index.ts]

(Step 1) selectMultiGoalStrength(fix_depth_bokeh, [fix_exposure, fix_skin_texture], bananaModel)
    → MAX = 'intense' (depth_bokeh) → modelAwareStrength = intense faithful value
    (line 2771-2780 — BEFORE prompt building)

(Step 2) refinementTargetsForDirective = ['DEPTH_BOKEH', 'EXPOSURE', 'SKIN_TEXTURE']
    (line 2326-2330 — inside if(renderMode === 'faithful'))

[P0 NEW] (Step 2.1) Augment refinementDiagnosis with current score + floor:
    "depth & bokeh plane separation insufficient (current: 6.2/10 → target: ≥7.5)"

(Step 3) getSignatureBlend(i, ..., refinementTargetsForDirective)
    → buildQuantumDirective(weaknesses, technicianType, ['DEPTH_BOKEH','EXPOSURE','SKIN_TEXTURE'])
    → Surgical focus directive per technician

(Step 4) buildFaithfulPrompt({
    isRefinement: true,
    refinementGoal: 'fix_depth_bokeh',
    refinementDiagnosis: '[P0-augmented with score]',
    secondaryRefinementGoals: [fix_exposure (augmented), fix_skin_texture (augmented)],
    ...
})
→ returns variantPrompt
→ faithfulEngine builds: REINFORCEMENT_END + STABILITY_LOCK (13 keys as IDENTICAL)

[P0 NEW] (Step 4.1) buildRefinementPrecisionAnchor(refinementGoal, secondaryGoals, granularDiagnostic)
    → Compact block with quantified targets + stability floors
    variantPrompt = variantPrompt + '\n\n' + anchor
    [BEFORE Fusion Bridge — quarantine preserved]

(Step 5) Fusion Bridge injection (v18.11 quarantine — Fusion Bridge LAST)
    variantPrompt = variantPrompt + fusionBridge

(Step 6) Generation call to Nano Banana / FLUX

(Step 7) Quantum scoring (unchanged)
→ per_criterion_deltas, target_outcomes computed

[Frontend]
target_outcomes → badge display
[P1 if needed] auto-escalation check
```

**V18.11 Quarantine compliance:**
- Fusion Bridge remains THE LAST content in the faithful prompt ✅
- PRECISION ANCHOR inserted BEFORE Fusion Bridge ✅
- No mood descriptions in anchor (only quantified scores + floors) ✅

**Sacred file compliance:**
- faithfulEngine.ts: NOT touched ✅
- signatureBlend.ts: NOT touched ✅
- universalMatrix.ts: NOT touched ✅
- goldenMasterPrompt.ts: NOT touched ✅
- contextualDerivatives.ts: NOT touched ✅
- scoringConstants.ts: NOT touched ✅
- types/gemini.ts: NOT touched ✅
- characterLockEngine.ts: NOT touched ✅
- personaEngine.ts: NOT touched ✅

**Mission forbidden items:**
- final_score: NOT touched ✅
- improvement_delta: NOT touched ✅
- comparative_score schema: NOT touched ✅
- scoring weights/formula: NOT touched ✅
- aiClient scoring functions: NOT touched ✅
- provider routing / billing / DB schema: NOT touched ✅

---

## STATE 5 — Pre-Compliance Report

### Files to create/modify

| File | Action | What changes |
|------|--------|--------------|
| `supabase/functions/_shared/refinementPrecisionAnchor.ts` | CREATE | New utility: buildRefinementPrecisionAnchor() |
| `supabase/functions/enhance-image/index.ts` | MODIFY | 2 additive insertions (augment diagnosis + append anchor) |

### No other files

### Pre-Compliance Checklist

- [x] ROOT CAUSE IDENTIFIED: H (prose stability lock) + J (no score values in prompt)
- [x] PLAN SELECTED: Plan A (Precision Anchor Block)
- [x] SACRED FILES: 9 intouchables confirmed untouched
- [x] MISSION FORBIDDEN: All 10 forbidden categories confirmed untouched
- [x] SSE FORMAT: No changes to SSE events, schemas, or scoring
- [x] SCORING PIPELINE: No changes to quantum scoring, improvement_delta, comparative_score
- [x] V18.11 QUARANTINE: Fusion Bridge stays last in faithful prompt
- [x] ISREFINEMENT GATE: Anchor only fires when isRefinement=true
- [x] GRANULAR DIAGNOSTIC NULL-SAFE: Anchor skipped gracefully if granularDiagnostic missing
- [x] ADDITIVE ONLY: No existing code deleted in enhance-image/index.ts
- [x] TSC BASELINE: New utility file typed strictly (no `any`, proper interfaces)

### Verification plan (post-implementation)

1. Run a refinement on a known-bad case (3 targets all ±0)
2. Check Supabase logs for `[P0-Anchor] PRECISION ANCHOR injected (N chars)`
3. Verify `target_outcomes` shows at least 1 target with delta > 0
4. Verify non-targets held their scores (no regression > 0.5)
5. `deno test` must pass before commit

### Confidence pre-implementation

| Dimension | Score |
|-----------|-------|
| Root cause certainty | 8/10 |
| Fix completeness | 7/10 |
| Side-effect risk | 2/10 (low) |
| Reversibility | 10/10 (additive, removable) |

---

## Recommended P0 Fix Summary

**One sentence:** Append a compact `REFINEMENT PRECISION ANCHOR` block after `buildFaithfulPrompt()`, containing quantified current scores for targets ("depth_bokeh: 6.2 → ≥7.5") and quantified stability floors for the 13 non-targets ("color_harmony: 7.2 → hold ≥6.8"), using `granularDiagnostic` sub-scores already present in the request body.

**Files modified:** `enhance-image/index.ts` (additive) + new `_shared/refinementPrecisionAnchor.ts`
**Sacred files touched:** ZERO
**SSE format changed:** NO
**Scoring changed:** NO

---

## APPROVAL NEEDED

**Explicit GO required before any code is written.**

Send "GO P0 ANCHOR" to proceed with Plan A only.
Send "GO P0+P1" to proceed with Plan A + auto-escalation retry.
Send any other instruction to modify the plan before implementation.
