/**
 * v15.4 V3.2: OverviewTab — now consumes EnhancementContext instead of 30+ props.
 * A10: React.memo for performance
 */
import { memo } from "react";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { VariantCarousel } from "@/components/VariantCarousel";
import { ZoneVisualization } from "@/components/ZoneVisualization";
import { useEnhancement } from "@/contexts/EnhancementContext";
import ReferralShare from "@/components/ReferralShare";

export const OverviewTab = memo(() => {
  const {
    t, iterationCount, MAX_ITERATIONS, currentScore, originalScore,
    originalImageUrl, selectedImage, enhancedImages, variantScores,
    enhancing, analyzing, scoresReady, canContinue, newVariantsHighlight,
    currentStrategies, currentIterationFocus, enhancementMode,
    currentTheme, currentTechnical, currentAesthetic, currentPreservation,
    refinedVariants, isRefining, lastRefinementResult,
    generateEnhancements, validateImage, selectImage, handleRefine,
    historyId, sseRequestBody, bestVariantIndex, autoModeInfo,
    initialQuantumScores, sourceMode, handleRetryVariant,
  } = useEnhancement();

  // V32.10 — in Character mode, the "original" is the character's reference photo,
  // which must NEVER appear in the variant generation UI. Pass null instead so
  // BeforeAfterSlider and the iteration-0 preview render only the variant.
  const displayOriginalUrl = sourceMode === 'character' ? null : originalImageUrl;
  const showOriginalPreview = sourceMode !== 'character';

  return (
    <>
      {/* Counters */}
      <div className="flex justify-between items-center bg-muted/50 p-3 rounded-lg">
        <div>
          <p className="text-xs text-muted-foreground">{t('enhancement.iteration')}</p>
          <p className="text-xl font-bold">{iterationCount}/{MAX_ITERATIONS}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">{t('upload.result.score')}</p>
          <p className="text-xl font-bold text-primary">{currentScore.toFixed(1)}/10</p>
        </div>
      </div>

      {/* Selected image — show if variant selected, or original preview if explicitly requested. */}
      {(!!selectedImage || showOriginalPreview) && (
        <div>
          <h4 className="text-sm font-semibold mb-2 text-center">
            {selectedImage ? t('enhancement.selectedImage') : t('upload.result.originalImage')}
          </h4>
          <div className="flex justify-center">
            <img
              src={selectedImage || originalImageUrl}
              alt="Selected"
              className="block w-auto h-auto max-w-[360px] sm:max-w-[480px] md:max-w-[560px] lg:max-w-[640px] xl:max-w-[720px] max-h-[42dvh] sm:max-h-[48dvh] md:max-h-[54dvh] lg:max-h-[58dvh] xl:max-h-[62dvh] rounded-lg border-2 border-primary"
            />
          </div>
        </div>
      )}

      {/* New variants (iteration 2+) */}
      {iterationCount > 0 && scoresReady && enhancedImages.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-center">
            🎨 {t('overview.newVariants').replace('{count}', String(enhancedImages.length))}
          </h4>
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
            initialQuantumScores={initialQuantumScores}
            onRetryVariant={handleRetryVariant}
          />
        </div>
      )}

      {/* ZoneVisualization */}
      {iterationCount > 0 && (
        <ZoneVisualization
          currentScore={currentScore}
          originalScore={originalScore}
          currentTheme={currentTheme}
          currentTechnical={currentTechnical}
          currentAesthetic={currentAesthetic}
          currentPreservation={currentPreservation}
          goals={currentIterationFocus || []}
          enhancementMode={enhancementMode}
        />
      )}

      {/* Action buttons */}
      {canContinue && (
        <div className="space-y-2">
          {enhancedImages.length > 0 && !selectedImage && !enhancing && (
            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <p className="text-sm text-yellow-800 dark:text-yellow-200 text-center">
                ⚠️ {t('overview.selectVariantWarning').replace('{count}', String(enhancedImages.length))}
              </p>
            </div>
          )}
          <Button
            onClick={() => generateEnhancements()}
            disabled={enhancing || (enhancedImages.length > 0 && !selectedImage)}
            className="w-full gradient-hero text-white"
            title={
              enhancedImages.length > 0 && !selectedImage
                ? t('overview.selectVariantTitle')
                : ''
            }
          >
            {enhancing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                {t('enhancement.generating')}
              </>
            ) : (
              `${t('enhancement.continueButton')} (${iterationCount}/${MAX_ITERATIONS})`
            )}
          </Button>
        </div>
      )}

      <Button
        onClick={validateImage}
        variant="outline"
        className="w-full"
      >
        {t('enhancement.validateButton')}
      </Button>

      {/* P2-3: Referral share — shown when user has a selected image (result ready) */}
      {selectedImage && !enhancing && (
        <ReferralShare compact />
      )}
    </>
  );
});

OverviewTab.displayName = 'OverviewTab';
