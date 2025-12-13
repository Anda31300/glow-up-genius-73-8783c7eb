import { useState, useEffect, Component, ErrorInfo, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "@/components/Logo";

// 🚨 ERROR BOUNDARY pour capturer les erreurs de rendu
class ResultErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[ResultErrorBoundary] 🚨 ERREUR CAPTURÉE:', error);
    console.error('[ResultErrorBoundary] 🚨 Stack:', errorInfo.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '40px', background: 'red', color: 'white', fontSize: '18px', textAlign: 'center', position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 99999, maxWidth: '80%', borderRadius: '10px' }}>
          <h2>🚨 ERREUR DE RENDU DÉTECTÉE</h2>
          <p style={{ marginTop: '10px' }}>{this.state.error?.message || 'Erreur inconnue'}</p>
          <pre style={{ marginTop: '10px', fontSize: '12px', textAlign: 'left', background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '5px', overflow: 'auto', maxHeight: '200px' }}>
            {this.state.error?.stack}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}
import UploadZone from "@/components/UploadZone";
import CategorySelector from "@/components/CategorySelector";
import { ModeSelector } from "@/components/ModeSelector";
import { ScoringModeToggle } from "@/components/ScoringModeToggle";
import MobileNav from "@/components/MobileNav";
import ProgressStepper from "@/components/ProgressStepper";
import CreditsCounter from "@/components/CreditsCounter";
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
import { useHistoryPolling } from "@/hooks/useHistoryPolling";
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
  // 🚨 GLOBAL ERROR CATCHER
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      const errorDetails = {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        errorName: event.error?.name,
        errorStack: event.error?.stack?.substring(0, 500)
      };
      console.error('[Upload] 🚨 GLOBAL ERROR:', errorDetails);
      alert('🚨 ERREUR:\n\nMessage: ' + event.message + '\n\nFichier: ' + event.filename + '\n\nLigne: ' + event.lineno + '\n\nStack: ' + (event.error?.stack?.substring(0, 300) || 'N/A'));
    };
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error('[Upload] 🚨 UNHANDLED PROMISE:', event.reason);
      alert('🚨 PROMISE REJETÉE:\n\n' + JSON.stringify(event.reason, null, 2)?.substring(0, 500));
    };
    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);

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
  const [renderMode, setRenderMode] = useState<'faithful' | 'creative'>('faithful');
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
  const [analysisProgress, setAnalysisProgress] = useState({
    elapsedSeconds: 0,
    attempt: 0,
    maxAttempts: 2,
    status: 'analyzing' as 'analyzing' | 'retrying' | 'compressing'
  });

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
    // 🎯 CRITICAL FIX: Declare extractedCombinations at function scope so it's accessible everywhere
    let extractedCombinations: any[] = [];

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
    const analysisStartTime = Date.now();
    
    // Timer pour feedback progressif
    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => ({
        ...prev,
        elapsedSeconds: prev.elapsedSeconds + 1
      }));
    }, 1000);
    
    // 🆕 PHASE 1.2: Retry logic with adaptive timeout
    const MAX_RETRIES = 2; // ⚡ Réduit à 2 (2×75s = 2min30s max)
    let attempt = 0;
    let data: any = null;
    let analyzeError: any = null;
    let shouldReduceImage = false; // 🎯 Flag pour proposition de réduction
    let blob: Blob | null = null;
    let compressedFile: File | null = null;

    while (attempt < MAX_RETRIES) {
      try {
        console.log(`🚀 [Upload] Starting analysis attempt ${attempt + 1}/${MAX_RETRIES} - uploading image first for deterministic hash`);
        
        // 🎯 URGENCE: Compress BEFORE sending to backend (no storage upload)
        const base64Data = imageData.includes(',') ? imageData.split(',')[1] : imageData;
        blob = await fetch(`data:image/jpeg;base64,${base64Data}`).then(r => r.blob());

        // 🔥 ULTRA-AGGRESSIVE COMPRESSION: 1536px max, 80% quality (Gemini Flash standard)
        console.log('[Upload] Original blob size:', blob.size);
        setAnalysisProgress(prev => ({ ...prev, status: 'compressing' }));

        compressedFile = await compressImage(
          new File([blob], 'image.jpg', { type: 'image/jpeg' }),
          { maxSizeMB: 0.5, maxWidthOrHeight: 1536, initialQuality: 0.8 }
        );
        console.log('[Upload] 🎯 Compressed to:', compressedFile.size, 'bytes (~', (compressedFile.size / 1024).toFixed(0), 'KB)');

        // Convert compressed file to base64
        const compressedBase64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const result = reader.result as string;
            resolve(result.split(',')[1]); // Remove data:image/jpeg;base64, prefix
          };
          reader.readAsDataURL(compressedFile);
        });

        console.log('[Upload] 📦 Compressed base64 ready (', (compressedBase64.length / 1024).toFixed(0), 'KB)');
        
        console.log('[Upload] 🔐 User authenticated:', !!user);
        console.log('[Upload] 🔐 User ID:', user?.id);

        // 🎯 DIAGNOSTIC LOG: Avant invocation
        console.log('🎯 [DIAGNOSTIC] About to invoke analyze-image', {
          timestamp: new Date().toISOString(),
          payloadSize: `~${(compressedBase64.length / 1024).toFixed(0)}KB`,
          category: cat,
          subCategory: subCat,
          userId: user?.id,
          authenticated: !!user,
          attempt: attempt + 1,
          maxAttempts: MAX_RETRIES
        });

        // Mettre à jour le statut UI
        setAnalysisProgress(prev => ({ ...prev, attempt: attempt + 1, status: 'analyzing' }));

        console.log('[Upload] 🚀 Invoking analyze-image...');

        // Wrap analyze-image invoke with 120s timeout (allows cold start + processing)
        const invokePromise = supabase.functions.invoke('analyze-image', {
          body: {
            imageBase64: compressedBase64,
            category: cat,
            subCategory: subCat,
            derivatives: derivs,
            language,
            enhancementMode: mode,
            renderMode: renderMode,
            variantIndex: 0,
            iterationCount: 0,
          },
        });
        
        const invokeTimeout = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('ANALYZE_TIMEOUT')), 120000) // 120s = cold start (60s) + processing (60s)
        );
        
        const response = await Promise.race([invokePromise, invokeTimeout]) as any;
        
        // 🎯 DIAGNOSTIC LOG: Après réception
        console.log('✅ [DIAGNOSTIC] analyze-image response received', {
          timestamp: new Date().toISOString(),
          hasData: !!response.data,
          hasError: !!response.error,
          dataKeys: response.data ? Object.keys(response.data) : [],
          errorType: response.error?.name,
          attempt: attempt + 1
        });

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
          clearInterval(progressInterval);
          throw err;
        }
        console.warn(`[Upload] Attempt ${attempt + 1} failed:`, err.message);
        setAnalysisProgress(prev => ({ ...prev, attempt: attempt + 1, status: 'retrying' }));
        attempt++;
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    try {
      console.log('[Upload] ✅ Analysis response received:', data);

      // 🎯 DIAGNOSTIC: Log exact structure of backend response
      console.log('[Upload] 🔍 DIAGNOSTIC - Backend data structure:', {
        hasAdviceCombinations: !!data.advice_combinations,
        adviceCombinationsCount: data.advice_combinations?.length || 0,
        adviceCombinationsPreview: data.advice_combinations?.slice(0, 2),
        hasStrategies: !!data.strategies,
        strategiesCount: data.strategies?.length || 0,
        strategiesPreview: data.strategies?.slice(0, 2),
        hasSuggestedMode: !!data.suggested_mode,
        suggestedMode: data.suggested_mode,
        allKeys: Object.keys(data)
      });

      // 🎯 TELEMETRY
      if (blob && compressedFile) {
        console.log('[Upload] 📊 Telemetry', {
          attempt: analysisProgress.attempt,
          elapsedMs: Date.now() - analysisStartTime,
          originalSizeMB: (blob.size / (1024 * 1024)).toFixed(2),
          compressedSizeMB: (compressedFile.size / (1024 * 1024)).toFixed(2),
          category: cat,
          subCategory: subCat
        });
      }

      if (!data || (!data.score && !data.final_score)) {
        throw new Error('Invalid response from analysis service');
      }

      // 🎯 CRITICAL FIX: Handle advice_combinations from different backend formats
      // Llama 3.2 via Replicate may return different structure than previous backend
      // ✅ extractedCombinations now declared at function scope (line 116)
      let isGenericFallback = false;

      // PRIORITY 1: Use "strategies" key (backend now sends normalized strategies here)
      if (data.strategies && Array.isArray(data.strategies) && data.strategies.length > 0) {
        extractedCombinations = data.strategies;
        console.log('[Upload] ✅ Using STRATEGIES from backend (priority 1):', extractedCombinations.length, 'strategies');
        console.log('[Upload] 🔍 Strategy labels:', extractedCombinations.map((s: any) => s.label));
        console.log('[Upload] 🎨 With parameters:', extractedCombinations.filter((s: any) => s.parameters && Object.keys(s.parameters).length > 0).length, 'have structured params');
      }
      // PRIORITY 2: Use "advice_combinations" key (legacy format)
      else if (data.advice_combinations && Array.isArray(data.advice_combinations) && data.advice_combinations.length > 0) {
        extractedCombinations = data.advice_combinations;
        console.log('[Upload] ✅ Using ADVICE_COMBINATIONS from backend (priority 2):', extractedCombinations.length, 'combinations');
        console.log('[Upload] 🔍 Combination labels:', extractedCombinations.map((s: any) => s.label));
        console.log('[Upload] 🎨 With parameters:', extractedCombinations.filter((s: any) => s.parameters && Object.keys(s.parameters).length > 0).length, 'have structured params');
      }
      // PRIORITY 3: Check alternative keys
      else if (data.recommendations && Array.isArray(data.recommendations) && data.recommendations.length > 0) {
        extractedCombinations = data.recommendations;
        console.log('[Upload] ✅ Using RECOMMENDATIONS from backend (priority 3):', extractedCombinations.length, 'recommendations');
      } else if (data.analysis?.strategies && Array.isArray(data.analysis.strategies) && data.analysis.strategies.length > 0) {
        extractedCombinations = data.analysis.strategies;
        console.log('[Upload] ✅ Using NESTED analysis.strategies (priority 4):', extractedCombinations.length, 'strategies');
      }
      // FALLBACK: Generate basic combinations from advice text (LAST RESORT)
      else {
        console.warn('[Upload] ⚠️ NO DYNAMIC STRATEGIES FROM BACKEND - Using generic fallback!');
        isGenericFallback = true;
        if (data.advice) {
          const adviceLines = data.advice.split('\n').filter((line: string) => line.trim());
          extractedCombinations = adviceLines.slice(0, 4).map((line: string, idx: number) => ({
            label: `Stratégie ${idx + 1}`,
            aspect: 'général',
            description: line.trim().replace(/^[-•]\s*/, ''),
            estimatedImpact: '+0.5 global',
            parameters: {}
          }));
          console.log('[Upload] 🔧 Generated LOCAL fallback combinations:', extractedCombinations.length);
        }
      }

      // 🎯 Detect if backend sent generic fallback strategies
      if (extractedCombinations.length > 0 && !isGenericFallback) {
        const firstLabel = extractedCombinations[0]?.label || '';
        if (firstLabel === 'Composition & Cadrage' || firstLabel.includes('Composition & Cadrage')) {
          console.warn('[Upload] ⚠️ DETECTED GENERIC FALLBACK FROM BACKEND - Llama did not return custom strategies!');
          isGenericFallback = true;
          toast.warning('Stratégies génériques utilisées', {
            description: 'L\'IA n\'a pas pu générer de stratégies personnalisées. Des stratégies standard seront appliquées.',
            duration: 5000
          });
        }
      }

      setAdviceCombinations(extractedCombinations);

      if (!isGenericFallback && extractedCombinations.length > 0) {
        console.log('[Upload] ✅ DYNAMIC STRATEGIES LOADED - Ready to display custom strategies');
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

        // 🎯 PLAN A FIX: ONLY update enhancementMode if user selected AUTO
        // If user explicitly chose Intense/Balanced/Subtle, RESPECT their choice
        if (mode === 'auto') {
          console.log('[Upload] 🤖 AUTO mode - Using determined mode:', determinedMode);
          setEnhancementMode(determinedMode);

          if (data.auto_mode_reasoning) {
            toast.success(`Mode automatique : ${determinedMode.toUpperCase()}`, {
              description: data.auto_mode_reasoning,
              duration: 6000,
            });
          }
        } else {
          console.log('[Upload] ✅ User selected mode:', mode, '- Ignoring determined mode:', determinedMode);
        }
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
              enhancement_mode: mode,  // ✅ PRIORITÉ AU CHOIX UTILISATEUR (pas determined_mode)
              auto_chosen_mode: data.determined_mode || null,   // ✅ Garder suggestion Gemini pour référence
              auto_mode_reasoning: data.auto_mode_reasoning || null, // ✅ Garder raisonnement pour référence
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
      
      setResult({ ...data, historyId, contextualWeights: data.contextualWeights });
      // ❌ REMOVED: setAdviceCombinations(data.advice_combinations || []);
      // This was OVERWRITING extractedCombinations set earlier (line 386)
      // extractedCombinations already contains data.strategies which is the correct source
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
      console.log('[Upload] 🔄 About to setStep("result")...');
      setStep('result');
      console.log('[Upload] ✅ setStep("result") called, step should now be "result"');
      toast.success(t('upload.success.analysisComplete'));
      
      // ✅ PLAN A FIX: Use Gemini strategies from analyze-image (extractedCombinations)
      // extractedCombinations contains the 4 custom recipes generated by Gemini 2.0 Flash Vision
      // We no longer empty dynamicStrategies - we let extractedCombinations flow through to enhance-image
      setLoadingStrategies(true);
      try {
        console.log('[Upload] ✅ Using Gemini strategies from analyze-image (extractedCombinations)');
        console.log('[Upload] 📊 extractedCombinations:', extractedCombinations?.length || 0, 'recipes');
        console.log('[Upload] 📋 Strategy names:', extractedCombinations.map((s: any) => s.name || s.label).join(', '));
        // extractedCombinations already set adviceCombinations state (line 388)
      } catch (stratErr: any) {
        console.warn('[Upload] Strategy setup:', stratErr.message);
      } finally {
        setLoadingStrategies(false);
      }

    } catch (error: any) {
      console.error('[Upload] ❌ Analysis failed after retries:', error);
      clearInterval(progressInterval);
      
      const status = error?.status;
      const msg = error?.message || '';
      
      // 📊 TELEMETRY échec
      console.log('[Upload] 📊 Telemetry (FAILED)', {
        attempt: analysisProgress.attempt,
        elapsedMs: Date.now() - analysisStartTime,
        errorCode: msg,
        status
      });
      
      // 1. Timeout AI
      if (msg.includes('AI_TIMEOUT') || msg.includes('ANALYZE_TIMEOUT')) {
        toast.error('⏱️ Analyse trop longue', {
          description: 'Votre image est complexe. Essayez avec une image plus légère (≤1024px).',
          action: {
            label: '📷 Prendre une nouvelle photo',
            onClick: () => {
              setStep('upload');
              setImageData(null);
            }
          },
          duration: 10000
        });
      }
      // 2. Crédits Lovable AI épuisés
      else if (status === 402 || /LOVABLE_AI_CREDITS_EXHAUSTED/i.test(msg)) {
        toast.error('💳 Crédits Lovable AI épuisés', {
          description: 'Les crédits AI du workspace sont épuisés.',
          action: {
            label: 'Recharger',
            onClick: () => window.open('https://lovable.dev/settings/workspace/usage', '_blank')
          },
          duration: 10000
        });
      }
      // 3. Crédits utilisateur insuffisants
      else if (status === 402 || /INSUFFICIENT_CREDITS/i.test(msg)) {
        toast.error('💰 Crédits insuffisants', {
          description: '1 crédit requis pour analyser.',
          action: {
            label: 'Voir les offres',
            onClick: () => navigate('/plans')
          },
          duration: 10000
        });
      }
      // 4. Erreur réseau
      else if (msg.includes('NETWORK') || msg.includes('Failed to fetch') || msg.includes('UPLOAD_TIMEOUT')) {
        toast.error('🌐 Problème de connexion', {
          description: 'Vérifiez votre connexion internet et réessayez.',
          action: {
            label: 'Réessayer',
            onClick: () => setStep('category')
          },
          duration: 8000
        });
      }
      // 5. Erreur d'authentification
      else if (
        status === 401 || 
        status === 403 || 
        /Authentication failed|invalid claim|bad_jwt|missing sub claim/i.test(msg)
      ) {
        toast.error('🔐 Session expirée', {
          description: 'Veuillez vous reconnecter.',
          action: {
            label: 'Se connecter',
            onClick: () => navigate('/auth')
          },
          duration: 8000
        });
      }
      // 6. Autre erreur
      else {
        toast.error('❌ Échec de l\'analyse', {
          description: 'Une erreur inattendue s\'est produite.',
          action: {
            label: 'Recommencer',
            onClick: () => setStep('upload')
          },
          duration: 8000
        });
      }
      
      setStep('category'); // Toujours revenir à category
    } finally {
      clearInterval(progressInterval);
      setAnalyzing(false);
      setAnalysisProgress({ elapsedSeconds: 0, attempt: 0, maxAttempts: 2, status: 'analyzing' });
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

  // One-Shot mode removed - function disabled


  const getStepperStep = (): 1 | 2 | 3 | 4 | 5 => {
    if (step === 'upload') return 1;
    if (step === 'category') return 2;
    if (step === 'mode') return 3;
    if (step === 'analyzing') return 4;
    return 4;
  };

  // 🚨 LOG À CHAQUE RENDER
  console.log('[Upload] 🔄 RENDER - step:', step, 'result:', !!result, 'analyzing:', analyzing);

  return (
    <div className="min-h-screen pb-28">
      {/* 🚨 TEST ABSOLU: Toujours visible peu importe le step */}
      <div style={{
        position: 'fixed',
        bottom: '10px',
        right: '10px',
        background: 'blue',
        color: 'white',
        padding: '10px',
        zIndex: 999999,
        borderRadius: '5px',
        fontSize: '12px'
      }}>
        STEP: {step} | RESULT: {result ? 'YES' : 'NO'}
      </div>

      <header className="sticky top-0 z-40 depth-top-bar">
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
            {step === 'result' && `${t('upload.result.score') || 'Score'}: ${((result?.final_score ?? result?.score) ?? 0).toFixed(1)}/10`}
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
            <div className="hidden">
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
                mode={renderMode}
                onToggle={setRenderMode}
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
              
              {/* 🎯 Feedback progressif */}
              <p className="text-sm text-muted-foreground mt-3 font-medium">
                {analysisProgress.status === 'retrying' 
                  ? `⏳ Nouvelle tentative (${analysisProgress.attempt}/${analysisProgress.maxAttempts})` 
                  : analysisProgress.status === 'compressing'
                  ? '📦 Optimisation automatique de l\'image...'
                  : `🔍 Analyse en cours (${analysisProgress.elapsedSeconds}s / ~75s)`
                }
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
          <ResultErrorBoundary>
          <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
            {console.log('[Upload] 🎨 RENDERING RESULT PAGE - step:', step, 'result:', !!result, 'historyId:', result?.historyId)}

            {/* 🔍 DEBUG MINIMAL: Test si le div est visible */}
            <div style={{ padding: '20px', background: 'lime', color: 'black', fontSize: '24px', fontWeight: 'bold', textAlign: 'center', position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 99999 }}>
              ✅ RÉSULTAT VISIBLE - Score: {result?.final_score?.toFixed(1) || result?.score?.toFixed(1) || '?'}/10
            </div>

            <Card className="p-6">
              {/* 🎯 CRITICAL FIX: Default to "advice" tab to show strategies first */}
              <Tabs defaultValue={adviceCombinations.length > 0 ? "advice" : "summary"} className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-6">
                  <TabsTrigger value="summary">📸 {t('upload.result.tabs.summary')}</TabsTrigger>
                  <TabsTrigger value="scores">📊 {t('upload.result.tabs.scores')}</TabsTrigger>
                  <TabsTrigger value="advice" className="text-xs sm:text-sm">
                    <span className="hidden sm:inline">{language === 'fr' ? '✨ Combinaisons' : '✨ Combinations'}</span>
                    <span className="inline sm:hidden">{language === 'fr' ? '✨ Combis' : '✨ Combos'}</span>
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
                        historyId: result.historyId, // 🔧 FIX: Pass historyId so Enhance.tsx can match navigation state
                        originalImageUrl: originalImageUrl || imageData,
                        category: category,
                        subCategory: subCategory,
                        derivatives: derivatives,
                        advice: result.advice,
                        adviceCombinations: adviceCombinations,
                        dynamicStrategies: dynamicStrategies.length > 0 ? dynamicStrategies : undefined,
                        precomputedStrategies: adviceCombinations, // ✅ PLAN A: Pass Gemini recipes explicitly to enhance-image
                        originalScore: result.final_score || result.score,
                        originalTheme: result.theme_relevance,
                        originalTechnical: result.technical_quality,
                        originalAesthetic: result.aesthetic_appeal,
                        originalPreservation: result.identity_preservation,
                        enhancementMode: enhancementMode, // ✅ TOUJOURS utiliser le choix utilisateur (pas de fallback)
                        renderMode: renderMode, // 🎯 PLAN A FIX: Pass user's renderMode choice (creative/faithful)
                        initialExplanation: result.explanation,
                        analysisData: { // 🎨 CRITICAL FIX: Pass skin tone data from analyze-image
                          detected_skin_tone: result.detected_skin_tone,
                          lighting_conditions: result.lighting_conditions
                        },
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

                  {/* 🎯 ONE-SHOT MODE REMOVED - Disabled for now */}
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

                  {/* 🎯 CRITICAL FIX: Always show strategies or fallback */}
                  {adviceCombinations && adviceCombinations.length > 0 && result ? (
                    <div className="mb-6">
                      <AnalyticalBlocksDisplay
                        blocks={generateAnalyticalBlocks(
                          adviceCombinations,
                          (result as any).contextualWeights || {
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
                  ) : loadingStrategies ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                      <p className="ml-2 text-sm text-muted-foreground">
                        {language === 'fr' ? 'Chargement des stratégies...' : 'Loading strategies...'}
                      </p>
                    </div>
                  ) : result?.advice ? (
                    /* Fallback: Show advice as simple list if no combinations */
                    <Card className="p-4 bg-yellow-500/10 border-yellow-500/30">
                      <h4 className="font-semibold mb-3">
                        {language === 'fr' ? '💡 Conseils d\'amélioration' : '💡 Improvement Advice'}
                      </h4>
                      <div className="text-sm space-y-2">
                        {result.advice.split('\n').filter((line: string) => line.trim()).map((line: string, idx: number) => (
                          <div key={idx} className="flex gap-2">
                            <span className="text-primary font-semibold shrink-0">•</span>
                            <span>{line.trim().replace(/^[-•]\s*/, '')}</span>
                          </div>
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground mt-3 italic">
                        {language === 'fr'
                          ? '⚠️ Les stratégies détaillées n\'ont pas pu être générées. Les 4 variantes utiliseront ces conseils.'
                          : '⚠️ Detailed strategies could not be generated. The 4 variants will use this advice.'
                        }
                      </p>
                    </Card>
                  ) : (
                    <Card className="p-4 bg-muted">
                      <p className="text-sm text-center text-muted-foreground">
                        {language === 'fr'
                          ? 'Aucune stratégie disponible. Les variantes seront générées avec des paramètres par défaut.'
                          : 'No strategies available. Variants will be generated with default parameters.'
                        }
                      </p>
                    </Card>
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

                  {/* 🎯 CRITICAL FIX: Add Generate button in Combinations tab */}
                  <div className="mt-6 space-y-3">
                    {/* Crédits restants */}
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
                          historyId: result.historyId, // 🔧 FIX: Pass historyId so Enhance.tsx can match navigation state
                          originalImageUrl: originalImageUrl || imageData,
                          category: category,
                          subCategory: subCategory,
                          derivatives: derivatives,
                          advice: result.advice,
                          adviceCombinations: adviceCombinations,
                          dynamicStrategies: dynamicStrategies.length > 0 ? dynamicStrategies : undefined,
                          precomputedStrategies: adviceCombinations, // ✅ PLAN A: Pass Gemini recipes explicitly to enhance-image
                          originalScore: result.final_score || result.score,
                          originalTheme: result.theme_relevance,
                          originalTechnical: result.technical_quality,
                          originalAesthetic: result.aesthetic_appeal,
                          originalPreservation: result.identity_preservation,
                          enhancementMode: enhancementMode, // ✅ TOUJOURS utiliser le choix utilisateur (pas de fallback)
                          renderMode: renderMode, // 🎯 PLAN A FIX: Pass user's renderMode choice (creative/faithful)
                          initialExplanation: result.explanation,
                          analysisData: { // 🎨 CRITICAL FIX: Pass skin tone data from analyze-image
                            detected_skin_tone: result.detected_skin_tone,
                            lighting_conditions: result.lighting_conditions
                          },
                          autoStart: true
                        }
                      })}
                      className="w-full gradient-hero text-white font-semibold text-lg py-6"
                      size="lg"
                    >
                      {language === 'fr'
                        ? '🪄 Générer les 4 Variantes (-10 crédits)'
                        : '🪄 Generate 4 Variants (-10 credits)'
                      }
                    </Button>
                  </div>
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
          </ResultErrorBoundary>
        )}
      </main>
      
      <MobileNav />
    </div>
  );
};

export default Upload;
