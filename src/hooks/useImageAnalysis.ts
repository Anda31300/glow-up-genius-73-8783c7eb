import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { addPendingHistory } from "@/lib/pendingQueue";
import { useAutoReport } from "@/hooks/useAutoReport";
import { getDeviceFingerprint } from "@/lib/deviceFingerprint";
import { debugCrumb, resetDebugTrace } from "@/lib/mobileDebug";

// ========================================
// TYPES
// ========================================

export interface AnalysisStrategy {
  strategyIndex: number;
  name: string;
  label?: string;
  description: string;
  coherentPrompt: string;
  technical_focus: string[];
  parameters: Record<string, unknown>;
}

interface AnalysisResponseData {
  ok?: boolean;
  score?: number;
  final_score?: number;
  theme_relevance?: number;
  technical_quality?: number;
  aesthetic_appeal?: number;
  identity_preservation?: number;
  adherence_score?: number;
  explanation?: string;
  advice?: string;
  strategies?: AnalysisStrategy[];
  suggested_mode?: string;
  determined_mode?: string;
  auto_mode_reasoning?: string;
  series_detected?: boolean;
  original_score?: number;
  adjusted_for_consistency?: boolean;
  contextualWeights?: Record<string, number>;
  suggestedMode?: string;
  status?: number;
  code?: string;
  message?: string;
}

interface InvokeResponse {
  data: AnalysisResponseData | null;
  error: { message?: string; name?: string; status?: number; code?: string } | null;
}

export interface AnalysisResult {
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
  contextualWeights?: Record<string, number>;
  analysisData?: Record<string, unknown>;
}

export interface AnalysisProgress {
  elapsedSeconds: number;
  attempt: number;
  maxAttempts: number;
  status: 'analyzing' | 'retrying' | 'compressing';
}

interface AnalyzeImageParams {
  cat: string;
  subCat: string;
  derivs: string[];
  mode: 'auto' | 'subtle' | 'balanced' | 'intense';
  derivativeWeights?: Record<string, number>;
  /** C5 LOT 4: Character Lock multi-character — pivot analyze-image to a specific character row. */
  characterId?: string | null;
  /** V32.10 (Plan A v3) — sourceMode strict gating ; backend uses it to gate persona extraction. */
  sourceMode?: 'image' | 'character' | 'character_training';
}

interface RemovalPoint {
  x: number;
  y: number;
}

interface CompressOptions {
  maxSizeMB: number;
  maxWidthOrHeight: number;
  initialQuality: number;
}

interface UseImageAnalysisDeps {
  user: { id: string } | null;
  imageData: string;
  renderMode: 'faithful' | 'creative';
  targetAspectRatio: string;
  removalPoints: RemovalPoint[];
  language: string;
  backendUp: boolean;
  credits: number | null;
  creditsLoading: boolean;
  isAdmin: boolean;
  compressImage: (file: File, options: CompressOptions) => Promise<File>;
  navigate: (path: string) => void;
  t: (key: string) => string;
  setStep: (step: string) => void;
  setOriginalImageUrl: (url: string) => void;
  setEnhancementMode: (mode: string) => void;
  setImageData: (data: string | null) => void;
}

// ========================================
// HOOK
// ========================================

