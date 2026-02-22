/**
 * Frontend Enhancement Types — Mirror of Backend API Contract
 *
 * Source of truth: supabase/functions/_shared/types/api.ts
 * These types ensure type-safety between Frontend (React) and Backend (Supabase Edge Functions).
 */

// ========================================
// STRATEGY TYPES
// ========================================

export interface Strategy {
  strategyIndex: number;
  name: string;
  improvementApproach: string;
  coherentPrompt: string;
  combinedAspects?: string[];
  parameters: {
    strength_multiplier: number;
    [key: string]: any;
  };
}

// ========================================
// CONTEXT WEIGHTS
// ========================================

export interface ContextWeights {
  theme: number;
  technical: number;
  aesthetic: number;
  preservation: number;
}

// ========================================
// ANALYSIS RESPONSE
// ========================================

export interface AnalysisResponse {
  final_score: number;
  theme_relevance: number;
  technical_quality: number;
  aesthetic_appeal: number;
  identity_preservation: number;

  recipes?: any[];
  advice_combinations?: any[];
  strategies?: any[];

  analysisData: AnalysisData;
  contextualWeights: ContextWeights;

  determined_mode?: 'subtle' | 'balanced' | 'intense';
  auto_mode_reasoning?: string;
  execution_time_ms: number;
}

// ========================================
// ANALYSIS DATA (Frontend subset of GeminiAnalysisData)
// ========================================

export interface AnalysisData {
  detected_skin_tone?: 'very_light' | 'light' | 'medium' | 'medium_dark' | 'dark' | 'very_dark';
  lighting_conditions?: 'well_lit' | 'backlit' | 'low_light' | 'harsh_shadows' | 'overexposed';
  detected_framing?: 'EXTREME_CLOSEUP' | 'CLOSEUP' | 'MEDIUM_SHOT' | 'FULL_BODY' | 'LONG_SHOT';
  subject_count?: number;
  primary_subject?: 'single' | 'couple' | 'group';
  detected_gender?: 'female' | 'male' | 'mixed' | 'unknown';
  gender_confidence?: number;
  detected_age_group?: 'child' | 'teen' | 'adult' | 'senior' | 'unknown';
  environment_type?: 'indoor' | 'outdoor' | 'studio';
  technical_diagnosis?: {
    exposure?: 'correct' | 'underexposed' | 'overexposed' | 'mixed';
    white_balance?: 'neutral' | 'warm' | 'cool' | 'mixed_lighting';
    noise_level?: 'clean' | 'low' | 'moderate' | 'high';
    sharpness?: 'sharp' | 'soft' | 'motion_blur' | 'out_of_focus';
    corrections_needed?: string[];
  };
  staging_suggestions?: {
    add?: string[];
    remove?: string[];
  };
}

// ========================================
// VARIANT TYPES
// ========================================

export interface VariantScores {
  final_score: number;
  theme_relevance: number;
  technical_quality: number;
  aesthetic_appeal: number;
  identity_preservation: number;
  improvement_delta: number;
}

export interface VariantStrategy {
  name: string;
  description: string;
  coherentPrompt: string;
  strengthMetadata?: {
    requested: number;
    effective: number;
    cappedBy: 'zoom_guard' | 'safety_guardrail' | null;
    riskLevel?: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH';
  };
}

export interface VariantImage {
  url: string;
  variantIndex: number;
  scores: VariantScores;
  strategy: VariantStrategy;
}

// ========================================
// SSE EVENT
// ========================================

export interface VariantSSEEvent {
  type: 'variant' | 'complete' | 'error';
  variantIndex?: number;
  url?: string;
  scores?: VariantScores;
  strategy?: VariantStrategy;
  error?: string;
}
