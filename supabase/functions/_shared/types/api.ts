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

import type { GeminiRecipe, GeminiAnalysisData } from './gemini.ts';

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
  selectedRecipe?: any; // For N+1 iterations
  adaptiveGoals?: AdaptiveGoal[];
  isBreakthroughMode?: boolean;
  contextWeights?: ContextWeights;
}

// ========================================
// STRATEGY TYPES
// ========================================

/**
 * Strategy (mapped from GeminiRecipe in Frontend)
 *
 * ⚠️ CRITICAL: Use `name` (not strategyName)
 */
export interface Strategy {
  strategyIndex: number;
  name: string; // ✅ PRIMARY field
  improvementApproach: string;
  coherentPrompt: string; // From Gemini
  combinedAspects?: string[];
  parameters: {
    strength_multiplier: number;
    [key: string]: any;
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

  // Strategies (Gemini recipes)
  recipes?: GeminiRecipe[];
  advice_combinations?: any[]; // Legacy
  strategies?: any[]; // Also for compatibility

  // Analysis data
  analysisData: GeminiAnalysisData;

  // Weights
  contextualWeights: ContextWeights;

  // Auto mode
  determined_mode?: 'subtle' | 'balanced' | 'intense';
  auto_mode_reasoning?: string;

  // Metadata
  execution_time_ms: number;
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
