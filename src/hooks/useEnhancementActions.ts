import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { translations } from "@/lib/translations";
import { sanitizeAiText } from "@/lib/utils";
import { getVariantScore, blobToResizedBase64, imageSourceToBase64 } from "@/lib/enhancementUtils";
import {
  ScoreHistory,
  AdaptiveGoal,
  calculateAdaptiveGoal,
  IterationLog,
} from "@/lib/adaptivePrompts";
import type { QueryClient } from '@tanstack/react-query';
import type {
  EnhancementStrategy,
  SSEVariantData,
  VariantScoreData,
  PendingRegressionData,
  EnhancementResult,
} from "@/types/enhancement";

// ============================================================================
// Selection Context — all state/setters needed by selectImage
// ============================================================================

export interface SelectionContext {
  // Translation
  t: (key: string) => string;
  language: string;

  // Props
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
  onComplete: (finalData: EnhancementResult) => void;
  navigate: (path: string, options?: { state?: Record<string, unknown> }) => void;

  // State reads
  enhancementMode: 'intense' | 'balanced' | 'subtle' | null;
  renderMode: 'faithful' | 'creative';
  iterationCount: number;
  iterationScores: number[];
  currentAdvice: string;
  currentExplanation: string;
  currentTheme: number | undefined;
  currentTechnical: number | undefined;
  currentAesthetic: number | undefined;
  currentPreservation: number | undefined;
  currentScore: number;
  selectedImage: string | null;
  enhancedImages: SSEVariantData[];
  lastGeneratedVariants: SSEVariantData[];
  variantScores: Map<number, VariantScoreData>;
  currentStrategies: EnhancementStrategy[];
  contextWeights: Record<string, number> | null;
  isBreakthroughMode: boolean;
  scoreHistory: ScoreHistory[];
  currentIterationFocus: AdaptiveGoal[] | null;
  plateauCount: number;
  selectedModel: string | null;
  MAX_ITERATIONS: number;
  pendingRegressionData: PendingRegressionData | null;

  // State setters
  setAnalyzing: (v: boolean) => void;
  setCurrentScore: (v: number) => void;
  setCurrentTheme: (v: number | undefined) => void;
  setCurrentTechnical: (v: number | undefined) => void;
  setCurrentAesthetic: (v: number | undefined) => void;
  setCurrentPreservation: (v: number | undefined) => void;
  setPreviousTheme: (v: number | undefined) => void;
  setPreviousTechnical: (v: number | undefined) => void;
  setPreviousAesthetic: (v: number | undefined) => void;
  setPreviousPreservation: (v: number | undefined) => void;
  setCurrentAdvice: (v: string) => void;
  setCurrentExplanation: (v: string) => void;
  setSelectedImage: (v: string | null) => void;
  setSelectedModel: (v: string | null) => void;
  setIterationCount: (v: number) => void;
  setIterationScores: React.Dispatch<React.SetStateAction<number[]>>;
  setEnhancedImages: React.Dispatch<React.SetStateAction<SSEVariantData[]>>;
  setLastGeneratedVariants: React.Dispatch<React.SetStateAction<SSEVariantData[]>>;
  setVariantScores: React.Dispatch<React.SetStateAction<Map<number, VariantScoreData>>>;
  setActiveTab: (tab: string) => void;
  setScoreHistory: React.Dispatch<React.SetStateAction<ScoreHistory[]>>;
  setIterationLogs: React.Dispatch<React.SetStateAction<IterationLog[]>>;
  setUserChoices: React.Dispatch<React.SetStateAction<Array<{ iteration: number; variantIndex: number; renderMode: 'faithful' | 'creative'; intensityMode: 'subtle' | 'balanced' | 'intense' }>>>;
  setContextWeights: (w: Record<string, number>) => void;
  setHighChangeBase: (v: boolean) => void;
  setBaselineScore: (v: number) => void;
  setEnhancementMode: (v: 'intense' | 'balanced' | 'subtle' | null) => void;
  setPlateauCount: (v: number) => void;
  setEnhancementDone: (v: boolean) => void;
  setPendingRegressionData: (data: PendingRegressionData | null) => void;
  setShowRegressionDialog: (v: boolean) => void;
  setShowSuccessDialog: (v: boolean) => void;
  setSuccessDialogData: (data: { gain: number; summary: string } | null) => void;
  setSelectedStrategy: (s: EnhancementStrategy | null) => void;
  setCurrentStrategies: (s: EnhancementStrategy[]) => void;
  detectPlateau: (scores: number[]) => boolean;

