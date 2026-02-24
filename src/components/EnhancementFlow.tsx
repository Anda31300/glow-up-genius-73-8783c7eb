import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNavigate } from "react-router-dom";
import ProgressStepper from "@/components/ProgressStepper";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { RegressionDialog } from "@/components/enhancement/RegressionDialog";
import { DetailsTab } from "@/components/enhancement/DetailsTab";
import { CombisTab } from "@/components/enhancement/CombisTab";
import { OverviewTab } from "@/components/enhancement/OverviewTab";
import { TabErrorBoundary } from "@/components/enhancement/TabErrorBoundary";
import { AdaptiveGoal, IterationLog, ScoreHistory } from "@/lib/adaptivePrompts";
import { useEnhancementUI } from "@/hooks/useEnhancementUI";
import { useEnhancementScoring } from "@/hooks/useEnhancementScoring";
import { useEnhancementIteration } from "@/hooks/useEnhancementIteration";
import { useStatePersistence } from "@/hooks/useStatePersistence";
import { executeGeneration, executeRefinement } from "@/hooks/useEnhancementGeneration";
import {
  executeSelectImage,
  executeValidateImage,
  executeContinueAnyway,
  executeRetryWithRefund,
  executeChooseAnotherVariant,
} from "@/hooks/useEnhancementActions";
import { EnhancementModeDialog } from "./EnhancementModeDialog";
import { SuccessConfirmationDialog } from "./SuccessConfirmationDialog";
import { ReinforcementInfoCard } from "./ReinforcementInfoCard";
import { IterationExplanation } from "./IterationExplanation";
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
  advice,
  adviceCombinations,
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
  initialQuantumScores: initialQuantumScoresProp = null
}: EnhancementFlowProps) => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const selectedImageRef = useRef<HTMLDivElement>(null);
  const variantsRef = useRef<HTMLDivElement>(null);
  // Phase 7: Nexus Oracle — capture SSE request body for feedback replay
  const lastSSERequestBodyRef = useRef<Record<string, unknown>>({});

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
  const [lastGeneratedVariants, setLastGeneratedVariants] = useState<SSEVariantData[]>([]);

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
    autoModeInfo, setAutoModeInfo,
    autoModeSelected, setAutoModeSelected,
  } = useEnhancementUI();

  // === State: Enhancement mode & strategies ===
  const [enhancementMode, setEnhancementMode] = useState<'intense' | 'balanced' | 'subtle' | null>(() => {
    if (!initialEnhancementMode || initialEnhancementMode === 'auto') return null;
    return initialEnhancementMode as 'intense' | 'balanced' | 'subtle';
  });
  const [currentStrategies, setCurrentStrategies] = useState<EnhancementStrategy[]>([]);
  const [selectedStrategy, setSelectedStrategy] = useState<EnhancementStrategy | null>(null);
  const [reinforcementInfo, setReinforcementInfo] = useState<Record<string, unknown> | null>(null);
  const [contextWeights, setContextWeights] = useState<Record<string, number> | null>(null);

  // === State: Quantum scoring ===
  const [refinedVariants, setRefinedVariants] = useState<Set<number>>(new Set());
  const [isRefining, setIsRefining] = useState(false);
  // 🏆 v14.2: Expert's Choice — best variant from backend ranking
  const [bestVariantIndex, setBestVariantIndex] = useState<number | null>(null);
  // v14.5 C.5: Analysis preview data from Gemini during generation
  const [analysisPreview, setAnalysisPreview] = useState<Record<string, unknown> | null>(null);
  const [lastRefinementResult, setLastRefinementResult] = useState<{
    goal: RefinementGoal; diagnosis: string; success: boolean;
  } | null>(null);
  const [initialQuantumScores, setInitialQuantumScores] = useState<EvaluationScores | null>(initialQuantumScoresProp);

  // === State: Reinforcement learning ===
  const [renderMode, setRenderMode] = useState<'faithful' | 'creative'>(initialRenderMode || 'faithful');
  const [bananaModel, setBananaModel] = useState<'banana' | 'banana-pro'>(initialBananaModel || 'banana');
  const [userChoices, setUserChoices] = useState<{
    iteration: number; variantIndex: number;
    renderMode: 'faithful' | 'creative'; intensityMode: 'subtle' | 'balanced' | 'intense';
  }[]>([]);

  const MAX_ITERATIONS = getMaxIterations(enhancementMode || 'balanced');

  // === Effects ===
  useEffect(() => {
    if (autoStart && hasRequiredProps && !enhancing && iterationCount === 0 && enhancedImages.length === 0) {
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
      const rawStrategies = dynamicStrategies || adviceCombinations || [];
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
  }, [iterationCount, hasRequiredProps, historyId, currentStrategies.length, adviceCombinations, dynamicStrategies]);

  useEffect(() => {
    const scoresReady = enhancedImages.length > 0 && (hasInlineScores || hasVariantScores);
    if (scoresReady && enhancedImages.length > 0 && variantsRef.current) {
      setTimeout(() => {
        variantsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start', inline: 'nearest' });
        setNewVariantsHighlight(true);
        setTimeout(() => setNewVariantsHighlight(false), 1500);
      }, 400);
    }
  }, [enhancedImages.length, variantScores.size]);

  // === Handlers (thin wrappers delegating to extracted functions) ===

  const generateEnhancements = (modeOverride?: 'intense' | 'balanced' | 'subtle') => {
    executeGeneration({
      historyId, originalImageUrl, category, subCategory, derivatives, originalScore,
      originalTheme, originalTechnical, originalAesthetic, originalPreservation,
      analysisData, removalPoints, targetAspectRatio,
      enhancementMode, autoModeSelected, renderMode, bananaModel,
      iterationCount, userChoices, preservationReducedOnce, scoreHistory,
      currentAdvice, currentExplanation, currentTheme, currentTechnical,
      currentAesthetic, currentPreservation, currentScore,
      selectedImage, currentStrategies, contextWeights, isBreakthroughMode,
      selectedModel, language,
      setEnhancementMode, setAutoModeInfo, setAutoModeSelected, setRenderMode,
      setEnhancing, setCurrentIterationFocus, setGenerationMessage, setGenerationProgress,
      setPreservationReducedOnce, setIsBreakthroughMode,
      setEnhancedImages, setAllGeneratedImages, setActiveTab,
      setVariantScores, setCurrentStrategies, setReinforcementInfo,
      setPendingRegressionData, setShowRegressionDialog, setShowModeDialog,
      setEnhancementDone, setContextWeights,
      onRequestBodyCapture: (body: Record<string, unknown>) => { lastSSERequestBodyRef.current = body; },
      setBestVariantIndex,
      setAnalysisPreview,  // v14.5 C.5
    }, modeOverride);
  };

  const handleRefine = (variantIndex: number) => {
    executeRefinement({
      language, enhancedImages, variantScores, refinedVariants,
      initialQuantumScores, originalTheme, originalTechnical, originalAesthetic,
      originalPreservation, originalScore, originalImageUrl, category, subCategory,
      derivatives, currentAdvice, currentExplanation, historyId, bananaModel,
      setIsRefining, setLastRefinementResult, setEnhancedImages, setRefinedVariants,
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
    setTimeout(() => generateEnhancements(mode === 'auto' ? undefined : mode), 100);
  };

  const selectImage = (image: SSEVariantData, variantIndex: number) => {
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
      historyId, originalImageUrl, category, subCategory, originalScore,
      selectedImage, currentScore, currentTheme, currentTechnical,
      currentAesthetic, currentPreservation, currentAdvice, currentExplanation,
      selectedModel, iterationCount, iterationScores, onComplete, navigate,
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
  const canContinue = currentScore < 10 && iterationCount < MAX_ITERATIONS;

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

  if (enhancementDone) return null;

  // === JSX Render ===
  return (
    <>
      <div className="space-y-6">
        {/* Mode Selection Banner */}
        {(enhancementMode || autoModeInfo) && (
          <Card className="p-4 bg-primary/5 border-primary/20">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold">
                {language === 'fr' ? 'Mode appliqué' : 'Applied Mode'}:
              </span>
              {autoModeInfo ? (
                <div className="flex flex-col gap-1">
                  <span className="font-medium text-primary">
                    AUTO → {autoModeInfo.chosenMode?.toUpperCase()}
                  </span>
                  {autoModeInfo.reasoning && (
                    <span className="text-xs text-muted-foreground">{autoModeInfo.reasoning}</span>
                  )}
                </div>
              ) : (
                <span className="font-medium text-primary">{enhancementMode?.toUpperCase()}</span>
              )}
            </div>
          </Card>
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

          {currentIterationFocus && currentIterationFocus.length > 0 && (
            <Card className="p-4 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20 animate-scale-in">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                🎯 {language === 'fr' ? 'Améliorations recherchées' : 'Target Improvements'}
              </h4>
              <ul className="space-y-2 text-sm">
                {currentIterationFocus.map(goal => (
                  <li key={goal.factor} className="flex items-start gap-2">
                    <span className="text-muted-foreground">-</span>
                    <span className={goal.priority === 'critical' ? 'text-red-600 dark:text-red-400' : 'text-yellow-600 dark:text-yellow-400'}>
                      {goal.priority === 'critical' ? '🚨' : '⚡'} <strong>{goal.label}</strong>: {goal.current.toFixed(1)} → {goal.goal.toFixed(1)}
                      <span className="text-muted-foreground italic ml-2">({goal.description})</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {autoStart && enhancedImages.length === 0 && (
            <div className="space-y-4">
              {currentIterationFocus && currentIterationFocus.length > 0 && (enhancing || generationProgress) && (
                <Card className="p-6 bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
                  <h4 className="font-semibold mb-4 text-center">🎯 {t('enhancement.targetImprovements')}</h4>
                  <ul className="space-y-3">
                    {currentIterationFocus.map(goal => (
                      <li key={goal.factor} className="flex items-start gap-3 p-3 bg-background/50 rounded-lg">
                        <span className={goal.priority === 'critical' ? 'text-red-500' : 'text-yellow-500'}>
                          {goal.priority === 'critical' ? '🚨' : '⚡'}
                        </span>
                        <div className="flex-1">
                          <div className="font-semibold">{goal.label}</div>
                          <div className="text-sm text-muted-foreground">{goal.current.toFixed(1)} → {goal.goal.toFixed(1)}</div>
                          <div className="text-xs text-muted-foreground italic mt-1">{goal.description}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              {(enhancing || generationProgress) && (
                <Card className="p-6 text-center space-y-4">
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t('enhancement.generating')}</span>
                  </div>
                  {generationProgress && (
                    <div className="space-y-2 mt-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{generationMessage || t('enhancement.generatingProgress')}</span>
                        <span className="font-semibold text-primary">{generationProgress.current}/{generationProgress.total}</span>
                      </div>
                      <Progress value={(generationProgress.current / generationProgress.total) * 100} className="h-2" />
                      {generationProgress.current === 0 && generationMessage && (
                        <p className="text-xs text-center text-muted-foreground italic">{generationMessage}</p>
                      )}
                      {/* v14.5 C.5: Analysis preview during generation */}
                      {analysisPreview && (
                        <div className="text-xs text-muted-foreground mt-2 p-2 bg-muted/20 rounded">
                          <span className="font-medium">AI Analysis: </span>
                          {analysisPreview.skin_tone && <span>Skin: {String(analysisPreview.skin_tone)}</span>}
                          {analysisPreview.lighting_type && <span> &bull; Light: {String(analysisPreview.lighting_type)}</span>}
                          {analysisPreview.environment_type && <span> &bull; Env: {String(analysisPreview.environment_type)}</span>}
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              )}
            </div>
          )}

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

          {(selectedImage || currentStrategies.length > 0 || scoresReady) && (
            <Card ref={selectedImageRef} className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-4">
                  <TabsTrigger value="overview">🎯 {t('enhancement.tabOverview')}</TabsTrigger>
                  <TabsTrigger value="combis">
                    {iterationCount === 0 ? '🪄 4 Variantes' : '🪄 Progression'}
                  </TabsTrigger>
                  <TabsTrigger value="details">📊 {t('enhancement.tabDetails')}</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                  <TabErrorBoundary tabName="Overview" language={language}>
                    <OverviewTab
                      language={language} t={t} iterationCount={iterationCount}
                      MAX_ITERATIONS={MAX_ITERATIONS} currentScore={currentScore}
                      originalScore={originalScore} originalImageUrl={originalImageUrl}
                      selectedImage={selectedImage} enhancedImages={enhancedImages}
                      variantScores={variantScores} enhancing={enhancing}
                      analyzing={analyzing} scoresReady={scoresReady}
                      canContinue={canContinue} newVariantsHighlight={newVariantsHighlight}
                      currentStrategies={currentStrategies}
                      currentIterationFocus={currentIterationFocus}
                      enhancementMode={enhancementMode}
                      currentTheme={currentTheme} currentTechnical={currentTechnical}
                      currentAesthetic={currentAesthetic} currentPreservation={currentPreservation}
                      refinedVariants={refinedVariants} isRefining={isRefining}
                      onGenerateEnhancements={() => generateEnhancements()}
                      onValidateImage={validateImage}
                      onSelectImage={selectImage}
                      onRefine={handleRefine}
                      historyId={historyId}
                      sseRequestBody={lastSSERequestBodyRef.current}
                      bestVariantIndex={bestVariantIndex}
                    />
                  </TabErrorBoundary>
                </TabsContent>

                <TabsContent value="combis" className="space-y-4" ref={variantsRef}>
                  <TabErrorBoundary tabName="Variants" language={language}>
                    <CombisTab
                      language={language} t={t} iterationCount={iterationCount}
                      enhancing={enhancing} enhancedImages={enhancedImages}
                      variantScores={variantScores} currentScore={currentScore}
                      generationMessage={generationMessage}
                      generationProgress={generationProgress}
                      newVariantsHighlight={newVariantsHighlight}
                      currentStrategies={currentStrategies}
                      originalImageUrl={originalImageUrl} analyzing={analyzing}
                      onSelectImage={selectImage} onRefine={handleRefine}
                      refinedVariants={refinedVariants} isRefining={isRefining}
                      MAX_ITERATIONS={MAX_ITERATIONS}
                      selectedImage={selectedImage} originalScore={originalScore}
                      enhancementMode={enhancementMode}
                      historyId={historyId}
                      sseRequestBody={lastSSERequestBodyRef.current}
                      bestVariantIndex={bestVariantIndex}
                    />
                  </TabErrorBoundary>
                </TabsContent>

                <TabsContent value="details" className="space-y-4">
                  <TabErrorBoundary tabName="Details" language={language}>
                    <DetailsTab
                      language={language} t={t} iterationCount={iterationCount}
                      originalTheme={originalTheme} originalTechnical={originalTechnical}
                      originalAesthetic={originalAesthetic} originalPreservation={originalPreservation}
                      originalScore={originalScore}
                      currentTheme={currentTheme} currentTechnical={currentTechnical}
                      currentAesthetic={currentAesthetic} currentPreservation={currentPreservation}
                      previousTheme={previousTheme} previousTechnical={previousTechnical}
                      previousAesthetic={previousAesthetic} previousPreservation={previousPreservation}
                      contextWeights={contextWeights}
                      initialExplanation={initialExplanation}
                      advice={advice} currentAdvice={currentAdvice}
                    />
                  </TabErrorBoundary>
                </TabsContent>
              </Tabs>
            </Card>
          )}

          <EnhancementModeDialog open={showModeDialog} onSelect={handleModeSelect} category={category} isCreativeLocked={removalPoints.length > 0 || targetAspectRatio !== 'original'} />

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

          <RegressionDialog
            open={showRegressionDialog}
            onOpenChange={setShowRegressionDialog}
            pendingRegressionData={pendingRegressionData}
            currentScore={currentScore}
            t={t}
            onRetryWithRefund={() => executeRetryWithRefund(regressionCtx)}
            onChooseAnotherVariant={() => executeChooseAnotherVariant(regressionCtx)}
            onContinueAnyway={() => executeContinueAnyway(regressionCtx)}
          />
        </div>
      </div>
    </>
  );
};
