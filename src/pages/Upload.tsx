import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "@/components/Logo";
import UploadZone from "@/components/UploadZone";
import CategorySelector from "@/components/CategorySelector";
import { ModeSelector } from "@/components/ModeSelector";
import { ScoringModeToggle } from "@/components/ScoringModeToggle";
import MobileNav from "@/components/MobileNav";
import ProgressStepper from "@/components/ProgressStepper";
import CreditsCounter from "@/components/CreditsCounter";
import { EnhancementFlow } from "@/components/EnhancementFlow";
import { ScoreBreakdown } from "@/components/ScoreBreakdown";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/useAuth";
import { useCredits } from "@/hooks/useCredits";
import { useBackendStatus } from "@/hooks/useBackendStatus";
import { useImageCompression } from "@/hooks/useImageCompression";
import { addPendingHistory } from "@/lib/pendingQueue";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Sparkles, Loader2, Zap } from "lucide-react";
import { sanitizeAiText } from "@/lib/utils";
import { ImageViewer } from "@/components/ImageViewer";
import { CompactScoreCard } from "@/components/CompactScoreCard";
import { AnalyticalBlocksDisplay } from "@/components/AnalyticalBlocksDisplay";
import { generateAnalyticalBlocks } from "@/lib/utils";

const Upload = () => {
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const { credits, isAdmin, loading: creditsLoading } = useCredits();
  const { backendUp } = useBackendStatus();
  const { compressImage } = useImageCompression();
  const [step, setStep] = useState<'upload' | 'category' | 'mode' | 'analyzing' | 'result'>('upload');
  const [imageData, setImageData] = useState<string>("");
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [category, setCategory] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [derivatives, setDerivatives] = useState<string[]>([]);
  const [enhancementMode, setEnhancementMode] = useState<'auto' | 'subtle' | 'balanced' | 'intense'>('auto');
  const [scoringMode, setScoringMode] = useState<'faithful' | 'aesthetic'>('faithful');
  const [suggestedMode, setSuggestedMode] = useState<'auto' | 'subtle' | 'balanced' | 'intense' | null>(null);
  const [adviceCombinations, setAdviceCombinations] = useState<any[]>([]);
  const [dynamicStrategies, setDynamicStrategies] = useState<any[]>([]);
  const [loadingStrategies, setLoadingStrategies] = useState(false);
  const [result, setResult] = useState<{
    score?: number;
    theme_relevance?: number;
    technical_quality?: number;
    aesthetic_appeal?: number;
    identity_preservation?: number;
    final_score?: number;
    explanation: string;
    advice: string;
    historyId: string;
    auto_chosen_mode?: string;
    auto_mode_reasoning?: string;
  } | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [currentTip, setCurrentTip] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Rotating tips during analysis
  useEffect(() => {
    if (step !== 'analyzing') return;
    const tips = t('upload.analyzing.tips');
    if (!Array.isArray(tips)) return;
    const interval = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % tips.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [step, t]);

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
    await analyzeImage(category, subCategory, derivatives, mode);
  };

  const analyzeImage = async (cat: string, subCat: string, derivs: string[], mode: 'auto' | 'subtle' | 'balanced' | 'intense') => {
    // Check if user is authenticated
    if (!user) {
      toast.error('Veuillez vous connecter pour analyser une image', {
        action: {
          label: 'Se connecter',
          onClick: () => navigate('/auth')
        }
      });
      setStep('category');
      return;
    }

    // Check credits BEFORE starting (wait for loading to finish)
    if (!creditsLoading && !isAdmin && credits !== null && credits < 1) {
      toast.error(t('upload.errors.insufficientCredits') || 'Crédits insuffisants: 1 requis pour analyser.', {
        description: 'Consultez nos offres pour continuer',
        action: {
          label: 'Voir les offres',
          onClick: () => navigate('/plans')
        }
      });
      setStep('category');
      return;
    }
    
    setAnalyzing(true);
    
    // 🆕 PHASE 1.2: Retry logic with adaptive timeout
    const MAX_RETRIES = 2;
    let attempt = 0;
    let data: any = null;
    let analyzeError: any = null;

    while (attempt < MAX_RETRIES) {
      try {
        console.log(`🚀 [Upload] Starting analysis attempt ${attempt + 1}/${MAX_RETRIES} - uploading image first for deterministic hash`);
        
        // Upload image to storage FIRST for deterministic hash
        const base64Data = imageData.includes(',') ? imageData.split(',')[1] : imageData;
        const blob = await fetch(`data:image/jpeg;base64,${base64Data}`).then(r => r.blob());
        
    // 🆕 PHASE 3.3: Adaptive compression based on size
    console.log('[Upload] Original blob size:', blob.size);
    
    let compressionConfig = { maxSizeMB: 2, maxWidthOrHeight: 1920, initialQuality: 0.85 };
    
    if (blob.size > 5 * 1024 * 1024) {
      // > 5MB: Ultra aggressive compression
      compressionConfig = { maxSizeMB: 1, maxWidthOrHeight: 1280, initialQuality: 0.7 };
      console.log('[Upload] 🔥 Large image detected (>5MB), applying ultra-aggressive compression');
      toast.info('📦 Image optimisée pour analyse rapide', {
        description: 'Compression automatique appliquée pour garantir une analyse fluide'
      });
    } else if (blob.size > 2 * 1024 * 1024) {
      // > 2MB: Standard compression
      compressionConfig = { maxSizeMB: 1.5, maxWidthOrHeight: 1600, initialQuality: 0.8 };
      console.log('[Upload] 📦 Medium image detected (>2MB), applying standard compression');
    }
    
    const compressedFile = await compressImage(
      new File([blob], 'image.jpg', { type: 'image/jpeg' }),
      compressionConfig
    );
    console.log('[Upload] Compressed size:', compressedFile.size, `(${((compressedFile.size / blob.size) * 100).toFixed(1)}% of original)`);
        
        const fileName = `analysis-${Date.now()}.jpg`;
        
        console.log('[Upload] 📤 Uploading to storage...');
        
        // Wrap storage upload with 20s timeout
        const uploadPromise = supabase.storage
          .from('generated-images')
          .upload(fileName, compressedFile, {
            contentType: 'image/jpeg',
            cacheControl: '3600'
          });
        
        const uploadTimeout = new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('UPLOAD_TIMEOUT')), 20000)
        );
        
        const { data: uploadData, error: uploadError } = await Promise.race([
          uploadPromise,
          uploadTimeout
        ]) as any;

        if (uploadError) {
          console.error("❌ [Upload] Image upload failed:", uploadError);
          throw uploadError;
        }

        const { data: { publicUrl } } = supabase.storage
          .from('generated-images')
          .getPublicUrl(fileName);

        console.log("✅ [Upload] Image uploaded, analyzing from URL:", publicUrl);
        
        console.log('[Upload] 🔐 User authenticated:', !!user);
        console.log('[Upload] 🔐 User ID:', user?.id);
        console.log('[Upload] 🚀 Invoking analyze-image...');

        // Wrap analyze-image invoke with 75s timeout using Promise.race
        const invokePromise = supabase.functions.invoke('analyze-image', {
          body: {
            imageUrl: publicUrl,
            category: cat,
            subCategory: subCat,
            derivatives: derivs,
            language,
            enhancementMode: mode,
            scoringMode: scoringMode,
            variantIndex: 0,
            iterationCount: 0,
          },
        });
        
        const invokeTimeout = new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('ANALYZE_TIMEOUT')), 75000)
        );
        
        const response = await Promise.race([invokePromise, invokeTimeout]) as any;

          if (response.error) {
            // Check if it's a timeout that we should retry
            if (response.error.name === 'AbortError' && attempt < MAX_RETRIES - 1) {
              console.warn(`[Upload] Timeout on attempt ${attempt + 1}, retrying in 2s...`);
              attempt++;
              await new Promise(resolve => setTimeout(resolve, 2000));
              continue;
            }
            const enrichedError: any = new Error(response.error.message || 'Request failed');
            // Preserve HTTP status/code for downstream handlers
            enrichedError.status = (response.error as any).status ?? (response.error as any).code ?? undefined;
            throw enrichedError;
          }

        // Success - break out of retry loop
        data = response.data as any;
        
        // Handle backend "soft" errors that return 200 with ok=false
        if (data && data.ok === false) {
          // Check for 402 Payment Required immediately
          if (data.status === 402 || data.code === 'LOVABLE_AI_CREDITS_EXHAUSTED') {
            console.error('[Upload] 💳 Lovable AI credits exhausted');
            toast.error('Crédits Lovable AI épuisés', {
              description: 'Les crédits AI du workspace sont épuisés. Veuillez recharger vos crédits.',
              action: {
                label: 'Recharger les crédits',
                onClick: () => window.open('https://lovable.dev/settings/workspace/usage', '_blank')
              },
              duration: 10000
            });
            setStep('category');
            setAnalyzing(false);
            return;
          }
          
          const softErr: any = new Error(data.message || 'Analysis failed');
          softErr.status = data.status || data.code || undefined;
          throw softErr;
        }
        break;

      } catch (err: any) {
        analyzeError = err;
        if (attempt >= MAX_RETRIES - 1) {
          // Last attempt failed, throw
          throw err;
        }
        console.warn(`[Upload] Attempt ${attempt + 1} failed:`, err.message);
        attempt++;
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    try {
      console.log('[Upload] ✅ Analysis response received:', data);

      if (!data || (!data.score && !data.final_score)) {
        throw new Error('Invalid response from analysis service');
      }

      // Store advice_combinations, suggested_mode, and determined_mode
      if (data.advice_combinations) {
        setAdviceCombinations(data.advice_combinations);
        console.log('[Upload] Received advice_combinations:', data.advice_combinations);
      }
      if (data.suggested_mode) {
        setSuggestedMode(data.suggested_mode);
        console.log('[Upload] Suggested mode:', data.suggested_mode);
      }

      // 🎯 PHASE 3.1: Check if series was detected
      if (data.series_detected) {
        console.log('[Upload] ✅ Enhancement series detected!');
        toast.info('✅ Image déjà optimisée détectée', {
          description: `Cette image a déjà été améliorée (score d'origine : ${data.original_score?.toFixed(1) || 'N/A'}). Les paramètres d'évaluation précédents sont appliqués pour garantir la cohérence.`,
          duration: 8000,
        });
      }
      
      // 🎯 PHASE 2.1: Show if score was adjusted for consistency
      if (data.adjusted_for_consistency) {
        console.log('[Upload] 🔧 Score was adjusted for consistency');
        toast.warning('Score ajusté pour cohérence', {
          description: 'Le score a été ajusté légèrement pour maintenir la cohérence avec les analyses précédentes.',
          duration: 5000,
        });
      }

      // ✅ NOUVEAU: Stocker le mode déterminé et le raisonnement
      if (data.determined_mode) {
        const determinedMode = data.determined_mode;
        console.log('[Upload] Determined mode:', determinedMode);
        
        // Si mode auto, afficher un toast explicatif
        if (mode === 'auto' && data.auto_mode_reasoning) {
          toast.success(`Mode automatique : ${determinedMode.toUpperCase()}`, {
            description: data.auto_mode_reasoning,
            duration: 6000,
          });
        }
        
        // Mettre à jour enhancementMode avec le mode déterminé
        setEnhancementMode(determinedMode);
      }

      console.log('Analysis complete!');
      
      // Upload image to Storage first
      let imageUrl = imageData; // Fallback to base64 if upload fails
      if (backendUp && user) {
        try {
          // Extract base64 data
          const base64Data = imageData.split(',')[1];
          const byteCharacters = atob(base64Data);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: 'image/jpeg' });
          
          // Generate unique filename
          const timestamp = Date.now();
          const randomStr = Math.random().toString(36).substring(7);
          const filename = `${user.id}/original-${timestamp}-${randomStr}.jpg`;
          
          // Upload to Storage with 20s timeout
          const finalUploadPromise = supabase.storage
            .from('generated-images')
            .upload(filename, blob, {
              contentType: 'image/jpeg',
              cacheControl: '3600',
              upsert: false
            });
          
          const finalUploadTimeout = new Promise<never>((_, reject) => 
            setTimeout(() => reject(new Error('FINAL_UPLOAD_TIMEOUT')), 20000)
          );
          
          const { data: uploadData, error: uploadError } = await Promise.race([
            finalUploadPromise,
            finalUploadTimeout
          ]) as any;
          
          if (!uploadError && uploadData) {
            const { data: { publicUrl } } = supabase.storage
              .from('generated-images')
              .getPublicUrl(filename);
            imageUrl = publicUrl;
            setOriginalImageUrl(publicUrl); // Store the Storage URL for later use
            console.log('[Upload] Image uploaded to Storage:', imageUrl);
          }
        } catch (uploadErr) {
          console.warn('[Upload] Failed to upload image to Storage:', uploadErr);
        }
      }

      // Save to history (DB or localStorage fallback)
      let historyId = 'temp-' + Date.now();
      if (backendUp && user) {
        try {
          const { data: insertData, error } = await Promise.race([
            supabase.from('history').insert({
              user_id: user.id,
              image_url: imageUrl,
              category: cat,
              sub_category: subCat,
              score_original: data.final_score || data.score,
              score_theme: data.theme_relevance,
              score_technical: data.technical_quality,
              score_adherence: data.adherence_score,
              score_aesthetic: data.aesthetic_appeal,
              score_preservation: data.identity_preservation,
              explanation: data.explanation,
              advice: data.advice,
              derivatives: derivs,
              advice_combinations: data.advice_combinations || null,
              suggested_mode: data.suggested_mode || null,
              enhancement_mode: data.determined_mode || mode,  // ✅ Utiliser determined_mode
              auto_chosen_mode: data.determined_mode || null,   // ✅ NOUVEAU
              auto_mode_reasoning: data.auto_mode_reasoning || null, // ✅ NOUVEAU
            }).select().single(),
            new Promise((_, reject) => 
              setTimeout(() => reject(new Error('DB timeout')), 3000)
            )
          ]) as any;
          
          if (!error && insertData) {
            historyId = insertData.id;
            console.log('[Upload] Saved to history DB:', historyId);
          } else {
            throw error;
          }
        } catch (dbErr) {
          console.warn('[Upload] DB insert failed, using localStorage:', dbErr);
          const pending = addPendingHistory({
            imageUrl: imageUrl, // Use Storage URL, not base64
            category: cat,
            subCategory: subCat,
            score: data.final_score || data.score,
            explanation: data.explanation,
            advice: data.advice,
            derivatives: derivs,
          });
          if (pending) historyId = pending.id;
        }
      } else {
        console.log('[Upload] Backend down or no user, saving locally');
        const pending = addPendingHistory({
          imageUrl: imageUrl, // Use Storage URL, not base64
          category: cat,
          subCategory: subCat,
          score: data.final_score || data.score,
          explanation: data.explanation,
          advice: data.advice,
          derivatives: derivs,
        });
        if (pending) historyId = pending.id;
      }
      
      setResult({ ...data, historyId });
      setAdviceCombinations(data.advice_combinations || []);
      setSuggestedMode(data.suggestedMode || null);
      
      console.log('[Upload] ✅ Analysis complete, showing result page', {
        historyId,
        score: data.final_score || data.score
      });
      
      // Récupérer les données auto_chosen_mode si mode auto
      if (mode === 'auto' && historyId && backendUp) {
        try {
          const { data: autoData, error: autoError } = await supabase
            .from('history')
            .select('auto_chosen_mode, auto_mode_reasoning')
            .eq('id', historyId)
            .maybeSingle();
          
          if (!autoError && autoData) {
            setResult(prev => prev ? {
              ...prev,
              auto_chosen_mode: autoData.auto_chosen_mode,
              auto_mode_reasoning: autoData.auto_mode_reasoning
            } : prev);
          }
        } catch (err) {
          console.warn('[Upload] Failed to fetch auto mode data:', err);
        }
      }
      
      // Move to result page IMMEDIATELY before generating strategies
      setStep('result');
      toast.success(t('upload.success.analysisComplete'));
      
      // 🎯 Generate strategies AFTER showing result (non-blocking)
      setLoadingStrategies(true);
      try {
        console.log('[Upload] 🎨 Calling prepare-variant-strategies (non-blocking)...');
        
        // Wrap prepare-variant-strategies with 25s timeout
        const strategiesPromise = supabase.functions.invoke('prepare-variant-strategies', {
          body: {
            historyId,
            category: cat,
            subCategory: subCat,
            derivatives: derivs,
            enhancementMode: data.determined_mode || mode,
            scoringMode: 'faithful',
            language
          }
        });
        
        const strategiesTimeout = new Promise<never>((_, reject) => 
          setTimeout(() => reject(new Error('STRATEGIES_TIMEOUT')), 25000)
        );
        
        const { data: strategiesData, error: strategiesError } = await Promise.race([
          strategiesPromise,
          strategiesTimeout
        ]) as any;
        
        // Handle 402 Payment Required for strategies
        if (strategiesError || (strategiesData?.ok === false && strategiesData?.status === 402)) {
          console.warn('[Upload] 💳 Lovable AI credits exhausted for strategies (non-critical)');
          setDynamicStrategies([]);
        } else if (!strategiesError && strategiesData?.strategies) {
          console.log('[Upload] ✅ Received dynamic strategies:', strategiesData.strategies);
          setDynamicStrategies(strategiesData.strategies);
        } else {
          console.warn('[Upload] Failed to generate strategies, fallback to adviceCombinations');
          setDynamicStrategies([]);
        }
      } catch (stratErr: any) {
        console.warn('[Upload] Strategy generation failed (non-critical):', stratErr.message);
        setDynamicStrategies([]);
      } finally {
        setLoadingStrategies(false);
      }

    } catch (error: any) {
      console.error('Analysis error:', error);
      
      const status = error?.status;
      const message = error?.message || '';
      
      // 1. Check for Lovable AI credits exhausted (402)
      if (status === 402 || /LOVABLE_AI_CREDITS_EXHAUSTED/i.test(message)) {
        toast.error('Crédits Lovable AI épuisés', {
          description: 'Les crédits AI du workspace sont épuisés. Veuillez recharger vos crédits.',
          action: {
            label: 'Recharger les crédits',
            onClick: () => window.open('https://lovable.dev/settings/workspace/usage', '_blank')
          },
          duration: 10000
        });
        setStep('category');
        return;
      }
      
      // 2. Check for insufficient user credits
      if (status === 402 || /INSUFFICIENT_CREDITS/i.test(message)) {
        toast.error('Crédits insuffisants: 1 requis pour analyser.', {
          description: 'Consultez nos offres pour continuer',
          action: {
            label: 'Voir les offres',
            onClick: () => navigate('/plans')
          }
        });
        setStep('category');
        return;
      }
      
      // 2. Check for authentication errors (401/403 or auth-related messages)
      if (
        status === 401 || 
        status === 403 || 
        /Authentication failed|invalid claim|bad_jwt|missing sub claim/i.test(message)
      ) {
        toast.error('Session expirée ou invalide. Veuillez vous reconnecter.', {
          action: {
            label: 'Se connecter',
            onClick: () => navigate('/auth')
          }
        });
        setStep('category');
        return;
      }
      
      // 3. Handle other specific errors
      let errorMessage = t('upload.errors.analysisFailed');
      
      if (error.name === 'AbortError') {
        errorMessage = t('upload.errors.timeout');
      } else if (message.includes('Failed to fetch')) {
        errorMessage = t('upload.errors.network');
      } else if (message.includes('timeout')) {
        errorMessage = t('upload.errors.timeout');
      } else if (message) {
        errorMessage = message;
      }
      
      toast.error(errorMessage);
      setStep('category');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleReset = () => {
    setStep('upload');
    setImageData("");
    setCategory("");
    setSubCategory("");
    setDerivatives([]);
    setResult(null);
  };

  const handleOneShotTransformation = async () => {
    if (!result?.historyId || !user) {
      toast.error('Erreur: données manquantes');
      return;
    }
    
    // Vérifier les crédits
    if (!isAdmin && credits !== null && credits < 10) {
      toast.error(t('upload.errors.insufficientCredits'), {
        description: 'Transformation One-Shot requiert 10 crédits',
        action: {
          label: language === 'fr' ? 'Voir les offres' : 'View plans',
          onClick: () => navigate('/plans')
        }
      });
      return;
    }
    
    setAnalyzing(true);
    toast.info(t('upload.oneShot.starting'));
    
    try {
      console.log('[Upload] Starting One-Shot transformation...');
      
      const { data, error } = await supabase.functions.invoke('enhance-image', {
        body: {
          imageUrl: originalImageUrl || imageData,
          category,
          subCategory,
          derivatives,
          enhancementMode: 'intense',
          historyId: result.historyId,
          iterationCount: 0,
          language,
          isOneShotMode: true // 🎯 Activer le mode One-Shot
        }
      });
      
      if (error) throw error;
      
      if (data?.oneShotResult) {
        console.log('[Upload] ✅ One-Shot successful:', data.oneShotResult);
        
        // Mettre à jour l'historique avec l'image One-Shot
        const { error: updateError } = await supabase
          .from('history')
          .update({
            enhanced_url: data.oneShotResult.imageUrl,
            score_enhanced: data.oneShotResult.score,
            enhancement_mode: 'one-shot-intense',
            iteration_count: 0
          })
          .eq('id', result.historyId);
        
        if (updateError) {
          console.error('[Upload] Failed to update history:', updateError);
        }
        
        // Redirection immédiate vers before/after
        toast.success(t('upload.oneShot.success'));
        navigate(`/before-after?id=${result.historyId}`);
      } else {
        throw new Error('Invalid One-Shot response');
      }
      
    } catch (err: any) {
      console.error('[Upload] One-Shot error:', err);
      
      const message = err?.message || '';
      if (err?.status === 402 || /INSUFFICIENT_CREDITS/i.test(message)) {
        toast.error('Crédits insuffisants pour la transformation One-Shot', {
          action: {
            label: language === 'fr' ? 'Voir les offres' : 'View plans',
            onClick: () => navigate('/plans')
          }
        });
      } else {
        toast.error(t('upload.oneShot.error'));
      }
    } finally {
      setAnalyzing(false);
    }
  };


  const getStepperStep = (): 1 | 2 | 3 | 4 | 5 => {
    if (step === 'upload') return 1;
    if (step === 'category') return 2;
    if (step === 'mode') return 3;
    if (step === 'analyzing') return 4;
    return 4;
  };

  return (
    <div className="min-h-screen bg-background pb-28">
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="container py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {step !== 'upload' && (
              <Button
                variant="ghost"
                size="icon"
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
          <CreditsCounter />
        </div>
      </header>

      {step !== 'upload' && <ProgressStepper currentStep={getStepperStep()} />}
      
      <main className="container py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">
            {step === 'upload' && t('upload.title.upload')}
            {step === 'category' && t('upload.title.category')}
            {step === 'mode' && (language === 'fr' ? 'Mode d\'amélioration' : 'Enhancement Mode')}
            {step === 'analyzing' && t('upload.title.analyzing')}
            {step === 'result' && t('upload.title.result')}
          </h1>
          <p className="text-muted-foreground">
            {step === 'upload' && t('upload.subtitle.upload')}
            {step === 'category' && t('upload.subtitle.category')}
            {step === 'mode' && (language === 'fr' ? 'Choisissez l\'intensité pour les 4 variantes' : 'Choose intensity for the 4 variants')}
            {step === 'analyzing' && t('upload.subtitle.analyzing')}
            {step === 'result' && `${t('upload.result.score')}: ${(result?.final_score || result?.score)?.toFixed(1)}/10`}
          </p>
        </div>

        {step === 'upload' && (
          <div className="animate-fade-in">
            <UploadZone onUpload={handleImageUpload} />
          </div>
        )}

        {step === 'category' && imageData && (
          <div className="space-y-6 animate-fade-in">
            {/* Image preview compacte */}
            <div className="max-w-xs mx-auto relative">
              <div className="absolute top-2 left-2 z-10 bg-secondary/90 backdrop-blur-sm px-3 py-1.5 rounded-full border border-secondary-foreground/20">
                <span className="text-xs font-semibold uppercase">
                  {language === 'fr' ? '📷 Avant' : '📷 Before'}
                </span>
              </div>
              <img 
                src={imageData} 
                alt="Preview" 
                className="w-full rounded-2xl shadow-elegant max-h-[40vh] object-cover"
              />
              <ImageViewer src={imageData} alt="Preview" />
            </div>
            
            {/* Drawer pour CategorySelector sur mobile */}
            <div className="block md:hidden">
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
                        {language === 'fr' ? 'Chargement...' : 'Loading...'}
                      </>
                    ) : (
                      t('upload.category.select') || 'Choisir la catégorie'
                    )}
                  </Button>
                </DrawerTrigger>
                <DrawerContent className="max-h-[90vh]">
                  <ScrollArea className="h-[70vh] px-4 py-6">
                    <CategorySelector onSelect={handleCategorySelect} />
                  </ScrollArea>
                </DrawerContent>
              </Drawer>
            </div>
            
            {/* CategorySelector normal sur desktop */}
            <div className="hidden md:block">
              <CategorySelector onSelect={handleCategorySelect} />
            </div>
          </div>
        )}

        {step === 'mode' && (
          <div className="max-w-2xl mx-auto space-y-4 animate-fade-in">
            <ModeSelector 
              onSelect={handleModeChange}
              suggestedMode={suggestedMode || undefined}
              currentMode={enhancementMode}
            />
            
            {/* Scoring Mode Toggle */}
            <div className="mt-6">
              <ScoringModeToggle
                mode={scoringMode}
                onToggle={setScoringMode}
              />
            </div>
            
            {/* Bouton Continuer pour mode pré-sélectionné */}
            <div className="flex justify-center">
              <Button
                onClick={() => handleModeSelect(enhancementMode)}
                size="lg"
                className="gradient-hero text-white font-semibold min-w-[200px]"
              >
                {language === 'fr' ? 'Continuer' : 'Continue'}
              </Button>
            </div>
          </div>
        )}

        {step === 'analyzing' && (
          <Card className="max-w-2xl mx-auto p-12 text-center space-y-6 animate-fade-in">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto animate-pulse">
              <Sparkles className="w-10 h-10 text-primary" />
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-2">{t('upload.analyzing.title')}</h3>
              <p className="text-muted-foreground">
                {t('upload.analyzing.description')} {category} {t('upload.analyzing.imageSuffix')}
              </p>
            </div>

            {/* Dynamic micro-tip */}
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 min-h-[60px] flex items-center justify-center">
              <p className="text-sm text-muted-foreground italic">
                💡 {Array.isArray(t('upload.analyzing.tips')) ? (t('upload.analyzing.tips') as any)[currentTip] : ''}
              </p>
            </div>
            
            <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
          </Card>
        )}

        {step === 'result' && result && (
          <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
            <Card className="p-6">
              <Tabs defaultValue="summary" className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-6">
                  <TabsTrigger value="summary">📸 {t('upload.result.tabs.summary')}</TabsTrigger>
                  <TabsTrigger value="scores">📊 {t('upload.result.tabs.scores')}</TabsTrigger>
                  <TabsTrigger value="advice" className="text-xs sm:text-sm">
                    <span className="hidden sm:inline">{language === 'fr' ? 'Combinaisons' : 'Combinations'}</span>
                    <span className="inline sm:hidden">{language === 'fr' ? 'Combis' : 'Combos'}</span>
                  </TabsTrigger>
                </TabsList>

                {/* Tab 1: Résumé */}
                <TabsContent value="summary" className="space-y-4">
                  {/* Image compacte */}
                  <div className="relative">
                    <div className="absolute top-2 left-2 z-10 bg-secondary/90 backdrop-blur-sm px-3 py-1.5 rounded-full border border-secondary-foreground/20">
                      <span className="text-xs font-semibold uppercase">
                        {language === 'fr' ? '📷 Avant' : '📷 Before'}
                      </span>
                    </div>
                    <img 
                      src={imageData} 
                      alt="Original" 
                      className="w-full max-h-[40vh] object-cover rounded-lg border-2 border-border"
                    />
                    <ImageViewer src={imageData} alt="Original" />
                  </div>

                  {/* Score global avec badge évolution */}
                  <div className="flex justify-center py-4">
                    <CompactScoreCard 
                      score={result.final_score || result.score || 0}
                      label={t('upload.result.score')}
                    />
                  </div>

                  {/* Crédits disponibles */}
                  {user && credits !== null && (
                    <Card className="p-4 bg-primary/5 border-primary/20">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Zap className="w-5 h-5 text-primary" />
                          <div>
                            <p className="text-sm font-medium">{t('upload.creditsAvailable')}</p>
                            <p className="text-xs text-muted-foreground">
                              {isAdmin ? t('upload.unlimitedCredits') : t('upload.costPerEnhancement')}
                            </p>
                          </div>
                        </div>
                        <p className="text-2xl font-bold text-primary">
                          {isAdmin ? '∞' : credits}
                        </p>
                      </div>
                    </Card>
                  )}

                  {/* CTA principal */}
                  <Button
                    onClick={() => navigate(`/enhance/${result.historyId}`, {
                      state: {
                        originalImageUrl: originalImageUrl || imageData,
                        category: category,
                        subCategory: subCategory,
                        derivatives: derivatives,
                        advice: result.advice,
                        adviceCombinations: adviceCombinations,
                        dynamicStrategies: dynamicStrategies.length > 0 ? dynamicStrategies : undefined,
                        originalScore: result.final_score || result.score,
                        originalTheme: result.theme_relevance,
                        originalTechnical: result.technical_quality,
                        originalAesthetic: result.aesthetic_appeal,
                        originalPreservation: result.identity_preservation,
                        enhancementMode: result.auto_chosen_mode || enhancementMode,
                        initialExplanation: result.explanation,
                        autoStart: true
                      }
                    })}
                    className="w-full gradient-hero text-white font-semibold sticky bottom-0"
                    size="lg"
                  >
                    {language === 'fr' 
                      ? 'Générer les Améliorations 🪄 (-10 crédits)'
                      : 'Generate Enhancements 🪄 (-10 credits)'
                    }
                  </Button>

                  {/* 🎯 ONE-SHOT INTENSE BUTTON */}
                  <div className="mt-6 p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-lg border-2 border-purple-500/30">
                    <div className="flex items-start gap-3 mb-3">
                      <Zap className="w-6 h-6 text-purple-500 shrink-0 mt-1" />
                      <div>
                        <h4 className="font-semibold text-foreground mb-1">
                          {t('upload.oneShot.title')}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {t('upload.oneShot.description')}
                        </p>
                      </div>
                    </div>
                    
                    <Button
                      onClick={handleOneShotTransformation}
                      disabled={!backendUp || !user || (credits !== null && credits < 10 && !isAdmin) || analyzing}
                      className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    >
                      {analyzing ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          {t('upload.oneShot.processing')}
                        </>
                      ) : (
                        <>
                          <Zap className="w-4 h-4 mr-2" />
                          {t('upload.oneShot.button')}
                        </>
                      )}
                    </Button>
                    
                    <p className="text-xs text-center text-muted-foreground mt-2">
                      {t('upload.oneShot.cost')}
                    </p>
                  </div>
                </TabsContent>

                {/* Tab 2: Scores détaillés */}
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
                  />
                </TabsContent>

                {/* Tab 3: Combinaisons d'amélioration */}
                <TabsContent value="advice" className="space-y-4">
                  {/* Bannière explicative */}
                  <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-4">
                    <p className="text-sm text-center">
                      {language === 'fr'
                        ? '✨ Plan de 4 combinaisons intelligentes, adaptées sur-mesure pour votre image'
                        : '✨ Plan of 4 intelligent combinations, custom-tailored for your image'
                      }
                    </p>
                  </div>

                  {/* 🎯 NEW: Analytical Blocks Display */}
                  {adviceCombinations && adviceCombinations.length > 0 && result && (
                    <div className="mb-6">
                      <AnalyticalBlocksDisplay
                        blocks={generateAnalyticalBlocks(
                          adviceCombinations,
                          {
                            preservation: 0.4,
                            aesthetic: 0.25,
                            technical: 0.2,
                            theme: 0.15
                          },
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
                    </div>
                  )}

                  {/* Affichage des stratégies dynamiques */}
                  {loadingStrategies ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                  ) : dynamicStrategies && dynamicStrategies.length > 0 ? (
                    <div className="space-y-4">
                      {dynamicStrategies.map((strategy: any, idx: number) => (
                        <Card key={idx} className="p-4 bg-card/50 hover:bg-card/80 transition-colors">
                          <div className="flex items-start gap-3">
                            <div className="bg-primary/20 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 font-bold text-primary">
                              {strategy.strategyIndex || idx + 1}
                            </div>
                            <div className="flex-1">
                              <h4 className="font-semibold text-base mb-1">
                                {strategy.strategyName || `${language === 'fr' ? 'Stratégie' : 'Strategy'} ${idx + 1}`}
                              </h4>
                              <p className="text-sm text-muted-foreground mb-2">
                                {strategy.improvementApproach || strategy.description || 'Amélioration ciblée'}
                              </p>
                              {strategy.combinedAspects && strategy.combinedAspects.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-2">
                                  {strategy.combinedAspects.slice(0, 3).map((aspect: any, i: number) => (
                                    <span key={i} className="text-xs px-2 py-0.5 bg-primary/10 text-primary rounded-full">
                                      {typeof aspect === 'string' ? aspect : aspect.aspect || 'enhancement'}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  ) : adviceCombinations && adviceCombinations.length > 0 ? (
                    <div className="space-y-4">
                      {adviceCombinations.map((combo: any, idx: number) => (
                        <Card key={idx} className="p-4 bg-card/50 hover:bg-card/80 transition-colors">
                          <div className="flex items-start gap-3">
                            <div className="bg-primary/20 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 font-bold text-primary">
                              {idx + 1}
                            </div>
                            <div className="flex-1">
                              <h4 className="font-semibold text-base mb-1">{combo.label}</h4>
                              <p className="text-sm text-muted-foreground mb-2">{combo.description}</p>
                              {combo.estimatedImpact && (
                                <p className="text-xs text-primary font-medium">
                                  {language === 'fr' ? 'Impact estimé : ' : 'Estimated impact: '}{combo.estimatedImpact}
                                </p>
                              )}
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <p>{language === 'fr' ? 'Aucune combinaison disponible' : 'No combinations available'}</p>
                    </div>
                   )}

                  {/* Affichage du mode auto choisi par Gemini */}
                  {enhancementMode === 'auto' && result?.auto_chosen_mode && (
                    <Card className="p-4 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-2 border-blue-500/30">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-blue-500/20 shrink-0">
                          <Sparkles className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-blue-600 mb-1">
                            {language === 'fr' ? '🤖 Mode Automatique' : '🤖 Automatic Mode'}
                          </h4>
                          <p className="text-sm mb-2">
                            {language === 'fr' 
                              ? `L'IA a choisi le mode "${result.auto_chosen_mode}" pour votre image` 
                              : `AI chose "${result.auto_chosen_mode}" mode for your image`
                            }
                          </p>
                          {result.auto_mode_reasoning && (
                            <p className="text-xs text-muted-foreground italic">
                              {result.auto_mode_reasoning}
                            </p>
                          )}
                        </div>
                      </div>
                    </Card>
                  )}

                  {/* Explication générale en accordéon (fermé par défaut) */}
                  <Accordion type="single" collapsible>
                    <AccordionItem value="why">
                      <AccordionTrigger className="text-sm font-semibold">
                        💡 {language === 'fr' ? 'Pourquoi ces combinaisons ?' : 'Why these combinations?'}
                      </AccordionTrigger>
                      <AccordionContent>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {language === 'fr'
                            ? `Les combinaisons ci-dessus ont été choisies intelligemment par l'IA en fonction de l'analyse de votre image et du mode "${enhancementMode}" sélectionné. Chacune des 4 variantes appliquera une recette unique pour des résultats distincts et optimisés.`
                            : `The combinations above were intelligently chosen by AI based on your image analysis and the "${enhancementMode}" mode selected. Each of the 4 variants will apply a unique recipe for distinct and optimized results.`
                          }
                        </p>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </TabsContent>
              </Tabs>
            </Card>

            <Button
              onClick={handleReset}
              variant="outline"
              className="w-full"
              size="lg"
            >
              {t('upload.result.analyzeAnother')}
            </Button>
          </div>
        )}
      </main>
      
      <MobileNav />
    </div>
  );
};

export default Upload;