  // Ref for scroll
  selectedImageRef: React.RefObject<HTMLDivElement>;

  // Re-entrant
  generateEnhancements: (mode?: 'intense' | 'balanced' | 'subtle') => void;
}

/**
 * Execute image selection and scoring flow.
 * Extracted from EnhancementFlow.tsx selectImage (~565 lines).
 */
export async function executeSelectImage(
  ctx: SelectionContext,
  image: SSEVariantData,
  variantIndex: number
): Promise<void> {
  ctx.setLastGeneratedVariants([...ctx.enhancedImages]);
  ctx.setAnalyzing(true);

  try {
    let preCalculatedScores: VariantScoreData | undefined = ctx.variantScores.get(variantIndex);

    // On-demand analysis if score is missing
    if (!preCalculatedScores || typeof (preCalculatedScores.final_score ?? preCalculatedScores.score) !== 'number') {
      try {
        const variantImageBase64 = await imageSourceToBase64(image.url);
        const originalImageBase64 = await imageSourceToBase64(ctx.originalImageUrl);

        const { data: analysisResult, error: analysisError } = await supabase.functions.invoke('analyze-image', {
          body: {
            imageBase64: variantImageBase64,
            originalImageBase64,
            category: ctx.category,
            subCategory: ctx.subCategory,
            derivatives: ctx.derivatives || [],
            language: ctx.language,
            isRecoveryMode: false,
            isBreakthroughMode: false,
            breakthroughLevel: null,
            renderMode: ctx.renderMode === 'creative' ? 'creative' : 'faithful'
          }
        });

        if (analysisError) {
          const err = new Error((analysisError as Record<string, string>).message || 'Request failed');
          throw err;
        }
        if (analysisResult && (analysisResult as VariantScoreData).ok === false) {
          throw new Error((analysisResult as VariantScoreData).message || 'Analysis failed');
        }

        preCalculatedScores = analysisResult as VariantScoreData;
        ctx.setVariantScores(prev => new Map(prev).set(variantIndex, analysisResult as VariantScoreData));

        if (analysisResult?.contextualWeights && !ctx.contextWeights) {
          ctx.setContextWeights(analysisResult.contextualWeights);
        }
      } catch (onDemandError) {
        console.error("[selectImage] On-demand analysis error:", onDemandError);
        toast.error(ctx.language === 'fr' ? "Une erreur s'est produite. Veuillez réessayer." : "An error occurred. Please try again.");
        ctx.setAnalyzing(false);
        return;
      }
    }

    if (!preCalculatedScores) {
      ctx.setAnalyzing(false);
      return;
    }

    const newScore = getVariantScore(preCalculatedScores);
    const newTheme = preCalculatedScores.theme_relevance ?? preCalculatedScores.adherence_score ?? ctx.currentTheme;
    const newTechnical = preCalculatedScores.technical_quality ?? ctx.currentTechnical;
    const newAesthetic = preCalculatedScores.aesthetic_appeal ?? preCalculatedScores.aesthetic_score ?? ctx.currentAesthetic;
    const newPreservation = preCalculatedScores.identity_preservation ?? preCalculatedScores.preservation_score ?? ctx.currentPreservation;
    const newAdvice = preCalculatedScores.advice ?? ctx.currentAdvice;
    const newExplanation = preCalculatedScores.explanation ?? "";

    // Score comparison
    const SCORE_TOLERANCE = 0.05;
    const safeNewScore = typeof newScore === 'number' ? newScore : 0;
    const safeCurrentScore = typeof ctx.currentScore === 'number' ? ctx.currentScore : 0;
    const scoreImproved = safeNewScore > (safeCurrentScore + SCORE_TOLERANCE);
    const scoreStagnated = Math.abs(safeNewScore - safeCurrentScore) <= SCORE_TOLERANCE;

    // MONOTONIC ACCEPTANCE RULE
    const REGRESSION_THRESHOLD = 0.02;
    if (safeNewScore < safeCurrentScore - REGRESSION_THRESHOLD) {
      import('@/lib/utils').then(({ logStabilityEvent }) => {
        logStabilityEvent({
          iterationId: ctx.iterationCount, baseId: ctx.historyId,
          lpips: preCalculatedScores!.perceptual_similarity ?? null,
          deltaScore: safeNewScore - safeCurrentScore, intensity: 1.0, preservation: 0, seed: null,
          mode: ctx.enhancementMode || 'balanced', decision: 'rejected',
          outputScore: safeNewScore, timestamp: new Date().toISOString()
        });
      });
      toast.info(ctx.t('enhancement.toasts.variantMaintained'), { duration: 3000 });
      return;
    }

    if (!scoreImproved && !scoreStagnated) {
      ctx.setPendingRegressionData({ image, analysisData: preCalculatedScores, newScore });
      ctx.setShowRegressionDialog(true);
      return;
    }

    const isActualRefinement = image.isRefinement === true;
    const refinementDepth = image.refinementDepth ?? 0;
    const newIteration = refinementDepth;

    // Adaptive refinement detection
    if (ctx.iterationCount === 0) {
      const deltaScore = safeNewScore - ctx.originalScore;
      if (deltaScore >= 1.5) {
        ctx.setHighChangeBase(true);
        ctx.setBaselineScore(safeNewScore);
        toast.success(ctx.language === 'fr'
          ? `Amélioration majeure détectée (+${deltaScore.toFixed(1)})! Mode raffinement progressif activé.`
          : `Major improvement detected (+${deltaScore.toFixed(1)})! Progressive refinement mode activated.`, { duration: 4000 });
      }
    }

    // Log acceptance
    import('@/lib/utils').then(({ logStabilityEvent }) => {
      logStabilityEvent({
        iterationId: ctx.iterationCount, baseId: ctx.historyId,
        lpips: preCalculatedScores!.perceptual_similarity ?? null,
        deltaScore: safeNewScore - safeCurrentScore, intensity: 1.0, preservation: 0, seed: null,
        mode: ctx.enhancementMode || 'balanced', decision: 'accepted',
        outputScore: safeNewScore, timestamp: new Date().toISOString()
      });
    });

    // Save selected recipe
    const strategy = ctx.currentStrategies?.[variantIndex];
    if (strategy) {
      const selectedRecipe = {
        primaryAxis: strategy.name || 'unknown',
        selectedAspects: strategy.technical_focus || [],
        mode: ctx.enhancementMode || 'balanced',
        intensityRange: ctx.enhancementMode === 'subtle' ? '15-30%' : ctx.enhancementMode === 'intense' ? '60-85%' : '35-60%',
        preservationLevel: variantIndex === 0 ? 60 : 42
      };
      await supabase.from('history').update({ selected_recipe: selectedRecipe } as Record<string, unknown>).eq('id', ctx.historyId);
    }

    // Track user choice
    ctx.setUserChoices(prev => [...prev, {
      iteration: ctx.iterationCount,
      variantIndex,
      renderMode: ctx.renderMode,
      intensityMode: ctx.enhancementMode || 'balanced'
    }]);

    // Save previous scores
    ctx.setPreviousTheme(ctx.currentTheme);
    ctx.setPreviousTechnical(ctx.currentTechnical);
    ctx.setPreviousAesthetic(ctx.currentAesthetic);
    ctx.setPreviousPreservation(ctx.currentPreservation);

    // Update current scores
    ctx.setCurrentScore(newScore);
    ctx.setCurrentTheme(newTheme);
    ctx.setCurrentTechnical(newTechnical);
    ctx.setCurrentAesthetic(newAesthetic);
    ctx.setCurrentPreservation(newPreservation);
    ctx.setCurrentAdvice(sanitizeAiText(newAdvice));
    ctx.setCurrentExplanation(sanitizeAiText(newExplanation));
    ctx.setSelectedImage(image.url);
    ctx.setSelectedModel(image.model || null);
    ctx.setIterationCount(newIteration);
    const newIterationScores = [...ctx.iterationScores, newScore];
    ctx.setIterationScores(newIterationScores);

    // Reset images and scores
    ctx.setEnhancedImages([]);
    ctx.setVariantScores(new Map());
    ctx.setActiveTab("overview");

    // Save selected strategy
    if (ctx.iterationCount === 0 && ctx.currentStrategies[variantIndex]) {
      ctx.setSelectedStrategy(ctx.currentStrategies[variantIndex]);
      ctx.setCurrentStrategies([]);
    }

    // Plateau detection & auto-escalation
    if (ctx.detectPlateau(newIterationScores)) {
      const newPlateauCount = ctx.plateauCount + 1;
      ctx.setPlateauCount(newPlateauCount);

      if (newPlateauCount <= 3) {
        const breakthroughLevel = newPlateauCount === 1 ? 'soft' : newPlateauCount === 2 ? 'medium' : 'intense';
        toast.info(ctx.language === 'fr'
          ? `Stagnation détectée - Activation du mode Breakthrough ${breakthroughLevel.toUpperCase()}`
          : `Stagnation detected - Activating Breakthrough ${breakthroughLevel.toUpperCase()} mode`, { duration: 3000 });
      } else if (newPlateauCount === 4) {
        const modeOrder: ('subtle' | 'balanced' | 'intense')[] = ['subtle', 'balanced', 'intense'];
        const currentMode = ctx.enhancementMode || 'balanced';
        const currentIndex = modeOrder.indexOf(currentMode);

        if (currentMode === 'intense') {
          toast.warning(ctx.language === 'fr'
            ? "Mode intense déjà actif. Aucune amélioration possible - essayez une autre approche."
            : "Already in intense mode. No improvement possible - try another approach.", { duration: 5000 });
          ctx.setEnhancementDone(true);
          ctx.setAnalyzing(false);
          return;
        }
        const nextMode = modeOrder[currentIndex + 1];
        ctx.setEnhancementMode(nextMode);
        ctx.setPlateauCount(0);
        toast.success(ctx.language === 'fr'
          ? `Auto-escalade activée: passage en mode ${nextMode.toUpperCase()}`
          : `Auto-escalation activated: switching to ${nextMode.toUpperCase()} mode`, { duration: 4000 });
      } else {
        toast.info(ctx.language === 'fr'
          ? "Amélioration maximale atteinte après auto-escalade. Arrêt automatique."
          : "Maximum improvement reached after auto-escalation. Stopping automatically.", { duration: 5000 });
        ctx.setEnhancementDone(true);
        ctx.setAnalyzing(false);
        return;
      }
    } else {
      ctx.setPlateauCount(0);
    }

    // Scroll
    setTimeout(() => {
      ctx.selectedImageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);

    // Generate improvements summary — only for actual refined results
    let improvementsSummary: string | null = null;
    if (isActualRefinement) {
      const { data: summaryData, error: summaryError } = await supabase.functions.invoke('summarize-improvements', {
        body: { originalImageUrl: ctx.originalImageUrl, enhancedImageUrl: image.url, category: ctx.category, language: ctx.language }
      });
      improvementsSummary = summaryError ? null : summaryData?.summary;
    }

    const factorScores = [newTheme, newTechnical, newAesthetic, newPreservation].filter(s => s !== undefined) as number[];
    const avgScore = factorScores.length > 0
      ? factorScores.reduce((sum, s) => sum + s, 0) / factorScores.length
      : newScore;
    const totalGain = avgScore - ctx.originalScore;

    // Target score check
    const targetScore = ctx.currentIterationFocus && ctx.currentIterationFocus.length > 0
      ? Math.max(...ctx.currentIterationFocus.map(g => g.goal))
      : null;

    if (isActualRefinement && targetScore && newScore >= targetScore) {
      ctx.setSuccessDialogData({ gain: newScore - ctx.originalScore, summary: improvementsSummary || ctx.currentExplanation || "" });
      ctx.setShowSuccessDialog(true);
      ctx.setAnalyzing(false);
      return;
    }

    // Fallback static thresholds
    if (!targetScore && isActualRefinement) {
      const baseThresholds: Record<string, number> = { 'Selfie/Portrait': 1.5, 'Couple/Group': 1.2, 'Fashion': 1.4, 'Products': 0.9 };
      const modeAdjustment: Record<string, number> = { 'subtle': -0.3, 'balanced': 0, 'intense': 0.4 };
      const threshold = (baseThresholds[ctx.category] || 1.25) + (modeAdjustment[ctx.enhancementMode || 'balanced'] || 0);

      if (totalGain >= threshold) {
        ctx.setSuccessDialogData({ gain: totalGain, summary: improvementsSummary || ctx.currentExplanation || "" });
        ctx.setShowSuccessDialog(true);
        ctx.setAnalyzing(false);
        return;
      }
    }

    // Update history DB
    const updateData: Record<string, unknown> = {
      chosen_improved_url: image.url,
      final_score: newScore,
      final_theme: newTheme,
      final_technical: newTechnical,
      final_aesthetic: newAesthetic,
      final_preservation: newPreservation,
      advice: newAdvice,
      explanation: newExplanation,
      selected_model: image.model,
      enhancement_iterations: newIteration,
      iteration_scores: newIterationScores,
    };
    if (improvementsSummary) updateData.improvements_summary = improvementsSummary;
    // Sprint2A: persist technician name for faithful mode variants (for admin showcase import)
    if (ctx.renderMode === 'faithful' && image.strategy?.name) {
      const technicianRaw = image.strategy.name.split(' — ')[0].trim();
      const TECHNICIAN_ALLOWLIST = ['Le Sculpteur', 'Le Coloriste', "L'Opticien", 'Le Restaurateur'];
      if (TECHNICIAN_ALLOWLIST.includes(technicianRaw)) {
        updateData.technician_name = technicianRaw;
      }
    }

    const { error: updateError } = await supabase
      .from('history')
      .update(updateData)
      .eq('id', ctx.historyId)
      .select('*')
      .maybeSingle();

    if (updateError) {
      await supabase.from('history')
        .update({ chosen_improved_url: image.url, final_score: newScore, selected_model: image.model })
        .eq('id', ctx.historyId);
    }

    // Update score history
    const newScoreHistoryEntry = {
      iteration: newIteration,
      theme: newTheme || ctx.currentTheme || ctx.originalTheme || newScore,
      technical: newTechnical || ctx.currentTechnical || ctx.originalTechnical || newScore,
      aesthetic: newAesthetic || ctx.currentAesthetic || ctx.originalAesthetic || newScore,
      preservation: newPreservation || ctx.currentPreservation || ctx.originalPreservation || newScore,
      final: newScore,
      isExploration: false
    };
    ctx.setScoreHistory(prev => [...prev, newScoreHistoryEntry]);

    // Recalculate goals for A/B logging
    if (isActualRefinement && ctx.scoreHistory.length >= 1) {
      const updatedHistory = [...ctx.scoreHistory, newScoreHistoryEntry];
      const trans = translations[ctx.language as keyof typeof translations]?.scores;
      const labels = { theme: trans?.theme || 'Theme', technical: trans?.technical || 'Technical', aesthetic: trans?.aesthetic || 'Aesthetic', preservation: trans?.preservation || 'Preservation' };

      const calculatedGoals = [
        calculateAdaptiveGoal(updatedHistory, 'theme', labels, undefined, undefined, ctx.contextWeights),
        calculateAdaptiveGoal(updatedHistory, 'technical', labels, undefined, undefined, ctx.contextWeights),
        calculateAdaptiveGoal(updatedHistory, 'aesthetic', labels, undefined, undefined, ctx.contextWeights),
        calculateAdaptiveGoal(updatedHistory, 'preservation', labels, undefined, undefined, ctx.contextWeights)
      ];

      const iterationLog: IterationLog = {
        iteration: newIteration,
        zone: calculatedGoals[0].zone,
        goals: calculatedGoals,
        actualDelta: newScore - ctx.currentScore,
        isExploration: false,
        confidence: calculatedGoals.reduce((sum, g) => sum + g.confidence, 0) / calculatedGoals.length,
        timestamp: Date.now()
      };
      ctx.setIterationLogs(prev => [...prev, iterationLog]);
    }

    toast.success(`${ctx.t('upload.result.score')}: ${newScore}/10`);

    // Check if done — plain variant selection (!isActualRefinement) is always a final
    // acceptance; navigate unconditionally. Refinement uses depth/score thresholds.
    if (newScore === 10 || newIteration >= ctx.MAX_ITERATIONS || !isActualRefinement) {
      ctx.navigate(`/before-after?id=${ctx.historyId}`);
      ctx.onComplete({
        finalImage: image.url,
        finalScore: newScore,
        originalScore: ctx.originalScore,
        iterations: newIteration,
        scores: [...ctx.iterationScores, newScore],
        historyId: ctx.historyId,
      });
    }
  } catch (error: unknown) {
    const err = error as Error;
    console.error('Analysis error:', err);
    toast.error(err.message || ctx.t('enhancement.errors.analysisFailed'));
  } finally {
    ctx.setAnalyzing(false);
  }
}

// ============================================================================
// Validate Image — finalize and navigate to before/after
// ============================================================================

export interface ValidateContext {
  t: (key: string) => string;
  historyId: string;
  originalImageUrl: string;
  category: string;
  subCategory?: string;
  originalScore: number;
  selectedImage: string | null;
  currentScore: number;
  currentTheme: number | undefined;
  currentTechnical: number | undefined;
  currentAesthetic: number | undefined;
  currentPreservation: number | undefined;
  currentAdvice: string;
  currentExplanation: string;
  selectedModel: string | null;
  iterationCount: number;
  iterationScores: number[];
  onComplete: (finalData: EnhancementResult) => void;
  navigate: (path: string, options?: { state?: Record<string, unknown> }) => void;
  queryClient?: QueryClient;
}

export async function executeValidateImage(ctx: ValidateContext): Promise<void> {
  // Hybrid A+B guard: a final result must come from a selected generated variant.
  // Never finalize the original input. No selection ⇒ guide the user, no side effects.
  if (!ctx.selectedImage) {
    toast.error(ctx.t('overview.selectVariantTitle'));
    return;
  }
  let fallbackData: Record<string, unknown> | null = null;
  try {
    const finalUrl = ctx.selectedImage;
    let finalHistoryId = ctx.historyId;

    if (finalHistoryId.startsWith('temp-')) {
      const { data: userRes } = await supabase.auth.getUser();
      const userId = userRes?.user?.id;
      if (userId) {
        const { data: insertData, error: insertErr } = await supabase
          .from('history')
          .insert({
            user_id: userId,
            image_url: ctx.originalImageUrl,
            category: ctx.category,
            sub_category: ctx.subCategory,
            score_original: ctx.iterationScores?.[0] ?? ctx.currentScore,
            advice: ctx.currentAdvice,
            explanation: ctx.currentExplanation,
          })
          .select('*')
          .maybeSingle();
        if (!insertErr && insertData?.id) finalHistoryId = insertData.id;
      }
    }

    if (!finalHistoryId.startsWith('temp-')) {
      await supabase.from('history').update({
        chosen_improved_url: finalUrl,
        final_score: ctx.currentScore,
        final_theme: ctx.currentTheme,
        final_technical: ctx.currentTechnical,
        final_aesthetic: ctx.currentAesthetic,
        final_preservation: ctx.currentPreservation,
        advice: ctx.currentAdvice,
        explanation: ctx.currentExplanation,
        selected_model: ctx.selectedModel,
        enhancement_iterations: ctx.iterationCount,
        iteration_scores: ctx.iterationScores,
      }).eq('id', finalHistoryId);
    }

    fallbackData = {
      id: finalHistoryId,
      image_url: ctx.originalImageUrl,
      chosen_improved_url: finalUrl,
      score_original: ctx.iterationScores?.[0] ?? ctx.currentScore,
      final_score: ctx.currentScore,
      category: ctx.category,
      sub_category: ctx.subCategory,
      selected_model: ctx.selectedModel,
      explanation: ctx.currentExplanation,
      iteration_scores: ctx.iterationScores,
      render_mode: ctx.renderMode,
    };

    ctx.onComplete({
      finalImage: finalUrl,
      finalScore: ctx.currentScore,
      originalScore: ctx.originalScore,
      iterations: ctx.iterationCount,
      scores: ctx.iterationScores,
      historyId: finalHistoryId,
    });

    const userId = (await supabase.auth.getUser())?.data?.user?.id;
    ctx.queryClient?.invalidateQueries({ queryKey: ['history', userId] });

    try {
      sessionStorage.setItem(`beforeAfterFallback:${finalHistoryId}`, JSON.stringify(fallbackData));
      sessionStorage.setItem('beforeAfterFallback:last', JSON.stringify(fallbackData));
    } catch { /* ignore */ }

    ctx.navigate(`/before-after?id=${finalHistoryId}`, { state: { fallbackData } });
    setTimeout(() => {
      if (!window.location.pathname.includes('/before-after')) {
        window.location.assign(`/before-after?id=${finalHistoryId}`);
      }
    }, 150);
  } catch (e) {
    console.error('validateImage error:', e);
    ctx.onComplete({
      finalImage: ctx.selectedImage,
      finalScore: ctx.currentScore,
      originalScore: ctx.originalScore,
      iterations: ctx.iterationCount,
      scores: ctx.iterationScores,
      historyId: ctx.historyId,
    });
    supabase.auth.getUser().then(({ data }) => {
      ctx.queryClient?.invalidateQueries({ queryKey: ['history', data?.user?.id] });
    });
    ctx.navigate(`/before-after?id=${ctx.historyId}`);
  }
}

// ============================================================================
// Regression Handlers
// ============================================================================

export interface RegressionHandlerContext {
  t: (key: string) => string;
  language: string;
  historyId: string;
  originalImageUrl: string;
  originalScore: number;
  category: string;
  currentAdvice: string;
  currentScore: number;
  iterationCount: number;
  iterationScores: number[];
  enhancedImages: SSEVariantData[];
  lastGeneratedVariants: SSEVariantData[];
  pendingRegressionData: PendingRegressionData | null;
  MAX_ITERATIONS: number;
  onComplete: (finalData: EnhancementResult) => void;
  navigate: (path: string) => void;

  setShowRegressionDialog: (v: boolean) => void;
  setPendingRegressionData: (data: PendingRegressionData | null) => void;
  setCurrentScore: (v: number) => void;
  setCurrentAdvice: (v: string) => void;
  setCurrentExplanation: (v: string) => void;
  setSelectedImage: (v: string | null) => void;
  setSelectedModel: (v: string | null) => void;
  setIterationCount: (v: number) => void;
  setIterationScores: React.Dispatch<React.SetStateAction<number[]>>;
  setEnhancedImages: React.Dispatch<React.SetStateAction<SSEVariantData[]>>;
  setLastGeneratedVariants: React.Dispatch<React.SetStateAction<SSEVariantData[]>>;
  setVariantScores: React.Dispatch<React.SetStateAction<Map<number, VariantScoreData>>>;
  generateEnhancements: () => void;
}

export async function executeContinueAnyway(ctx: RegressionHandlerContext): Promise<void> {
  ctx.setShowRegressionDialog(false);
  if (!ctx.pendingRegressionData) return;

  if (ctx.pendingRegressionData.type === 'no_improvement_initial') {
    ctx.setEnhancedImages(ctx.pendingRegressionData.allVariants || []);
    ctx.setVariantScores(ctx.pendingRegressionData.variantScores || new Map());
    ctx.setPendingRegressionData(null);
    toast.info(ctx.t('enhancement.noImprovementDialog.selectVariantToast'));
    return;
  }

  const { image, analysisData, newScore } = ctx.pendingRegressionData;
  if (!image || !analysisData || newScore === undefined) return;

  const newAdvice = analysisData.advice || ctx.currentAdvice;
  const newExplanation = analysisData.explanation || "";
  const newIteration = ctx.iterationCount + 1;

  ctx.setCurrentScore(newScore);
  ctx.setCurrentAdvice(newAdvice);
  ctx.setCurrentExplanation(newExplanation);
  ctx.setSelectedImage(image.url);
  ctx.setSelectedModel(image.model || null);
  ctx.setIterationCount(newIteration);
  ctx.setIterationScores(prev => [...prev, newScore]);
  ctx.setEnhancedImages([]);

  const { data: summaryData, error: summaryError } = await supabase.functions.invoke('summarize-improvements', {
    body: { originalImageUrl: ctx.originalImageUrl, enhancedImageUrl: image.url, category: ctx.category, language: ctx.language }
  });
  const improvementsSummary = summaryError ? null : summaryData?.summary;

  const newIterationScores = [...ctx.iterationScores, newScore];
  const updateData: Record<string, unknown> = {
    chosen_improved_url: image.url,
    final_score: newScore,
    advice: newAdvice,
    explanation: newExplanation,
    selected_model: image.model,
    enhancement_iterations: newIteration,
    iteration_scores: newIterationScores,
  };
  if (improvementsSummary) updateData.improvements_summary = improvementsSummary;

  const { error: updateError } = await supabase.from('history').update(updateData).eq('id', ctx.historyId).select('*').maybeSingle();
  if (updateError) {
    await supabase.from('history').update({ chosen_improved_url: image.url, final_score: newScore, selected_model: image.model }).eq('id', ctx.historyId);
  }

  toast.success(`${ctx.t('upload.result.score')}: ${newScore}/10`);

  if (newScore === 10 || newIteration >= ctx.MAX_ITERATIONS) {
    ctx.navigate(`/before-after?id=${ctx.historyId}`);
    ctx.onComplete({
      finalImage: image.url, finalScore: newScore, originalScore: ctx.originalScore,
      iterations: newIteration, scores: [...ctx.iterationScores, newScore], historyId: ctx.historyId,
    });
  }

  ctx.setPendingRegressionData(null);
}


export function executeChooseAnotherVariant(ctx: RegressionHandlerContext): void {
  ctx.setShowRegressionDialog(false);

  if (ctx.pendingRegressionData?.type === 'no_improvement_initial') {
    ctx.setEnhancedImages(ctx.pendingRegressionData.allVariants || []);
    ctx.setVariantScores(ctx.pendingRegressionData.variantScores || new Map());
    ctx.setPendingRegressionData(null);
    toast.info(ctx.t('enhancement.noImprovementDialog.selectVariantToast'));
    return;
  }

  ctx.setPendingRegressionData(null);
  ctx.setEnhancedImages(ctx.lastGeneratedVariants);
  ctx.setSelectedImage(null);
  toast.info(ctx.t('enhancement.regressionDialog.options.chooseVariant.toast'));
}
