import { useState, useEffect, useRef, useMemo, lazy, Suspense } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNavigate } from "react-router-dom";
import ProgressStepper from "@/components/ProgressStepper";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// v16.1: Lazy load heavy tab components for better initial page load
const DetailsTab = lazy(() => import("@/components/enhancement/DetailsTab").then(m => ({ default: m.DetailsTab })));
const CombisTab = lazy(() => import("@/components/enhancement/CombisTab").then(m => ({ default: m.CombisTab })));
const OverviewTab = lazy(() => import("@/components/enhancement/OverviewTab").then(m => ({ default: m.OverviewTab })));
import { TabErrorBoundary } from "@/components/enhancement/TabErrorBoundary";
import { ModeBanner } from "@/components/enhancement/ModeBanner";
import { IterationGoalsCard } from "@/components/enhancement/IterationGoalsCard";
import { GenerationProgressView } from "@/components/enhancement/GenerationProgressView";
import { AdaptiveGoal, IterationLog, ScoreHistory } from "@/lib/adaptivePrompts";
import { useAnalytics } from "@/hooks/useAnalytics";
import { useEnhancementUI } from "@/hooks/useEnhancementUI";
import { useEnhancementScoring } from "@/hooks/useEnhancementScoring";
import { useEnhancementIteration } from "@/hooks/useEnhancementIteration";
import { useStatePersistence } from "@/hooks/useStatePersistence";
import { executeGeneration, executeRefinement } from "@/hooks/useEnhancementGeneration";
import {
  type TechnicianSlug,
  type TechnicianSlot,
  type TechnicianSelectionSlug,
  TECHNICIAN_LABELS,
  DEFAULT_SLOT_TECHNICIANS,
  ENABLE_AUTO_TECHNICIAN_UI,
  buildDefaultSlots,
} from "@/lib/technicianSlots";
import {
  executeSelectImage,
  executeValidateImage,
} from "@/hooks/useEnhancementActions";
import { useAutoPilot } from "@/hooks/useAutoPilot";
import { useEnhancementMode as useEnhancementModeHook } from "@/hooks/useEnhancementMode";
import { EnhancementContext, type EnhancementContextValue } from "@/contexts/EnhancementContext";
import { EnhancementModeDialog } from "./EnhancementModeDialog";
import { SuccessConfirmationDialog } from "./SuccessConfirmationDialog";
import { ReinforcementInfoCard } from "./ReinforcementInfoCard";
import { IterationExplanation } from "./IterationExplanation";
import CharacterLockIntroDialog from "./CharacterLockIntroDialog";
import { useCharacterLockIntro } from "@/hooks/useCharacterLockIntro";
import { FreemiumPaywallDialog } from "./FreemiumPaywallDialog";
import { useOnboardingChecklist } from "@/hooks/useOnboardingChecklist";
import CharacterLockProgress from "@/components/CharacterLockProgress";
import { useCharacterContext } from "@/hooks/useCharacterContext";
import { Sparkles, AlertTriangle } from "lucide-react";
import type {
  EnhancementFlowProps,
  EnhancementStrategy,
  SSEVariantData,
  VariantScoreData,
  PendingRegressionData,
  EvaluationScores,
  RefinementGoal,
} from "@/types/enhancement";

// IMPORTANT: Always use the translation system (t() function) for all user-facing text!

