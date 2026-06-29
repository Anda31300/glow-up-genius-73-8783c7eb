/**
 * v15.4 V3.2: EnhancementContext — Centralized state management
 *
 * Eliminates props drilling between EnhancementFlow and its sub-tabs.
 * Grouped by domain for clarity. Provider lives inside EnhancementFlow.
 * Sub-components consume via useEnhancement() hook.
 */
import { createContext, useContext } from "react";
import type {
  EnhancementStrategy,
  SSEVariantData,
  VariantScoreData,
  PendingRegressionData,
  EvaluationScores,
  RefinementGoal,
  TargetOutcome,
} from "@/types/enhancement";
import type { AdaptiveGoal, ScoreHistory } from "@/lib/adaptivePrompts";
import type { TechnicianSlot } from "@/lib/technicianSlots";

// ========================================
// CONTEXT SHAPE
// ========================================

export interface EnhancementContextValue {
  // --- Immutable props from parent ---
  historyId: string;
  originalImageUrl: string;
  category: string;
  subCategory?: string;
  derivatives: string[];
  originalScore: number;
  originalTheme?: number;
  originalTechnical?: number;
  originalAesthetic?: number;
  originalPreservation?: number;
  initialExplanation?: string;
  advice: string;
  /** V32.10 (Plan A v3) — sourceMode strict gating ; UI components should hide
   *  the "before" image when sourceMode === 'character' (it's the character's
   *  reference photo, never to be displayed during variant generation). */
  sourceMode?: 'image' | 'character' | 'character_training';

  // --- Generation state ---
  enhancing: boolean;
  analyzing: boolean;
  enhancedImages: SSEVariantData[];
  allGeneratedImages: SSEVariantData[];
  generationMessage: string;
  generationProgress: { current: number; total: number } | null;
  stageLabel: string;
  lastGeneratedVariants: SSEVariantData[];

  // --- Mode & model ---
  enhancementMode: 'intense' | 'balanced' | 'subtle' | null;
  renderMode: 'faithful' | 'creative';
  bananaModel: 'banana' | 'banana-pro';
  autoModeInfo: Record<string, unknown> | null;
  /** User-selected technician per slot in Faithful mode. Used by VariantCarousel for display-only labeling. */
  technicianSlots: TechnicianSlot[];

  // --- Strategies ---
  currentStrategies: EnhancementStrategy[];
  selectedStrategy: EnhancementStrategy | null;
  reinforcementInfo: Record<string, unknown> | null;
  contextWeights: Record<string, number> | null;

  // --- Scoring ---
  currentScore: number;
  currentTheme: number;
  currentTechnical: number;
  currentAesthetic: number;
  currentPreservation: number;
  previousTheme: number;
  previousTechnical: number;
  previousAesthetic: number;
  previousPreservation: number;
  variantScores: Map<number, VariantScoreData>;

  // --- Iteration ---
  iterationCount: number;
  iterationScores: Map<number, VariantScoreData>;
  iterationLogs: unknown[];
  currentIterationFocus: AdaptiveGoal[] | null;
  MAX_ITERATIONS: number;

  // --- Quantum scoring ---
  bestVariantIndex: number | null;
  refinedVariants: Record<number, number>;
  isRefining: boolean;
  lastRefinementResult: { goal: RefinementGoal; diagnosis: string; success: boolean; delta?: number; targetOutcomes?: TargetOutcome[]; secondaryGoals?: Array<{ goal: RefinementGoal; score: number; diagnosis: string }> } | null;
  initialQuantumScores: EvaluationScores | null;
  analysisPreview: Record<string, unknown> | null;

  // --- Auto-Pilot ---
  autoPilotSavings: {
    generated: number;
    skipped: number;
    total: number;
    creditsRefunded: number;
    triggerScore: number;
    canGenerateRemaining: boolean;
    remainingCost: number;
  } | null;
  isGeneratingRemaining: boolean;

  // --- UI state ---
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedImage: string | null;
  selectedModel: string | null;
  currentAdvice: string;
  currentExplanation: string;
  newVariantsHighlight: boolean;
  scoresReady: boolean;
  canContinue: boolean;

  // --- Actions ---
  generateEnhancements: (mode?: 'intense' | 'balanced' | 'subtle') => void;
  selectImage: (image: SSEVariantData, variantIndex: number) => void;
  validateImage: () => void;
  handleRefine: (variantIndex: number) => void;
  handleGenerateRemaining: () => void;
  handleRetryVariant: (variantSlot: number) => void;

  // --- SSE request body for feedback ---
  sseRequestBody: Record<string, unknown>;

  // --- i18n ---
  language: string;
  t: (key: string) => string;
}

// ========================================
// CONTEXT + HOOK
// ========================================

const EnhancementContext = createContext<EnhancementContextValue | null>(null);

export function useEnhancement(): EnhancementContextValue {
  const ctx = useContext(EnhancementContext);
  if (!ctx) {
    throw new Error('useEnhancement must be used within EnhancementProvider');
  }
  return ctx;
}

export { EnhancementContext };
export default EnhancementContext;