export function useImageAnalysis(deps: UseImageAnalysisDeps) {
  const { reportError } = useAutoReport();
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState<AnalysisProgress>({
    elapsedSeconds: 0,
    attempt: 0,
    maxAttempts: 2,
    status: 'analyzing'
  });
  // v15.4 V3.3: Single source — "dynamicStrategies" replaces legacy "adviceCombinations"
  const [dynamicStrategies, setDynamicStrategies] = useState<AnalysisStrategy[]>([]);
  const [suggestedMode, setSuggestedMode] = useState<'auto' | 'subtle' | 'balanced' | 'intense' | null>(null);
  const [loadingStrategies, setLoadingStrategies] = useState(false);

  const analyzeImage = async ({ cat, subCat, derivs, mode, derivativeWeights, characterId, sourceMode }: AnalyzeImageParams) => {
    const { user, imageData, renderMode, targetAspectRatio, removalPoints, language,
            backendUp, credits, creditsLoading, isAdmin, compressImage, navigate, t,
            setStep, setOriginalImageUrl, setEnhancementMode, setImageData } = deps;

    resetDebugTrace();
    debugCrumb('analysis_start', { userPresent: !!user, creditsState: creditsLoading ? 'loading' : credits === null ? 'null' : credits, isAdmin: !!isAdmin, pageOrigin: window.location.origin, onLine: navigator.onLine });

    let extractedCombinations: AnalysisStrategy[] = [];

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

    // Check credits BEFORE starting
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

    // Timer for progressive feedback
    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => ({
        ...prev,
        elapsedSeconds: prev.elapsedSeconds + 1
      }));
    }, 1000);

    const MAX_RETRIES = 2;
    let attempt = 0;
    let data: AnalysisResponseData | null = null;
    let analyzeError: unknown = null;
    let blob: Blob | null = null;
    let compressedFile: File | null = null;

    while (attempt < MAX_RETRIES) {
      try {
        if (import.meta.env.DEV) console.log(`[Upload] Starting analysis attempt ${attempt + 1}/${MAX_RETRIES}`);

        const base64Data = imageData.includes(',') ? imageData.split(',')[1] : imageData;
        debugCrumb('blob_fetch_start', { base64Length: base64Data.length });
        blob = await fetch(`data:image/jpeg;base64,${base64Data}`).then(r => r.blob());
        debugCrumb('blob_fetch_done', { blobSizeBytes: blob?.size ?? 0 });

        if (import.meta.env.DEV) console.log('[Upload] Original blob size:', blob.size);
        setAnalysisProgress(prev => ({ ...prev, status: 'compressing' }));

        debugCrumb('compress_start', { blobSizeBytes: blob?.size ?? 0, fileMime: 'image/jpeg' });
        compressedFile = await compressImage(
          new File([blob], 'image.jpg', { type: 'image/jpeg' }),
          { maxSizeMB: 0.5, maxWidthOrHeight: 1536, initialQuality: 0.8 }
        );
        debugCrumb('compress_done', { compressedBytes: compressedFile?.size ?? 0 });
        if (import.meta.env.DEV) console.log('[Upload] Compressed to:', compressedFile.size, 'bytes (~', (compressedFile.size / 1024).toFixed(0), 'KB)');

        // S02 Fix 2A — FileReader now rejects on error and on 15s timeout (was: resolve-only, no recovery path)
        debugCrumb('filereader_start', { compressedBytes: compressedFile?.size ?? 0 });
        const compressedBase64 = await Promise.race([
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const result = reader.result as string;
              resolve(result.split(',')[1]);
            };
            reader.onerror = () => { debugCrumb('filereader_error', {}); reject(new Error('FILEREADER_ERROR')); };
            reader.readAsDataURL(compressedFile);
          }),
          new Promise<never>((_, reject) =>
            setTimeout(() => { debugCrumb('filereader_timeout', {}); reject(new Error('FILEREADER_TIMEOUT')); }, 15000)
          ),
        ]);
        debugCrumb('filereader_done', { base64Length: compressedBase64.length });

        if (import.meta.env.DEV) console.log('[DIAGNOSTIC] About to invoke analyze-image', {
          timestamp: new Date().toISOString(),
          payloadSize: `~${(compressedBase64.length / 1024).toFixed(0)}KB`,
          category: cat,
          subCategory: subCat,
          userId: user?.id,
          attempt: attempt + 1,
          maxAttempts: MAX_RETRIES
        });

        setAnalysisProgress(prev => ({ ...prev, attempt: attempt + 1, status: 'analyzing' }));
        debugCrumb('invoke_start', { payloadKb: Math.round(compressedBase64.length / 1024), attempt: attempt + 1 });

        const invokePromise = supabase.functions.invoke('analyze-image', {
          headers: { 'X-Device-FP': getDeviceFingerprint() },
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
            targetAspectRatio: targetAspectRatio,
            removalPoints: removalPoints,
            derivativeWeights: derivativeWeights,
            // C5 LOT 4: optional character pivot (multi-character architecture from C1)
            characterId: characterId ?? undefined,
            // V32.10 (Plan A v3) — sourceMode strict gating (backend gates persona extraction)
            sourceMode: sourceMode ?? 'image',
          },
        });

        const invokeTimeout = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('ANALYZE_TIMEOUT')), 120000)
        );

        const response = await Promise.race([invokePromise, invokeTimeout]) as InvokeResponse;
        debugCrumb('invoke_response', { hasData: !!response.data, hasError: !!response.error, status: (response.error as { status?: number } | null)?.status ?? null });

        if (import.meta.env.DEV) console.log('[DIAGNOSTIC] analyze-image response received', {
          timestamp: new Date().toISOString(),
          hasData: !!response.data,
          hasError: !!response.error,
          dataKeys: response.data ? Object.keys(response.data) : [],
          attempt: attempt + 1
        });

        if (response.error) {
          if (response.error.name === 'AbortError' && attempt < MAX_RETRIES - 1) {
            console.warn(`[Upload] Timeout on attempt ${attempt + 1}, retrying in 2s...`);
            attempt++;
            await new Promise(resolve => setTimeout(resolve, 2000));
            continue;
          }
          const enrichedError = Object.assign(
            new Error(response.error.message || 'Request failed'),
            { status: response.error.status ?? response.error.code ?? undefined }
          );
          throw enrichedError;
        }

        data = response.data;

        if (data && data.ok === false) {
          if (data.status === 402 || data.code === 'LOVABLE_AI_CREDITS_EXHAUSTED') {
            console.error('[Upload] 💳 AI quota exhausted');
            toast.error('Service temporairement indisponible', {
              description: 'Capacité IA atteinte. Réessayez dans quelques instants.',
              duration: 8000
            });
            setStep('category');
            setAnalyzing(false);
            return;
          }

          const softErr = Object.assign(
            new Error(data.message || 'Analysis failed'),
            { status: data.status || data.code || undefined }
          );
          throw softErr;
        }
        break;

      } catch (err: unknown) {
        analyzeError = err;
        debugCrumb('attempt_error', { errorMsg: err instanceof Error ? err.message : String(err), errorName: err instanceof Error ? err.name : 'unknown', attempt: attempt + 1, errorContext: (err as { context?: { message?: string } })?.context?.message ?? null });
        if (attempt >= MAX_RETRIES - 1) {
          clearInterval(progressInterval);
          throw err;
        }
        console.warn(`[Upload] Attempt ${attempt + 1} failed:`, err instanceof Error ? err.message : String(err));
        setAnalysisProgress(prev => ({ ...prev, attempt: attempt + 1, status: 'retrying' }));
        attempt++;
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    try {
      if (import.meta.env.DEV) {
        console.log('[Upload] Analysis response received:', data);
        console.log('[Upload] DIAGNOSTIC - Backend data structure:', {
          hasStrategies: !!data.strategies,
          strategiesCount: data.strategies?.length || 0,
          hasSuggestedMode: !!data.suggested_mode,
          allKeys: Object.keys(data)
        });
      }

      if (blob && compressedFile) {
        if (import.meta.env.DEV) console.log('[Upload] Telemetry', {
          attempt: analysisProgress.attempt,
          elapsedMs: Date.now() - analysisStartTime,
          originalSizeMB: (blob.size / (1024 * 1024)).toFixed(2),
          compressedSizeMB: (compressedFile.size / (1024 * 1024)).toFixed(2),
          category: cat,
          subCategory: subCat
        });
      }

      // 🛡️ B2C: analyse bloquée (mineur détecté côté serveur). Le throw part au catch
      // externe (pas de retry — on est après la boucle) et le finally nettoie l'état.
      // Rien n'a été stocké : l'upload de l'original et l'insert history sont plus bas.
      if (data?.blocked === true && data?.code === 'MINOR_DETECTED') {
        throw new Error('MINOR_DETECTED');
      }

      if (!data || (!data.score && !data.final_score)) {
        throw new Error('Invalid response from analysis service');
      }

      // Phase 2: Single "strategies" format from backend — strict contract { strategies: GeminiRecipe[] }
      let isGenericFallback = false;

      if (Array.isArray(data.strategies) && data.strategies.length > 0) {
        extractedCombinations = data.strategies.map((s: AnalysisStrategy, idx: number) => ({
          strategyIndex: s.strategyIndex ?? idx,
          name: s.name || `Strategy ${idx + 1}`,
          description: s.description || '',
          coherentPrompt: s.coherentPrompt || '',
          technical_focus: s.technical_focus || [],
          parameters: s.parameters || {},
        }));
        if (import.meta.env.DEV) console.log('[Upload] Using strategies from backend:', extractedCombinations.length);
      } else {
        console.warn('[Upload] ⚠️ No strategies from backend — analysis may have failed');
        isGenericFallback = true;
        extractedCombinations = [];
        toast.warning(deps.language === 'fr'
          ? 'Aucune stratégie personnalisée reçue. Veuillez réessayer.'
          : 'No personalized strategies received. Please try again.');
      }

      const normalizedCombinations: AnalysisStrategy[] = extractedCombinations.map((s: AnalysisStrategy, idx: number) => ({
        strategyIndex: s.strategyIndex ?? idx,
        name: s.name || `Strategy ${idx + 1}`,
        label: s.name || `Strategy ${idx + 1}`,
        description: s.description || '',
        coherentPrompt: s.coherentPrompt || '',
        technical_focus: s.technical_focus || [],
        parameters: s.parameters || {},
      }));

      if (import.meta.env.DEV) console.log('[Upload] Strategies:', normalizedCombinations.map((s) => s.name));

      if (normalizedCombinations.length > 0 && !isGenericFallback) {
        const firstLabel = normalizedCombinations[0]?.label || '';
        if (firstLabel === 'Composition & Cadrage' || firstLabel.includes('Composition & Cadrage')) {
          console.warn('[Upload] ⚠️ DETECTED GENERIC FALLBACK FROM BACKEND');
          isGenericFallback = true;
          toast.warning('Stratégies génériques utilisées', {
            description: 'L\'IA n\'a pas pu générer de stratégies personnalisées.',
            duration: 5000
          });
        }
      }

      setDynamicStrategies(normalizedCombinations);
      extractedCombinations = normalizedCombinations;

      if (data.suggested_mode) {
        setSuggestedMode(data.suggested_mode);
      }

      if (data.series_detected) {
        toast.info('✅ Image déjà optimisée détectée', {
          description: `Cette image a déjà été améliorée (score d'origine : ${data.original_score?.toFixed(1) || 'N/A'}).`,
          duration: 8000,
        });
      }

      if (data.adjusted_for_consistency) {
        toast.warning('Score ajusté pour cohérence', {
          description: 'Le score a été ajusté pour maintenir la cohérence.',
          duration: 5000,
        });
      }

      if (data.determined_mode) {
        const determinedMode = data.determined_mode;
        if (mode === 'auto') {
          if (import.meta.env.DEV) console.log('[Upload] AUTO mode - Using determined mode:', determinedMode);
          setEnhancementMode(determinedMode);
          if (data.auto_mode_reasoning) {
            toast.success(`Mode automatique : ${determinedMode.toUpperCase()}`, {
              description: data.auto_mode_reasoning,
              duration: 6000,
            });
          }
        }
      }

      // Upload image to Storage
      let imageUrl = imageData;
      if (backendUp && user) {
        try {
          // K-07: Non-blocking base64 decode (avoids 250ms+ main thread freeze on mobile)
          const fetchRes = await fetch(imageData);
          const uploadBlob = await fetchRes.blob();

          const timestamp = Date.now();
          const randomStr = Math.random().toString(36).substring(7);
          const filename = `${user.id}/original-${timestamp}-${randomStr}.jpg`;

          const finalUploadPromise = supabase.storage
            .from('generated-images')
            .upload(filename, uploadBlob, {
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
          ]) as { data: { path: string } | null; error: { message: string } | null };

          if (!uploadError && uploadData) {
            const { data: { publicUrl } } = supabase.storage
              .from('generated-images')
              .getPublicUrl(filename);
            imageUrl = publicUrl;
            setOriginalImageUrl(publicUrl);
            if (import.meta.env.DEV) console.log('[Upload] Image uploaded to Storage:', imageUrl);
          }
        } catch (uploadErr) {
          console.warn('[Upload] Failed to upload image to Storage:', uploadErr);
        }
      }

      // Save to history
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
              advice_combinations: null, // v16.1: Legacy field — strategies are the new contract
              suggested_mode: data.suggested_mode || null,
              enhancement_mode: mode,
              auto_chosen_mode: data.determined_mode || null,
              auto_mode_reasoning: data.auto_mode_reasoning || null,
              source_mode: sourceMode ?? 'image',
              render_mode: renderMode,
            }).select().single(),
            new Promise((_, reject) =>
              setTimeout(() => reject(new Error('DB timeout')), 3000)
            )
          ]) as { data: { id: string } | null; error: { message: string } | null };

          if (!error && insertData) {
            historyId = insertData.id;
            if (import.meta.env.DEV) console.log('[Upload] Saved to history DB:', historyId);
          } else {
            throw error;
          }
        } catch (dbErr) {
          console.warn('[Upload] DB insert failed, using localStorage:', dbErr);
          const pending = addPendingHistory({
            imageUrl: imageUrl,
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
        const pending = addPendingHistory({
          imageUrl: imageUrl,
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
      setSuggestedMode(data.suggestedMode || null);

      // Fetch auto mode data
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

      setStep('result');
      toast.success(t('upload.success.analysisComplete'));

      setLoadingStrategies(true);
      try {
        if (import.meta.env.DEV) console.log('[Upload] Using Gemini strategies from analyze-image:', extractedCombinations?.length || 0);
      } catch (stratErr: unknown) {
        console.warn('[Upload] Strategy setup:', stratErr instanceof Error ? stratErr.message : String(stratErr));
      } finally {
        setLoadingStrategies(false);
      }

    } catch (error: unknown) {
      console.error('[Upload] ❌ Analysis failed after retries:', error);
      clearInterval(progressInterval);

      const errObj = error instanceof Error ? error as Error & { status?: number } : null;
      const status = errObj?.status;
      const msg = errObj?.message || '';

      if (import.meta.env.DEV) console.log('[Upload] Telemetry (FAILED)', {
        attempt: analysisProgress.attempt,
        elapsedMs: Date.now() - analysisStartTime,
        errorCode: msg,
        status
      });

      // Phase 7: Silent auto-report to Nexus Oracle
      reportError({
        source: 'useImageAnalysis',
        errorMessage: msg || 'Unknown analysis error',
        errorStack: errObj?.stack,
        context: { category: cat, subCategory: subCat, status, elapsedMs: Date.now() - analysisStartTime },
      }).catch(() => { /* non-blocking */ });

      if (msg.includes('MINOR_DETECTED')) {
        // B2C: message neutre, sans détail classifier ni estimation d'âge.
        toast.error(t('upload.errors.minorImageBlocked'), { duration: 8000 });
      }
      else if (msg.includes('AI_TIMEOUT') || msg.includes('ANALYZE_TIMEOUT')) {
        toast.error('⏱️ Analyse trop longue', {
          description: 'Essayez avec une image plus légère (≤1024px).',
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
      else if (status === 402 || /LOVABLE_AI_CREDITS_EXHAUSTED/i.test(msg)) {
        toast.error('Service temporairement indisponible', {
          description: 'Capacité IA atteinte. Réessayez dans quelques instants.',
          duration: 8000
        });
      }
      else if (/INSUFFICIENT_CREDITS/i.test(msg)) {
        toast.error('💰 Crédits insuffisants', {
          description: '1 crédit requis pour analyser.',
          action: {
            label: 'Voir les offres',
            onClick: () => navigate('/plans')
          },
          duration: 10000
        });
      }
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

      setStep('category');
    } finally {
      clearInterval(progressInterval);
      setAnalyzing(false);
      setAnalysisProgress({ elapsedSeconds: 0, attempt: 0, maxAttempts: 2, status: 'analyzing' });
    }
  };

  const resetAnalysis = () => {
    setResult(null);
    setDynamicStrategies([]);
    setSuggestedMode(null);
    setLoadingStrategies(false);
    setAnalyzing(false);
  };

  return {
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
  };
}
