import React, { lazy, Suspense } from "react";
import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Logo from "@/components/Logo";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SkeletonAnalysis } from "@/components/ui/skeleton-card";
import { getPendingHistory } from "@/lib/pendingQueue";
import { useLanguage } from "@/contexts/LanguageContext";

// 🚀 LAZY LOADING: Load EnhancementFlow only when needed
const EnhancementFlow = lazy(() =>
  import("@/components/EnhancementFlow").then(module => ({
    default: module.EnhancementFlow
  }))
);

const ErrorBoundaryContent = () => {
  const { t } = useLanguage();
  return (
    <div className="text-center space-y-4">
      <div className="mb-4 flex justify-center">
        <Logo />
      </div>
      <p className="text-destructive">{t('enhance.displayError')}</p>
      <Button onClick={() => (window.location.href = '/history')}>{t('enhance.backToHistory')}</Button>
    </div>
  );
};

class EnhancementErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[Enhance] Render error:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return <ErrorBoundaryContent />;
    }
    return this.props.children;
  }
}

export default function Enhance() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [historyData, setHistoryData] = useState<Record<string, unknown> | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    const loadHistoryData = async () => {
      // 🔍 DIAGNOSTIC: Log ALL incoming data
      console.log('[Enhance] 🔍 DIAGNOSTIC - Page loaded with:', {
        urlId: id,
        hasLocationState: !!location.state,
        locationStateHistoryId: location.state?.historyId,
        locationStateKeys: location.state ? Object.keys(location.state) : [],
        idMatch: location.state?.historyId === id,
        idTypes: { urlId: typeof id, stateId: typeof location.state?.historyId }
      });

      if (!id) {
        setError(t('enhance.missingId'));
        setLoading(false);
        return;
      }

      // Try to use state data first (faster)
      if (location.state?.historyId === id) {
        console.log('[Enhance] ✅ Using navigation state data (IDs match)');
        // 🎯 CRITICAL FIX: Upload.tsx passes "enhancementMode" (camelCase), not "enhancement_mode"
        const passedMode = location.state.enhancementMode || location.state.enhancement_mode || 'auto';
        const passedRenderMode = location.state.renderMode || 'faithful';
        const passedBananaModel = location.state.bananaModel || 'banana'; // 🍌 Get banana model
        console.log('[Enhance] 🔍 Received enhancementMode from navigation:', passedMode);
        console.log('[Enhance] 🔍 Received renderMode from navigation:', passedRenderMode);
        console.log('[Enhance] 🍌 Received bananaModel from navigation:', passedBananaModel);
        setHistoryData({
          ...location.state,
          enhancement_mode: passedMode,
          render_mode: passedRenderMode,
          banana_model: passedBananaModel
        });
        setLoading(false);
        return;
      }

      // Local pending fallback helper
      const tryPending = () => {
        try {
          const pending = getPendingHistory();
          const item = pending.find(p => p.id === id);
          if (item) {
            console.log('[Enhance] Loaded from pending queue:', id);
            const mapped = {
              id,
              historyId: id,
              image_url: item.imageUrl,
              category: item.category,
              sub_category: (item as Record<string, unknown>).subCategory as string,
              advice: item.advice,
              score_original: item.score
            };
            setHistoryData(mapped);
            return true;
          }
        } catch (e) {
          console.warn('[Enhance] Pending queue read error:', e);
        }
        return false;
      };

      if (tryPending()) { setLoading(false); return; }

      // Otherwise fetch from database
      try {
        console.log('[Enhance] Loading history for id:', id);
        const { data, error: fetchError } = await supabase
          .from("history")
          .select("*")
          .eq("id", id)
          .maybeSingle();

        if (fetchError) {
          console.error('[Enhance] Fetch error:', fetchError);
          throw fetchError;
        }
        
        if (!data) {
          console.warn('[Enhance] No data found for id:', id);
          if (tryPending()) { setLoading(false); return; }
          throw new Error(t('enhance.historyNotFound'));
        }

        console.log('[Enhance] Data loaded successfully:', data);
        setHistoryData(data);
      } catch (err: unknown) {
        console.error("[Enhance] Error loading history:", err);
        setError(err instanceof Error ? err.message : t('enhance.loadError'));
      } finally {
        setLoading(false);
      }
    };

    loadHistoryData();
  }, [id, location.state]);

  const handleComplete = () => {
    navigate(`/before-after?id=${id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container max-w-6xl mx-auto px-4 py-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-10 h-10" />
            <Logo />
          </div>
          <div className="space-y-4" role="status" aria-label={t('enhance.loading')}>
            <SkeletonAnalysis />
            <div className="flex gap-4">
              <SkeletonAnalysis />
              <SkeletonAnalysis />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !historyData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="mb-4 flex justify-center">
            <Logo />
          </div>
          <p className="text-destructive">{error || t('enhance.dataNotFound')}</p>
          <Button onClick={() => navigate("/history")}>
            {t('enhance.backToHistory')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container max-w-6xl mx-auto px-4 py-8">
        {/* Header with back button */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
            className="shrink-0"
            aria-label={t('enhance.backToHistory')}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <Logo />
        </div>

        {/* 🔍 DIAGNOSTIC: Log historyData before passing to EnhancementFlow */}
        {console.log('[Enhance] 🔍 historyData before EnhancementFlow:', {
          historyId: historyData.historyId || historyData.id,
          hasImageUrl: !!(historyData.image_url || historyData.originalImageUrl),
          imageUrlPreview: (historyData.image_url || historyData.originalImageUrl)?.substring(0, 50),
          category: historyData.category,
          subCategory: historyData.sub_category || historyData.subCategory,
          hasDynamicStrategies: !!(historyData.dynamicStrategies || historyData.dynamic_strategies || historyData.advice_combinations),
          dynamicStrategiesLength: (historyData.dynamicStrategies || historyData.dynamic_strategies || historyData.advice_combinations)?.length,
          allKeys: Object.keys(historyData)
        })}
        <EnhancementErrorBoundary>
          <Suspense
            fallback={
              <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center space-y-4">
                  <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto" />
                  <p className="text-muted-foreground">{t('enhance.loadingModule')}</p>
                </div>
              </div>
            }
          >
            <EnhancementFlow
              historyId={historyData.historyId || historyData.id}
              originalImageUrl={historyData.image_url || historyData.originalImageUrl}
              category={historyData.category}
              subCategory={historyData.sub_category || historyData.subCategory}
              derivatives={historyData.derivatives || []}
              advice={historyData.advice}
              dynamicStrategies={historyData.dynamicStrategies || historyData.dynamic_strategies || historyData.advice_combinations || location.state?.dynamicStrategies || location.state?.precomputedStrategies}
              originalScore={historyData.score_original || historyData.originalScore}
              originalTheme={historyData.score_theme}
              originalTechnical={historyData.score_technical}
              originalAesthetic={historyData.score_aesthetic}
              originalPreservation={historyData.score_preservation}
              enhancementMode={historyData.enhancement_mode}
              initialRenderMode={historyData.render_mode}
              initialBananaModel={historyData.banana_model || historyData.bananaModel || 'banana'} // 🍌 Pass banana model
              initialExplanation={historyData.explanation}
              analysisData={historyData.analysisData || location.state?.analysisData} // 🎨 CRITICAL FIX: Skin tone data
              onComplete={handleComplete}
              autoStart={true}
              // 🎯 v9.6 PRO TOOLS: Magic Eraser & Aspect Ratio
              removalPoints={historyData.removalPoints || location.state?.removalPoints || []}
              targetAspectRatio={historyData.targetAspectRatio || location.state?.targetAspectRatio || 'original'}
            />
          </Suspense>
        </EnhancementErrorBoundary>
      </div>
    </div>
  );
}

