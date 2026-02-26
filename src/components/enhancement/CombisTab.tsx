/**
 * v15.4 V3.2: CombisTab — now consumes EnhancementContext instead of 25+ props.
 * A8: Accessibility — aria-busy, aria-live, role attributes
 * A10: React.memo for performance
 */
import { memo } from "react";
import { VariantCarousel } from "@/components/VariantCarousel";
import { IterationProgressFlow } from "@/components/IterationProgressFlow";
import { Skeleton } from "@/components/ui/skeleton";
import { useEnhancement } from "@/contexts/EnhancementContext";

export const CombisTab = memo(() => {
  const {
    language, t, iterationCount, enhancing, enhancedImages,
    variantScores, currentScore, generationMessage, generationProgress,
    newVariantsHighlight, currentStrategies, originalImageUrl, analyzing,
    selectImage, handleRefine, refinedVariants, isRefining,
    MAX_ITERATIONS, selectedImage, originalScore, enhancementMode,
    historyId, sseRequestBody, bestVariantIndex, autoModeInfo,
    autoPilotSavings, handleGenerateRemaining, isGeneratingRemaining,
  } = useEnhancement();

  if (iterationCount === 0) {
    return (
      <div className="space-y-4" aria-busy={enhancing} role="region" aria-label={t('enhancement.variantsGenerated')}>
        {/* v15.4 V3.6: Skeleton placeholders during generation */}
        {enhancing && enhancedImages.length < 4 && (
          <div className="space-y-4">
            <div className="text-center space-y-2" aria-live="polite">
              <h3 className="font-semibold text-primary">
                {generationMessage || (language === 'fr'
                  ? '⏳ Génération des variantes en cours...'
                  : '⏳ Generating variants...')}
              </h3>
              {generationProgress && (
                <p className="text-sm text-muted-foreground">
                  {language === 'fr'
                    ? `Variante ${generationProgress.current}/${generationProgress.total}`
                    : `Variant ${generationProgress.current}/${generationProgress.total}`}
                </p>
              )}
            </div>
            {/* Skeleton grid: show placeholder for remaining slots */}
            <div className="grid grid-cols-2 gap-3" role="list" aria-label={language === 'fr' ? 'Variantes en cours de génération' : 'Variants being generated'}>
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="relative overflow-hidden border struct-radius" role="listitem">
                  {enhancedImages[i] ? (
                    <img
                      src={enhancedImages[i].url}
                      alt={`${language === 'fr' ? 'Variante' : 'Variant'} ${i + 1}`}
                      className="w-full aspect-square object-cover"
                    />
                  ) : (
                    <div className="w-full aspect-square relative">
                      <Skeleton className="w-full h-full" aria-label={language === 'fr' ? `Variante ${i + 1} en cours` : `Variant ${i + 1} loading`} />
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
            <h3 className="font-semibold text-center">
              🪄 {enhancedImages.length} {t('enhancement.variantsGenerated')}
              {enhancing && enhancedImages.length < 4 && (
                <span className="text-sm text-muted-foreground ml-2">
                  ({language === 'fr' ? 'en cours...' : 'in progress...'})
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
              originalImageUrl={originalImageUrl}
              onRefine={handleRefine}
              refinedVariants={refinedVariants}
              isRefining={isRefining}
              historyId={historyId}
              sseRequestBody={sseRequestBody}
              bestVariantIndex={bestVariantIndex}
              expertReasoning={autoModeInfo?.expertReasoning as string | null || null}
              onAcceptExpert={(idx) => selectImage(enhancedImages[idx], idx)}
              autoPilotSavings={autoPilotSavings}
              onGenerateRemaining={handleGenerateRemaining}
              isGeneratingRemaining={isGeneratingRemaining}
            />
          </div>
        )}

        {/* No variants message */}
        {!enhancing && enhancedImages.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <p className="text-sm">
              {language === 'fr'
                ? 'Aucune variante générée pour le moment.'
                : 'No variants generated yet.'}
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
        {language === 'fr'
          ? 'Aucune stratégie disponible pour le moment. Les stratégies seront affichées lors de la première amélioration.'
          : 'No strategies available yet. Strategies will be displayed during the first enhancement.'}
      </p>
    </div>
  );
});

CombisTab.displayName = 'CombisTab';
