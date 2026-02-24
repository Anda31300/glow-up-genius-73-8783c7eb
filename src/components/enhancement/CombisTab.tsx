import { VariantCarousel } from "@/components/VariantCarousel";
import { IterationProgressFlow } from "@/components/IterationProgressFlow";

interface VariantImage {
  url: string;
  model?: string;
  [key: string]: unknown;
}

interface CombisTabProps {
  language: string;
  t: (key: string) => string;
  iterationCount: number;
  enhancing: boolean;
  enhancedImages: VariantImage[];
  variantScores: Map<number, Record<string, unknown>>;
  currentScore: number;
  generationMessage: string;
  generationProgress: { current: number; total: number } | null;
  newVariantsHighlight: boolean;
  currentStrategies: Record<string, unknown>[];
  originalImageUrl: string;
  analyzing: boolean;
  onSelectImage: (image: VariantImage, variantIndex: number) => void;
  onRefine: (variantIndex: number) => void;
  refinedVariants: Set<number>;
  isRefining: boolean;
  MAX_ITERATIONS: number;
  selectedImage: string | null;
  originalScore: number;
  enhancementMode: string | null;
  // Phase 7: Nexus Oracle
  historyId?: string;
  sseRequestBody?: Record<string, unknown>;
  // 🏆 v14.2: Expert's Choice
  bestVariantIndex?: number | null;
}

export const CombisTab = ({
  language,
  t,
  iterationCount,
  enhancing,
  enhancedImages,
  variantScores,
  currentScore,
  generationMessage,
  generationProgress,
  newVariantsHighlight,
  currentStrategies,
  originalImageUrl,
  analyzing,
  onSelectImage,
  onRefine,
  refinedVariants,
  isRefining,
  MAX_ITERATIONS,
  selectedImage,
  originalScore,
  enhancementMode,
  historyId,
  sseRequestBody,
  bestVariantIndex,
}: CombisTabProps) => {
  if (iterationCount === 0) {
    return (
      <div className="space-y-4">
        {/* Generation progress indicator */}
        {enhancing && enhancedImages.length < 4 && (
          <div className="text-center py-6 space-y-4 animate-pulse">
            <div className="flex justify-center">
              <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
            <div className="space-y-2">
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
              {enhancedImages.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  {language === 'fr'
                    ? `${enhancedImages.length} variante(s) déjà générée(s)`
                    : `${enhancedImages.length} variant(s) already generated`}
                </p>
              )}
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
};
