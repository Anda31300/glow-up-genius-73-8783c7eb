/**
 * v15.4 V3.2: CombisTab — now consumes EnhancementContext instead of 25+ props.
 * A8: Accessibility — aria-busy, aria-live, role attributes
 * A10: React.memo for performance
 */
import { memo, useCallback, useRef } from "react";
import { VariantCarousel } from "@/components/VariantCarousel";
import { IterationProgressFlow } from "@/components/IterationProgressFlow";
import { Skeleton } from "@/components/ui/skeleton";
import { useEnhancement } from "@/contexts/EnhancementContext";
import CreditsReceipt from "@/components/CreditsReceipt";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

export const CombisTab = memo(() => {
  const {
    t, iterationCount, enhancing, enhancedImages,
    variantScores, currentScore, generationMessage, generationProgress,
    newVariantsHighlight, currentStrategies, originalImageUrl, analyzing,
    selectImage, handleRefine, refinedVariants, isRefining, lastRefinementResult,
    MAX_ITERATIONS, selectedImage, originalScore, enhancementMode,
    historyId, sseRequestBody, bestVariantIndex, autoModeInfo,
    autoPilotSavings, handleGenerateRemaining, isGeneratingRemaining,
    initialQuantumScores, sourceMode, handleRetryVariant,
  } = useEnhancement();
  const { language } = useLanguage();

  // Freeze skeleton count at the variant-count value (≤4).
  // Heartbeat events set total=100 (percent-based) and must not affect skeleton rendering.
  const frozenSkeletonCountRef = useRef<number>(4);
  if (enhancing && generationProgress?.total !== undefined && generationProgress.total >= 1 && generationProgress.total <= 4) {
    frozenSkeletonCountRef.current = generationProgress.total;
  } else if (!enhancing) {
    frozenSkeletonCountRef.current = 4;
  }
  const skeletonCount = frozenSkeletonCountRef.current;

  const handleReportVariant = useCallback(async (variantIdx: number, imageUrl: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    try {
      const { data: fb, error } = await supabase.from('user_feedback').insert({
        feedback_type: 'content_report',
        description: `Content report — variant ${variantIdx + 1} | history: ${historyId ?? 'unknown'} | image: ${imageUrl}`,
        auto_flagged: false,
        status: 'pending',
        ...(user ? { user_id: user.id } : {}),
      }).select('id').single();

      if (error) throw error;

      if (fb?.id) {
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
        if (supabaseUrl && supabaseKey) {
          await fetch(`${supabaseUrl}/functions/v1/telegram-handler`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${supabaseKey}` },
            body: JSON.stringify({
              action: 'notify',
              feedbackId: fb.id,
              feedbackType: 'content_report',
              imageUrl,
              description: `Variant ${variantIdx + 1} flagged by user`,
              variantScores: variantScores?.get(variantIdx) ?? null,
            }),
          }).catch(() => {});
        }
      }

      toast.success(language === 'fr' ? 'Signalement envoyé. Merci.' : 'Report submitted. Thank you.');
    } catch {
      toast.error(language === 'fr' ? 'Erreur lors du signalement.' : 'Error submitting report.');
    }
  }, [historyId, variantScores, language]);

  // V32.10 — in Character mode, the "original" is the character's reference photo,
  // which must NEVER appear in the variant generation UI. Pass null instead.
  const displayOriginalUrl = sourceMode === 'character' ? null : originalImageUrl;

  if (iterationCount === 0) {
    return (
      <div className="space-y-4" aria-busy={enhancing} role="region" aria-label={t('enhancement.variantsGenerated')}>
        {/* v15.4 V3.6: Skeleton placeholders during generation */}
        {/* total is a VARIANT count only when ≤4 — percent-based SSE events set total=100 */}
        {enhancing && enhancedImages.length < skeletonCount && (
          <div className="space-y-4">
            <div className="text-center space-y-2" aria-live="polite">
              <h3 className="font-semibold text-primary">
                {generationMessage || ('⏳ ' + t('combis.generatingVariants'))}
              </h3>
              {generationProgress && (
                <p className="text-sm text-muted-foreground">
                  {t('combis.variantProgress').replace('{current}', String(generationProgress.current)).replace('{total}', String(generationProgress.total))}
                </p>
              )}
            </div>
            {/* Skeleton grid: show placeholder for remaining slots */}
            <div className="grid grid-cols-2 gap-3" role="list" aria-label={t('combis.variantsGenerating')}>
              {Array.from({ length: skeletonCount }, (_, i) => (
                <div key={i} className="relative overflow-hidden border struct-radius" role="listitem">
                  {enhancedImages[i] ? (
                    <img
                      src={enhancedImages[i].url}
                      alt={`${t('combis.variant')} ${i + 1}`}
                      className="w-full aspect-square object-cover"
                    />
                  ) : (
                    <div className="w-full aspect-square relative">
                      <Skeleton className="w-full h-full" aria-label={t('combis.variantLoading').replace('{index}', String(i + 1))} />
                      {generationProgress && generationProgress.current === i && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" aria-hidden="true" />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Initial 4 variants */}
        {enhancedImages.length > 0 && (
          <div className="space-y-4">
            {/* P1-3: Credits receipt — shows model + variant count + balance after generation */}
            {!enhancing && (
              <CreditsReceipt
                variantCount={enhancedImages.length}
                modelUsed={(sseRequestBody as Record<string, unknown>)?.bananaModel as string | undefined}
              />
            )}
            <h3 className="font-semibold text-center">
              ✨ {enhancedImages.length} {t('enhancement.variantsGenerated')}
              {enhancing && enhancedImages.length < 4 && (
                <span className="text-sm text-muted-foreground ml-2">
                  ({t('combis.inProgress')})
                </span>
              )}
            </h3>

            <VariantCarousel
              variants={enhancedImages}
              variantScores={variantScores}
              currentScore={currentScore}
              onSelect={(idx) => selectImage(enhancedImages[idx], idx)}
              isAnalyzing={analyzing}
              highlight={newVariantsHighlight}
              strategies={currentStrategies}
              originalImageUrl={displayOriginalUrl ?? undefined}
              onRefine={handleRefine}
              refinedVariants={refinedVariants}
              isRefining={isRefining}
              lastRefinementResult={lastRefinementResult}
              historyId={historyId}
              sseRequestBody={sseRequestBody}
              bestVariantIndex={bestVariantIndex}
              expertReasoning={autoModeInfo?.expertReasoning as string | null || null}
              onAcceptExpert={(idx) => selectImage(enhancedImages[idx], idx)}
              autoPilotSavings={autoPilotSavings}
              onGenerateRemaining={handleGenerateRemaining}
              isGeneratingRemaining={isGeneratingRemaining}
              initialQuantumScores={initialQuantumScores}
              onReportVariant={handleReportVariant}
              onRetryVariant={handleRetryVariant}
            />
          </div>
        )}

        {/* No variants message */}
        {!enhancing && enhancedImages.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-sm">
              {t('combis.noVariants')}
            </p>
          </div>
        )}
      </div>
    );
  }

  if (iterationCount > 0) {
    return (
      <IterationProgressFlow
        currentIteration={iterationCount}
        maxIterations={MAX_ITERATIONS}
        enhancementMode={enhancementMode || 'balanced'}
        currentScore={currentScore}
        originalScore={originalScore}
        selectedImage={selectedImage}
        analyzing={analyzing}
      />
    );
  }

  return (
    <div className="text-center py-8 text-muted-foreground">
      <p className="text-sm">
        {t('combis.noStrategies')}
      </p>
    </div>
  );
});

CombisTab.displayName = 'CombisTab';
