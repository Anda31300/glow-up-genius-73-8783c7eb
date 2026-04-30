// ════════════════════════════════════════════════════════════════
// 🎯 v16.2 SSOT: Single Source of Truth for ALL scoring constants
// ════════════════════════════════════════════════════════════════
// Backend consumers import from here.
// Frontend mirror: src/lib/scoringConstants.ts (keep in sync)
// ════════════════════════════════════════════════════════════════

// Re-export refinement thresholds from gemini.ts
// (they live there because calculateRefinementGoal() consumes them directly)
export { CRITICAL_THRESHOLD, WARNING_THRESHOLD, REGRESSION_DELTA, AUTOPILOT_THRESHOLD } from './types/gemini.ts';

// 🛑 Refinement ceiling — stop refining loop entirely (physics ceiling)
// Different from AUTOPILOT_THRESHOLD: autopilot skips remaining variants,
// ceiling stops the entire refinement loop.
export const REFINEMENT_CEILING = 9.6;

// 🎯 Expert summary — min score to qualify dimension for "Expert's Choice" rationale
export const EXPERT_SUMMARY_THRESHOLD = 7.0;

// 📊 Default contextual weights (ultimate fallback when backend analysis fails)
// Aligned with backend: contextualWeights.ts key "default" (line 622)
export const DEFAULT_WEIGHTS = {
  preservation: 0.30,
  aesthetic: 0.35,
  technical: 0.20,
  theme: 0.15,
} as const;

// 🎨 Score color thresholds (for UI display)
export const SCORE_COLOR_THRESHOLDS = {
  green: 8.0,   // >= green = good
  amber: 6.0,   // >= amber = acceptable, < amber = red
} as const;

// 📉 Anomaly detection constants
export const ANOMALY_FALLBACK_THRESHOLD = 4.0;  // Used when < 5 historical scores
export const ANOMALY_FLOOR = 2.0;               // Absolute minimum anomaly threshold
export const ANOMALY_SIGMA_MULTIPLIER = 1.5;    // threshold = mean - N*σ

// ════════════════════════════════════════════════════════════════
// v21: Credit cost constants (SSOT — single source of truth)
// Frontend mirror: src/lib/scoringConstants.ts (keep in sync)
// ════════════════════════════════════════════════════════════════
export const ENHANCEMENT_CREDIT_COST = 20; // 4 variants × 5 credits each
// v35.8: multi-char uses N passes (1 per character) → N × 20 credits
// 1 char=20, 2 chars=40, 3 chars=60
export const getEnhancementCreditCost = (characterCount: number): number =>
  Math.max(1, characterCount) * ENHANCEMENT_CREDIT_COST;
export const REFINEMENT_CREDIT_COST = 5;              // 1 variant refinement
export const ANALYSIS_CREDIT_COST = 1;     // Gemini analysis

// v18: Dynamic Thresholds — blurry sources get more tolerant scoring
export function getDynamicThresholds(isBlurrySource?: boolean): { critical: number; warning: number; regressionDelta: number } {
  if (isBlurrySource) {
    return { critical: 4.5, warning: 5.5, regressionDelta: -1.0 };
  }
  return { critical: 5.5, warning: 6.5, regressionDelta: -0.5 };
}
