/**
 * 🎯 SHARED API TYPES - FRONTEND ↔ BACKEND CONTRACT
 *
 * Définit les interfaces strictes pour les requêtes/réponses API.
 * Garantit type safety entre Frontend (React) et Backend (Supabase Edge Functions).
 *
 * @author Claude Code (Sonnet 4.5)
 * @date 2025-12-13
 * @version 1.0.0
 */

import type { GeminiAnalysisData, EvaluationScores } from './gemini.ts';

// ========================================
// REQUEST TYPES
// ========================================

/**
 * analyze-image request payload
 */
export interface AnalyzeImageRequest {
  imageBase64: string; // Compressed, max 1536px
  category: string;
  subCategory: string;
  derivatives: string[];
  language: 'fr' | 'en' | 'es' | 'de';
  enhancementMode: 'auto' | 'subtle' | 'balanced' | 'intense';
  renderMode: 'faithful' | 'creative'; // ✅ NOT scoringMode
  variantIndex: number;
  iterationCount: number;
}

/**
 * enhance-image request payload
 */
export interface EnhanceImageRequest {
  imageBase64: string;
  historyId: string;
  category: string;
  subCategory: string;
  derivatives: string[];
  enhancementMode: 'subtle' | 'balanced' | 'intense';
  renderMode: 'faithful' | 'creative'; // ✅ NOT scoringMode
  precomputedStrategies: Strategy[];
  analysisData: GeminiAnalysisData;
  originalScore: number;
  isFirstIteration: boolean;
  selectedRecipe?: Record<string, unknown>; // For N+1 iterations
  adaptiveGoals?: AdaptiveGoal[];
  isBreakthroughMode?: boolean;
  contextWeights?: ContextWeights;
}

// ========================================
// STRATEGY TYPES
// ========================================

/**
 * Strategy — Unified format for enhancement strategies
 *
 * Single source of truth for analyze-image output → enhance-image input.
 * Field names match GeminiRecipe where possible.
 */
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

/**
 * Adaptive Goal (for reinforcement learning)
 */
export interface AdaptiveGoal {
  type: string;
  target: number;
  weight: number;
}

/**
 * Contextual Weights (2D Matrix)
 */
export interface ContextWeights {
  theme: number;
  technical: number;
  aesthetic: number;
  preservation: number;
}

// ========================================
// RESPONSE TYPES
// ========================================

/**
 * analyze-image response
 */
export interface AnalyzeImageResponse {
  final_score: number;
  theme_relevance: number;
  technical_quality: number;
  aesthetic_appeal: number;
  identity_preservation: number;

  // Strategies (normalized from GeminiRecipe)
  strategies: Strategy[];

  // Analysis data
  analysisData: GeminiAnalysisData;

  // Weights
  contextualWeights: ContextWeights;

  // Auto mode
  determined_mode?: 'subtle' | 'balanced' | 'intense';
  auto_mode_reasoning?: string;

  // Metadata
  execution_time_ms: number;

  // 🔬 v18.0 Quantum Scoring: 16-criteria scoring from initial analysis
  quantum_scores?: EvaluationScores | null;
}

/**
 * Variant SSE Event (Server-Sent Events from enhance-image)
 */
export interface VariantSSEEvent {
  type: 'variant' | 'complete' | 'error';
  variantIndex?: number;
  url?: string; // Public URL to generated image
  scores?: VariantScores;
  strategy?: VariantStrategy;
  error?: string;
}

/**
 * Variant scores
 */
export interface VariantScores {
  final_score: number;
  theme_relevance: number;
  technical_quality: number;
  aesthetic_appeal: number;
  identity_preservation: number;
  improvement_delta: number;
  /** Whether scores are AI-computed (false) or fallback estimates (true) */
  isEstimated?: boolean;
  /** Full 16-criteria quantum scores (available when isQuantum = true) */
  quantum?: EvaluationScores | null;
  /** Whether quantum scoring (16 criteria) was used vs legacy (4 criteria) */
  isQuantum?: boolean;
}

/**
 * Variant strategy metadata
 */
export interface VariantStrategy {
  name: string; // ✅ Consistent with Strategy.name
  description: string;
  coherentPrompt: string;

  // 🆕 PHASE 4.1: Strength metadata (for transparency)
  strengthMetadata?: {
    requested: number; // Original strength before caps
    effective: number; // Actual strength used
    cappedBy: 'zoom_guard' | 'safety_guardrail' | null;
    riskLevel?: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH';
  };
}

// ========================================
// UTILITY TYPES
// ========================================

/**
 * Zoom Risk (from calculateZoomRisk)
 */
export interface ZoomRisk {
  riskLevel: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH';
  strengthCap: number | null; // Absolute max strength
  preservationInjection: string; // Prompt additions
  negativePrompts: string[];
}
