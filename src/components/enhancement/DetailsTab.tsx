/**
 * v15.4 V3.2: DetailsTab — now consumes EnhancementContext instead of 20+ props.
 * A10: React.memo for performance
 */
import { memo } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ScoreBreakdown, ScoreDelta } from "@/components/ScoreBreakdown";
import { sanitizeAiText } from "@/lib/utils";
import { useEnhancement } from "@/contexts/EnhancementContext";

const isValidScore = (score: number | undefined): score is number =>
  score !== undefined && score >= 0 && score <= 10 && isFinite(score);

const parseAdvice = (advice: string): string[] => {
  if (!advice) return [];

  const sanitized = sanitizeAiText(advice);
  let lines = sanitized.split('\n').map(l => l.trim()).filter(l => l);

  if (lines.some(l => /^\d+\.\s/.test(l))) {
    return lines.map(l => l.replace(/^\d+\.\s*/, '').trim());
  }

  if (lines.some(l => /^[-•]\s/.test(l))) {
    return lines.map(l => l.replace(/^[-•]\s*/, '').trim());
  }

  if (lines.length === 1 && lines[0].length > 150) {
    const sentences = lines[0]
      .split(/\.\s+(?=[A-ZÀÂÄÉÈÊËÏÎÔÖÙÛÜŸŒÆÇ])/)
      .map(s => s.trim())
      .filter(s => s.length > 10)
      .map(s => s.endsWith('.') ? s : s + '.');

    if (sentences.length > 1) {
      return sentences;
    }
  }

  return lines.length > 0 ? lines : [sanitized];
};

