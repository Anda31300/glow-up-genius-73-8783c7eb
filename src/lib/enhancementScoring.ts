import type { EvaluationScores, RefinementResult } from "@/types/enhancement";
import { CRITICAL_THRESHOLD, REGRESSION_DELTA, REFINEMENT_CEILING, STYLISTIC_TOLERANCE_KEYS } from "@/lib/scoringConstants";

/** v18: In Creative mode, skin_tone/skin_texture regressions are expected (stylistic choice).
 *  Skip them UNLESS catastrophic (< 4.0). This prevents wasting refinement credits on intentional changes. */
const CREATIVE_CATASTROPHIC_FLOOR = 4.0;

/** Plan B (2026-06-12): refinement targets that are non-actionable in faithful mode.
 *  Mirror of enhance-image/index.ts NON_ACTIONABLE_FAITHFUL_GOALS — keep in sync. */
const NON_ACTIONABLE_FAITHFUL_GOALS = new Set(['fix_background_logic', 'fix_resolution']);

/**
 * Convert legacy 4-score format to EvaluationScores
 */
export function convertLegacyToEvaluationScores(legacy: {
  theme_relevance?: number;
  technical_quality?: number;
  aesthetic_appeal?: number;
  identity_preservation?: number;
  final_score?: number;
  theme?: number;
  technical?: number;
  aesthetic?: number;
  preservation?: number;
}): EvaluationScores {
  const identity = legacy.identity_preservation ?? legacy.preservation ?? 7;
  const theme = legacy.theme_relevance ?? legacy.theme ?? 7;
  const aesthetics = legacy.aesthetic_appeal ?? legacy.aesthetic ?? 7;
  const technical = legacy.technical_quality ?? legacy.technical ?? 7;

  // Synthetic variation so calculateRefinementGoal can find a real weak point
  // instead of always defaulting to fix_osteological when all 16 scores are identical
  return {
    identity: {
      score: identity,
      reasoning: 'Converted from legacy scoring',
      subScores: { osteological: identity + 0.2, skin_texture: identity - 0.3, skin_tone: identity, feature_fidelity: identity - 0.1 }
    },
    theme: {
      score: theme,
      reasoning: 'Converted from legacy scoring',
      subScores: { lighting_match: theme - 0.2, background_logic: theme + 0.1, outfit_coherence: theme, mood_alignment: theme - 0.1 }
    },
    aesthetics: {
      score: aesthetics,
      reasoning: 'Converted from legacy scoring',
      subScores: { color_harmony: aesthetics + 0.1, depth_bokeh: aesthetics - 0.2, composition: aesthetics, visual_pop: aesthetics - 0.1 }
    },
    technical: {
      score: technical,
      reasoning: 'Converted from legacy scoring',
      subScores: { sharpness: technical - 0.1, denoise_quality: technical + 0.2, exposure: technical - 0.2, resolution: technical }
    },
    final_score: legacy.final_score ?? ((identity + theme + aesthetics + technical) / 4)
  };
}

/**
 * Calculate refinement goal based on before/after comparison.
 * v16.2 ALIGNED: Priority order Identity > Theme > Aesthetics > Technical (matches backend gemini.ts)
 * v16.2 ALIGNED: Delta = REGRESSION_DELTA (-0.5), threshold = CRITICAL_THRESHOLD (5.5) uniform
 */
