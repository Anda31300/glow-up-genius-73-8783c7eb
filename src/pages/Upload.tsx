import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "@/components/Logo";
import UploadZone from "@/components/UploadZone";
import CategorySelector from "@/components/CategorySelector";
// ModeSelector and ScoringModeToggle replaced by DualModeSelector in v9.6.13
import { DualModeSelector } from "@/components/DualModeSelector";
import { BananaModelSelector, type BananaModel } from "@/components/BananaModelSelector";
import MobileNav from "@/components/MobileNav";
import ProgressStepper from "@/components/ProgressStepper";
import CreditsCounter from "@/components/CreditsCounter";
import { ScoreBreakdown } from "@/components/ScoreBreakdown";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { useCredits } from "@/hooks/useCredits";
import { useBackendStatus } from "@/hooks/useBackendStatus";
import { useImageCompression } from "@/hooks/useImageCompression";
import { useImageAnalysis } from "@/hooks/useImageAnalysis";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Zap } from "lucide-react";
import { ImageViewer } from "@/components/ImageViewer";
import { CompactScoreCard } from "@/components/CompactScoreCard";
import { AnalyticalBlocksDisplay } from "@/components/AnalyticalBlocksDisplay";
import { generateAnalyticalBlocks } from "@/lib/utils";
import { FaithfulModePopup, isFocusValidForFaithful } from "@/components/FaithfulModePopup";
import { AspectRatioSelector, type AspectRatio } from "@/components/AspectRatioSelector";
import { RemovalTool, type RemovalPoint } from "@/components/RemovalTool";
import { PrestigeLoader } from "@/components/PrestigeLoader";
import { convertLegacyToEvaluationScores } from "@/lib/enhancementScoring";
import { DEFAULT_WEIGHTS } from "@/lib/scoringConstants";
import { LocalErrorBoundary } from "@/components/LocalErrorBoundary";

