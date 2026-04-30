// ════════════════════════════════════════════════════════════════
// 🎯 v16.2 SSOT: Frontend mirror of scoring constants
// ⚠️ MIRROR — keep in sync with supabase/functions/_shared/scoringConstants.ts
// ════════════════════════════════════════════════════════════════

// Refinement thresholds (mirrored from backend types/gemini.ts)
export const CRITICAL_THRESHOLD = 5.5;   // Score below this = critical issue
export const WARNING_THRESHOLD = 6.5;    // Score below this = needs attention
export const REGRESSION_DELTA = -0.5;    // Delta below this = regression detected

// Score quality gates
export const AUTOPILOT_THRESHOLD = 8.5;  // Auto-stop variant generation
export const REFINEMENT_CEILING = 9.6;   // Stop refinement loop entirely (physics ceiling)
export const EXPERT_SUMMARY_THRESHOLD = 7.0; // Min score for expert summary dimension

// v16.5: Identity Drift Guard — force Identity Pass if identity drops below this during ANY refinement
export const WARNING_IDENTITY = 7.0;

// Default contextual weights (ultimate fallback)
// Aligned with backend: contextualWeights.ts key "default" (line 622)
export const DEFAULT_WEIGHTS = {
  preservation: 0.30,
  aesthetic: 0.35,
  technical: 0.20,
  theme: 0.15,
} as const;

// Score color thresholds (for UI display)
export const SCORE_COLOR_THRESHOLDS = {
  green: 8.0,
  amber: 6.0,
} as const;

// v17: Refinement auto-stop delta — stop if improvement < this between passes
export const REFINEMENT_MIN_DELTA = 0.3;

// ════════════════════════════════════════════════════════════════
// V29 QUANTUM LOCK FOCUS — Target Outcome Status thresholds
// Applied per targeted sub-score delta (after − before) in refinement.
// ⚠️ MIRROR — keep in sync with supabase/functions/_shared/types/gemini.ts
// ════════════════════════════════════════════════════════════════
export const TARGET_ACHIEVED_THRESHOLD = 1.0;   // delta > +1.0 → ACHIEVED (strong win)
export const TARGET_IMPROVED_THRESHOLD = 0.3;   // delta > +0.3 → IMPROVED
export const TARGET_STABLE_BAND = 0.3;          // |delta| ≤ 0.3 → STABLE
                                                 // delta < -0.3 → REGRESSED

export type TargetOutcomeStatus = 'ACHIEVED' | 'IMPROVED' | 'STABLE' | 'REGRESSED';

/**
 * V29: Classify a per-target refinement delta into a user-facing status.
 * Used by backend to produce `target_outcomes` in SSE, and by frontend for badge display.
 */
export function classifyTargetOutcome(delta: number): TargetOutcomeStatus {
  if (delta > TARGET_ACHIEVED_THRESHOLD) return 'ACHIEVED';
  if (delta > TARGET_IMPROVED_THRESHOLD) return 'IMPROVED';
  if (delta < -TARGET_STABLE_BAND) return 'REGRESSED';
  return 'STABLE';
}

// ════════════════════════════════════════════════════════════════
// v21: Credit cost constants (SSOT — single source of truth)
// ⚠️ MIRROR — keep in sync with supabase/functions/_shared/scoringConstants.ts
// ════════════════════════════════════════════════════════════════
export const ENHANCEMENT_CREDIT_COST = 20; // 4 variants × 5 credits each
// v35.8: multi-char uses N passes (1 per character) → N × 20 credits
// 1 char=20, 2 chars=40, 3 chars=60
export const getEnhancementCreditCost = (characterCount: number): number =>
  Math.max(1, characterCount) * ENHANCEMENT_CREDIT_COST;
export const REFINEMENT_CREDIT_COST = 5;              // 1 variant refinement
export const ANALYSIS_CREDIT_COST = 1;     // Gemini analysis

// ════════════════════════════════════════════════════════════════
// v18: Dynamic Thresholds — adaptive tolerance based on source quality
// Blurry/low-quality sources cannot achieve the same precision as sharp originals.
// Instead of penalizing harshly, we relax thresholds proportionally.
// ════════════════════════════════════════════════════════════════

export interface DynamicThresholds {
  critical: number;
  warning: number;
  regressionDelta: number;
}

/** Get adjusted thresholds based on source quality. isBlurrySource = true → more tolerant. */
export function getDynamicThresholds(isBlurrySource?: boolean): DynamicThresholds {
  if (isBlurrySource) {
    return {
      critical: 4.5,       // Lower bar (was 5.5) — blurry source can't achieve same precision
      warning: 5.5,        // Lower bar (was 6.5)
      regressionDelta: -1.0, // Wider tolerance (was -0.5) — reconstructed identity has more variance
    };
  }
  return {
    critical: CRITICAL_THRESHOLD,
    warning: WARNING_THRESHOLD,
    regressionDelta: REGRESSION_DELTA,
  };
}

