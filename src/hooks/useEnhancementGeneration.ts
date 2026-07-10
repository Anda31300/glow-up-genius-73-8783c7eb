import { useCallback } from "react";
import { TechnicianSlot, resolveTechnicianSlug } from "@/lib/technicianSlots";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { translations } from "@/lib/translations";
import { autoReportError } from "@/hooks/useAutoReport";
import {
  ScoreHistory,
  AdaptiveGoal,
  calculateAdaptiveGoal,
  generateDynamicPrompt,
} from "@/lib/adaptivePrompts";
import {
  blobToResizedBase64,
  determineAutoMode,
  analyzeUserTendency,
  imageSourceToBase64,
} from "@/lib/enhancementUtils";
import { convertLegacyToEvaluationScores, calculateRefinementGoal } from "@/lib/enhancementScoring";
import { REFINEMENT_CEILING, REFINEMENT_MIN_DELTA, DEFAULT_WEIGHTS, REFINEMENT_CREDIT_COST } from "@/lib/scoringConstants";
import { mapErrorToKey, extractErrorCode } from "@/lib/errorMapper";
import { getDeviceFingerprint } from "@/lib/deviceFingerprint";
import { buildSourceModePayload, migrateLegacySourceMode, type FESourceMode } from "@/lib/sourceModeFE";
import type {
  EvaluationScores,
  RefinementGoal,
  EnhancementStrategy,
  SSEVariantData,
  VariantScoreData,
  PendingRegressionData,
} from "@/types/enhancement";

// ============================================================================
// Generation Context — all state/setters needed by generateEnhancements
// ============================================================================

export interface GenerationContext {
  // Props
  historyId: string;
  originalImageUrl: string;
  category: string;
  subCategory?: string;
  derivatives: string[];
  derivativeWeights?: Record<string, number>;
  originalScore: number;
  originalTheme?: number;
  originalTechnical?: number;
  originalAesthetic?: number;
  originalPreservation?: number;
  analysisData: { detected_skin_tone?: string; lighting_conditions?: string; technical_diagnosis?: { sharpness?: string; exposure?: string; noise_level?: string; corrections_needed?: number } } | undefined;
  initialQuantumScores?: EvaluationScores | null;
  removalPoints: Array<{ x: number; y: number; id: string }>;
  targetAspectRatio: string;
  detailLevel: 'standard' | 'high' | 'ultra';

  // Admin mock mode — bypasses generation API, no credits used
  mockMode?: boolean;

  // State reads
  enhancementMode: 'intense' | 'balanced' | 'subtle' | null;
  autoModeSelected: boolean;
  renderMode: 'faithful' | 'creative';
  bananaModel: 'banana' | 'banana-pro';
  iterationCount: number;
  userChoices: Array<{ iteration: number; variantIndex: number; renderMode: 'faithful' | 'creative'; intensityMode: 'subtle' | 'balanced' | 'intense' }>;
  preservationReducedOnce: boolean;
  scoreHistory: ScoreHistory[];
  currentAdvice: string;
  currentExplanation: string;
  currentTheme: number | undefined;
  currentTechnical: number | undefined;
  currentAesthetic: number | undefined;
  currentPreservation: number | undefined;
  currentScore: number;
  selectedImage: string | null;
  currentStrategies: EnhancementStrategy[];
  contextWeights: Record<string, number> | null;
  isBreakthroughMode: boolean;
  selectedModel: string | null;
  language: string;

  // State setters
  setEnhancementMode: (mode: 'intense' | 'balanced' | 'subtle' | null) => void;
  setAutoModeInfo: (info: Record<string, unknown> | null) => void;
  setAutoModeSelected: (v: boolean) => void;
  setRenderMode: (mode: 'faithful' | 'creative') => void;
  setEnhancing: (v: boolean) => void;
  setCurrentIterationFocus: (goals: AdaptiveGoal[] | null) => void;
  setGenerationMessage: (msg: string) => void;
  setStageLabel: (label: string) => void;
  setGenerationProgress: (p: { current: number; total: number } | null) => void;
  setPreservationReducedOnce: (v: boolean) => void;
  setIsBreakthroughMode: (v: boolean) => void;
  setEnhancedImages: React.Dispatch<React.SetStateAction<SSEVariantData[]>>;
  setAllGeneratedImages: React.Dispatch<React.SetStateAction<SSEVariantData[]>>;
  setActiveTab: (tab: string) => void;
  setVariantScores: React.Dispatch<React.SetStateAction<Map<number, VariantScoreData>>>;
  setCurrentStrategies: (strategies: EnhancementStrategy[]) => void;
  setReinforcementInfo: (info: Record<string, unknown> | null) => void;
  setPendingRegressionData: (data: PendingRegressionData | null) => void;
  setShowRegressionDialog: (v: boolean) => void;
  setShowModeDialog: (v: boolean) => void;
  setEnhancementDone: (v: boolean) => void;
  setContextWeights: (w: Record<string, number>) => void;
  // Phase 7: Nexus Oracle — capture SSE request body for feedback replay
  onRequestBodyCapture?: (body: Record<string, unknown>) => void;
  // 🏆 v14.2: Expert's Choice — ranking data from SSE complete
  setBestVariantIndex: (idx: number | null) => void;
  // v14.5 C.5: Analysis preview data from Gemini
  setAnalysisPreview?: (data: Record<string, unknown> | null) => void;
  // v14.7: Auto-Pilot v2 savings + continuation
  setAutoPilotSavings?: (data: AutoPilotSavingsData | null) => void;
  setContinuationParams?: (params: Record<string, unknown> | null) => void;
  optimisticDeduct?: (amount: number) => void;
  revertDeduct?: (amount: number) => void;
  // v15.1 BU3: Continuation params to resume from startFromIndex
  continuationParams?: Record<string, unknown> | null;

  // V32.10 — sourceMode strict gating (Plan A v3 Découverte forensique #1 fix)
  // sourceMode propagated FE→BE so backend gates character feature injection.
  // characterId only included by buildSourceModePayload when sourceMode === 'character'.
  sourceMode?: 'image' | 'character' | 'character_training';
  characterId?: string | null;
  // v35.5 — multi-character group photo (max 3). characterIds[] takes priority over characterId.
  characterIds?: string[] | null;
  // P1-14: user-selected number of variants to generate (1-4, default 4)
  requestedVariants?: number;
  // Retry: start generation from specific technician slot (0-3)
  variantStartIndex?: number;
  // Slot Picker: user-selected technician per slot in Faithful mode (v28.x)
  technicianSlots?: TechnicianSlot[];
}

/** Auto-Pilot savings data from backend */
export interface AutoPilotSavingsData {
  generated: number;
  skipped: number;
  total: number;
  creditsRefunded: number;
  triggerScore: number;
  canGenerateRemaining: boolean;
  remainingCost: number;
}

/**
 * Execute the main enhancement generation flow (SSE streaming).
 * This was extracted from EnhancementFlow.tsx (~1000 lines).
 */
