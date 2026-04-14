/**
 * v18: Edge case tests — blur→refine→rescore pipeline
 * Validates dynamic thresholds, creative refinement skip, and scoring edge cases.
 */

import { getDynamicThresholds, getWeakestScores, isStylisticTolerance, REFINEMENT_CEILING, REFINEMENT_MIN_DELTA } from '../scoringConstants';
import { calculateRefinementGoal } from '../enhancementScoring';
import type { EvaluationScores } from '@/types/enhancement';

// Helper: create a valid EvaluationScores object
function makeScores(overrides: {
  identity?: number; theme?: number; aesthetics?: number; technical?: number;
  final?: number; identitySubs?: Record<string, number>;
}): EvaluationScores {
  const id = overrides.identity ?? 8.0;
  const th = overrides.theme ?? 8.0;
  const ae = overrides.aesthetics ?? 8.0;
  const te = overrides.technical ?? 8.0;
  return {
    identity: {
      score: id,
      subScores: {
        osteological: overrides.identitySubs?.osteological ?? id,
        feature_fidelity: overrides.identitySubs?.feature_fidelity ?? id,
        skin_tone: overrides.identitySubs?.skin_tone ?? id,
        skin_texture: overrides.identitySubs?.skin_texture ?? id,
      },
    },
    theme: {
      score: th,
      subScores: { lighting_match: th, background_logic: th, outfit_coherence: th, mood_alignment: th },
    },
    aesthetics: {
      score: ae,
      subScores: { color_harmony: ae, depth_bokeh: ae, composition: ae, visual_pop: ae },
    },
    technical: {
      score: te,
      subScores: { sharpness: te, denoise: te, exposure: te, resolution: te },
    },
    final_score: overrides.final ?? ((id + th + ae + te) / 4),
  };
}

describe('Dynamic Thresholds (blur→refine)', () => {
  it('returns relaxed thresholds for blurry sources', () => {
    const t = getDynamicThresholds(true);
    expect(t.critical).toBe(4.5);
    expect(t.warning).toBe(5.5);
    expect(t.regressionDelta).toBe(-1.0);
  });

  it('returns strict thresholds for sharp sources', () => {
    const t = getDynamicThresholds(false);
    expect(t.critical).toBe(5.5);
    expect(t.warning).toBe(6.5);
    expect(t.regressionDelta).toBe(-0.5);
  });

  it('returns strict thresholds when undefined', () => {
    const t = getDynamicThresholds(undefined);
    expect(t.critical).toBe(5.5);
  });
});

describe('Creative Refinement Skip', () => {
  it('skips skin_tone/skin_texture refinement in Creative mode when scores are above catastrophic floor', () => {
    const before = makeScores({ identity: 8.5, final: 8.5, identitySubs: { osteological: 9.0, feature_fidelity: 9.0, skin_tone: 8.5, skin_texture: 8.5 } });
    // After: skin_tone dropped to 6.0 (artistic change), but composition dropped to 5.0 (real issue)
    const after = makeScores({
      identity: 7.0, theme: 8.0, aesthetics: 7.0, technical: 8.0, final: 7.5,
      identitySubs: { osteological: 9.0, feature_fidelity: 8.5, skin_tone: 6.0, skin_texture: 6.5 },
    });

    const result = calculateRefinementGoal(before, after, 'creative');
    // Should NOT target skin_tone or skin_texture in Creative mode
    expect(result.goal).not.toContain('skin_tone');
    expect(result.goal).not.toContain('skin_texture');
  });

  it('targets skin_tone in Creative mode when catastrophically low (< 4.0)', () => {
    const before = makeScores({ identity: 8.5, final: 8.5, identitySubs: { osteological: 9.0, feature_fidelity: 9.0, skin_tone: 8.5, skin_texture: 8.5 } });
    const after = makeScores({
      identity: 5.0, final: 6.5,
      identitySubs: { osteological: 9.0, feature_fidelity: 8.5, skin_tone: 3.5, skin_texture: 7.0 },
    });

    const result = calculateRefinementGoal(before, after, 'creative');
    // skin_tone at 3.5 is catastrophic — should be targeted even in Creative
    expect(result.goal).toBe('fix_skin_tone');
  });

  it('does NOT skip skin_tone in Faithful mode', () => {
    const before = makeScores({ identity: 8.5, final: 8.5, identitySubs: { osteological: 9.0, feature_fidelity: 9.0, skin_tone: 8.5, skin_texture: 8.5 } });
    const after = makeScores({
      identity: 6.5, final: 7.0,
      identitySubs: { osteological: 9.0, feature_fidelity: 8.5, skin_tone: 4.5, skin_texture: 8.0 },
    });

    const result = calculateRefinementGoal(before, after, 'faithful');
    // In faithful mode, skin_tone at 4.5 (< CRITICAL_THRESHOLD 5.5) should be targeted
    expect(result.goal).toBe('fix_skin_tone');
  });
});

describe('Stylistic Tolerance', () => {
  it('applies to skin_tone in creative+intense', () => {
    expect(isStylisticTolerance('skin_tone', 7.0, 'creative', 'intense')).toBe(true);
  });

  it('does not apply outside tolerance range', () => {
    expect(isStylisticTolerance('skin_tone', 5.5, 'creative', 'intense')).toBe(false);
    expect(isStylisticTolerance('skin_tone', 8.0, 'creative', 'intense')).toBe(false);
  });

  it('does not apply in faithful mode', () => {
    expect(isStylisticTolerance('skin_tone', 7.0, 'faithful', 'intense')).toBe(false);
  });

  it('does not apply to non-stylistic keys', () => {
    expect(isStylisticTolerance('osteological', 7.0, 'creative', 'intense')).toBe(false);
  });
});

describe('Weakest Scores Extraction', () => {
  it('returns the 3 weakest sub-scores sorted ascending', () => {
    // getWeakestScores uses ScoringInput shape (sub_scores, not subScores)
    const scores = {
      identity: { score: 8.0, sub_scores: { osteological: 9.0, feature_fidelity: 8.0, skin_tone: 6.0, skin_texture: 7.0 } },
      theme: { score: 7.0, sub_scores: { lighting_match: 7.0, background_logic: 7.5, outfit_coherence: 7.0, mood_alignment: 7.5 } },
      aesthetics: { score: 7.5, sub_scores: { color_harmony: 8.0, depth_bokeh: 7.5, composition: 5.5, visual_pop: 7.0 } },
      technical: { score: 8.0, sub_scores: { sharpness: 8.0, denoise: 8.0, exposure: 8.0, resolution: 8.0 } },
      final_score: 7.6,
    };
    const weakest = getWeakestScores(scores, 3);
    expect(weakest).toHaveLength(3);
    // Should be: composition 5.5, skin_tone 6.0, then one of the 7.0s
    expect(weakest[0].value).toBe(5.5);
    expect(weakest[0].key).toBe('composition');
    expect(weakest[1].value).toBe(6.0);
    expect(weakest[1].key).toBe('skin_tone');
    expect(weakest[2].value).toBeLessThanOrEqual(7.0);
  });
});

describe('Refinement Constants', () => {
  it('has sane ceiling and delta values', () => {
    expect(REFINEMENT_CEILING).toBe(9.6);
    expect(REFINEMENT_MIN_DELTA).toBe(0.3);
    expect(REFINEMENT_CEILING).toBeGreaterThan(REFINEMENT_MIN_DELTA);
  });
});