export function calculateRefinementGoal(
  before: EvaluationScores,
  after: EvaluationScores,
  renderMode?: string
): RefinementResult {
  const isCreative = renderMode === 'creative';

  // v18: Helper — in Creative mode, skip stylistic keys unless catastrophic (< 4.0)
  const isStylisticSkip = (key: string, score: number): boolean =>
    isCreative && STYLISTIC_TOLERANCE_KEYS.has(key) && score >= CREATIVE_CATASTROPHIC_FLOOR;

  // Plan B (2026-06-12): non-actionable refinement targets in faithful mode —
  // background_logic needs a scene change (forbidden by the faithful quarantine) and
  // resolution is source-bound (a refine pass cannot add resolution). Empirically 0/8
  // improvements across NB/NB2 A/B runs. Mirror: enhance-image NON_ACTIONABLE_FAITHFUL_GOALS.
  const isNonActionableFaithful = (goal: string): boolean =>
    renderMode === 'faithful' && NON_ACTIONABLE_FAITHFUL_GOALS.has(goal);

  // v16.2: All checks use SSOT constants from scoringConstants.ts
  const checks: Array<{ condition: boolean; result: RefinementResult }> = [
    // ═══ IDENTITY (Priority 1-4) — Biometric integrity is SACRED ═══
    { condition: (after.identity.subScores.osteological ?? 7) - (before.identity.subScores.osteological ?? 7) < REGRESSION_DELTA || (after.identity.subScores.osteological ?? 7) < CRITICAL_THRESHOLD,
      result: { goal: 'fix_osteological', diagnosis: `Bone structure distortion (${(after.identity.subScores.osteological ?? 7).toFixed(1)}/10). Skull geometry needs restoration.`, priority: 1, needsOriginalReference: true } },
    { condition: (after.identity.subScores.feature_fidelity ?? 7) - (before.identity.subScores.feature_fidelity ?? 7) < REGRESSION_DELTA || (after.identity.subScores.feature_fidelity ?? 7) < CRITICAL_THRESHOLD,
      result: { goal: 'fix_feature_fidelity', diagnosis: `Facial features morphed (${(after.identity.subScores.feature_fidelity ?? 7).toFixed(1)}/10). Proportions need restoration.`, priority: 2, needsOriginalReference: true } },
    // v18: skin_texture — skip in Creative mode unless catastrophic (< 4.0)
    { condition: !isStylisticSkip('skin_texture', after.identity.subScores.skin_texture ?? 7) && ((after.identity.subScores.skin_texture ?? 7) - (before.identity.subScores.skin_texture ?? 7) < REGRESSION_DELTA || (after.identity.subScores.skin_texture ?? 7) < CRITICAL_THRESHOLD),
      result: { goal: 'fix_skin_texture', diagnosis: `Skin over-smoothed (${(after.identity.subScores.skin_texture ?? 7).toFixed(1)}/10). Plasticity detected.`, priority: 3, needsOriginalReference: true } },
    // v18: skin_tone — skip in Creative mode unless catastrophic (< 4.0)
    { condition: !isStylisticSkip('skin_tone', after.identity.subScores.skin_tone ?? 7) && ((after.identity.subScores.skin_tone ?? 7) - (before.identity.subScores.skin_tone ?? 7) < REGRESSION_DELTA || (after.identity.subScores.skin_tone ?? 7) < CRITICAL_THRESHOLD),
      result: { goal: 'fix_skin_tone', diagnosis: `Skin tone shifted (${(after.identity.subScores.skin_tone ?? 7).toFixed(1)}/10). Color cast detected.`, priority: 4, needsOriginalReference: true } },
    // ═══ THEME (Priority 5-8) — Contextual coherence ═══
    { condition: (after.theme.subScores.lighting_match ?? 7) - (before.theme.subScores.lighting_match ?? 7) < REGRESSION_DELTA || (after.theme.subScores.lighting_match ?? 7) < CRITICAL_THRESHOLD,
      result: { goal: 'fix_lighting_match', diagnosis: `Lighting mismatch (${(after.theme.subScores.lighting_match ?? 7).toFixed(1)}/10). Smart relighting needed.`, priority: 5 } },
    { condition: (after.theme.subScores.background_logic ?? 7) - (before.theme.subScores.background_logic ?? 7) < REGRESSION_DELTA || (after.theme.subScores.background_logic ?? 7) < CRITICAL_THRESHOLD,
      result: { goal: 'fix_background_logic', diagnosis: `Background incoherent (${(after.theme.subScores.background_logic ?? 7).toFixed(1)}/10). Context logic needed.`, priority: 6 } },
    { condition: (after.theme.subScores.outfit_coherence ?? 7) - (before.theme.subScores.outfit_coherence ?? 7) < REGRESSION_DELTA || (after.theme.subScores.outfit_coherence ?? 7) < CRITICAL_THRESHOLD,
      result: { goal: 'fix_outfit_coherence', diagnosis: `Outfit mismatch (${(after.theme.subScores.outfit_coherence ?? 7).toFixed(1)}/10). Wardrobe logic needed.`, priority: 7 } },
    { condition: (after.theme.subScores.mood_alignment ?? 7) - (before.theme.subScores.mood_alignment ?? 7) < REGRESSION_DELTA || (after.theme.subScores.mood_alignment ?? 7) < CRITICAL_THRESHOLD,
      result: { goal: 'fix_mood_alignment', diagnosis: `Mood misaligned (${(after.theme.subScores.mood_alignment ?? 7).toFixed(1)}/10). Atmosphere adjustment needed.`, priority: 8 } },
    // ═══ AESTHETICS (Priority 9-12) — Visual appeal ═══
    { condition: (after.aesthetics.subScores.color_harmony ?? 7) - (before.aesthetics.subScores.color_harmony ?? 7) < REGRESSION_DELTA || (after.aesthetics.subScores.color_harmony ?? 7) < CRITICAL_THRESHOLD,
      result: { goal: 'fix_color_harmony', diagnosis: `Color harmony broken (${(after.aesthetics.subScores.color_harmony ?? 7).toFixed(1)}/10). Regrading needed.`, priority: 9 } },
    { condition: (after.aesthetics.subScores.depth_bokeh ?? 7) - (before.aesthetics.subScores.depth_bokeh ?? 7) < REGRESSION_DELTA || (after.aesthetics.subScores.depth_bokeh ?? 7) < CRITICAL_THRESHOLD,
      result: { goal: 'fix_depth_bokeh', diagnosis: `Depth/bokeh degraded (${(after.aesthetics.subScores.depth_bokeh ?? 7).toFixed(1)}/10). Depth separation needed.`, priority: 10 } },
    { condition: (after.aesthetics.subScores.composition ?? 7) - (before.aesthetics.subScores.composition ?? 7) < REGRESSION_DELTA || (after.aesthetics.subScores.composition ?? 7) < CRITICAL_THRESHOLD,
      result: { goal: 'fix_composition', diagnosis: `Composition degraded (${(after.aesthetics.subScores.composition ?? 7).toFixed(1)}/10). Framing adjustment needed.`, priority: 11 } },
    { condition: (after.aesthetics.subScores.visual_pop ?? 7) - (before.aesthetics.subScores.visual_pop ?? 7) < REGRESSION_DELTA || (after.aesthetics.subScores.visual_pop ?? 7) < CRITICAL_THRESHOLD,
      result: { goal: 'fix_visual_pop', diagnosis: `Visual impact weak (${(after.aesthetics.subScores.visual_pop ?? 7).toFixed(1)}/10). Punch enhancement needed.`, priority: 12 } },
    // ═══ TECHNICAL (Priority 13-16) — Signal quality ═══
    { condition: (after.technical.subScores.sharpness ?? 7) - (before.technical.subScores.sharpness ?? 7) < REGRESSION_DELTA || (after.technical.subScores.sharpness ?? 7) < CRITICAL_THRESHOLD,
      result: { goal: 'fix_sharpness', diagnosis: `Sharpness degraded (${(after.technical.subScores.sharpness ?? 7).toFixed(1)}/10). Deconvolution needed.`, priority: 13 } },
    { condition: (after.technical.subScores.denoise_quality ?? 7) - (before.technical.subScores.denoise_quality ?? 7) < REGRESSION_DELTA || (after.technical.subScores.denoise_quality ?? 7) < CRITICAL_THRESHOLD,
      result: { goal: 'fix_denoise', diagnosis: `Denoise balance broken (${(after.technical.subScores.denoise_quality ?? 7).toFixed(1)}/10). Noise/detail balance needed.`, priority: 14 } },
    { condition: (after.technical.subScores.exposure ?? 7) - (before.technical.subScores.exposure ?? 7) < REGRESSION_DELTA || (after.technical.subScores.exposure ?? 7) < CRITICAL_THRESHOLD,
      result: { goal: 'fix_exposure', diagnosis: `Exposure degraded (${(after.technical.subScores.exposure ?? 7).toFixed(1)}/10). Dynamic range needs correction.`, priority: 15 } },
    { condition: (after.technical.subScores.resolution ?? 7) - (before.technical.subScores.resolution ?? 7) < REGRESSION_DELTA || (after.technical.subScores.resolution ?? 7) < CRITICAL_THRESHOLD,
      result: { goal: 'fix_resolution', diagnosis: `Resolution degraded (${(after.technical.subScores.resolution ?? 7).toFixed(1)}/10). Detail restoration needed.`, priority: 16 } },
  ];

  for (const check of checks) {
    // Plan B: a non-actionable target never wins — fall through to the next weakest check
    if (check.condition && !isNonActionableFaithful(check.result.goal)) return check.result;
  }

  // Global checks — v16.2: REFINEMENT_CEILING from SSOT
  if (after.final_score >= REFINEMENT_CEILING) {
    return { goal: 'no_refinement_needed', diagnosis: `Near-perfect score (${after.final_score.toFixed(1)}/10). No refinement necessary.`, priority: 100 };
  }

  // Intelligent fallback: always target the weakest sub-score — never fall back to generic polish
  // v16.2: Priority order aligned with backend (Identity > Theme > Aesthetics > Technical)
  // v18: Filter out stylistic keys in Creative mode (unless catastrophic)
  const allCandidates: Array<{ score: number; key: string; result: RefinementResult }> = [
    // Identity (1-4)
    { score: after.identity.subScores.osteological ?? 7,     key: 'osteological',     result: { goal: 'fix_osteological',     diagnosis: `Targeting weakest: bone structure (${(after.identity.subScores.osteological ?? 7).toFixed(1)}/10).`,   priority: 1, needsOriginalReference: true } },
    { score: after.identity.subScores.feature_fidelity ?? 7, key: 'feature_fidelity', result: { goal: 'fix_feature_fidelity', diagnosis: `Targeting weakest: facial features (${(after.identity.subScores.feature_fidelity ?? 7).toFixed(1)}/10).`, priority: 2, needsOriginalReference: true } },
    { score: after.identity.subScores.skin_texture ?? 7,     key: 'skin_texture',     result: { goal: 'fix_skin_texture',     diagnosis: `Targeting weakest: skin texture (${(after.identity.subScores.skin_texture ?? 7).toFixed(1)}/10).`,    priority: 3, needsOriginalReference: true } },
    { score: after.identity.subScores.skin_tone ?? 7,        key: 'skin_tone',        result: { goal: 'fix_skin_tone',        diagnosis: `Targeting weakest: skin tone (${(after.identity.subScores.skin_tone ?? 7).toFixed(1)}/10).`,          priority: 4, needsOriginalReference: true } },
    // Theme (5-8)
    { score: after.theme.subScores.lighting_match ?? 7,      key: 'lighting_match',   result: { goal: 'fix_lighting_match',   diagnosis: `Targeting weakest: lighting (${(after.theme.subScores.lighting_match ?? 7).toFixed(1)}/10).`,         priority: 5 } },
    { score: after.theme.subScores.background_logic ?? 7,    key: 'background_logic', result: { goal: 'fix_background_logic', diagnosis: `Targeting weakest: background (${(after.theme.subScores.background_logic ?? 7).toFixed(1)}/10).`,     priority: 6 } },
    { score: after.theme.subScores.outfit_coherence ?? 7,    key: 'outfit_coherence', result: { goal: 'fix_outfit_coherence', diagnosis: `Targeting weakest: outfit (${(after.theme.subScores.outfit_coherence ?? 7).toFixed(1)}/10).`,         priority: 7 } },
    { score: after.theme.subScores.mood_alignment ?? 7,      key: 'mood_alignment',   result: { goal: 'fix_mood_alignment',   diagnosis: `Targeting weakest: mood (${(after.theme.subScores.mood_alignment ?? 7).toFixed(1)}/10).`,             priority: 8 } },
    // Aesthetics (9-12)
    { score: after.aesthetics.subScores.color_harmony ?? 7,  key: 'color_harmony',    result: { goal: 'fix_color_harmony',    diagnosis: `Targeting weakest: color harmony (${(after.aesthetics.subScores.color_harmony ?? 7).toFixed(1)}/10).`, priority: 9 } },
    { score: after.aesthetics.subScores.depth_bokeh ?? 7,    key: 'depth_bokeh',      result: { goal: 'fix_depth_bokeh',      diagnosis: `Targeting weakest: depth/bokeh (${(after.aesthetics.subScores.depth_bokeh ?? 7).toFixed(1)}/10).`,   priority: 10 } },
    { score: after.aesthetics.subScores.composition ?? 7,    key: 'composition',      result: { goal: 'fix_composition',      diagnosis: `Targeting weakest: composition (${(after.aesthetics.subScores.composition ?? 7).toFixed(1)}/10).`,   priority: 11 } },
    { score: after.aesthetics.subScores.visual_pop ?? 7,     key: 'visual_pop',       result: { goal: 'fix_visual_pop',       diagnosis: `Targeting weakest: visual impact (${(after.aesthetics.subScores.visual_pop ?? 7).toFixed(1)}/10).`,  priority: 12 } },
    // Technical (13-16)
    { score: after.technical.subScores.sharpness ?? 7,       key: 'sharpness',        result: { goal: 'fix_sharpness',        diagnosis: `Targeting weakest: sharpness (${(after.technical.subScores.sharpness ?? 7).toFixed(1)}/10).`,         priority: 13 } },
    { score: after.technical.subScores.denoise_quality ?? 7, key: 'denoise_quality',  result: { goal: 'fix_denoise',          diagnosis: `Targeting weakest: denoise (${(after.technical.subScores.denoise_quality ?? 7).toFixed(1)}/10).`,     priority: 14 } },
    { score: after.technical.subScores.exposure ?? 7,        key: 'exposure',         result: { goal: 'fix_exposure',         diagnosis: `Targeting weakest: exposure (${(after.technical.subScores.exposure ?? 7).toFixed(1)}/10).`,           priority: 15 } },
    { score: after.technical.subScores.resolution ?? 7,      key: 'resolution',       result: { goal: 'fix_resolution',       diagnosis: `Targeting weakest: resolution (${(after.technical.subScores.resolution ?? 7).toFixed(1)}/10).`,       priority: 16 } },
  ];

  // v18: In Creative mode, filter out stylistic keys from fallback candidates (unless catastrophic)
  // Plan B: in faithful mode, filter out non-actionable targets (background_logic, resolution)
  const subScoreCandidates = allCandidates
    .filter(c => !isNonActionableFaithful(c.result.goal))
    .filter(c => !isCreative || !isStylisticSkip(c.key, c.score));

  if (subScoreCandidates.length === 0) {
    return { goal: 'no_refinement_needed', diagnosis: 'All criteria within tolerance for Creative mode.', priority: 100 };
  }

  // v25.1: Multi-criteria — sort by score ascending, take top 3 weakest
  const sorted = [...subScoreCandidates].sort((a, b) => a.score - b.score);
  const weakest = sorted[0];
  // v25.2: No threshold filter — always take top 2 weakest (1 primary + 1 secondary, Fix F surgical focus)
  const secondaryGoals = sorted.slice(1, 2)
    .map(c => ({ goal: c.result.goal, score: c.score, diagnosis: c.result.diagnosis }));

  // C1 — Target selection instrumentation (logging only, no behavior change)
  const _debugExcluded = allCandidates.filter(
    c => !subScoreCandidates.some(sc => sc.key === c.key)
  );
  console.log('[RefinementGoal][DEBUG]', JSON.stringify({
    renderMode: renderMode ?? 'unset',
    finalScore: after.final_score,
    scoreSource: 'parent_variant_quantum',
    scoreSnapshotHash: (
      after.identity.score + after.theme.score + after.aesthetics.score + after.technical.score
    ).toFixed(3),
    allCandidatesSorted: sorted.map(c => ({ key: c.key, score: c.score })),
    filteredCandidates: subScoreCandidates.map(c => ({ key: c.key, score: c.score })),
    excludedCandidates: _debugExcluded.map(c => ({ key: c.key, score: c.score, goal: c.result.goal })),
    selectedPrimary: { goal: weakest.result.goal, score: weakest.score },
    selectedSecondary: secondaryGoals,
  }));

  return {
    ...weakest.result,
    secondaryGoals: secondaryGoals.length > 0 ? secondaryGoals : undefined,
  };
}
