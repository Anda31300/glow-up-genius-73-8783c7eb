/**
 * Frontend Enhancement Types — Mirror of Backend API Contract
 *
 * Source of truth: supabase/functions/_shared/types/api.ts
 * These types ensure type-safety between Frontend (React) and Backend (Supabase Edge Functions).
 */
import { TechnicianSlot } from "@/lib/technicianSlots";

// ========================================
// STRATEGY TYPES
// ========================================

export interface Strategy {
  strategyIndex: number;
  name: string;
  description: string;
  coherentPrompt: string;
  technical_focus: string[];
  parameters: {
    strength_multiplier: number;
    [key: string]: unknown;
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

  strategies: Strategy[];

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
  /** v20.1: Quantum directive injected by signatureBlend (weakness-targeted technician mission) */
  quantumDirective?: string;
  /** v22.0: Identity was auto-stabilized by biometric pass */
  identityStabilized?: boolean;
}

// ========================================
// QUANTUM SCORING v2.0 - 16-Point Evaluation
// ========================================

export interface IdentitySubScores {
  osteological: number;
  skin_texture: number;
  skin_tone: number;
  feature_fidelity: number;
}

export interface ThemeSubScores {
  lighting_match: number;
  background_logic: number;
  outfit_coherence: number;
  mood_alignment: number;
}

export interface AestheticsSubScores {
  color_harmony: number;
  depth_bokeh: number;
  composition: number;
  visual_pop: number;
}

export interface TechnicalSubScores {
  sharpness: number;
  denoise_quality: number;
  exposure: number;
  resolution: number;
}

export interface DetailedScore<T> {
  score: number;
  reasoning: string;
  subScores: T;
}

export interface EvaluationScores {
  identity: DetailedScore<IdentitySubScores>;
  theme: DetailedScore<ThemeSubScores>;
  aesthetics: DetailedScore<AestheticsSubScores>;
  technical: DetailedScore<TechnicalSubScores>;
  final_score: number;
}

// P1 COMPARATIVE SCORING — mirrors backend ComparativeScore in _shared/types/api.ts
export interface ComparativeScore {
  comparative_delta: number;            // -3 to +3 (net improvement)
  target_improvement: number | null;    // -3 to +3 (targeted criterion only) — null for initial generation
  identity_preservation_delta: number;  // -3 to +3
  technical_delta: number;              // -3 to +3
  aesthetic_delta: number;              // -3 to +3
  artifact_risk: number;                // 0-10
  mode_fulfillment: number;             // 0-10
  confidence: 'high' | 'medium' | 'low';
  score_source: 'comparative_gemini';
  compared_against: 'original' | 'parent_variant';
  summary: string;
}

export type RefinementGoal =
  | 'fix_osteological'
  | 'fix_feature_fidelity'
  | 'fix_skin_texture'
  | 'fix_skin_tone'
  | 'fix_sharpness'
  | 'fix_denoise'
  | 'fix_exposure'
  | 'fix_resolution'
  | 'fix_lighting_match'
  | 'fix_background_logic'
  | 'fix_outfit_coherence'
  | 'fix_mood_alignment'
  | 'fix_color_harmony'
  | 'fix_depth_bokeh'
  | 'fix_composition'
  | 'fix_visual_pop'
  | 'general_polish'
  | 'no_refinement_needed';

export interface RefinementResult {
  goal: RefinementGoal;
  diagnosis: string;
  priority: number;
  needsOriginalReference?: boolean;
  /** v25.1: Multi-criteria targeting — top 3 weakest sub-scores */
  secondaryGoals?: Array<{ goal: RefinementGoal; score: number; diagnosis: string }>;
}

/** V29 QUANTUM LOCK FOCUS: status classification for refinement target deltas. Mirror of backend. */
export type TargetOutcomeStatus = 'ACHIEVED' | 'IMPROVED' | 'STABLE' | 'REGRESSED';

export interface TargetOutcome {
  goal: string;     // e.g. "fix_osteological"
  key: string;      // e.g. "osteological" (the sub-score key)
  before: number;
  after: number;
  delta: number;
  status: TargetOutcomeStatus;
}

// ========================================
// ENHANCEMENT FLOW TYPES
// ========================================

export interface EnhancementFlowProps {
  historyId: string;
  originalImageUrl: string;
  category: string;
  subCategory?: string;
  derivatives?: string[];
  derivativeWeights?: Record<string, number>;
  advice: string;
  dynamicStrategies?: EnhancementStrategy[];
  originalScore: number;
  originalTheme?: number;
  originalTechnical?: number;
  originalAesthetic?: number;
  originalPreservation?: number;
  enhancementMode?: 'auto' | 'subtle' | 'balanced' | 'intense';
  initialRenderMode?: 'faithful' | 'creative';
  initialBananaModel?: 'banana' | 'banana-pro';
  initialExplanation?: string;
  analysisData?: { detected_skin_tone?: string; lighting_conditions?: string };
  onComplete: (finalData: EnhancementResult) => void;
  autoStart?: boolean;
  removalPoints?: Array<{ x: number; y: number; id: string }>;
  targetAspectRatio?: 'original' | '1:1' | '4:5' | '9:16' | '16:9';
  initialQuantumScores?: EvaluationScores | null;
  detailLevel?: 'standard' | 'high' | 'ultra';
  /** C7 LOT 6: Multi-character context — surface mini-gauge + "Improving [Name]" header. */
  characterId?: string | null;
  characterName?: string | null;
  /** v35.5: ordered array of selected character IDs for group photos ([0] = primary). */
  characterIds?: string[] | null;
  /** V32.10 (Plan A v3): Source mode strict gating.
   *  - 'image': pure photo upload, no character involvement.
   *  - 'character': character profile + reference photo as anchor (Creative-only).
   *  - 'character_training' (was 'synergy'): photo + character selected — markers extraction
   *    enriches the character but character is NOT injected at generation time.
   */
  sourceMode?: 'image' | 'character' | 'character_training';
  /** Slot Picker v28.x: pre-selected technician per generation slot (Faithful mode only). */
  initialTechnicianSlots?: TechnicianSlot[];
}

export interface EnhancementStrategy {
  strategyIndex?: number;
  name: string;
  description: string;
  coherentPrompt: string;
  technical_focus?: string[];
  parameters?: Record<string, unknown> & {
    strength_multiplier?: number;
  };
}

export interface EnhancementResult {
  finalImage: string;
  finalScore: number;
  originalScore?: number;
  iterations: number;
  scores?: number[];
  historyId?: string;
}

export interface SSEVariantData {
  url: string;
  prompt?: string;
  scores?: VariantScoreData | null;
  settings?: Record<string, unknown>;
  index: number;
  recipeId?: string;
  model?: string;
  provider?: string;
  upscaled?: boolean;
  characterLockActive?: boolean;
  seed?: number;
  coherentPromptPreview?: string;
  // v18.10: Strategy from SSE variant event (name + description from backend)
  // Faithful mode: prestige signature title (Le Sculpteur, Le Coloriste, etc.)
  // Creative mode: Gemini contextual recipe name
  strategy?: {
    name?: string;
    description?: string;
    coherentPrompt?: string;
    technical_focus?: string[];
    technicalDirectives?: string; // v18.12: Expertise Appliquée — Technician method description
  };
  // v20.1: Quantum directive from signatureBlend (weakness-targeted technician mission)
  quantumDirective?: string;
  // v22.0: Identity was auto-stabilized by biometric pass
  identityStabilized?: boolean;
  // v16.5: Blur source flag — frontend badge "Qualité source : Basse"
  isBlurrySource?: boolean;
  // P1-3: Freemium gate — image blurred+watermarked server-side, paywall popup triggered
  is_blurred?: boolean;
  // v18 Refinement tracking (client-side)
  isRefinement?: boolean;
  refinedFrom?: number;
  refinementGoal?: string;
  secondaryRefinementGoals?: Array<{ goal: string; score: number; diagnosis: string }> | null;
  // D2: chain depth — 0=initial/unrefined, 1=first refinement, 2=second refinement on top, etc.
  refinementDepth?: number;
  /** v28.1 i18n: canonical technician slug resolved from settings (slot picker or V1–V4 position). */
  selectedTechnician?: string;
  /** B4.1: backend-resolved technician when slot value is 'auto'. Present ONLY when backend actually resolved — never a default/inferred value. */
  resolvedTechnician?: string;
}

export interface VariantScoreData {
  final_score?: number;
  score?: number;
  theme_relevance?: number;
  technical_quality?: number;
  aesthetic_appeal?: number;
  identity_preservation?: number;
  adherence_score?: number;
  aesthetic_score?: number;
  preservation_score?: number;
  theme?: number;
  technical?: number;
  aesthetic?: number;
  preservation?: number;
  advice?: string;
  explanation?: string;
  perceptual_similarity?: number | null;
  contextualWeights?: Record<string, number>;
  quantum?: EvaluationScores;
  isQuantum?: boolean;
  isEstimated?: boolean;
  improvement_delta?: number;
  /** V29 QUANTUM LOCK FOCUS: refinement-only target-aware fields (undefined for initial gen) */
  targeted_delta?: number;
  per_criterion_deltas?: Record<string, number>;
  target_outcomes?: TargetOutcome[];
  /** P1 COMPARATIVE SCORING: additive prototype, not used in UI yet */
  comparative_score?: ComparativeScore;
  ok?: boolean;
  message?: string;
  status?: number;
  code?: string;
}

export interface PendingRegressionData {
  type?: string;
  image?: SSEVariantData;
  analysisData?: VariantScoreData;
  newScore?: number;
  bestScore?: number;
  allVariants?: SSEVariantData[];
  variantScores?: Map<number, VariantScoreData>;
  previousScore?: number;
}
