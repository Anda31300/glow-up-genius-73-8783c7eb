import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { VariantCarousel } from "@/components/VariantCarousel";
import { ZoneVisualization } from "@/components/ZoneVisualization";

interface VariantImage {
  url: string;
  model?: string;
  [key: string]: unknown;
}

interface OverviewTabProps {
  language: string;
  t: (key: string) => string;
  iterationCount: number;
  MAX_ITERATIONS: number;
  currentScore: number;
  originalScore: number;
  originalImageUrl: string;
  selectedImage: string | null;
  enhancedImages: VariantImage[];
  variantScores: Map<number, Record<string, unknown>>;
  enhancing: boolean;
  analyzing: boolean;
  scoresReady: boolean;
  canContinue: boolean;
  newVariantsHighlight: boolean;
  currentStrategies: Record<string, unknown>[];
  currentIterationFocus: Record<string, unknown>[] | null;
  enhancementMode: string | null;
  currentTheme?: number;
  currentTechnical?: number;
  currentAesthetic?: number;
  currentPreservation?: number;
  refinedVariants: Set<number>;
  isRefining: boolean;
  onGenerateEnhancements: () => void;
  onValidateImage: () => void;
  onSelectImage: (image: VariantImage, variantIndex: number) => void;
  onRefine: (variantIndex: number) => void;
  // Phase 7: Nexus Oracle
  historyId?: string;
  sseRequestBody?: Record<string, unknown>;
  // 🏆 v14.2: Expert's Choice
  bestVariantIndex?: number | null;
}

export const OverviewTab = ({
  language,
  t,
  iterationCount,
  MAX_ITERATIONS,
  currentScore,
  originalScore,
  originalImageUrl,
  selectedImage,
  enhancedImages,
  variantScores,
  enhancing,
  analyzing,
  scoresReady,
  canContinue,
  newVariantsHighlight,
  currentStrategies,
  currentIterationFocus,
  enhancementMode,
  currentTheme,
  currentTechnical,
  currentAesthetic,
  currentPreservation,
  refinedVariants,
  isRefining,
  onGenerateEnhancements,
  onValidateImage,
  onSelectImage,
  onRefine,
  historyId,
  sseRequestBody,
  bestVariantIndex,
}: OverviewTabProps) => {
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

      {/* Selected image */}
      <div>
        <h4 className="text-sm font-semibold mb-2 text-center">
          {iterationCount === 0 ? t('upload.result.originalImage') : t('enhancement.selectedImage')}
        </h4>
        <img
          src={iterationCount === 0 ? originalImageUrl : selectedImage}
          alt="Selected"
          className="w-full rounded-lg border-2 border-primary"
        />
      </div>

      {/* New variants (iteration 2+) */}
      {iterationCount > 0 && scoresReady && enhancedImages.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-center">
            🎨 {enhancedImages.length} nouvelles variantes
          </h4>
          <VariantCarousel
            variants={enhancedImages}
            variantScores={variantScores}
            currentScore={currentScore}
            onSelect={(idx) => onSelectImage(enhancedImages[idx], idx)}
            isAnalyzing={analyzing}
            highlight={newVariantsHighlight}
            strategies={currentStrategies}
            originalImageUrl={originalImageUrl}
            onRefine={onRefine}
            refinedVariants={refinedVariants}
            isRefining={isRefining}
            historyId={historyId}
            sseRequestBody={sseRequestBody}
            bestVariantIndex={bestVariantIndex}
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
          {enhancedImages.length > 0 && !selectedImage && (
            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <p className="text-sm text-yellow-800 dark:text-yellow-200 text-center">
                {language === 'fr'
                  ? '⚠️ Veuillez sélectionner une variante dans l\'onglet "🪄 4 Variantes" pour continuer'
                  : '⚠️ Please select a variant in the "🪄 4 Variants" tab to continue'}
              </p>
            </div>
          )}
          <Button
            onClick={onGenerateEnhancements}
            disabled={enhancing || (enhancedImages.length > 0 && !selectedImage)}
            className="w-full gradient-hero text-white"
            title={
              enhancedImages.length > 0 && !selectedImage
                ? (language === 'fr'
                  ? 'Veuillez sélectionner une variante pour continuer'
                  : 'Please select a variant to continue')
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
        onClick={onValidateImage}
        variant="outline"
        className="w-full"
      >
        {t('enhancement.validateButton')}
      </Button>
    </>
  );
};