const Upload = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const { credits, isAdmin, subscriptionStatus, loading: creditsLoading } = useCredits();
  const { backendUp } = useBackendStatus();
  const { compressImage } = useImageCompression();
  const [step, setStep] = useState<'upload' | 'category' | 'mode' | 'analyzing' | 'result'>('upload');
  const [imageData, setImageData] = useState<string>("");
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [category, setCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [derivatives, setDerivatives] = useState<string[]>([]);
  const [enhancementMode, setEnhancementMode] = useState<'auto' | 'subtle' | 'balanced' | 'intense'>('auto');
  const [renderMode, setRenderMode] = useState<'faithful' | 'creative'>('faithful');
  const [bananaModel, setBananaModel] = useState<BananaModel>('banana');
  const [showFaithfulPopup, setShowFaithfulPopup] = useState(false);
  // Pro Tools: Aspect Ratio & Magic Eraser
  const [targetAspectRatio, setTargetAspectRatio] = useState<AspectRatio>('original');
  const [removalPoints, setRemovalPoints] = useState<RemovalPoint[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Admin mock mode — persisted in localStorage so EnhancementFlow can read it
  const MOCK_KEY = 'glow-admin-mock';
  const [mockMode, setMockMode] = useState(() => localStorage.getItem(MOCK_KEY) === '1');
  const toggleMockMode = (val: boolean) => {
    setMockMode(val);
    if (val) localStorage.setItem(MOCK_KEY, '1');
    else localStorage.removeItem(MOCK_KEY);
  };

  const {
    result,
    setResult,
    analyzing,
    analysisProgress,
    dynamicStrategies,
    setDynamicStrategies,
    suggestedMode,
    setSuggestedMode,
    loadingStrategies,
    analyzeImage,
    resetAnalysis,
  } = useImageAnalysis({
    user,
    imageData,
    renderMode,
    targetAspectRatio,
    removalPoints,
    language,
    backendUp,
    credits,
    creditsLoading,
    isAdmin,
    compressImage,
    navigate,
    t,
    setStep: (s: string) => setStep(s as typeof step),
    setOriginalImageUrl: (url: string) => setOriginalImageUrl(url),
    setEnhancementMode: (mode: string) => setEnhancementMode(mode as typeof enhancementMode),
    setImageData: (data: string | null) => setImageData(data || ''),
  });

  const handleImageUpload = (base64: string) => {
    setImageData(base64);
    setStep('category');
  };

  const handleCategorySelect = (cat: string, subCat: string, derivs: string[]) => {
    setCategory(cat);
    setSubCategory(subCat);
    setDerivatives(derivs);
    setDrawerOpen(false);
    setStep('mode'); // Go to mode selection first
  };

  // Met à jour le mode sélectionné (sans changer le step)
  const handleModeChange = (mode: 'auto' | 'subtle' | 'balanced' | 'intense') => {
    console.log('[Upload] Mode changed:', mode);
    setEnhancementMode(mode);
  };

  // Confirme le mode et passe à l'analyse
  const handleModeSelect = async (mode: 'auto' | 'subtle' | 'balanced' | 'intense') => {
    console.log('[Upload] Mode confirmed, starting analysis:', mode);
    setEnhancementMode(mode);
    setStep('analyzing');
    await analyzeImage({ cat: category, subCat: subCategory, derivs: derivatives, mode });
  };

  const handleReset = () => {
    setStep('upload');
    setImageData("");
    setCategory("");
    setSubCategory("");
    setDerivatives([]);
    resetAnalysis();
  };

  const getStepperStep = (): 1 | 2 | 3 | 4 | 5 => {
    if (step === 'upload') return 1;
    if (step === 'category') return 2;
    if (step === 'mode') return 3;
    if (step === 'analyzing') return 4;
    return 4;
  };

  return (
    <div className="min-h-screen pb-28">
      <LocalErrorBoundary name="Header">
      <header className="sticky top-0 z-40 depth-top-bar">
        <div className="container py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {step !== 'upload' && (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Go back"
                onClick={() => {
                  if (step === 'category') setStep('upload');
                  else if (step === 'mode') setStep('category');
                  else setStep('category');
                }}
                disabled={analyzing}
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
            )}
            <Logo />
          </div>
          <div className="flex items-center gap-3">
            {isAdmin && (
              <div className="flex items-center gap-2 px-2 py-1 rounded-lg border border-amber-500/30 bg-amber-500/5">
                <span className="text-amber-400 text-xs font-mono font-semibold">🧪</span>
                <Switch
                  checked={mockMode}
                  onCheckedChange={toggleMockMode}
                  aria-label="Admin mock mode"
                />
              </div>
            )}
            <CreditsCounter />
          </div>
        </div>
      </header>
      </LocalErrorBoundary>

      {step !== 'upload' && <ProgressStepper currentStep={getStepperStep()} />}

      <LocalErrorBoundary name="MainContent">
      <main className="container py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-heading font-bold tracking-tight mb-2">
            {step === 'upload' && t('upload.title.upload')}
            {step === 'category' && t('upload.title.category')}
            {step === 'mode' && t('upload.title.mode')}
            {step === 'analyzing' && t('upload.title.analyzing')}
            {step === 'result' && t('upload.title.result')}
          </h1>
          <p className="text-muted-foreground">
            {step === 'upload' && t('upload.subtitle.upload')}
            {step === 'category' && t('upload.subtitle.category')}
            {step === 'mode' && t('upload.subtitle.mode')}
            {step === 'analyzing' && <span role="status" aria-live="polite">{t('upload.subtitle.analyzing')}</span>}
            {step === 'result' && `${t('upload.result.score') || 'Score'}: ${((result?.final_score ?? result?.score) ?? 0).toFixed(1)}/10`}
          </p>
        </div>

        <LocalErrorBoundary name="UploadZone">
        {step === 'upload' && (
          <div className="animate-fade-in">
            <UploadZone onUpload={handleImageUpload} />
          </div>
        )}
        </LocalErrorBoundary>

        <LocalErrorBoundary name="CategoryStep">
        {step === 'category' && imageData && (
          <div className="space-y-6 animate-fade-in">
            {/* Image preview compacte */}
            <div className="max-w-xs mx-auto relative">
              <div className="absolute top-2 left-2 z-10 bg-secondary/90 backdrop-blur-sm px-3 py-1.5 rounded-full border border-secondary-foreground/20">
                <span className="text-xs font-semibold uppercase">
                  {t('upload.before')}
                </span>
              </div>
              <img 
                src={imageData} 
                alt="Preview" 
                className="w-full rounded-2xl shadow-elegant max-h-[40vh] object-cover"
              />
              <ImageViewer src={imageData} alt="Preview" />
            </div>

            {/* Pro Tools: Aspect Ratio & Magic Eraser */}
            <div className="max-w-sm mx-auto space-y-4 p-4 bg-muted/20 rounded-xl border border-border/50">
              <h3 className="text-sm font-semibold text-center mb-3">
                {t('upload.proTools')}
              </h3>

              {/* Aspect Ratio Selector */}
              <AspectRatioSelector
                value={targetAspectRatio}
                onChange={setTargetAspectRatio}
              />

              {/* Divider */}
              <div className="border-t border-border/50" />

              {/* Magic Eraser / Removal Tool */}
              <RemovalTool
                imageUrl={imageData}
                removalPoints={removalPoints}
                onPointsChange={(points) => {
                  setRemovalPoints(points);
                  // v9.9: Force Faithful mode when Magic Eraser is active
                  if (points.length > 0) {
                    setRenderMode('faithful');
                  }
                }}
              />
            </div>

            {/* Drawer pour CategorySelector sur mobile */}
            <div className="block">
              <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
                <DrawerTrigger asChild>
                  <Button 
                    className="w-full gradient-hero text-white" 
                    size="lg"
                    onClick={() => setDrawerOpen(true)}
                    disabled={creditsLoading}
                  >
                    {creditsLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        {t('common.loading')}
                      </>
                    ) : (
                      t('upload.category.select')
                    )}
                  </Button>
                </DrawerTrigger>
                <DrawerContent className="max-h-[90vh]">
                  <ScrollArea className="h-[70vh] px-4 py-6">
                    <CategorySelector onSelect={handleCategorySelect} renderMode={renderMode} />
                  </ScrollArea>
                </DrawerContent>
              </Drawer>
            </div>

            {/* CategorySelector normal sur desktop */}
            <div className="hidden">
              <CategorySelector onSelect={handleCategorySelect} renderMode={renderMode} />
            </div>
          </div>
        )}
        </LocalErrorBoundary>

        <LocalErrorBoundary name="ModeStep">
        {step === 'mode' && (
          <div className="max-w-2xl mx-auto space-y-4 animate-fade-in">
            {/* v9.6.13: DualModeSelector replaces ModeSelector - Combined Mode + Intensity selection */}
            <div>
              <DualModeSelector
                currentMode={renderMode}
                currentIntensity={enhancementMode === 'auto' ? 'balanced' : enhancementMode}
                isCreativeLocked={removalPoints.length > 0 || targetAspectRatio !== 'original'}
                onModeSelect={(mode, intensity) => {
                  setRenderMode(mode);
                  setEnhancementMode(intensity);
                  // If switching to faithful, check if current focus is valid
                  if (mode === 'faithful' && subCategory) {
                    // Get category key (e.g., 'selfie' from 'Selfie/Portrait')
                    const categoryKey = Object.entries({
                      selfie: "Selfie/Portrait",
                      couple: "Couple/Group",
                      fashion: "Fashion/Outfit",
                      food: "Food/Beverage",
                      products: "Products",
                      pets: "Pets/Animals",
                    }).find(([_, v]) => v === category)?.[0] || 'selfie';

                    if (!isFocusValidForFaithful(categoryKey, subCategory, t)) {
                      setShowFaithfulPopup(true);
                    }
                  }
                }}
              />

              {/* 🍌 Banana Model Selector */}
              <BananaModelSelector
                model={bananaModel}
                onSelect={(model) => setBananaModel(model)}
                subscriptionStatus={subscriptionStatus}
              />
            </div>

            {/* Faithful Mode Popup */}
            <FaithfulModePopup
              open={showFaithfulPopup}
              category={Object.entries({
                selfie: "Selfie/Portrait",
                couple: "Couple/Group",
                fashion: "Fashion/Outfit",
                food: "Food/Beverage",
                products: "Products",
                pets: "Pets/Animals",
              }).find(([_, v]) => v === category)?.[0] || 'selfie'}
              currentFocus={subCategory}
              onSelectFocus={(focus) => {
                setSubCategory(focus);
                setShowFaithfulPopup(false);
              }}
            />
            
            {/* Bouton Continuer pour mode pré-sélectionné */}
            <div className="flex justify-center">
              <Button
                onClick={() => {
                  // 🛡️ v6.2.1 FIX: Check Faithful mode focus validity BEFORE proceeding
                  if (renderMode === 'faithful' && subCategory) {
                    const categoryKey = Object.entries({
                      selfie: "Selfie/Portrait",
                      couple: "Couple/Group",
                      fashion: "Fashion/Outfit",
                      food: "Food/Beverage",
                      products: "Products",
                      pets: "Pets/Animals",
                      creative: "Creative/Artistic",
                      nature: "Nature/Landscape",
                      architecture: "Architecture/Real Estate",
                      events: "Events/Celebrations",
                      sports: "Sports/Action",
                      ads: "Ads/Marketing",
                    }).find(([_, v]) => v === category)?.[0] || 'selfie';

                    if (!isFocusValidForFaithful(categoryKey, subCategory, t)) {
                      setShowFaithfulPopup(true);
                      return; // Block progression until valid focus selected
                    }
                  }
                  handleModeSelect(enhancementMode);
                }}
                size="lg"
                className="gradient-hero text-white font-semibold min-w-[200px]"
              >
                {t('upload.continue')}
              </Button>
            </div>
          </div>
        )}
        </LocalErrorBoundary>

        <LocalErrorBoundary name="AnalyzingStep">
        {step === 'analyzing' && (
          <Card className="max-w-2xl mx-auto p-12 space-y-6 animate-fade-in">
            {/* 3.17: Cinematic AI loading sequence */}
            <PrestigeLoader
              category={category}
              elapsedSeconds={analysisProgress.elapsedSeconds}
              status={analysisProgress.status as 'analyzing' | 'retrying' | 'compressing'}
              attempt={analysisProgress.attempt}
              maxAttempts={analysisProgress.maxAttempts}
            />
          </Card>
        )}
        </LocalErrorBoundary>

        <LocalErrorBoundary name="Results">
        {step === 'result' && result && (
          <div className="max-w-2xl mx-auto space-y-6 p-4">
            <Card className="p-6">
              <Tabs defaultValue="summary" className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-6">
                  <TabsTrigger value="summary">📸 Résumé</TabsTrigger>
                  <TabsTrigger value="scores">📊 Scores</TabsTrigger>
                  <TabsTrigger value="advice">✨ Combis</TabsTrigger>
                </TabsList>

                <TabsContent value="summary" className="space-y-4">
                  <div className="relative">
                    <img
                      src={imageData}
                      alt="Original"
                      className="w-full max-h-[40vh] object-cover rounded-lg border-2 border-border"
                    />
                    <ImageViewer src={imageData} alt="Original" />
                  </div>

                  <div className="flex justify-center py-4">
                    <CompactScoreCard
                      score={result.final_score || result.score || 0}
                      label={t('upload.result.score') || 'Score'}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="scores" className="space-y-4">
                  <ScoreBreakdown
                    themeScore={result.theme_relevance}
                    technicalScore={result.technical_quality}
                    aestheticScore={result.aesthetic_appeal}
                    preservationScore={result.identity_preservation}
                    finalScore={result.final_score || result.score || 0}
                    showLegacyScore={
                      !Number.isFinite(result.theme_relevance) ||
                      !Number.isFinite(result.technical_quality) ||
                      !Number.isFinite(result.aesthetic_appeal) ||
                      !Number.isFinite(result.identity_preservation)
                    }
                    quantumScores={result.quantum_scores || null}
                    contextWeights={result.contextualWeights}
                  />
                </TabsContent>

                <TabsContent value="advice" className="space-y-4">
                  {dynamicStrategies && dynamicStrategies.length > 0 ? (
                    <AnalyticalBlocksDisplay
                      blocks={generateAnalyticalBlocks(
                        dynamicStrategies,
                        result?.contextualWeights || DEFAULT_WEIGHTS,
                        category,
                        subCategory,
                        derivatives[0],
                        result.auto_chosen_mode || enhancementMode,
                        {
                          theme: result.theme_relevance,
                          technical: result.technical_quality,
                          aesthetic: result.aesthetic_appeal,
                          preservation: result.identity_preservation,
                          final: result.final_score || result.score
                        }
                      )}
                    />
                  ) : (
                    <p className="text-center text-muted-foreground">Aucune stratégie disponible</p>
                  )}
                </TabsContent>
              </Tabs>

              <Button
                onClick={() => {
                  navigate('/enhance/' + result.historyId, {
                    state: {
                      historyId: result.historyId,
                      originalImageUrl: originalImageUrl || imageData,
                      category: category,
                      subCategory: subCategory,
                      derivatives: derivatives,
                      advice: result.advice,
                      dynamicStrategies: dynamicStrategies,
                      precomputedStrategies: dynamicStrategies,
                      originalScore: result.final_score || result.score,
                      // 🔌 v19.0: Pass full analysisData bridge — technical_diagnosis → isBlurrySource in backend
                      analysisData: result.detected_skin_tone || result.lighting_conditions || result.technical_diagnosis ? {
                        detected_skin_tone: result.detected_skin_tone,
                        lighting_conditions: result.lighting_conditions,
                        technical_diagnosis: result.technical_diagnosis,
                      } : undefined,
                      // 🔬 v12.9.4: Pass legacy scores for fallback
                      originalTheme: result.theme_relevance,
                      originalTechnical: result.technical_quality,
                      originalAesthetic: result.aesthetic_appeal,
                      originalPreservation: result.identity_preservation,
                      // 🔬 v12.9.4: Pass Quantum Scores (16 atomic sub-criteria) for accurate refinement
                      // Fallback: if quantum scoring failed in analyze-image, build from legacy 4 scores
                      initialQuantumScores: result.quantum_scores || convertLegacyToEvaluationScores({
                        theme_relevance: result.theme_relevance,
                        technical_quality: result.technical_quality,
                        aesthetic_appeal: result.aesthetic_appeal,
                        identity_preservation: result.identity_preservation,
                        final_score: result.final_score ?? result.score,
                      }),
                      enhancementMode: enhancementMode,
                      renderMode: renderMode,
                      bananaModel: bananaModel, // 🍌 Pass banana model to EnhancementFlow
                      // Pro Tools v9.6
                      targetAspectRatio: targetAspectRatio,
                      removalPoints: removalPoints,
                      autoStart: true
                    }
                  });
                }}
                className="w-full mt-4"
                size="lg"
              >
                🚀 Générer les Améliorations
              </Button>
            </Card>

            <Button
              onClick={handleReset}
              variant="outline"
              className="w-full"
              size="lg"
            >
              {t('upload.analyzeAnother')}
            </Button>
          </div>
        )}
        </LocalErrorBoundary>
      </main>
      </LocalErrorBoundary>

      <LocalErrorBoundary name="MobileNav">
        <MobileNav />
      </LocalErrorBoundary>
    </div>
  );
};

export default Upload;
