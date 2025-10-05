/**
 * PHASE 1: ALCHEMICAL TYPES
 * 
 * Core types for the Alchemical Adaptive Enhancement System
 * These types enable intelligent, non-random variant generation
 */

import { IntensityParameters } from './intensityMatrix';

/**
 * IntelligentVariantFocus: Gemini-determined aspects to vary
 * Replaces hardcoded mappings with AI-driven focus selection
 */
export interface IntelligentVariantFocus {
  aspect: string;                    // e.g., "professional_background", "studio_lighting"
  label: string;                     // Human-readable label (e.g., "Arrière-plan pro")
  description: string;               // Why this aspect matters
  priorityWeight: number;            // 0-1: How impactful this change will be
  estimatedImpact: string;           // e.g., "+0.8 aesthetic, +0.3 technical"
}

/**
 * GeminiModeAnalysis: AI-suggested enhancement mode
 * Enables "auto" mode where Gemini picks the best intensity
 */
export interface GeminiModeAnalysis {
  suggestedMode: 'subtle' | 'balanced' | 'intense';
  confidence: number;                // 0-1: How confident Gemini is
  reasoning: string;                 // Why this mode was suggested
  visualQualityScore: number;        // 0-10: Current image quality assessment
}

/**
 * AlchemicalCombination: Complete recipe for a variant
 * Each variant is a coherent combination of enhancements, not random changes
 */
export interface AlchemicalCombination {
  primaryFocus: string;              // Main aspect being enhanced
  label: string;                     // User-facing name (e.g., "Ambiance Pro + Lumière")
  description: string;               // What this combination does
  parameters: IntensityParameters;   // All applied settings (exposure, blur, etc.)
  intensityDistribution: Record<string, number>;  // How intensity is split across aspects
  weightDistribution: {              // Contextual weight priorities
    preservation: number;
    aesthetic: number;
    technical: number;
    theme: number;
  };
  coherenceScore: number;            // 0-1: How well parameters work together
  modeApplied: 'subtle' | 'balanced' | 'intense';
  globalIntensityLevel: number;      // 0-100: Overall transformation strength
}

/**
 * EnhancedScoreHistory: Extended history with alchemical recipes
 * Tracks which combinations the user preferred
 */
export interface EnhancedScoreHistory {
  iteration: number;
  theme: number;
  technical: number;
  aesthetic: number;
  preservation: number;
  final: number;
  alchemicalRecipe?: AlchemicalCombination;  // Recipe used for this iteration
  userSelected: boolean;                      // Did user manually select this?
}

/**
 * UserPreferredDirection: Learned user preferences
 * Guides future variant generation based on user choices
 */
export interface UserPreferredDirection {
  primaryFocus: string;                // Most impactful aspect user liked
  preferredIntensity: 'subtle' | 'balanced' | 'intense';
  aspectPreferences: Record<string, number>;  // Which aspects user cares about
  alchemicalRecipe: AlchemicalCombination;    // Full recipe of chosen variant
}