export const DetailsTab = memo(() => {
  const {
    t, iterationCount,
    originalTheme, originalTechnical, originalAesthetic, originalPreservation, originalScore,
    currentTheme, currentTechnical, currentAesthetic, currentPreservation,
    previousTheme, previousTechnical, previousAesthetic, previousPreservation,
    contextWeights, initialExplanation, advice, currentAdvice,
    initialQuantumScores, enhancedImages, selectedImage, currentScore,
  } = useEnhancement();

  // 🔬 v18.0: Quantum scores for the currently selected variant
  const selectedVariantData = enhancedImages.find(img => img.url === selectedImage);
  const selectedVariantQuantum = selectedVariantData?.scores?.quantum ?? null;

  return (
    <Accordion type="single" collapsible defaultValue={iterationCount === 0 ? "initial" : "scores"}>
      {/* Initial Analysis Summary */}
      <AccordionItem value="initial">
        <AccordionTrigger className="text-sm font-semibold">
          📋 {t('details.initialAnalysis')}
        </AccordionTrigger>
        <AccordionContent className="space-y-4 pt-3">
          {/* Original Scores */}
          <div className="space-y-2">
            <h5 className="text-xs font-semibold text-muted-foreground uppercase">
              {t('details.originalScores')}
            </h5>
            <ScoreBreakdown
              themeScore={isValidScore(originalTheme) ? originalTheme : undefined}
              technicalScore={isValidScore(originalTechnical) ? originalTechnical : undefined}
              aestheticScore={isValidScore(originalAesthetic) ? originalAesthetic : undefined}
              preservationScore={isValidScore(originalPreservation) ? originalPreservation : undefined}
              finalScore={originalScore}
              showLegacyScore={
                !isValidScore(originalTheme) ||
                !isValidScore(originalTechnical) ||
                !isValidScore(originalAesthetic) ||
                !isValidScore(originalPreservation)
              }
              contextWeights={contextWeights}
              quantumScores={initialQuantumScores}
            />
          </div>

          {/* Initial Explanation */}
          {initialExplanation && (
            <div className="space-y-2">
              <h5 className="text-xs font-semibold text-muted-foreground uppercase">
                {t('details.diagnosis')}
              </h5>
              <div className="text-sm text-muted-foreground space-y-1">
                {initialExplanation.split('\n').filter(line => line.trim()).map((line, idx) => (
                  <p key={idx} className="leading-relaxed">
                    {line.trim().startsWith('-') || line.trim().startsWith('•')
                      ? `• ${line.trim().replace(/^[-•]\s*/, '')}`
                      : line.trim()
                    }
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Initial Advice */}
          {advice && (
            <div className="space-y-2">
              <h5 className="text-xs font-semibold text-muted-foreground uppercase">
                {t('details.improvementAdvice')}
              </h5>
              <div className="text-sm space-y-1">
                {advice.split('\n').filter(line => line.trim()).map((line, idx) => (
                  <div key={idx} className="flex gap-2 leading-relaxed">
                    <span className="text-primary font-semibold shrink-0">•</span>
                    <span>{line.trim().replace(/^[-•]\s*/, '')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </AccordionContent>
      </AccordionItem>

      {/* Score Evolution */}
      {iterationCount > 0 && (
        <AccordionItem value="scores">
          <AccordionTrigger className="text-sm font-semibold">
            📊 {t('scores.evolution')}
          </AccordionTrigger>
          <AccordionContent className="space-y-3 pt-3">
            <ScoreDelta
              label={t('scores.theme')}
              before={iterationCount === 1 ? (originalTheme ?? originalScore) : (previousTheme ?? currentTheme ?? originalScore)}
              after={currentTheme ?? originalScore}
            />
            <ScoreDelta
              label={t('scores.technical')}
              before={iterationCount === 1 ? (originalTechnical ?? originalScore) : (previousTechnical ?? currentTechnical ?? originalScore)}
              after={currentTechnical ?? originalScore}
            />
            <ScoreDelta
              label={t('scores.aesthetic')}
              before={iterationCount === 1 ? (originalAesthetic ?? originalScore) : (previousAesthetic ?? currentAesthetic ?? originalScore)}
              after={currentAesthetic ?? originalScore}
            />
            <ScoreDelta
              label={t('scores.preservation')}
              before={iterationCount === 1 ? (originalPreservation ?? originalScore) : (previousPreservation ?? currentPreservation ?? originalScore)}
              after={currentPreservation ?? originalScore}
            />

            {/* 🔬 v18.1: Quantum breakdown — side-by-side original vs variant */}
            {selectedVariantQuantum && (
              <div className="pt-2">
                <h5 className="text-xs font-semibold text-muted-foreground uppercase mb-3">
                  {t('details.variantAnalysis')}
                </h5>
                {initialQuantumScores ? (
                  // Side-by-side layout when both scores are available
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase text-center mb-2">
                        {t('beforeAfter.before')} — {originalScore.toFixed(1)}/10
                      </p>
                      <ScoreBreakdown
                        themeScore={originalTheme}
                        technicalScore={originalTechnical}
                        aestheticScore={originalAesthetic}
                        preservationScore={originalPreservation}
                        finalScore={originalScore}
                        contextWeights={contextWeights}
                        quantumScores={initialQuantumScores}
                      />
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-primary uppercase text-center mb-2">
                        {t('beforeAfter.after')} — {(selectedVariantData?.scores?.final_score ?? currentScore).toFixed(1)}/10
                      </p>
                      <ScoreBreakdown
                        themeScore={selectedVariantData?.scores?.theme_relevance}
                        technicalScore={selectedVariantData?.scores?.technical_quality}
                        aestheticScore={selectedVariantData?.scores?.aesthetic_appeal}
                        preservationScore={selectedVariantData?.scores?.identity_preservation}
                        finalScore={selectedVariantData?.scores?.final_score ?? currentScore}
                        contextWeights={contextWeights}
                        quantumScores={selectedVariantQuantum}
                      />
                    </div>
                  </div>
                ) : (
                  // Variant only
                  <ScoreBreakdown
                    themeScore={selectedVariantData?.scores?.theme_relevance}
                    technicalScore={selectedVariantData?.scores?.technical_quality}
                    aestheticScore={selectedVariantData?.scores?.aesthetic_appeal}
                    preservationScore={selectedVariantData?.scores?.identity_preservation}
                    finalScore={selectedVariantData?.scores?.final_score ?? currentScore}
                    contextWeights={contextWeights}
                    quantumScores={selectedVariantQuantum}
                  />
                )}
              </div>
            )}
          </AccordionContent>
        </AccordionItem>
      )}

      {/* Current Advice */}
      {currentAdvice && (
        <AccordionItem value="advice">
          <AccordionTrigger className="text-sm font-semibold">
            💡 {t('enhancement.nextAdviceTitle')}
          </AccordionTrigger>
          <AccordionContent>
            <ScrollArea className="max-h-[50vh] overflow-y-auto pr-4">
              <div className="text-sm space-y-1">
                {(() => {
                  const adviceItems = parseAdvice(currentAdvice);

                  if (adviceItems.length === 0) {
                    return (
                      <div className="text-sm text-muted-foreground italic whitespace-pre-line">
                        {currentAdvice}
                      </div>
                    );
                  }

                  return adviceItems.map((item, idx) => (
                    <div key={idx} className="flex gap-2 leading-relaxed">
                      <span className="text-primary font-semibold shrink-0">{idx + 1}.</span>
                      <span>{item}</span>
                    </div>
                  ));
                })()}
              </div>
            </ScrollArea>
          </AccordionContent>
        </AccordionItem>
      )}
    </Accordion>
  );
});

DetailsTab.displayName = 'DetailsTab';