export async function executeGeneration(
  ctx: GenerationContext,
  modeOverride?: 'intense' | 'balanced' | 'subtle'
): Promise<void> {
  // P0-9: Reset AutoPilot banner from previous generation
  ctx.setAutoPilotSavings?.(null);

  let activeMode = modeOverride || ctx.enhancementMode;

  // AUTO MODE: Determine optimal mode if auto was selected
  if (!activeMode && ctx.autoModeSelected) {
    const autoDecision = determineAutoMode(ctx.originalScore, ctx.language);
    activeMode = autoDecision.mode;
    ctx.setEnhancementMode(autoDecision.mode);
    ctx.setAutoModeInfo({ chosenMode: autoDecision.mode, reasoning: autoDecision.reasoning });
  }

  if (!activeMode) {
    ctx.setShowModeDialog(true);
    return;
  }

  // v14.9 FIX: Removed RL auto-switch that was overriding user's explicit renderMode choice.
  // The user's selected renderMode (faithful/creative) is now always respected.

  // Check credits
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('credits')
      .eq('id', session.user.id)
      .single();

    const { data: isUserAdmin } = await supabase.rpc('has_role', {
      _user_id: session.user.id,
      _role: 'admin'
    });

    const userCreditsAvailable = profile?.credits || 0;
    // Model-aware preflight: mirrors backend (charCount × requestedVariants × costPerVariantUnit)
    // NB: 5 cr/variant · NB2 (banana-pro): 10 cr/variant
    const costPerVariantUnit = ctx.bananaModel === 'banana-pro' ? 10 : 5;
    const charCountFE = ctx.characterIds?.length ?? 1;
    const requiredCredits = charCountFE * (ctx.requestedVariants ?? 4) * costPerVariantUnit;
    if (!isUserAdmin && userCreditsAvailable < requiredCredits) {
      toast.error(ctx.t('enhancement.toasts.insufficientCredits'), {
        description: ctx.language === 'fr'
          ? `Vous avez ${userCreditsAvailable} crédit${userCreditsAvailable !== 1 ? 's' : ''}. ${requiredCredits} requis.`
          : `You have ${userCreditsAvailable} credit${userCreditsAvailable !== 1 ? 's' : ''}. ${requiredCredits} required.`,
        action: { label: ctx.t('enhancement.toasts.insufficientCreditsAction'), onClick: () => window.location.href = '/plans' }
      });
      return;
    }
  }

  ctx.setEnhancing(true);
  ctx.setCurrentIterationFocus(null);
  ctx.setGenerationMessage('');
  const expectedCount = ctx.iterationCount === 0 ? (ctx.requestedVariants ?? 4) : 2;
  ctx.setGenerationProgress({ current: 1, total: expectedCount });

  try {
    const isFirstIteration = ctx.iterationCount === 0;

    // Dynamic Prompt Generation
    let dynamicPrompt = "";
    let adaptiveGoals: AdaptiveGoal[] | null = null;
    let selectedRecipeForAdaptive: Record<string, unknown> | null = null;

    if (ctx.iterationCount > 0 && ctx.scoreHistory.length >= 2) {
      const t = translations[ctx.language as keyof typeof translations]?.scores;
      const labels = { theme: t?.theme || 'Theme', technical: t?.technical || 'Technical', aesthetic: t?.aesthetic || 'Aesthetic', preservation: t?.preservation || 'Preservation' };

      if (ctx.historyId) {
        const { data: recipeData } = await supabase
          .from('history')
          .select('selected_recipe')
          .eq('id', ctx.historyId)
          .maybeSingle();
        if (recipeData?.selected_recipe) {
          selectedRecipeForAdaptive = recipeData.selected_recipe as Record<string, unknown>;
        }
      }

      const validatedHistory = ctx.scoreHistory.map(entry => ({
        ...entry,
        theme: typeof entry.theme === 'number' && !isNaN(entry.theme) ? entry.theme : 0,
        technical: typeof entry.technical === 'number' && !isNaN(entry.technical) ? entry.technical : 0,
        aesthetic: typeof entry.aesthetic === 'number' && !isNaN(entry.aesthetic) ? entry.aesthetic : 0,
        preservation: typeof entry.preservation === 'number' && !isNaN(entry.preservation) ? entry.preservation : 0,
        final: typeof entry.final === 'number' && !isNaN(entry.final) ? entry.final : 0
      }));

      const contextInfo = ctx.category && ctx.subCategory ? { category: ctx.category, subCategory: ctx.subCategory, derivative: ctx.derivatives?.[0] } : undefined;

      adaptiveGoals = [
        calculateAdaptiveGoal(validatedHistory, 'theme', labels, contextInfo, selectedRecipeForAdaptive, ctx.contextWeights),
        calculateAdaptiveGoal(validatedHistory, 'technical', labels, contextInfo, selectedRecipeForAdaptive, ctx.contextWeights),
        calculateAdaptiveGoal(validatedHistory, 'aesthetic', labels, contextInfo, selectedRecipeForAdaptive, ctx.contextWeights),
        calculateAdaptiveGoal(validatedHistory, 'preservation', labels, contextInfo, selectedRecipeForAdaptive, ctx.contextWeights)
      ];

      // Preservation reduction detection
      let shouldReducePreservation = false;
      const currentPres = validatedHistory[validatedHistory.length - 1].preservation;
      const lowScoreCriteria = [
        validatedHistory[validatedHistory.length - 1].theme < 7.5,
        validatedHistory[validatedHistory.length - 1].technical < 7.5,
        validatedHistory[validatedHistory.length - 1].aesthetic < 7.5
      ].filter(Boolean).length;

      if (!ctx.preservationReducedOnce && currentPres > 9.0 && lowScoreCriteria >= 2) {
        shouldReducePreservation = true;
        ctx.setPreservationReducedOnce(true);
      }

      // Breakthrough mode detection
      const breakthroughGoals = adaptiveGoals.filter(g => g.isBreakthroughMode === true);
      const breakthroughModeDetected = breakthroughGoals.length > 0;
      const breakthroughLevels = breakthroughGoals.map(g => g.breakthroughLevel).filter(Boolean);
      ctx.setIsBreakthroughMode(breakthroughModeDetected);

      dynamicPrompt = generateDynamicPrompt(adaptiveGoals, ctx.language, shouldReducePreservation, ctx.preservationReducedOnce);
      ctx.setCurrentIterationFocus(adaptiveGoals.filter(g => g.priority === 'critical' || g.priority === 'high'));
    }

    // Image preparation
    const imageBase64 = await imageSourceToBase64(ctx.selectedImage || ctx.originalImageUrl);

    // SSE fetch request
    const { data: { session: freshSession } } = await supabase.auth.getSession();

    const requestBodyObj = {
      imageBase64,
      category: ctx.category,
      subCategory: ctx.subCategory,
      derivatives: ctx.derivatives || [],
      derivativeWeights: ctx.derivativeWeights || undefined,
      advice: ctx.currentAdvice,
      explanation: ctx.currentExplanation,
      lastScores: {
        theme: ctx.currentTheme,
        technical: ctx.currentTechnical,
        aesthetic: ctx.currentAesthetic,
        preservation: ctx.currentPreservation,
        final: ctx.currentScore
      },
      originalScore: ctx.originalScore,
      dynamicPrompt,
      isFirstIteration,
      selectedModel: ctx.selectedModel,
      historyId: ctx.historyId,
      language: ctx.language,
      enhancementMode: activeMode,
      renderMode: ctx.renderMode === 'creative' ? 'creative' : 'faithful',
      asyncMode: false,
      adaptiveGoals: adaptiveGoals || null,
      isBreakthroughMode: ctx.isBreakthroughMode || false,
      precomputedStrategies: ctx.currentStrategies.length > 0 ? ctx.currentStrategies : undefined,
      selectedRecipe: selectedRecipeForAdaptive || null,
      analysisData: ctx.analysisData ? { ...ctx.analysisData, quantum_scores: ctx.initialQuantumScores || undefined } : null,
      // v16.5: initialWeaknesses REMOVED — 1st gen lets prompting system express freely.
      // Quantum scoring guides REFINEMENT only (via calculateRefinementGoal).
      // 🎯 v18.1: Pass contextual weights for quantum judge alignment
      // v16.2: SSOT fallback weights from scoringConstants.ts
      contextualWeights: ctx.contextWeights ? {
        identity:   ctx.contextWeights.preservation ?? ctx.contextWeights.identity ?? DEFAULT_WEIGHTS.preservation,
        theme:      ctx.contextWeights.theme      ?? DEFAULT_WEIGHTS.theme,
        aesthetics: ctx.contextWeights.aesthetic  ?? ctx.contextWeights.aesthetics ?? DEFAULT_WEIGHTS.aesthetic,
        technical:  ctx.contextWeights.technical  ?? DEFAULT_WEIGHTS.technical,
      } : undefined,
      bananaModel: ctx.bananaModel || 'banana',
      removalPoints: ctx.removalPoints || [],
      targetAspectRatio: ctx.targetAspectRatio || 'original',
      detailLevel: ctx.detailLevel || 'standard',
      // P1-14: user-selected variant count (1-4)
      requestedVariants: ctx.requestedVariants && ctx.requestedVariants >= 1 && ctx.requestedVariants <= 4 ? ctx.requestedVariants : 4,
      // Retry: forward technician slot to backend
      ...(typeof ctx.variantStartIndex === 'number' && ctx.variantStartIndex >= 0 && ctx.variantStartIndex <= 3 ? { variantStartIndex: ctx.variantStartIndex } : {}),
      // Slot Picker: forward user-selected technician assignments (Faithful only, v28.x)
      ...(ctx.renderMode !== 'creative' && Array.isArray(ctx.technicianSlots) && ctx.technicianSlots.length > 0 ? { technicianSlots: ctx.technicianSlots } : {}),
      // v15.1 BU3: Auto-Pilot continuation — only generate remaining variants
      ...(ctx.continuationParams ? ctx.continuationParams : {}),
      // 🧪 Admin mock mode — bypasses generation API
      ...(ctx.mockMode ? { mockMode: true } : {}),
      // V32.10 — sourceMode strict gating. V35.5: characterIds[] for multi-character group photos.
      ...buildSourceModePayload({
        sourceMode: migrateLegacySourceMode((ctx.sourceMode as string | undefined) ?? 'image') as FESourceMode,
        characterId: ctx.characterId ?? null,
        characterIds: ctx.characterIds ?? null,
      }),
    };

    // Phase 7: Capture SSE request body for feedback replay (minus imageBase64 for size)
    if (ctx.onRequestBodyCapture) {
      const { imageBase64: _omit, ...capturedBody } = requestBodyObj;
      ctx.onRequestBodyCapture(capturedBody);
    }

    // 2.14: SSE connection with retry + backoff (max 2 retries for network errors)
    const SSE_MAX_RETRIES = 2;
    const SSE_RETRY_DELAYS = [1000, 3000];
    let response: Response | null = null;

    for (let attempt = 0; attempt <= SSE_MAX_RETRIES; attempt++) {
      try {
        response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/enhance-image`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${freshSession?.access_token}`,
              'X-Device-FP': getDeviceFingerprint(),
            },
            body: JSON.stringify(requestBodyObj)
          }
        );
        break; // Success — exit retry loop
      } catch (fetchErr) {
        if (attempt < SSE_MAX_RETRIES) {
          console.warn(`[SSE] Connection attempt ${attempt + 1} failed, retrying in ${SSE_RETRY_DELAYS[attempt]}ms...`);
          await new Promise(r => setTimeout(r, SSE_RETRY_DELAYS[attempt]));
        } else {
          throw fetchErr; // All retries exhausted
        }
      }
    }

    if (!response || !response.ok) {
      if (response?.status === 402) {
        const errorData = await response.json().catch(() => null);
        toast.error(errorData?.error || 'Crédits insuffisants: 20 requis pour améliorer.', {
          description: 'Rechargez vos crédits pour continuer',
          action: { label: 'Recharger', onClick: () => window.location.href = '/plans' }
        });
        ctx.setEnhancing(false);
        return;
      }
      // 🛡️ B2C: gate défensif enhance-image (422 MINOR_DETECTED) — message neutre
      // dédié, jamais l'erreur technique générique. Aucun crédit n'a été déduit.
      if (response?.status === 422) {
        const errorData = await response.json().catch(() => null);
        if (errorData?.code === 'MINOR_DETECTED') {
          toast.error(ctx.t('upload.errors.minorImageBlocked'), { duration: 8000 });
          ctx.setEnhancing(false);
          return;
        }
      }
      throw new Error('Enhancement request failed');
    }

    // SSE Stream Processing
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    if (!reader) throw new Error('No response stream');

    let watchdogTimer: ReturnType<typeof setTimeout> | null = null;
    let stalledProgressTimer: ReturnType<typeof setTimeout> | null = null;
    const WATCHDOG_TIMEOUT = 75000;
    const STALLED_TIMEOUT = 120000;

    const resetWatchdog = () => {
      if (watchdogTimer) clearTimeout(watchdogTimer);
      watchdogTimer = setTimeout(() => {
        reader.cancel();
        ctx.setEnhancing(false);
        ctx.setGenerationProgress(null);
        toast.error(ctx.language === 'fr'
          ? "La génération a pris trop de temps. Veuillez réessayer."
          : "Generation took too long. Please try again.");
      }, WATCHDOG_TIMEOUT);
    };

    const resetStalledWatchdog = () => {
      if (stalledProgressTimer) clearTimeout(stalledProgressTimer);
      stalledProgressTimer = setTimeout(() => {
        reader.cancel();
        ctx.setEnhancing(false);
        ctx.setGenerationProgress(null);
        toast.error(ctx.language === 'fr'
          ? "La génération semble bloquée. Veuillez réessayer."
          : "Generation appears stuck. Please try again.");
      }, STALLED_TIMEOUT);
    };

    resetWatchdog();
    resetStalledWatchdog();

    let buffer = '';
    let receivedComplete = false; // v14.7: Track if we got a proper 'complete' event
    let deliveredVariantCount = 0; // 🔄 v16.1: Track delivered variants for SSE resume
    // A4/A5: Local collectors for seeds and coherent prompts
    const collectedSeeds: Record<string, number> = {};
    const collectedPrompts: Record<string, string> = {};
    const collectedImages: { url: string; variant_index: number }[] = [];

    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        if (watchdogTimer) clearTimeout(watchdogTimer);
        if (stalledProgressTimer) clearTimeout(stalledProgressTimer);

        // 🔄 v16.1 SSE RESILIENCE: If stream ended without 'complete', attempt reconnection
        if (!receivedComplete) {
          if (deliveredVariantCount > 0 && deliveredVariantCount < expectedCount) {
            console.warn(`[SSE] 🔄 Stream interrupted after ${deliveredVariantCount}/${expectedCount} variants. Attempting reconnection...`);
            ctx.setGenerationMessage(ctx.language === 'fr'
              ? `🔄 Reconnexion — reprise à partir de la variante ${deliveredVariantCount + 1}...`
              : `🔄 Reconnecting — resuming from variant ${deliveredVariantCount + 1}...`);

            try {
              const { data: { session: resumeSession } } = await supabase.auth.getSession();
              const resumeBody = { ...requestBodyObj, resumeFromVariant: deliveredVariantCount };
              const resumeResponse = await fetch(
                `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/enhance-image`,
                {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${resumeSession?.access_token}`,
                    'X-Device-FP': getDeviceFingerprint(),
                  },
                  body: JSON.stringify(resumeBody)
                }
              );

              if (resumeResponse.ok && resumeResponse.body) {
                const resumeReader = resumeResponse.body.getReader();
                const resumeDecoder = new TextDecoder();
                let resumeBuffer = '';

                while (true) {
                  const { done: rDone, value: rValue } = await resumeReader.read();
                  if (rDone) break;

                  resumeBuffer += resumeDecoder.decode(rValue, { stream: true });
                  const rLines = resumeBuffer.split('\n');
                  resumeBuffer = rLines.pop() || '';

                  for (const rLine of rLines) {
                    if (!rLine.startsWith('data: ')) continue;
                    let rData: Record<string, unknown>;
                    try { rData = JSON.parse(rLine.slice(6)); } catch { continue; }

                    if (rData.type === 'variant' && rData.url) {
                      const rIdx = (rData.variantIndex ?? rData.index ?? 0) as number;
                      ctx.setEnhancedImages(prev => {
                        if (prev.some(img => img.url === rData.url)) return prev;
                        return [...prev, {
                          url: rData.url as string,
                          prompt: (rData.prompt as string) || '',
                          scores: rData.scores || null,
                          settings: rData.settings || {},
                          index: rIdx,
                          recipeId: (rData.recipeId as string) || `variant-${rIdx}`,
                          upscaled: rData.upscaled === true,
                          characterLockActive: rData.characterLockActive === true,
                          seed: typeof rData.seed === 'number' ? rData.seed : undefined,
                          coherentPromptPreview: typeof rData.coherentPromptPreview === 'string' ? rData.coherentPromptPreview : undefined,
                        } as SSEVariantData];
                      });
                      ctx.setAllGeneratedImages(prev => [...prev, { url: rData.url, scores: rData.scores, index: rIdx } as SSEVariantData]);
                      deliveredVariantCount = rIdx + 1;
                      if (typeof rData.seed === 'number') collectedSeeds[String(rIdx)] = rData.seed;
                      if (typeof rData.coherentPromptPreview === 'string') collectedPrompts[String(rIdx)] = rData.coherentPromptPreview as string;
                      collectedImages.push({ url: rData.url, variant_index: rIdx });
                      ctx.setGenerationProgress({ current: rIdx + 1, total: expectedCount });
                    } else if (rData.type === 'complete') {
                      receivedComplete = true;
                    }
                  }
                }

                if (receivedComplete) {
                  if (import.meta.env.DEV) console.log(`[SSE] Reconnection successful — all ${deliveredVariantCount} variants delivered`);
                  toast.success(ctx.language === 'fr'
                    ? `✅ Reconnexion réussie — ${deliveredVariantCount} variantes générées`
                    : `✅ Reconnection successful — ${deliveredVariantCount} variants generated`);
                } else {
                  console.warn(`[SSE] 🔄 Reconnection stream also ended early. ${deliveredVariantCount} variants total.`);
                  toast.warning(ctx.language === 'fr'
                    ? `${deliveredVariantCount} variante(s) récupérée(s) sur ${expectedCount}`
                    : `${deliveredVariantCount} of ${expectedCount} variant(s) recovered`);
                }
              } else {
                throw new Error(`Resume request failed: ${resumeResponse.status}`);
              }
            } catch (resumeErr) {
              console.error('[SSE] 🔄 Reconnection failed:', resumeErr);
              toast.warning(ctx.language === 'fr'
                ? `Connexion interrompue — ${deliveredVariantCount} variante(s) récupérée(s)`
                : `Connection interrupted — ${deliveredVariantCount} variant(s) recovered`);
            }

            ctx.setEnhancing(false);
            ctx.setGenerationProgress(null);
            ctx.setEnhancementDone(true);
          } else if (deliveredVariantCount === 0) {
            // No variants at all — nothing to preserve
            console.error('[SSE] Stream ended without any variants delivered.');
          }
        }
        break;
      }

      resetWatchdog();
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        // 🛡️ v14.2: Try-catch SSE JSON parse to prevent crash on malformed chunks
        let data: Record<string, unknown>;
        try {
          data = JSON.parse(line.slice(6));
        } catch (parseErr) {
          console.warn('[SSE] JSON parse error, skipping malformed line:', line.slice(0, 100));
          continue;
        }

        if (data.type === 'status') {
          ctx.setGenerationMessage(data.message);
          // v14.5 C.5: If biometric data attached, store for analysis preview
          if (data.biometric && ctx.setAnalysisPreview) {
            ctx.setAnalysisPreview(data.biometric as Record<string, unknown>);
          }
        } else if (data.type === 'variant_start') {
          const variantLabel = data.name || data.description || `Variante ${data.index + 1}`;
          ctx.setGenerationMessage(ctx.language === 'fr' ? `⏳ ${variantLabel} en cours...` : `⏳ ${variantLabel} in progress...`);
          ctx.setGenerationProgress({ current: typeof data.current === 'number' && data.current > 0 ? data.current : (typeof data.index === 'number' ? data.index + 1 : 1), total: data.total ?? ctx.requestedVariants ?? 4 });
        } else if (data.type === 'variant') {
          const variantIndex = data.variantIndex ?? data.index ?? 0;
          const variantTotal = data.total ?? ctx.requestedVariants ?? 4;

          if (data.url) {
            ctx.setEnhancedImages(prev => {
              if (prev.some(img => img.url === data.url)) return prev;
              return [...prev, {
                url: data.url,
                prompt: data.prompt || '',
                scores: data.scores || null,
                settings: data.settings || {},
                index: variantIndex,
                recipeId: data.recipeId || `variant-${variantIndex}`,
                upscaled: data.upscaled === true,
                characterLockActive: data.characterLockActive === true,
                seed: typeof data.seed === 'number' ? data.seed : undefined,
                coherentPromptPreview: typeof data.coherentPromptPreview === 'string' ? data.coherentPromptPreview : undefined,
                // v18.10: Store strategy so VariantCarousel displays correct name
                // Without this field, variant.strategy is always undefined and the carousel
                // falls back to strategies[idx] (initial Gemini analysis names — wrong in Faithful mode)
                strategy: data.strategy ? {
                  name: data.strategy.name,
                  description: data.strategy.description,
                  coherentPrompt: data.strategy.coherentPrompt,
                  technical_focus: data.strategy.technical_focus,
                  technicalDirectives: data.strategy.technicalDirectives,
                } : undefined,
                // v20.1: Quantum directive from signatureBlend (weakness-targeted technician mission)
                quantumDirective: typeof data.quantumDirective === 'string' ? data.quantumDirective : undefined,
                // v22.0: Identity stabilized by biometric auto-pass
                identityStabilized: data.identityStabilized === true,
                // v16.5: Blur source flag from backend for badge display
                isBlurrySource: data.isBlurrySource === true,
                // P1-3: Freemium gate — image is blurred+watermarked server-side
                is_blurred: data.is_blurred === true,
                model: typeof data.model_used === 'string' ? data.model_used : undefined,
                provider: typeof data.provider_used === 'string' ? data.provider_used : undefined,
                // v28.1 i18n: resolve canonical technician slug for localized label display
                selectedTechnician: resolveTechnicianSlug(
                  data.settings?.selectedTechnician as string | undefined,
                  data.settings?.signatureBlend as string | undefined,
                ),
                // B4.1: Auto → resolved technician UI truth. Raw passthrough — VariantCarousel validates against TECHNICIAN_LABELS before display.
                resolvedTechnician: typeof data.settings?.resolvedTechnician === 'string' ? data.settings.resolvedTechnician : undefined,
              }];
            });
            ctx.setAllGeneratedImages(prev => [...prev, { url: data.url, scores: data.scores, index: variantIndex }]);
            // A4/A5: Collect seeds, prompts, and image URLs locally
            if (typeof data.seed === 'number') collectedSeeds[String(variantIndex)] = data.seed;
            if (typeof data.coherentPromptPreview === 'string') collectedPrompts[String(variantIndex)] = data.coherentPromptPreview;
            collectedImages.push({ url: data.url, variant_index: variantIndex });
          }
          deliveredVariantCount = variantIndex + 1; // 🔄 v16.1: Track for SSE resume
          ctx.setGenerationProgress({ current: variantIndex + 1, total: variantTotal });
          // v21: Show score inline in progress message for premium transparency
          const variantScore = data.scores?.final_score ?? data.scores?.score;
          const scoreStr = typeof variantScore === 'number' ? ` (${variantScore.toFixed(1)}/10)` : '';
          ctx.setGenerationMessage(ctx.language === 'fr'
            ? `✅ Variante ${variantIndex + 1}/${variantTotal} scorée${scoreStr}`
            : `✅ Variant ${variantIndex + 1}/${variantTotal} scored${scoreStr}`);
        } else if (data.type === 'generation_blocked_refunded') {
          // B2D: zéro output livré. On n'affirme "crédits restaurés" QUE si le backend
          // a confirmé le refund (refundConfirmed:true) — sinon message support dédié.
          const blockedMsg = ctx.t(data.refundConfirmed === true
            ? 'enhancement.toasts.generationBlockedRefunded'
            : 'enhancement.toasts.generationBlockedRefundUnconfirmed');
          ctx.setGenerationMessage(blockedMsg);
          toast.error(blockedMsg, { duration: 8000 });
        } else if (data.type === 'variant_error') {
          // B2D: texte provider brut ("No image URL returned...") remplacé par une clé neutre.
          toast.warning(`${ctx.t('enhancement.toasts.variantFailedNeutral')} (${(data.variantIndex ?? data.index ?? 0) + 1})`);
        } else if (data.type === 'strategies') {
          if (Array.isArray(data.strategies) && data.strategies.length > 0 && ctx.currentStrategies.length === 0) {
            ctx.setCurrentStrategies(data.strategies);
          }
        } else if (data.type === 'heartbeat') {
          // v14.5 C.4: Enriched heartbeat with stage, timing, ETA
          // A7: Use backend stageLabel if available (already localized)
          const elapsed = (data.elapsed_ms as number) || 0;
          const estimated = (data.estimated_total_ms as number) || 45000;
          const pct = Math.min(95, Math.round((elapsed / estimated) * 100));
          const etaSeconds = Math.max(0, Math.round((estimated - elapsed) / 1000));
          const stageLabel = (data.stageLabel as string) || (data.stage === 'generating'
            ? (ctx.language === 'fr' ? 'Génération IA' : 'AI Generation')
            : data.stage === 'upscaling'
            ? (ctx.language === 'fr' ? 'Mise à l\'échelle HD' : 'HD Upscaling')
            : data.stage === 'scoring'
            ? (ctx.language === 'fr' ? 'Évaluation' : 'Scoring')
            : data.stage === 'completing'
            ? (ctx.language === 'fr' ? 'Finalisation' : 'Completing')
            : (data.stage as string) || '');

          ctx.setStageLabel(stageLabel);
          ctx.setGenerationMessage(`${stageLabel} • ${pct}% • ~${etaSeconds}s`);
          ctx.setGenerationProgress({ current: pct, total: 100 });
        } else if (data.type === 'progress') {
          if (typeof data.current === 'number' && typeof data.total === 'number') {
            ctx.setGenerationProgress({ current: data.current, total: data.total });
          }
          if (data.message) ctx.setGenerationMessage(data.message);
          if (typeof data.current === 'number' && data.current > 0 && stalledProgressTimer) clearTimeout(stalledProgressTimer);
        } else if (data.type === 'error') {
          if (watchdogTimer) clearTimeout(watchdogTimer);
          if (stalledProgressTimer) clearTimeout(stalledProgressTimer);
          ctx.setEnhancing(false);
          ctx.setGenerationProgress(null);
          ctx.setCurrentIterationFocus(null);

          let errorMessage = data.error;
          if (data.code === 'NO_IMAGE_RETURNED' || data.code === 'NO_IMAGE_RETURNED_TIMEOUT') {
            errorMessage = ctx.language === 'fr'
              ? "Impossible de générer des images pour le moment. Veuillez réessayer."
              : "Unable to generate images at this time. Please try again.";
          } else if (data.code === 'IMAGE_SAFETY_BLOCKED') {
            errorMessage = ctx.language === 'fr'
              ? "La génération a été bloquée pour des raisons de sécurité. Veuillez réessayer avec une autre image."
              : "Generation was blocked for safety reasons. Please try again with a different image.";
          } else if (data.code === 'RATE_LIMIT') {
            errorMessage = ctx.language === 'fr'
              ? "Trop de requêtes. Veuillez patienter quelques instants."
              : "Too many requests. Please wait a moment.";
          } else if (data.code === 'PAYMENT_REQUIRED') {
            errorMessage = ctx.language === 'fr'
              ? "Crédits insuffisants. Veuillez recharger votre compte."
              : "Insufficient credits. Please top up your account.";
          }
          toast.error(errorMessage);
          return;
        } else if (data.type === 'complete') {
          receivedComplete = true; // v14.7: Mark proper completion
          if (watchdogTimer) clearTimeout(watchdogTimer);
          if (stalledProgressTimer) clearTimeout(stalledProgressTimer);

          // Early convergence
          if (data.context?.converged === true) {
            ctx.setEnhancing(false);
            ctx.setGenerationProgress(null);
            toast.success(ctx.language === 'fr'
              ? 'Convergence atteinte : tous les objectifs sont optimaux !'
              : 'Convergence reached: all goals are optimal!');
            ctx.setEnhancementDone(true);
            return;
          }

          // Merge images from complete event (backward compat)
          let tempImages: SSEVariantData[] = data.images || data.enhancedImages || [];
          if (tempImages.length > 0) {
            if (typeof tempImages[0] === 'string') {
              tempImages = (tempImages as unknown as string[]).map((url, idx) => ({ url, index: idx } as SSEVariantData));
            }
            ctx.setEnhancedImages(prev => {
              const existingUrls = new Set(prev.map(img => img.url));
              const newImages = tempImages.filter(img => !existingUrls.has(img.url));
              return newImages.length > 0 ? [...prev, ...newImages] : prev;
            });
          }

          // Update strategies from backend
          if (data.strategies && data.strategies.length > 0) {
            const mappedStrategies = data.strategies.map((s: Record<string, unknown>, idx: number) => ({
              strategyIndex: (s.strategyIndex as number) ?? idx,
              name: (s.name as string) || `Strategy ${idx + 1}`,
              description: (s.description as string) || '',
              coherentPrompt: (s.coherentPrompt as string) || '',
              technical_focus: (s.technical_focus as string[]) || [],
              parameters: {
                ...((s.parameters as Record<string, unknown>) || {}),
                strength_multiplier: (s.parameters as Record<string, unknown>)?.strength_multiplier || 1.0,
              }
            }));
            ctx.setCurrentStrategies(mappedStrategies);
          }

          if (data.reinforcementInfo) {
            ctx.setReinforcementInfo(data.reinforcementInfo);
          }

          // 🏆 v14.2: Expert's Choice — extract bestVariantIndex from ranking data
          if (typeof data.bestVariantIndex === 'number') {
            ctx.setBestVariantIndex(data.bestVariantIndex);

            // v15.4 V3.4: Always extract expert reasoning for badge display
            const summary = data.expertSummary as { labels?: { en?: string[]; fr?: string[] } } | undefined;
            const summaryLabels = summary?.labels?.[ctx.language === 'fr' ? 'fr' : 'en'] || [];
            const summaryText = summaryLabels.length > 0
              ? summaryLabels.join(' — ')
              : '';
            const scoreText = `Score ${((data.bestScore as number) || 0).toFixed(1)}/10`;
            const expertReasoningText = summaryText
              ? `${scoreText} — ${summaryText}`
              : scoreText;

            // v14.7 C.6: Auto-Pilot v2 — if best score >= 8.5, auto-select
            if (data.autoSelected === true) {
              ctx.setAutoModeInfo({
                chosenMode: 'auto-pilot',
                reasoning: expertReasoningText,
                expertReasoning: expertReasoningText,
              });
            } else {
              // v15.4: Store expert reasoning even without auto-selection
              ctx.setAutoModeInfo({
                expertReasoning: expertReasoningText,
              });
            }
          }

          // 🤖 v14.7: Auto-Pilot v2 — capture savings data for banner
          if (data.autoPilotSavings && ctx.setAutoPilotSavings) {
            ctx.setAutoPilotSavings(data.autoPilotSavings as AutoPilotSavingsData);
          }

          // 🤖 v14.7: Store continuation params (recipes + original request)
          if (data.autoPilot && ctx.setContinuationParams) {
            ctx.setContinuationParams({
              autoPilotContinue: true,
              continuationStartFrom: (data.autoPilotSavings as Record<string, unknown>)?.generated || 1,
              continuationVariantsCount: (data.autoPilotSavings as Record<string, unknown>)?.skipped || 0,
            });
          }

          // A4/A5/v18: Store seeds + coherent prompts + quantum_scores in history (non-blocking)
          if (ctx.historyId && !ctx.historyId.startsWith('temp-')) {
            const updatePayload: Record<string, unknown> = {};
            if (Object.keys(collectedSeeds).length > 0) updatePayload.variant_seeds = collectedSeeds;
            if (Object.keys(collectedPrompts).length > 0) updatePayload.coherent_prompts = collectedPrompts;
            // A4: combination_signature for replay
            const sig = `${ctx.category || ''}_${ctx.renderMode || ''}_${ctx.enhancementMode || ''}_${ctx.bananaModel || ''}_${ctx.detailLevel || ''}`;
            updatePayload.combination_signature = sig;
            // v18: Save full 16-criteria quantum_scores JSONB
            const quantumVariants = tempImages
              .map((img, idx) => img.scores?.quantum ? {
                index: idx,
                final_score: img.scores.final_score ?? img.scores.score ?? 0,
                identity: img.scores.quantum.identity,
                theme: img.scores.quantum.theme,
                aesthetics: img.scores.quantum.aesthetics,
                technical: img.scores.quantum.technical,
                isQuantum: img.scores.isQuantum ?? true,
              } : null)
              .filter(Boolean);
            if (quantumVariants.length > 0) {
              // Original's 16 subscores alongside variants — showcase import needs
              // per-criterion baselines to compute real gains (delta = after − before
              // per criterion, not vs the global score).
              updatePayload.quantum_scores = {
                variants: quantumVariants,
                ...(ctx.initialQuantumScores ? {
                  original: {
                    final_score: ctx.initialQuantumScores.final_score,
                    identity: ctx.initialQuantumScores.identity,
                    theme: ctx.initialQuantumScores.theme,
                    aesthetics: ctx.initialQuantumScores.aesthetics,
                    technical: ctx.initialQuantumScores.technical,
                  },
                } : {}),
              };
            }
            // Sprint2A: persist all generated image URLs for admin showcase import
            if (collectedImages.length > 0) {
              updatePayload.all_generated_images = collectedImages;
            }
            if (Object.keys(updatePayload).length > 1) { // always has combination_signature
              supabase.from('history').update(updatePayload).eq('id', ctx.historyId).then(({ error }) => {
                if (error) console.warn('[history] history update failed', error);
              });
            }
          }

          ctx.setActiveTab('combis');

          // Extract scores from accumulated images
          ctx.setEnhancedImages(currentImages => {
            const imagesToProcess = tempImages.length > 0 ? tempImages : currentImages;
            if (imagesToProcess.length === 0) return currentImages;

            const hasPreCalculatedScores = imagesToProcess.length > 0 &&
              imagesToProcess[0]?.scores &&
              typeof imagesToProcess[0]?.scores?.final_score === 'number';

            if (hasPreCalculatedScores) {
              const scoreMap = new Map<number, VariantScoreData>();
              imagesToProcess.forEach((img, idx) => {
                if (img.scores) scoreMap.set(idx, img.scores as VariantScoreData);
              });
              ctx.setVariantScores(scoreMap);

              const allScores = imagesToProcess.map(img => {
                const finalScore = img.scores?.final_score ?? img.scores?.score ?? 0;
                return typeof finalScore === 'number' ? finalScore : 0;
              });
              const bestScore = Math.max(...allScores);

              if (bestScore <= ctx.currentScore) {
                toast.info(ctx.language === 'fr'
                  ? `Aucune amélioration détectée — sélectionnez la meilleure variante.`
                  : `No improvement detected — select the best variant.`);
                ctx.setEnhancing(false);
              } else {
                toast.success(ctx.language === 'fr'
                  ? `✅ ${imagesToProcess.length} variantes générées !`
                  : `✅ ${imagesToProcess.length} variants generated!`);
              }
            }

            return tempImages.length > 0 ? imagesToProcess : currentImages;
          });

          // Finalize
          ctx.setEnhancing(false);
          ctx.setGenerationProgress(null);
          ctx.setGenerationMessage(ctx.language === 'fr' ? '✅ Génération terminée !' : '✅ Generation complete!');
        }
      }
    }

    if (watchdogTimer) clearTimeout(watchdogTimer);
  } catch (error: unknown) {
    const err = error as Error & { message?: string };

    // P0.11 — Critical-failure haptic (error pattern: triple firm pulse).
    // Inline call (not via useHaptic hook) because this catch lives outside React component scope.
    // No-op on iOS Safari (Apple removed Web Vibration API), works on Android.
    try { navigator.vibrate?.([50, 30, 50, 30, 50]); } catch { /* defensive */ }

    // Phase 7: Silent auto-report to Nexus Oracle
    autoReportError({
      source: 'executeGeneration',
      errorMessage: err.message || 'Enhancement failed',
      errorStack: err.stack,
      context: { category: ctx.category, subCategory: ctx.subCategory, renderMode: ctx.renderMode, enhancementMode: ctx.enhancementMode },
    }).catch(() => { /* non-blocking */ });

    if (err.message?.includes('402') || err.message?.includes('Payment Required')) {
      toast.error('Crédits insuffisants: 20 requis pour améliorer.', {
        description: 'Rechargez vos crédits pour continuer',
        action: { label: 'Recharger', onClick: () => window.location.href = '/plans' }
      });
    } else {
      toast.error(err.message || 'Enhancement failed');
    }
  } finally {
    ctx.setEnhancing(false);
    setTimeout(() => {
      ctx.setGenerationProgress(null);
      ctx.setCurrentIterationFocus(null);
    }, 2000);
  }
}

// ============================================================================
// Refinement Context — subset of state needed by handleRefine
// ============================================================================

export interface RefinementContext {
  language: string;
  enhancedImages: SSEVariantData[];
  variantScores: Map<number, VariantScoreData>;
  refinedVariants: Record<number, number>;
  initialQuantumScores: EvaluationScores | null;
  originalTheme?: number;
  originalTechnical?: number;
  originalAesthetic?: number;
  originalPreservation?: number;
  originalScore: number;
  originalImageUrl: string;
  category: string;
  subCategory?: string;
  derivatives: string[];
  derivativeWeights?: Record<string, number>;
  currentAdvice: string;
  currentExplanation: string;
  historyId: string;
  bananaModel: 'banana' | 'banana-pro';
  renderMode?: 'faithful' | 'creative';
  // V33.0 PERSONA SOVEREIGNTY (T5) — refinement contract clarity. Forwarded to
  // enhance-image so the backend gates persona/character feature injection
  // identically to the initial generation. Backward compat: undefined → 'image'.
  sourceMode?: 'image' | 'character' | 'character_training';
  characterId?: string | null;
  characterIds?: string[] | null; // v35.5 multi-character

  t: (key: string) => string;
  setIsRefining: (v: boolean) => void;
  setLastRefinementResult: (r: { goal: RefinementGoal; diagnosis: string; success: boolean; delta?: number; targetOutcomes?: import('@/types/enhancement').TargetOutcome[]; secondaryGoals?: Array<{ goal: RefinementGoal; score: number; diagnosis: string }> } | null) => void;
  setEnhancedImages: React.Dispatch<React.SetStateAction<SSEVariantData[]>>;
  setRefinedVariants: React.Dispatch<React.SetStateAction<Record<number, number>>>;
  setVariantScores: React.Dispatch<React.SetStateAction<Map<number, VariantScoreData>>>;
  setBestVariantIndex: (idx: number | null) => void;
}

/**
 * Execute atomic refinement for a specific variant.
 * Extracted from EnhancementFlow.tsx handleRefine (~250 lines).
 */
export async function executeRefinement(
  ctx: RefinementContext,
  variantIndex: number
): Promise<void> {
  // v18.12 P1-1: Multi-cycle refinement — hard cap raised to 10. Intelligent stop is
  // goal === 'no_refinement_needed' OR score >= REFINEMENT_CEILING (physics ceiling for enhancement).
  // v16.5: Max 2 refinements per variant (was 10) — ensures rapid convergence
  if ((ctx.refinedVariants[variantIndex] ?? 0) >= 2) {
    toast.info(ctx.t('enhancement.toasts.refinementLimitReached'));
    return;
  }

  const variant = ctx.enhancedImages[variantIndex];
  if (!variant) return;

  // v21: Pre-flight credit check for refinement (SSOT from scoringConstants)
  const { data: { session: refSession } } = await supabase.auth.getSession();
  if (refSession?.user) {
    const { data: refProfile } = await supabase
      .from('profiles')
      .select('credits')
      .eq('id', refSession.user.id)
      .single();
    const { data: isRefAdmin } = await supabase.rpc('has_role', {
      _user_id: refSession.user.id,
      _role: 'admin'
    });
    const refCredits = refProfile?.credits || 0;
    if (!isRefAdmin && refCredits < REFINEMENT_CREDIT_COST) {
      toast.error(ctx.t('enhancement.toasts.insufficientCredits'), {
        description: ctx.language === 'fr'
          ? `Vous avez ${refCredits} crédit${refCredits !== 1 ? 's' : ''}. ${REFINEMENT_CREDIT_COST} requis pour affiner.`
          : `You have ${refCredits} credit${refCredits !== 1 ? 's' : ''}. ${REFINEMENT_CREDIT_COST} required to refine.`,
        action: { label: ctx.t('enhancement.toasts.insufficientCreditsAction'), onClick: () => window.location.href = '/plans' }
      });
      return;
    }
  }

  const variantScoreData = ctx.variantScores.get(variantIndex)
    ?? (variant.scores as VariantScoreData | undefined);
  if (!variantScoreData) {
    toast.error(ctx.t('enhancement.toasts.scoresUnavailable'));
    return;
  }

  // v18.12 P1-2: afterScores computed FIRST so it can serve as beforeScores baseline
  // when initialQuantumScores is absent (prevents meaningless delta from convertLegacy x16).
  const afterScores: EvaluationScores = variantScoreData.quantum
    ? variantScoreData.quantum
    : convertLegacyToEvaluationScores({
        theme_relevance: variantScoreData.theme_relevance ?? variantScoreData.theme,
        technical_quality: variantScoreData.technical_quality ?? variantScoreData.technical,
        aesthetic_appeal: variantScoreData.aesthetic_appeal ?? variantScoreData.aesthetic,
        identity_preservation: variantScoreData.identity_preservation ?? variantScoreData.preservation,
        final_score: variantScoreData.final_score ?? variantScoreData.score
      });

  // v16.5: INCREMENTAL REBASING — beforeScores = the variant being refined (parent).
  // Variant→Refined1: compare to variant's scores. Refined1→Refined2: compare to Refined1's scores.
  // calculateRefinementGoal targets the weakest sub-score of the CURRENT variant, not the original.
  const beforeScores: EvaluationScores = afterScores;

  const refinementResult = calculateRefinementGoal(beforeScores, afterScores, ctx.renderMode);

  // v18.12 P1-1: Intelligent stop — convergence or physics ceiling
  // v16.2: REFINEMENT_CEILING from SSOT (scoringConstants.ts)
  if (refinementResult.goal === 'no_refinement_needed' || afterScores.final_score >= REFINEMENT_CEILING) {
    toast.success(ctx.language === 'fr'
      ? `Score excellent (${afterScores.final_score}/10). Pas d'affinage nécessaire.`
      : `Excellent score (${afterScores.final_score}/10). No refinement needed.`);
    return;
  }

  toast.info(`Diagnostic: ${refinementResult.diagnosis}`, { duration: 4000 });
  ctx.setIsRefining(true);
  ctx.setLastRefinementResult({ ...refinementResult, success: false });

  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.access_token) throw new Error('No session');

    const variantBase64 = await imageSourceToBase64(variant.url);

    let originalBase64: string | undefined;
    if (refinementResult.needsOriginalReference) {
      try {
        originalBase64 = await imageSourceToBase64(ctx.originalImageUrl);
      } catch (e) {
        console.warn('[handleRefine] Failed to convert original image:', e);
      }
    }

    const response = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/enhance-image`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session.access_token}`, 'X-Device-FP': getDeviceFingerprint() },
        body: JSON.stringify({
          imageBase64: variantBase64,
          category: ctx.category,
          subCategory: ctx.subCategory,
          derivatives: ctx.derivatives || [],
          derivativeWeights: ctx.derivativeWeights || undefined,
          advice: ctx.currentAdvice,
          explanation: ctx.currentExplanation,
          lastScores: {
            theme: afterScores.theme.score,
            technical: afterScores.technical.score,
            aesthetic: afterScores.aesthetics.score,
            preservation: afterScores.identity.score,
            final: afterScores.final_score
          },
          originalScore: ctx.originalScore,
          previousVariantScore: afterScores.final_score,
          historyId: ctx.historyId,
          language: ctx.language,
          enhancementMode: 'subtle',
          renderMode: 'faithful',
          bananaModel: ctx.bananaModel || 'banana',
          isRefinement: true,
          // P0.4: identifies the variant being refined — backend counter/billing key
          parentVariantIndex: variantIndex,
          refinementGoal: refinementResult.goal,
          refinementDiagnosis: refinementResult.diagnosis,
          secondaryRefinementGoals: refinementResult.secondaryGoals || null, // v25.1: Multi-criteria top 3
          granularDiagnostic: {
            identity: afterScores.identity,
            theme: afterScores.theme,
            aesthetics: afterScores.aesthetics,
            technical: afterScores.technical
          },
          shouldReinforceIdentity: refinementResult.needsOriginalReference || false,
          originalImageBase64: originalBase64,
          isFirstIteration: false,
          asyncMode: false,
          // V33.0 (T5) — sourceMode + characterId propagation for refinement.
          // Mirrors the initial generation contract (line 314). Without this,
          // refinement would fall back to 'image' on the backend even when
          // the original generation was Character mode — breaking persona
          // continuity across cycles.
          ...buildSourceModePayload({
            sourceMode: migrateLegacySourceMode((ctx.sourceMode as string | undefined) ?? 'image') as FESourceMode,
            characterId: ctx.characterId ?? null,
            characterIds: ctx.characterIds ?? null,
          }),
        })
      }
    );

    if (!response.ok) {
      let errorCode: string | null = null;
      try {
        const errBody = await response.clone().json() as Record<string, unknown>;
        errorCode = extractErrorCode(errBody);
      } catch { /* parse failure, use HTTP status */ }
      if (!errorCode) errorCode = extractErrorCode({ status: response.status });
      const errKey = mapErrorToKey(errorCode);
      const userMsg = ctx.t(errKey);
      throw Object.assign(new Error(`Refinement failed: ${response.status}`), { errorCode, userMsg });
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No response body');

    const decoder = new TextDecoder();
    let refinedVariant: SSEVariantData | null = null;
    // v18.7: Buffer accumulation — same pattern as executeEnhancement SSE handler.
    // Prevents partial-chunk JSON.parse failures when variant payload spans multiple TCP chunks.
    let sseBuffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      sseBuffer += decoder.decode(value, { stream: true });
      const lines = sseBuffer.split('\n');
      sseBuffer = lines.pop() || ''; // keep incomplete last line in buffer
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        try {
          const sseData = JSON.parse(line.slice(6));
          if (sseData.type === 'variant') refinedVariant = sseData as SSEVariantData;
        } catch { /* ignore non-JSON lines (heartbeat, empty lines) */ }
      }
    }
    // Flush any remaining buffer content
    if (sseBuffer.startsWith('data: ')) {
      try {
        const sseData = JSON.parse(sseBuffer.slice(6));
        if (sseData.type === 'variant') refinedVariant = sseData as SSEVariantData;
      } catch { /* ignore */ }
    }

    if (refinedVariant) {
      // v18.13 Axis 4: REGRESSION STOP — warn user if refined score degraded > 0.5 pts
      const prevFinalScore = variantScoreData.final_score ?? variantScoreData.score ?? 0;
      const newFinalScore = refinedVariant.scores?.quantum?.final_score ?? refinedVariant.scores?.final_score ?? 0;
      if (newFinalScore > 0 && prevFinalScore > 0 && newFinalScore < prevFinalScore - 0.5) {
        toast.warning(ctx.language === 'fr'
          ? `L'IA détecte une dégradation (${prevFinalScore.toFixed(1)} → ${newFinalScore.toFixed(1)}). Nous vous conseillons de garder la version précédente.`
          : `AI detected degradation (${prevFinalScore.toFixed(1)} → ${newFinalScore.toFixed(1)}). We recommend keeping the previous version.`,
          { duration: 6000 }
        );
      }

      // v17: STOP CONDITION — if improvement delta < REFINEMENT_MIN_DELTA, signal quasi-optimal
      const improvementDelta = newFinalScore - prevFinalScore;
      if (newFinalScore > 0 && prevFinalScore > 0 && improvementDelta >= 0 && improvementDelta < REFINEMENT_MIN_DELTA) {
        toast.info(ctx.language === 'fr'
          ? `Score quasi-optimal (+${improvementDelta.toFixed(1)}). L'IA a atteint la convergence pour cette variante.`
          : `Near-optimal score (+${improvementDelta.toFixed(1)}). AI reached convergence for this variant.`,
          { duration: 5000 }
        );
      }

      // v18.13 Axis 2: Compute criterion-level delta for rich diagnosis banner
      const GOAL_CRITERION: Record<string, { cat: 'identity' | 'theme' | 'aesthetics' | 'technical'; sub: string }> = {
        fix_osteological:     { cat: 'identity',   sub: 'osteological' },
        fix_feature_fidelity: { cat: 'identity',   sub: 'feature_fidelity' },
        fix_skin_texture:     { cat: 'identity',   sub: 'skin_texture' },
        fix_skin_tone:        { cat: 'identity',   sub: 'skin_tone' },
        fix_sharpness:        { cat: 'technical',  sub: 'sharpness' },
        fix_denoise:          { cat: 'technical',  sub: 'denoise_quality' },
        fix_exposure:         { cat: 'technical',  sub: 'exposure' },
        fix_resolution:       { cat: 'technical',  sub: 'resolution' },
        fix_lighting_match:   { cat: 'theme',      sub: 'lighting_match' },
        fix_background_logic: { cat: 'theme',      sub: 'background_logic' },
        fix_outfit_coherence: { cat: 'theme',      sub: 'outfit_coherence' },
        fix_mood_alignment:   { cat: 'theme',      sub: 'mood_alignment' },
        fix_color_harmony:    { cat: 'aesthetics', sub: 'color_harmony' },
        fix_depth_bokeh:      { cat: 'aesthetics', sub: 'depth_bokeh' },
        fix_composition:      { cat: 'aesthetics', sub: 'composition' },
        fix_visual_pop:       { cat: 'aesthetics', sub: 'visual_pop' },
      };
      let criterionDelta: number | undefined;
      const goalCriterion = GOAL_CRITERION[refinementResult.goal];
      if (goalCriterion && refinedVariant.scores?.quantum) {
        const refinedCat = refinedVariant.scores.quantum[goalCriterion.cat];
        const prevCat = afterScores[goalCriterion.cat];
        if (refinedCat && prevCat) {
          const refinedSub = (refinedCat.subScores as Record<string, number>)[goalCriterion.sub] ?? 0;
          const prevSub = (prevCat.subScores as Record<string, number>)[goalCriterion.sub] ?? 0;
          criterionDelta = refinedSub - prevSub;
        }
      }

      // V29 QUANTUM LOCK FOCUS: consume BE-computed target_outcomes (SSOT) for multi-delta toast + UI
      const targetOutcomes = refinedVariant.scores?.target_outcomes;

      // P0-A: dual-source index prediction — safe: isRefining gate prevents concurrent refinements
      const predictedByImages = ctx.enhancedImages.length;
      const predictedByScores = ctx.variantScores.size > 0
        ? Math.max(...Array.from(ctx.variantScores.keys())) + 1
        : predictedByImages;
      if (predictedByImages !== predictedByScores) {
        console.warn('[P0-A] source mismatch: byImages', predictedByImages, 'byScores', predictedByScores);
      }
      const newVariantIndex = Math.max(predictedByImages, predictedByScores);
      ctx.setEnhancedImages(prev => {
        if (prev.length !== newVariantIndex) {
          console.warn('[P0-A] append mismatch: predicted', newVariantIndex, '!== actual', prev.length);
        }
        return [...prev, {
          ...refinedVariant!,
          isRefinement: true,
          refinedFrom: variantIndex,
          refinementGoal: refinementResult.goal,
          secondaryRefinementGoals: refinementResult.secondaryGoals || null,
          refinementDepth: (variant.refinementDepth ?? 0) + 1,
        }];
      });
      // P0-A: register refined scores in variantScores Map
      if (refinedVariant!.scores) {
        ctx.setVariantScores(prev => new Map([...prev, [newVariantIndex, refinedVariant!.scores as VariantScoreData]]));
      }
      // P0-B: promote to Expert's Choice — reliable scores only (isEstimated excluded on both sides)
      if (refinedVariant!.scores && refinedVariant!.scores.isEstimated !== true) {
        const refinedFinalScore = refinedVariant!.scores.final_score ?? refinedVariant!.scores.score ?? 0;
        let currentBestScore = -1;
        ctx.variantScores.forEach(s => {
          if (s.isEstimated === true) return;
          const v = s.final_score ?? s.score ?? 0;
          if (v > currentBestScore) currentBestScore = v;
        });
        if (refinedFinalScore > currentBestScore) {
          ctx.setBestVariantIndex(newVariantIndex);
        }
      }
      ctx.setRefinedVariants(prev => ({ ...prev, [variantIndex]: (prev[variantIndex] ?? 0) + 1 }));
      // V31: store targetOutcomes + secondaryGoals so the banner/FinalResult can display all 3 targets,
      // not just the primary (fixes "Technical → Sharpness" mono-target regression identified in audit V31).
      ctx.setLastRefinementResult({
        ...refinementResult,
        success: true,
        delta: criterionDelta,
        targetOutcomes: targetOutcomes ?? undefined,
        secondaryGoals: refinementResult.secondaryGoals,
      });

      // V29: Enriched toast with 3 target deltas + status icon (falls back to V25.1 format if target_outcomes absent)
      const REFINEMENT_COMPLETE_I18N: Record<string, string> = {
        fr: 'Affinage terminé',
        en: 'Refinement complete',
        es: 'Refinamiento completado',
        pt: 'Refinamento concluído',
        de: 'Verfeinerung abgeschlossen',
        it: 'Perfezionamento completato',
      };
      const header = REFINEMENT_COMPLETE_I18N[ctx.language] ?? REFINEMENT_COMPLETE_I18N.en;
      // V31: mixed-results warning if targeted_delta < 0 OR majority REGRESSED among the 3 targets
      const MIXED_RESULTS_I18N: Record<string, string> = {
        fr: 'Résultats mitigés — certaines cibles n\'ont pas été atteintes',
        en: 'Mixed results — some targets were not improved',
        es: 'Resultados mixtos — algunas cibles no se lograron',
        pt: 'Resultados mistos — alguns alvos não foram atingidos',
        de: 'Gemischte Ergebnisse — einige Ziele wurden nicht erreicht',
        it: 'Risultati misti — alcuni obiettivi non raggiunti',
      };
      if (targetOutcomes && targetOutcomes.length > 0) {
        const statusIcon: Record<string, string> = { ACHIEVED: '🎯', IMPROVED: '✅', STABLE: '=', REGRESSED: '⚠️' };
        const parts = targetOutcomes.map(o => {
          const sign = o.delta >= 0 ? '+' : '';
          const label = o.key.replace(/_/g, ' ');
          return `${statusIcon[o.status] ?? ''} ${label}: ${sign}${o.delta.toFixed(1)}`;
        }).join(' · ');
        toast.success(`${header} — ${parts}`);

        // V31 Warning: detect mixed results (majority REGRESSED/STABLE or targeted_delta negative)
        const targetedDelta = refinedVariant.scores?.targeted_delta;
        const regressedCount = targetOutcomes.filter(o => o.status === 'REGRESSED').length;
        const achievedOrImproved = targetOutcomes.filter(o => o.status === 'ACHIEVED' || o.status === 'IMPROVED').length;
        const isMixedResult = (typeof targetedDelta === 'number' && targetedDelta < 0) ||
                              (regressedCount >= Math.ceil(targetOutcomes.length / 2)) ||
                              (achievedOrImproved === 0);
        if (isMixedResult) {
          const warnMsg = MIXED_RESULTS_I18N[ctx.language] ?? MIXED_RESULTS_I18N.en;
          toast.warning(warnMsg);
          console.warn(`[V31 REFINEMENT] ⚠️ Mixed results detected — targeted_delta=${targetedDelta ?? 'n/a'}, REGRESSED=${regressedCount}/${targetOutcomes.length}, ACHIEVED+IMPROVED=${achievedOrImproved}/${targetOutcomes.length}`);
        }
      } else {
        toast.success(`${header} (${refinementResult.goal.replace('fix_', '').replace(/_/g, ' ')})`);
      }
    } else {
      throw new Error('No refined variant received');
    }
  } catch (error) {
    console.error('[handleRefine] Error:', error);

    // Sentry capture — ZERO silent fail
    const refErr = error instanceof Error ? error : new Error(String(error));
    import('@sentry/react').then(Sentry => {
      Sentry.captureException(refErr, {
        tags: { source: 'executeRefinement' },
        extra: { category: ctx.category, subCategory: ctx.subCategory, language: ctx.language },
      });
    }).catch(() => { /* Sentry unavailable */ });

    // Phase 7: Silent auto-report to Nexus Oracle
    autoReportError({
      source: 'executeRefinement',
      errorMessage: refErr.message,
      errorStack: refErr.stack,
      context: { category: ctx.category, subCategory: ctx.subCategory },
    }).catch(() => { /* non-blocking */ });

    // Use error mapper for user-facing message
    const mappedErr = error as { userMsg?: string };
    const userFacingMsg = mappedErr.userMsg ?? ctx.t('common.error');
    toast.error(userFacingMsg);
    ctx.setLastRefinementResult({ ...refinementResult, success: false });
  } finally {
    ctx.setIsRefining(false);
  }
}