// ════════════════════════════════════════════════════════════════
// v17: DNA Sovereignty — Stylistic Tolerance
// All 16 criteria are ALWAYS included in scoring (ZERO EXCLUSION).
// In Creative Intense/Balanced, skin_tone & skin_texture get a
// "stylistic tolerance" visual treatment when between 6.0-7.5:
// shown as "🎨 Ambiance Adaptation" instead of amber/red failure.
// osteological + feature_fidelity remain STRICT in ALL modes.
// ════════════════════════════════════════════════════════════════

// Sub-keys eligible for stylistic tolerance in Creative mode
export const STYLISTIC_TOLERANCE_KEYS = new Set(['skin_tone', 'skin_texture']);

// Tolerance range: scores in this band are "ambiance adaptation", not failures
export const STYLISTIC_TOLERANCE_RANGE = { min: 6.0, max: 7.5 } as const;

interface SubScores {
  [key: string]: number;
}

interface CategoryScore {
  score: number;
  sub_scores: SubScores;
}

export interface ScoringInput {
  identity: CategoryScore;
  theme: CategoryScore;
  aesthetics: CategoryScore;
  technical: CategoryScore;
  final_score: number;
}

/**
 * Check if a sub-score should receive stylistic tolerance treatment.
 * Returns true when: Creative mode + skin_tone/skin_texture + score in 6.0-7.5 range.
 * These are intentional ambiance changes, not identity failures.
 */
export function isStylisticTolerance(
  subKey: string,
  score: number,
  renderMode?: string,
  intensityMode?: string,
): boolean {
  if (renderMode !== 'creative') return false;
  if (intensityMode !== 'intense' && intensityMode !== 'balanced') return false;
  if (!STYLISTIC_TOLERANCE_KEYS.has(subKey)) return false;
  return score >= STYLISTIC_TOLERANCE_RANGE.min && score <= STYLISTIC_TOLERANCE_RANGE.max;
}

// ════════════════════════════════════════════════════════════════
// v17: Weakest scores extractor (for Weaknesses Summary)
// ════════════════════════════════════════════════════════════════

export interface WeakScore {
  key: string;
  category: string;
  value: number;
}

/**
 * Extract the N weakest sub-scores from quantum scores.
 * Returns sorted ascending (weakest first).
 */
export function getWeakestScores(scores: ScoringInput, count = 3): WeakScore[] {
  const all: WeakScore[] = [];

  const categories: Array<{ key: string; cat: CategoryScore }> = [
    { key: 'identity', cat: scores.identity },
    { key: 'theme', cat: scores.theme },
    { key: 'aesthetics', cat: scores.aesthetics },
    { key: 'technical', cat: scores.technical },
  ];

  for (const { key, cat } of categories) {
    for (const [subKey, value] of Object.entries(cat.sub_scores)) {
      all.push({ key: subKey, category: key, value });
    }
  }

  return all.sort((a, b) => a.value - b.value).slice(0, count);
}

// ════════════════════════════════════════════════════════════════
// v17: Client-side diagnosis generator
// Generates human-readable refinement explanation from scores.
// ════════════════════════════════════════════════════════════════

export function generateDiagnosis(
  scores: ScoringInput,
  goal?: string,
): string {
  if (!goal || goal === 'no_refinement_needed') return '';

  const weakest = getWeakestScores(scores, 1)[0];
  if (!weakest) return '';

  // Map goal to human-readable action
  const goalActions: Record<string, string> = {
    fix_osteological: 'bone structure alignment',
    fix_feature_fidelity: 'facial feature accuracy',
    fix_skin_texture: 'skin texture refinement',
    fix_skin_tone: 'skin tone correction',
    fix_sharpness: 'sharpness enhancement',
    fix_denoise: 'noise reduction',
    fix_exposure: 'exposure correction',
    fix_resolution: 'resolution upscaling',
    fix_lighting_match: 'lighting consistency',
    fix_background_logic: 'background coherence',
    fix_outfit_coherence: 'outfit consistency',
    fix_mood_alignment: 'mood alignment',
    fix_color_harmony: 'color harmony',
    fix_depth_bokeh: 'depth of field',
    fix_composition: 'composition balance',
    fix_visual_pop: 'visual impact',
    general_polish: 'overall polish',
  };

  const action = goalActions[goal] || goal.replace('fix_', '').replace(/_/g, ' ');
  return `Targeting ${action} (${weakest.value.toFixed(1)}/10)`;
}
