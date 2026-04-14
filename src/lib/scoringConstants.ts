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