export const EnhancementFlow = ({
  historyId,
  originalImageUrl,
  category,
  subCategory,
  derivatives = [],
  derivativeWeights,
  advice,
  dynamicStrategies,
  originalScore,
  originalTheme,
  originalTechnical,
  originalAesthetic,
  originalPreservation,
  enhancementMode: initialEnhancementMode,
  initialRenderMode,
  initialBananaModel,
  initialExplanation,
  analysisData,
  onComplete,
  autoStart = false,
  removalPoints = [],
  targetAspectRatio = 'original',
  initialQuantumScores: initialQuantumScoresProp = null,
  characterId = null,
  characterIds = null,
  sourceMode,
  initialTechnicianSlots,
}: EnhancementFlowProps) => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { trackGlowUpStart, trackVariantSelected, trackRefineClicked } = useAnalytics();
  const selectedImageRef = useRef<HTMLDivElement>(null);
  const variantsRef = useRef<HTMLDivElement>(null);
  // Phase 7: Nexus Oracle — capture SSE request body for feedback replay
  const lastSSERequestBodyRef = useRef<Record<string, unknown>>({});
  // C3 LOT 2: Character Lock onboarding intro (triggered after 2nd human enhancement)
  const characterLockIntro = useCharacterLockIntro();
  const humanEnhancementRegisteredRef = useRef<boolean>(false);
  // V32.9 — guard against repeated auto-scroll on every re-render. The
  // useEffect that triggers scrollIntoView depended on `characterLockIntro`
  // (unstable object reference returned by hook each render) which fired the
  // scroll continuously, hijacking user scroll attempts. This ref makes the
  // scroll a one-shot per "scoresReady" transition.
  const variantsScrolledOnceRef = useRef<boolean>(false);
  // C7 LOT 6: Character context for EUREKA E1 (mini-gauge) + M-2 (header) + E2/E5 (drift banner)
  // V33.0 PERSONA SOVEREIGNTY — propagate sourceMode so the hook returns null
  // when sourceMode !== 'character' (Image / Character Training UI cleanliness).
  const { context: characterContext } = useCharacterContext(characterId, sourceMode);

  const hasRequiredProps = historyId && originalImageUrl && category;

  // === State: Enhancement core ===
  const [enhancing, setEnhancing] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [enhancedImages, setEnhancedImages] = useState<SSEVariantData[]>([]);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [allGeneratedImages, setAllGeneratedImages] = useState<SSEVariantData[]>([]);
  const [currentAdvice, setCurrentAdvice] = useState(advice);
  const [currentExplanation, setCurrentExplanation] = useState("");
  const [generationProgress, setGenerationProgress] = useState<{ current: number; total: number } | null>(null);
  const [detailLevel, setDetailLevel] = useState<'standard' | 'high' | 'ultra'>('standard');
  const [lastGeneratedVariants, setLastGeneratedVariants] = useState<SSEVariantData[]>([]);
  // P1-14: variant count selector (1-4), persisted in localStorage
  const [requestedVariants, setRequestedVariants] = useState<number>(() => {
    const stored = localStorage.getItem('glowrate_requested_variants');
    const n = stored ? parseInt(stored, 10) : 4;
    return n >= 1 && n <= 4 ? n : 4;
  });
  const handleRequestedVariantsChange = (n: number) => {
    setRequestedVariants(n);
    localStorage.setItem('glowrate_requested_variants', String(n));
  };
  // Slot Picker: user-assigned technician per generation slot (Faithful mode only, v28.x)
  // Seeded from initialTechnicianSlots (passed via navigate state from Upload.tsx) if available
  const [technicianSlots, setTechnicianSlots] = useState<TechnicianSlot[]>(
    () => (initialTechnicianSlots && initialTechnicianSlots.length > 0) ? initialTechnicianSlots : buildDefaultSlots(4)
  );

  // === State: Hooks ===
  const {
    iterationCount, setIterationCount,
    iterationScores, setIterationScores,
    iterationLogs, setIterationLogs,
    plateauCount, setPlateauCount,
    preservationReducedOnce, setPreservationReducedOnce,
    isBreakthroughMode, setIsBreakthroughMode,
    highChangeBase, setHighChangeBase,
    baselineScore, setBaselineScore,
    currentIterationFocus, setCurrentIterationFocus,
    enhancementDone, setEnhancementDone,
    detectPlateau,
    getMaxIterations,
  } = useEnhancementIteration(originalScore);

  const {
    currentScore, setCurrentScore,
    currentTheme, setCurrentTheme,
    currentTechnical, setCurrentTechnical,
    currentAesthetic, setCurrentAesthetic,
    currentPreservation, setCurrentPreservation,
    previousTheme, setPreviousTheme,
    previousTechnical, setPreviousTechnical,
    previousAesthetic, setPreviousAesthetic,
    previousPreservation, setPreviousPreservation,
    variantScores, setVariantScores,
    scoreHistory, setScoreHistory,
  } = useEnhancementScoring({
    originalScore, originalTheme, originalTechnical, originalAesthetic, originalPreservation,
  });

  const {
    showModeDialog, setShowModeDialog,
    showSuccessDialog, setShowSuccessDialog,
    successDialogData, setSuccessDialogData,
    showRegressionDialog, setShowRegressionDialog,
    pendingRegressionData, setPendingRegressionData,
    activeTab, setActiveTab,
    newVariantsHighlight, setNewVariantsHighlight,
    generationMessage, setGenerationMessage,
    stageLabel, setStageLabel,
    autoModeInfo, setAutoModeInfo,
    autoModeSelected, setAutoModeSelected,
    showPaywallDialog, setShowPaywallDialog,
  } = useEnhancementUI();

  // v16.1: Enhancement mode & strategies — extracted to useEnhancementMode hook
  const {
    enhancementMode, setEnhancementMode,
    currentStrategies, setCurrentStrategies,
    selectedStrategy, setSelectedStrategy,
    reinforcementInfo, setReinforcementInfo,
    contextWeights, setContextWeights,
  } = useEnhancementModeHook(initialEnhancementMode);

  // === Admin mock mode — read from localStorage set on Upload page ===
  const [mockMode] = useState(() => localStorage.getItem('glow-admin-mock') === '1');

  // === State: Quantum scoring ===
  const [refinedVariants, setRefinedVariants] = useState<Record<number, number>>({});
  const [isRefining, setIsRefining] = useState(false);
  // 🏆 v14.2: Expert's Choice — best variant from backend ranking
  const [bestVariantIndex, setBestVariantIndex] = useState<number | null>(null);
  // v14.5 C.5: Analysis preview data from Gemini during generation
  const [analysisPreview, setAnalysisPreview] = useState<Record<string, unknown> | null>(null);
  const [lastRefinementResult, setLastRefinementResult] = useState<{
    goal: RefinementGoal; diagnosis: string; success: boolean; delta?: number;
    // V31: multi-target extension — targetOutcomes populated from SSE target_outcomes, secondaryGoals from refinementResult.secondaryGoals
    targetOutcomes?: import('@/types/enhancement').TargetOutcome[];
    secondaryGoals?: Array<{ goal: RefinementGoal; score: number; diagnosis: string }>;
  } | null>(null);
  const [initialQuantumScores, setInitialQuantumScores] = useState<EvaluationScores | null>(initialQuantumScoresProp);

  // === State: Reinforcement learning ===
  const [renderMode, setRenderMode] = useState<'faithful' | 'creative'>(initialRenderMode || 'faithful');
  const [bananaModel, setBananaModel] = useState<'banana' | 'banana-pro'>(initialBananaModel || 'banana');
  const [userChoices, setUserChoices] = useState<{
    iteration: number; variantIndex: number;
    renderMode: 'faithful' | 'creative'; intensityMode: 'subtle' | 'balanced' | 'intense';
  }[]>([]);

  // V40.0: Onboarding checklist — DB-backed steps
  const { completeStep: completeOnboardingStep } = useOnboardingChecklist();
  const usedModesRef = useRef<Set<string>>(new Set());
  // Tracks the renderMode active at generation time — needed to split save steps 3 vs 5
  const lastGenerationModeRef = useRef<'faithful' | 'creative' | null>(null);

  // v16.1: Auto-Pilot v2 — extracted to useAutoPilot hook
  const {
    autoPilotSavings, setAutoPilotSavings,
    continuationParams, setContinuationParams,
    isGeneratingRemaining, setIsGeneratingRemaining,
  } = useAutoPilot();

  const MAX_ITERATIONS = getMaxIterations(enhancementMode || 'balanced');

  // === Effects ===
  useEffect(() => {
    if (autoStart && hasRequiredProps && !enhancing && iterationCount === 0 && enhancedImages.length === 0 && !selectedImage) {
      if (currentStrategies.length === 0) return;
      if (enhancementMode) {
        const timer = setTimeout(() => generateEnhancements(enhancementMode), 100);
        return () => clearTimeout(timer);
      } else {
        setShowModeDialog(true);
      }
    }
  }, [autoStart, hasRequiredProps, currentStrategies]);

  useStatePersistence({
    historyId, iterationCount, enhancedImages, variantScores,
    selectedImage, currentScore, activeTab,
    setIterationCount, setEnhancedImages, setVariantScores,
    setSelectedImage, setCurrentScore, setActiveTab,
  });

  useEffect(() => {
    if (iterationCount === 0 && currentStrategies.length === 0 && hasRequiredProps && historyId) {
      const rawStrategies = dynamicStrategies || [];
      if (rawStrategies.length > 0) {
        const mapped = rawStrategies.slice(0, 4).map((s, idx) => ({
          strategyIndex: s.strategyIndex ?? idx + 1,
          name: s.name || `Option ${idx + 1}`,
          description: s.description || '',
          coherentPrompt: s.coherentPrompt || '',
          technical_focus: s.technical_focus || [],
          parameters: { ...(s.parameters || {}), strength_multiplier: s.parameters?.strength_multiplier || 1.0 }
        }));
        setCurrentStrategies(mapped);
      }
    }
  }, [iterationCount, hasRequiredProps, historyId, currentStrategies.length, dynamicStrategies]);

  useEffect(() => {
    // V32.9 — recompute scoresReady inline. We CANNOT reference
    // `hasInlineScores` / `hasVariantScores` here because they are declared
    // later in the function body (TDZ : `Cannot access 'at' before
    // initialization` at runtime when the deps array is synchronously
    // evaluated during render).
    const inline = enhancedImages.length > 0 &&
      enhancedImages.every(img => typeof (img.scores?.final_score ?? img.scores?.score) === 'number');
    const fromScoresMap = variantScores.size >= enhancedImages.length ||
      (variantScores.size > 0 && Array.from(variantScores.values()).some(s => s && typeof (s.final_score ?? s.score) === 'number'));
    const scoresReady = enhancedImages.length > 0 && (inline || fromScoresMap);

    // When scoresReady drops (new generation round, refinement, reset),
    // re-arm the one-shot guard for the next transition.
    if (!scoresReady) {
      variantsScrolledOnceRef.current = false;
      return;
    }

    // V32.9 — root cause of "auto-scroll to center on every swipe" :
    // `characterLockIntro` (deps below) is the return of a hook that doesn't
    // memoize its object → fresh reference every render → effect fires on
    // EVERY re-render → scrollIntoView hijacks the user's scroll attempts.
    // Guard with a ref so the auto-scroll happens ONCE per scoresReady cycle.
    if (variantsScrolledOnceRef.current) return;
    if (!variantsRef.current) return;
    variantsScrolledOnceRef.current = true;

    setTimeout(() => {
      variantsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start', inline: 'nearest' });
      setNewVariantsHighlight(true);
      setTimeout(() => setNewVariantsHighlight(false), 1500);
    }, 400);

    // C3 LOT 2: register a human enhancement for the intro pop-up trigger.
    if (!humanEnhancementRegisteredRef.current) {
      humanEnhancementRegisteredRef.current = true;
      characterLockIntro.registerHumanEnhancement(category);
    }

    // V40.0: Onboarding — step 1 + mode steps
    completeOnboardingStep('first_enhancement');
    lastGenerationModeRef.current = renderMode;
    if (renderMode === 'faithful') completeOnboardingStep('pro_retouch_tried');
    if (renderMode === 'creative') completeOnboardingStep('magic_transform_tried');
    usedModesRef.current.add(renderMode);
  }, [enhancedImages, variantScores, characterLockIntro, category, renderMode, completeOnboardingStep]);

  // P1-4: Show freemium paywall when generation is done and images are blurred
  useEffect(() => {
    if (enhancing) return;
    if (enhancedImages.length === 0) return;
    const hasBlurred = enhancedImages.some(img => img.is_blurred === true);
    if (hasBlurred) {
      // Small delay so variants render first (user sees blurred results, then paywall opens)
      const t = setTimeout(() => setShowPaywallDialog(true), 600);
      return () => clearTimeout(t);
    }
  }, [enhancing, enhancedImages, setShowPaywallDialog]);

  // === Handlers (thin wrappers delegating to extracted functions) ===

  const generateEnhancements = (modeOverride?: 'intense' | 'balanced' | 'subtle') => {
    executeGeneration({
      historyId, originalImageUrl, category, subCategory, derivatives, derivativeWeights, originalScore,
      originalTheme, originalTechnical, originalAesthetic, originalPreservation,
      analysisData, initialQuantumScores, removalPoints, targetAspectRatio, detailLevel,
      enhancementMode, autoModeSelected, renderMode, bananaModel,
      iterationCount, userChoices, preservationReducedOnce, scoreHistory,
      currentAdvice, currentExplanation, currentTheme, currentTechnical,
      currentAesthetic, currentPreservation, currentScore,
      selectedImage, currentStrategies, contextWeights, isBreakthroughMode,
      selectedModel, language,
      setEnhancementMode, setAutoModeInfo, setAutoModeSelected, setRenderMode,
      setEnhancing, setCurrentIterationFocus, setGenerationMessage, setStageLabel, setGenerationProgress,
      setPreservationReducedOnce, setIsBreakthroughMode,
      setEnhancedImages, setAllGeneratedImages, setActiveTab,
      setVariantScores, setCurrentStrategies, setReinforcementInfo,
      setPendingRegressionData, setShowRegressionDialog, setShowModeDialog,
      setEnhancementDone, setContextWeights,
      onRequestBodyCapture: (body: Record<string, unknown>) => { lastSSERequestBodyRef.current = body; },
      setBestVariantIndex,
      setAnalysisPreview,  // v14.5 C.5
      setAutoPilotSavings,  // v15.1 BU3
      setContinuationParams,  // v15.1 BU3
      mockMode,
      // V32.10 — sourceMode strict gating propagation (Plan A v3)
      sourceMode,
      characterId,
      // P1-14: user-selected variant count
      requestedVariants,
      // Slot Picker: pass user-assigned technician slots (Faithful mode only, v28.x)
      technicianSlots,
    }, modeOverride);
  };

  const handleRefine = (variantIndex: number) => {
    trackRefineClicked(variantIndex);
    executeRefinement({
      language, enhancedImages, variantScores, refinedVariants,
      initialQuantumScores, originalTheme, originalTechnical, originalAesthetic,
      originalPreservation, originalScore, originalImageUrl, category, subCategory,
      derivatives, derivativeWeights, currentAdvice, currentExplanation, historyId, bananaModel,
      renderMode: renderMode as 'faithful' | 'creative' | undefined,
      // V33.0 PERSONA SOVEREIGNTY (T5) — propagate sourceMode + characterId so
      // refinement honours the same gating as the initial generation.
      sourceMode,
      characterId,
      characterIds,
      t, setIsRefining, setLastRefinementResult, setEnhancedImages, setRefinedVariants,
      setVariantScores, setBestVariantIndex,
    }, variantIndex);
  };

  const handleModeSelect = (
    mode: 'intense' | 'balanced' | 'subtle' | 'auto',
    scoring: 'faithful' | 'creative',
    selectedBananaModel?: 'banana' | 'banana-pro'
  ) => {
    if (mode === 'auto') {
      setAutoModeSelected(true);
      setEnhancementMode(null);
    } else {
      setEnhancementMode(mode);
      setAutoModeSelected(false);
    }
    setRenderMode(scoring);
    if (selectedBananaModel) setBananaModel(selectedBananaModel);
    setShowModeDialog(false);
    trackGlowUpStart(category || 'unknown', mode);
    setTimeout(() => generateEnhancements(mode === 'auto' ? undefined : mode), 100);
  };

  // v15.1 BU3: Auto-Pilot Continue — generate ONLY remaining variants (preserves credits)
  const handleGenerateRemaining = () => {
    if (!continuationParams || isGeneratingRemaining) return;
    setIsGeneratingRemaining(true);
    // Pass continuation params with startFromIndex to executeGeneration
    executeGeneration({
      historyId, originalImageUrl, category, subCategory, derivatives, derivativeWeights, originalScore,
      originalTheme, originalTechnical, originalAesthetic, originalPreservation,
      analysisData, initialQuantumScores, removalPoints, targetAspectRatio, detailLevel,
      enhancementMode, autoModeSelected, renderMode, bananaModel,
      iterationCount, userChoices, preservationReducedOnce, scoreHistory,
      currentAdvice, currentExplanation, currentTheme, currentTechnical,
      currentAesthetic, currentPreservation, currentScore,
      selectedImage, currentStrategies, contextWeights, isBreakthroughMode,
      selectedModel, language,
      setEnhancementMode, setAutoModeInfo, setAutoModeSelected, setRenderMode,
      setEnhancing, setCurrentIterationFocus, setGenerationMessage, setStageLabel, setGenerationProgress,
      setPreservationReducedOnce, setIsBreakthroughMode,
      setEnhancedImages, setAllGeneratedImages, setActiveTab,
      setVariantScores, setCurrentStrategies, setReinforcementInfo,
      setPendingRegressionData, setShowRegressionDialog, setShowModeDialog,
      setEnhancementDone, setContextWeights,
      onRequestBodyCapture: (body: Record<string, unknown>) => { lastSSERequestBodyRef.current = body; },
      setBestVariantIndex,
      setAnalysisPreview,
      setAutoPilotSavings,
      setContinuationParams,
      continuationParams, // v15.1 BU3: includes autoPilotContinue, continuationStartFrom, etc.
      mockMode,
      // V32.10/v35.5 — sourceMode strict gating propagation
      sourceMode,
      characterId,
      characterIds,
      requestedVariants,
    }, enhancementMode || undefined).finally(() => setIsGeneratingRemaining(false));
  };

  const handleRetryVariant = (variantSlot: number) => {
    executeGeneration({
      historyId, originalImageUrl, category, subCategory, derivatives, derivativeWeights, originalScore,
      originalTheme, originalTechnical, originalAesthetic, originalPreservation,
      analysisData, initialQuantumScores, removalPoints, targetAspectRatio, detailLevel,
      enhancementMode, autoModeSelected, renderMode, bananaModel,
      iterationCount, userChoices, preservationReducedOnce, scoreHistory,
      currentAdvice, currentExplanation, currentTheme, currentTechnical,
      currentAesthetic, currentPreservation, currentScore,
      selectedImage, currentStrategies, contextWeights, isBreakthroughMode,
      selectedModel, language,
      setEnhancementMode, setAutoModeInfo, setAutoModeSelected, setRenderMode,
      setEnhancing, setCurrentIterationFocus, setGenerationMessage, setStageLabel, setGenerationProgress,
      setPreservationReducedOnce, setIsBreakthroughMode,
      setEnhancedImages, setAllGeneratedImages, setActiveTab,
      setVariantScores, setCurrentStrategies, setReinforcementInfo,
      setPendingRegressionData, setShowRegressionDialog, setShowModeDialog,
      setEnhancementDone, setContextWeights,
      onRequestBodyCapture: (body: Record<string, unknown>) => { lastSSERequestBodyRef.current = body; },
      setBestVariantIndex,
      setAnalysisPreview,
      setAutoPilotSavings,
      setContinuationParams,
      mockMode,
      sourceMode,
      characterId,
      characterIds,
      requestedVariants: 1,
      variantStartIndex: variantSlot,
    }, enhancementMode || undefined);
  };

  const selectImage = (image: SSEVariantData, variantIndex: number) => {
    const score = image.quantum_scores?.final_score ?? image.score ?? 0;
    trackVariantSelected(variantIndex, score);
    // saved_after_pro_retouch / saved_after_magic_transform now fire in BeforeAfter.tsx
    // after actual share/download — not here on select/save.
    executeSelectImage({
      t, language, historyId, originalImageUrl, category, subCategory, derivatives,
      originalScore, originalTheme, originalTechnical, originalAesthetic, originalPreservation,
      onComplete, navigate,
      enhancementMode, renderMode, iterationCount, iterationScores,
      currentAdvice, currentExplanation, currentTheme, currentTechnical,
      currentAesthetic, currentPreservation, currentScore, selectedImage,
      enhancedImages, lastGeneratedVariants, variantScores, currentStrategies,
      contextWeights, isBreakthroughMode, scoreHistory, currentIterationFocus,
      plateauCount, selectedModel, MAX_ITERATIONS, pendingRegressionData,
      setAnalyzing, setCurrentScore, setCurrentTheme, setCurrentTechnical,
      setCurrentAesthetic, setCurrentPreservation, setPreviousTheme, setPreviousTechnical,
      setPreviousAesthetic, setPreviousPreservation, setCurrentAdvice, setCurrentExplanation,
      setSelectedImage, setSelectedModel, setIterationCount, setIterationScores,
      setEnhancedImages, setLastGeneratedVariants, setVariantScores, setActiveTab,
      setScoreHistory, setIterationLogs, setUserChoices, setContextWeights,
      setHighChangeBase, setBaselineScore, setEnhancementMode, setPlateauCount,
      setEnhancementDone, setPendingRegressionData, setShowRegressionDialog,
      setShowSuccessDialog, setSuccessDialogData, setSelectedStrategy, setCurrentStrategies,
      detectPlateau, selectedImageRef, generateEnhancements,
    }, image, variantIndex);
  };

  const validateImage = () => {
    executeValidateImage({
      t,
      historyId, originalImageUrl, category, subCategory, originalScore,
      selectedImage, currentScore, currentTheme, currentTechnical,
      currentAesthetic, currentPreservation, currentAdvice, currentExplanation,
      selectedModel, iterationCount, iterationScores, onComplete, navigate,
      queryClient,
    });
  };

  const regressionCtx = {
    t, language, historyId, originalImageUrl, originalScore, category,
    currentAdvice, currentScore, iterationCount, iterationScores,
    enhancedImages, lastGeneratedVariants, pendingRegressionData,
    MAX_ITERATIONS, onComplete, navigate,
    setShowRegressionDialog, setPendingRegressionData, setCurrentScore,
    setCurrentAdvice, setCurrentExplanation, setSelectedImage, setSelectedModel,
    setIterationCount, setIterationScores, setEnhancedImages, setLastGeneratedVariants,
    setVariantScores, generateEnhancements,
  };

  const handleFinish = () => {
    onComplete({ finalScore: currentScore, finalImage: selectedImage || originalImageUrl, iterations: iterationCount });
  };

  // === Computed values ===
  const canContinue = currentScore < 10 && iterationCount < MAX_ITERATIONS && !selectedImage;

  const hasInlineScores = enhancedImages.length > 0 &&
    enhancedImages.every(img => typeof (img.scores?.final_score ?? img.scores?.score) === 'number');

  const hasVariantScores = variantScores.size >= enhancedImages.length ||
    (variantScores.size > 0 && Array.from(variantScores.values()).some(s => s && typeof (s.final_score ?? s.score) === 'number'));

  const scoresReady = enhancedImages.length > 0 && (hasInlineScores || hasVariantScores);

  // === Early returns ===
  if (!hasRequiredProps) {
    return (
      <Card className="max-w-2xl mx-auto">
        <div className="p-8 text-center space-y-4">
          <h3 className="text-xl font-semibold text-destructive">
            {language === 'fr' ? 'Données manquantes' : 'Missing Data'}
          </h3>
          <p className="text-muted-foreground">
            {language === 'fr'
              ? "Les informations nécessaires pour lancer l'amélioration sont incomplètes."
              : "Required information to start enhancement is incomplete."}
          </p>
          <Button onClick={() => navigate('/history')} variant="outline">
            {language === 'fr' ? "Retour à l'historique" : 'Back to History'}
          </Button>
        </div>
      </Card>
    );
  }

  // v15.4 V3.2: Build EnhancementContext value — centralizes all state for sub-components
  // ⚠️ MUST be before any early return — React Rules of Hooks (useMemo must always be called)
  const enhancementContextValue: EnhancementContextValue = useMemo(() => ({
    // Immutable props
    historyId, originalImageUrl, category, subCategory, derivatives,
    originalScore, originalTheme, originalTechnical, originalAesthetic, originalPreservation,
    initialExplanation, advice,
    // V32.10 — sourceMode propagated to context for "before image" UI gating in Character mode
    sourceMode,
    // Generation
    enhancing, analyzing, enhancedImages, allGeneratedImages,
    generationMessage, generationProgress, stageLabel, lastGeneratedVariants,
    // Mode
    enhancementMode, renderMode, bananaModel, autoModeInfo, technicianSlots,
    // Strategies
    currentStrategies, selectedStrategy, reinforcementInfo, contextWeights,
    // Scoring
    currentScore, currentTheme, currentTechnical, currentAesthetic, currentPreservation,
    previousTheme, previousTechnical, previousAesthetic, previousPreservation,
    variantScores,
    // Iteration
    iterationCount, iterationScores, iterationLogs, currentIterationFocus, MAX_ITERATIONS,
    // Quantum
    bestVariantIndex, refinedVariants, isRefining, lastRefinementResult,
    initialQuantumScores, analysisPreview,
    // Auto-Pilot
    autoPilotSavings, isGeneratingRemaining,
    // UI
    activeTab, setActiveTab, selectedImage, selectedModel,
    currentAdvice, currentExplanation, newVariantsHighlight,
    scoresReady, canContinue,
    // Actions
    generateEnhancements, selectImage, validateImage,
    handleRefine, handleGenerateRemaining, handleRetryVariant,
    // SSE + i18n
    sseRequestBody: lastSSERequestBodyRef.current,
    language, t,
  }), [
    enhancing, analyzing, enhancedImages, allGeneratedImages,
    generationMessage, generationProgress, stageLabel, enhancementMode, renderMode, bananaModel,
    currentStrategies, selectedStrategy, reinforcementInfo, contextWeights,
    currentScore, currentTheme, currentTechnical, currentAesthetic, currentPreservation,
    previousTheme, previousTechnical, previousAesthetic, previousPreservation,
    variantScores, iterationCount, iterationScores, iterationLogs, currentIterationFocus,
    bestVariantIndex, refinedVariants, isRefining, lastRefinementResult,
    initialQuantumScores, analysisPreview, autoPilotSavings, isGeneratingRemaining,
    activeTab, selectedImage, selectedModel, currentAdvice, currentExplanation,
    newVariantsHighlight, scoresReady, canContinue, autoModeInfo, lastGeneratedVariants,
    technicianSlots, language, t,
  ]);

  // === Early return after all hooks (React Rules of Hooks compliance) ===
  if (enhancementDone && enhancedImages.length === 0) return null;

  // === JSX Render ===
  return (
    <EnhancementContext.Provider value={enhancementContextValue}>
      <div className="space-y-6">
        {/* Mode Selection Banner */}
        <ModeBanner />

        {/* V33.0 PERSONA SOVEREIGNTY (T7) — educational badge in Image mode. The
            character context banner just below is gated by sourceMode='character'
            via useCharacterContext (T4 root-cause fix), so this badge fills the
            UX gap by reassuring the user that their character is intentionally
            NOT used in Image mode. Inconditional in 'image' mode (no DB query). */}
        {sourceMode === 'image' && (
          <div className="rounded-lg border border-border/40 bg-muted/30 px-3 py-2 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-muted-foreground shrink-0" aria-hidden="true" />
            <span className="text-xs text-muted-foreground leading-relaxed">
              {t('enhancementFlow.characterNotUsedInImageMode')}
            </span>
          </div>
        )}

        {/* C7 LOT 6: Character context banner (EUREKA M-2 header + E1 mini-gauge + E2/E5 drift). */}
        {characterContext && characterContext.totalPhotosAnalyzed > 0 && (
          <div className="rounded-xl border border-border bg-card/50 p-3 flex items-center gap-3">
            <div className="shrink-0 w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary" aria-hidden="true" />
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-foreground truncate">
                  {t('enhancementFlow.improving').replace('{name}', characterContext.name)}
                </span>
                {sourceMode === 'character_training' && (
                  <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-accent/10 text-accent">
                    {t('enhancementFlow.characterTrainingBadge')}
                  </span>
                )}
                {sourceMode === 'character' && (
                  <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                    {t('enhancementFlow.characterOnlyBadge')}
                  </span>
                )}
              </div>
              <CharacterLockProgress characterId={characterContext.id} compact showHint={false} />
              {characterContext.autoDisabled && (
                <div className="flex items-center gap-1 mt-1">
                  <AlertTriangle className="w-3 h-3 text-destructive" aria-hidden="true" />
                  <span className="text-[10px] text-destructive leading-tight">
                    {t('enhancementFlow.driftAutoDisabled')}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        <ProgressStepper
          currentStep={Math.min(Math.max(1, iterationCount + 4), 5) as 1 | 2 | 3 | 4 | 5}
          onStepClick={(step) => {
            if (step === 1) navigate('/');
            else if (step === 2) navigate('/upload');
            else if (step === 3) setActiveTab('details');
            else if (step === 4) setActiveTab('combis');
            else if (step === 5) setActiveTab('overview');
          }}
        />

        <div className="animate-fade-in space-y-6">
          {reinforcementInfo && iterationCount > 0 && (
            <ReinforcementInfoCard reinforcementInfo={reinforcementInfo} selectedStrategy={selectedStrategy} />
          )}

          {iterationCount > 0 && selectedImage && currentStrategies.length > 0 && (
            <IterationExplanation
              iterationCount={iterationCount}
              selectedRecipe={currentStrategies[0]}
              reinforcementInfo={{
                primaryAxis: currentStrategies[0]?.name || 'improvements',
                priorityGoals: (currentIterationFocus || []).filter(g => g.priority === 'critical' || g.priority === 'high')
              }}
              currentScore={currentScore}
            />
          )}

          <IterationGoalsCard />

          {renderMode === 'faithful' && iterationCount === 0 && enhancedImages.length === 0 && !enhancing && (
            <Card className="p-4">
              <p className="text-xs font-medium text-muted-foreground mb-3">
                {language === 'fr' ? 'Techniciens assignés aux variantes' : 'Technicians assigned to variants'}
              </p>
              <div className="space-y-2">
                {Array.from({ length: requestedVariants }, (_, slotIdx) => {
                  const currentTech: TechnicianSelectionSlug = technicianSlots[slotIdx]?.technician ?? DEFAULT_SLOT_TECHNICIANS[slotIdx];
                  return (
                    <div key={slotIdx} className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground w-6 shrink-0">V{slotIdx + 1}</span>
                      <div className="flex gap-1 flex-wrap">
                        {(Object.keys(TECHNICIAN_LABELS) as TechnicianSlug[]).map(slug => (
                          <button
                            key={slug}
                            type="button"
                            onClick={() => setTechnicianSlots(prev => {
                              const next = buildDefaultSlots(4).map((d, idx) => prev[idx] ?? d);
                              next[slotIdx] = { slotIndex: slotIdx, technician: slug };
                              return next;
                            })}
                            className={`text-xs px-2 py-0.5 rounded-full border transition-colors ${
                              currentTech === slug
                                ? 'bg-primary text-primary-foreground border-primary'
                                : 'bg-transparent text-muted-foreground border-border hover:border-primary/50 hover:text-foreground'
                            }`}
                          >
                            {TECHNICIAN_LABELS[slug][language === 'fr' ? 'fr' : 'en']}
                          </button>
                        ))}
                        {ENABLE_AUTO_TECHNICIAN_UI && (
                          <button
                            key="auto"
                            type="button"
                            onClick={() => setTechnicianSlots(prev => {
                              const next = buildDefaultSlots(4).map((d, i2) => prev[i2] ?? d);
                              next[slotIdx] = { slotIndex: slotIdx, technician: 'auto' };
                              return next;
                            })}
                            className={`text-xs px-2 py-0.5 rounded-full border transition-colors ${
                              currentTech === 'auto'
                                ? 'bg-primary text-primary-foreground border-primary'
                                : 'bg-transparent text-muted-foreground border-border hover:border-primary/50 hover:text-foreground'
                            }`}
                          >
                            Auto
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          <GenerationProgressView autoStart={autoStart} />

          {!scoresReady && enhancedImages.length > 0 && variantScores.size === 0 && (
            <Card className="p-6">
              <div className="flex items-center justify-center gap-3 p-6 bg-muted/30 rounded-lg">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary" />
                <p className="text-sm text-muted-foreground">
                  {language === 'fr' ? 'Calcul des scores...' : 'Calculating scores...'}
                </p>
              </div>
            </Card>
          )}

          {analyzing && !!selectedImage ? (
            <Card className="p-6 flex items-center justify-center min-h-[120px]">
              <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
            </Card>
          ) : (selectedImage || currentStrategies.length > 0 || scoresReady) && (
            <Card ref={selectedImageRef} className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-4">
                  <TabsTrigger value="overview">🎯 {t('enhancement.tabOverview')}</TabsTrigger>
                  <TabsTrigger value="combis">
                    {iterationCount === 0 ? `${requestedVariants} ${requestedVariants > 1 ? t('enhancementFlow.variantPlural') : t('enhancementFlow.variantSingular')}` : 'Progression'}
                  </TabsTrigger>
                  <TabsTrigger value="details">📊 {t('enhancement.tabDetails')}</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                  <TabErrorBoundary tabName="Overview" language={language}>
                    <Suspense fallback={<div className="h-32 flex items-center justify-center"><div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" /></div>}>
                      <OverviewTab />
                    </Suspense>
                  </TabErrorBoundary>
                </TabsContent>

                <TabsContent value="combis" className="space-y-4" ref={variantsRef}>
                  <TabErrorBoundary tabName="Variants" language={language}>
                    <Suspense fallback={<div className="h-32 flex items-center justify-center"><div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" /></div>}>
                      <CombisTab />
                    </Suspense>
                  </TabErrorBoundary>
                </TabsContent>

                <TabsContent value="details" className="space-y-4">
                  <TabErrorBoundary tabName="Details" language={language}>
                    <Suspense fallback={<div className="h-32 flex items-center justify-center"><div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" /></div>}>
                      <DetailsTab />
                    </Suspense>
                  </TabErrorBoundary>
                </TabsContent>
              </Tabs>
            </Card>
          )}


          <EnhancementModeDialog open={showModeDialog} onSelect={handleModeSelect} onCancel={() => setShowModeDialog(false)} category={category} isCreativeLocked={false} detailLevel={detailLevel} onDetailLevelChange={setDetailLevel} />

          {/* P1-4: Freemium paywall — shown when blurred results are ready */}
          <FreemiumPaywallDialog
            open={showPaywallDialog}
            onOpenChange={setShowPaywallDialog}
          />

          {/* C3 LOT 2: Character Lock educational intro pop-up (triggered after 2nd human enhancement) */}
          <CharacterLockIntroDialog
            open={characterLockIntro.shouldShow}
            onClose={characterLockIntro.dismiss}
          />

          {successDialogData && (
            <SuccessConfirmationDialog
              open={showSuccessDialog}
              gain={successDialogData.gain}
              summary={successDialogData.summary}
              mode={enhancementMode || 'balanced'}
              onContinue={() => { setShowSuccessDialog(false); setSuccessDialogData(null); }}
              onStop={() => { setShowSuccessDialog(false); setSuccessDialogData(null); validateImage(); }}
            />
          )}

        </div>
      </div>
    </EnhancementContext.Provider>
  );
};
