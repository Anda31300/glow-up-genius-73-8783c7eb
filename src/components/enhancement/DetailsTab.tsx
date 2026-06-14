/**
 * v18.2: DetailsTab — Quantum-first layout
 * 16-criteria panel always visible when variant selected, no double-click required.
 */
import { memo, useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ScoreBreakdown, ScoreDelta } from "@/components/ScoreBreakdown";
import { QuantumScoringBadge } from "@/components/QuantumScoringBadge";
import { sanitizeAiText } from "@/lib/utils";
import { useEnhancement } from "@/contexts/EnhancementContext";
import type { EvaluationScores, TargetOutcome } from "@/types/enhancement";
import { SCORE_COLOR_THRESHOLDS, isStylisticTolerance, getWeakestScores, generateDiagnosis } from "@/lib/scoringConstants";
import { useLanguage } from "@/contexts/LanguageContext";
import { t_quantum } from "@/lib/translations";

const isValidScore = (score: number | undefined): score is number =>
  score !== undefined && score >= 0 && score <= 10 && isFinite(score);

const parseAdvice = (advice: string): string[] => {
  if (!advice) return [];
  const sanitized = sanitizeAiText(advice);
  let lines = sanitized.split('\n').map(l => l.trim()).filter(l => l);
  if (lines.some(l => /^\d+\.\s/.test(l))) return lines.map(l => l.replace(/^\d+\.\s*/, '').trim());
  if (lines.some(l => /^[-•]\s/.test(l))) return lines.map(l => l.replace(/^[-•]\s*/, '').trim());
  if (lines.length === 1 && lines[0].length > 150) {
    const sentences = lines[0]
      .split(/\.\s+(?=[A-ZÀÂÄÉÈÊËÏÎÔÖÙÛÜŸŒÆÇ])/)
      .map(s => s.trim()).filter(s => s.length > 10).map(s => s.endsWith('.') ? s : s + '.');
    if (sentences.length > 1) return sentences;
  }
  return lines.length > 0 ? lines : [sanitized];
};

// ─── Inline Quantum Panel ────────────────────────────────────────────────────
const QUANTUM_CATEGORIES = [
  { key: 'identity',   label: 'Identity',   icon: '👤' },
  { key: 'theme',      label: 'Theme',      icon: '🎨' },
  { key: 'aesthetics', label: 'Aesthetics', icon: '✨' },
  { key: 'technical',  label: 'Technical',  icon: '🔧' },
] as const;

type CatKey = typeof QUANTUM_CATEGORIES[number]['key'];

function scoreColor(v: number): string {
  if (v >= SCORE_COLOR_THRESHOLDS.green) return 'text-green-500';
  if (v >= SCORE_COLOR_THRESHOLDS.amber) return 'text-amber-500';
  return 'text-red-500';
}
function barColor(v: number): string {
  if (v >= SCORE_COLOR_THRESHOLDS.green) return 'bg-green-500';
  if (v >= SCORE_COLOR_THRESHOLDS.amber) return 'bg-amber-500';
  return 'bg-red-500';
}
function deltaColor(d: number): string {
  if (d > 0) return 'text-green-500';
  if (d < 0) return 'text-red-500';
  return 'text-muted-foreground';
}
// C4 — UI noise floor: sub-score deltas below this are display-only noise, shown as "≈"
const SCORING_NOISE_FLOOR = 0.4;

interface QuantumPanelProps {
  scores: EvaluationScores;
  origScores?: EvaluationScores | null;
  origFinalScore?: number;
  /** v16.5: Creative mode flag */
  isCreativeIntense?: boolean;
  /** v17: Source blur flag for confidence badge + amber banner */
  isBlurrySource?: boolean;
  /** v17: Refinement goal for client-side diagnosis display */
  refinementGoal?: string;
  /** v17: Render mode + intensity for stylistic tolerance */
  renderMode?: string;
  enhancementMode?: string;
  /** V29 QUANTUM LOCK FOCUS: targeted sub-score outcomes from BE SSE (primary + secondaries) */
  targetOutcomes?: TargetOutcome[];
}

// v17: Stylistic tolerance replaces the old CREATIVE_OBSOLETE_KEYS approach

// V29: status → icon + accent color mapping for targeted sub-criteria highlight
const TARGET_STATUS_ICON: Record<string, string> = { ACHIEVED: '🎯', IMPROVED: '✅', STABLE: '=', REGRESSED: '⚠️' };
const TARGET_STATUS_COLOR: Record<string, string> = {
  ACHIEVED: 'text-emerald-400',
  IMPROVED: 'text-sky-400',
  STABLE: 'text-muted-foreground',
  REGRESSED: 'text-rose-400',
};

const QuantumPanel = ({ scores, origScores, origFinalScore, isCreativeIntense = false, isBlurrySource = false, refinementGoal, renderMode, enhancementMode, targetOutcomes }: QuantumPanelProps) => {
  const { t, language } = useLanguage();
  const [showExpert, setShowExpert] = useState(true);
  const finalDelta = origFinalScore !== undefined ? scores.final_score - origFinalScore : null;

  // v17: Weaknesses summary (3 weakest sub-scores)
  const weakest = getWeakestScores(scores, 3);

  // v17: Identity confidence based on blur
  const identityConfidence = isBlurrySource ? 60 : 90;

  // v17: Client-side diagnosis
  const diagnosisText = refinementGoal ? generateDiagnosis(scores, refinementGoal) : '';

  // V29 QUANTUM LOCK FOCUS: Map sub-key → TargetOutcome for 🎯 badge highlight
  const targetedByKey = new Map<string, TargetOutcome>();
  if (targetOutcomes) for (const o of targetOutcomes) targetedByKey.set(o.key, o);

  return (
    <div className="space-y-4">
      {/* v17: Amber banner for blurry source */}
      {isBlurrySource && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/15 border border-amber-500/30">
          <span className="text-amber-500 text-xs">⚠</span>
          <span className="text-xs text-amber-400/90">{t('variant.blurryBanner')}</span>
        </div>
      )}

      {/* Header row: overall final score — always 16/16 (DNA Sovereignty) */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <QuantumScoringBadge isQuantum={true} />
          {/* v17: Confidence badge */}
          <span className="text-[10px] text-muted-foreground" title={t('variant.confidenceTooltip')}>
            🛡 ~{identityConfidence}%
          </span>
        </div>
        <div className="flex items-center gap-2">
          {origFinalScore !== undefined && (
            <span className="text-sm text-muted-foreground font-mono">{origFinalScore.toFixed(1)} →</span>
          )}
          <span className={`text-lg font-bold font-heading ${scoreColor(scores.final_score)}`}>
            {scores.final_score.toFixed(1)}<span className="text-xs text-muted-foreground">/10</span>
          </span>
          {finalDelta !== null && (
            <span className={`text-sm font-bold ${deltaColor(finalDelta)}`}>
              {finalDelta > 0 ? '+' : ''}{finalDelta.toFixed(1)}
            </span>
          )}
        </div>
      </div>

      {/* v17: Creative DNA tooltip */}
      {isCreativeIntense && (
        <div className="flex items-center gap-1.5 px-1">
          <span className="text-[10px] text-muted-foreground italic">{t('variant.creativeDnaTooltip')}</span>
        </div>
      )}

      {/* v17: Weaknesses summary */}
      {weakest.length > 0 && (
        <div className="flex items-center gap-1.5 px-1 flex-wrap">
          <span className="text-[10px] text-muted-foreground">{t('variant.weaknessesLabel')}</span>
          {weakest.map((w) => (
            <span key={w.key} className="text-[10px] px-1.5 py-0.5 rounded bg-muted/50 text-muted-foreground">
              {t_quantum(w.key, language)} <span className="font-mono font-bold">{w.value.toFixed(1)}</span>
            </span>
          ))}
        </div>
      )}

      {/* v17: Refinement diagnosis */}
      {diagnosisText && (
        <div className="flex items-center gap-1.5 px-1">
          <span className="text-[10px] text-primary/80">🔧 {diagnosisText}</span>
        </div>
      )}

      {/* v18: Simple/Expert toggle */}
      <button
        onClick={() => setShowExpert(!showExpert)}
        className="flex items-center gap-1.5 px-2 py-1 text-[10px] text-primary/70 hover:text-primary transition-colors rounded-lg hover:bg-primary/5"
      >
        <span>{showExpert ? '▴' : '▾'}</span>
        <span>{showExpert
          ? (language === 'fr' ? 'Vue simple' : 'Simple view')
          : (language === 'fr' ? 'Détails experts' : 'Expert details')
        }</span>
        <span className="text-muted-foreground">({showExpert ? '4' : '16'})</span>
      </button>

      {/* 4 categories */}
      {QUANTUM_CATEGORIES.map(({ key, label, icon }) => {
        const cat = scores[key as CatKey];
        const origCat = origScores?.[key as CatKey];
        const catDelta = origCat ? cat.score - origCat.score : null;

        return (
          <div
            key={key}
            className="rounded-xl border border-primary/15 bg-card/60 backdrop-blur-sm p-3 sm:p-4 space-y-2"
          >
            {/* Category header */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <span>{icon}</span>
                <span className="uppercase tracking-wide">{label}</span>
              </span>
              <div className="flex items-center gap-1.5">
                {origCat && (
                  <span className="text-[11px] text-muted-foreground font-mono">{origCat.score.toFixed(1)} →</span>
                )}
                <span className={`text-sm font-bold ${scoreColor(cat.score)}`}>{cat.score.toFixed(1)}</span>
                {catDelta !== null && (
                  <span className={`text-[11px] font-bold px-1 py-0.5 rounded-full ${
                    catDelta > 0 ? 'bg-green-500/15 text-green-500' :
                    catDelta < 0 ? 'bg-red-500/15 text-red-500' :
                    'text-muted-foreground'
                  }`}>
                    {catDelta > 0 ? '+' : ''}{catDelta.toFixed(1)}
                  </span>
                )}
              </div>
            </div>

            {/* Category progress bar */}
            <div className="h-1.5 bg-muted/40 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${barColor(cat.score)}`}
                style={{ width: `${Math.min(100, (cat.score / 10) * 100)}%` }}
              />
            </div>

            {/* 4 sub-criteria — visible only in Expert mode */}
            {showExpert && (
            <div className="space-y-1.5 pt-1">
              {Object.entries(cat.subScores as Record<string, number>).map(([subKey, subVal]) => {
                const v = typeof subVal === 'number' ? subVal : 0;
                const origV = origCat ? (origCat.subScores as Record<string, number>)[subKey] : undefined;
                const delta = origV !== undefined ? v - origV : null;
                // v17: Stylistic tolerance for skin_tone/skin_texture in Creative
                const isTolerant = isStylisticTolerance(subKey, v, renderMode, enhancementMode);
                // V29: target outcome (if this sub-key was a refinement target)
                const outcome = targetedByKey.get(subKey);
                const targetIcon = outcome ? (TARGET_STATUS_ICON[outcome.status] ?? '🎯') : '';
                const targetLabelClass = outcome ? (TARGET_STATUS_COLOR[outcome.status] ?? '') : '';

                return (
                  // v18.13 E8: mobile-first — label above bar on narrow screens
                  <div key={subKey} className={`flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2 ${outcome ? 'ring-1 ring-primary/20 rounded px-1.5 py-0.5 bg-primary/5' : ''}`}>
                    <span className={`text-[10px] capitalize sm:w-24 sm:shrink-0 ${outcome ? `${targetLabelClass} font-semibold` : 'text-muted-foreground'}`}>
                      {isTolerant ? '🎨 ' : ''}{outcome ? `${targetIcon} ` : ''}{subKey.replace(/_/g, ' ')}
                    </span>
                    <div className="flex items-center gap-2 flex-1">
                      <div className="flex-1 h-1.5 bg-muted/30 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${isTolerant ? 'bg-blue-400' : barColor(v)}`}
                          style={{ width: `${Math.min(100, (v / 10) * 100)}%` }}
                        />
                      </div>
                      <span className={`text-[10px] font-bold w-7 text-right shrink-0 ${isTolerant ? 'text-blue-400' : scoreColor(v)}`}>
                        {v.toFixed(1)}
                      </span>
                      {delta !== null ? (
                        Math.abs(delta) >= SCORING_NOISE_FLOOR ? (
                          <span className={`text-[10px] font-semibold w-8 text-right shrink-0 ${deltaColor(delta)}`}>
                            {delta > 0 ? '+' : ''}{delta.toFixed(1)}
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold w-8 text-right shrink-0 text-muted-foreground">
                            ≈
                          </span>
                        )
                      ) : (
                        <span className="w-8 shrink-0" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ─── DetailsTab ──────────────────────────────────────────────────────────────
export const DetailsTab = memo(() => {
  const {
    t, iterationCount,
    originalTheme, originalTechnical, originalAesthetic, originalPreservation, originalScore,
    currentTheme, currentTechnical, currentAesthetic, currentPreservation,
    previousTheme, previousTechnical, previousAesthetic, previousPreservation,
    contextWeights, initialExplanation, advice, currentAdvice,
    initialQuantumScores, enhancedImages, selectedImage, currentScore,
    renderMode, enhancementMode, lastRefinementResult, sourceMode,
  } = useEnhancement();
  const { language } = useLanguage();

  const isCharacterMode = sourceMode === 'character';

  const selectedVariantData = enhancedImages.find(img => img.url === selectedImage);
  const selectedVariantQuantum = selectedVariantData?.scores?.quantum ?? null;
  const variantFinalScore = selectedVariantData?.scores?.final_score ?? currentScore;
  // v18.12 P1-3: Expertise Appliquée — technician method directives
  const technicalDirectives = selectedVariantData?.strategy?.technicalDirectives ?? null;
  const strategyName = selectedVariantData?.strategy?.name ?? null;

  // Determine whether to show quantum panel for the variant
  const showVariantQuantum = iterationCount > 0 && !!selectedVariantQuantum;

  // v16.2: For refined variants, use parent variant's quantum as delta baseline
  const isRefinedVariant = !!selectedVariantData?.isRefinement;
  const parentIdx = selectedVariantData?.refinedFrom;
  const parentVariant = isRefinedVariant && parentIdx !== undefined
    ? enhancedImages[parentIdx] : null;
  const parentQuantum = parentVariant?.scores?.quantum ?? null;
  const baselineQuantum = parentQuantum || initialQuantumScores;
  const baselineFinalScore = parentQuantum
    ? (parentVariant?.scores?.final_score ?? originalScore)
    : originalScore;

  return (
    <div className="space-y-4">

      {/* ═══════════════════════════════════════════════════════
          🔬 QUANTUM PANEL — always visible when variant selected
          ═══════════════════════════════════════════════════════ */}
      {showVariantQuantum ? (
        <div className="space-y-3">
          {/* P0.5 — Character mode baseline banner */}
          {isCharacterMode && (
            <div className="flex items-center gap-2 rounded-md border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-primary">
              <span>📊</span>
              <span>{t('details.characterBaselineBanner')}</span>
            </div>
          )}
          {/* Section header */}
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-foreground">
              {t('details.variantAnalysis')}
            </h4>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>{t('beforeAfter.before')} {baselineFinalScore.toFixed(1)}</span>
              <span className="text-primary">→</span>
              <span className="font-bold text-primary">{variantFinalScore.toFixed(1)}</span>
            </div>
          </div>

          <QuantumPanel
            scores={selectedVariantQuantum!}
            origScores={baselineQuantum}
            origFinalScore={baselineFinalScore}
            isCreativeIntense={renderMode === 'creative' && enhancementMode === 'intense'}
            isBlurrySource={selectedVariantData?.isBlurrySource}
            refinementGoal={lastRefinementResult?.goal}
            renderMode={renderMode}
            enhancementMode={enhancementMode}
            targetOutcomes={selectedVariantData?.scores?.target_outcomes}
          />

          {/* v22.0: Identity stabilized badge */}
          {selectedVariantData?.identityStabilized && (
            <div className="flex items-center gap-2 px-3 py-2 mt-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30">
              <span className="text-emerald-500 text-xs">🛡️</span>
              <span className="text-xs text-emerald-400/90">{t('variant.identityStabilized')}</span>
            </div>
          )}

          {/* Fix C: Comparative refinement signal — parent→refined delta, additive, does not replace final_score or improvement_delta */}
          {isRefinedVariant && (() => {
            const cs = selectedVariantData?.scores?.comparative_score;
            if (!cs || cs.compared_against !== 'parent_variant' || cs.confidence === 'low' || cs.comparative_delta === 0) return null;
            return (
              <div className="flex items-center gap-2 px-3 py-2 mt-2 rounded-lg bg-violet-500/10 border border-violet-400/20">
                <span className="text-violet-400 text-xs">📈</span>
                <span className="text-xs text-violet-300 font-semibold">
                  {language === 'fr' ? 'Impact refinement' : 'Refinement impact'} : {cs.comparative_delta > 0 ? '+' : ''}{cs.comparative_delta.toFixed(1)}
                </span>
              </div>
            );
          })()}

          {/* v21: Quantum Directive — show AI targeting rationale under Expert toggle */}
          {selectedVariantData?.quantumDirective && (
            <details className="mt-3 text-xs">
              <summary className="cursor-pointer text-muted-foreground hover:text-foreground transition-colors font-medium">
                🧠 {language === 'fr' ? 'Directive IA appliquée' : 'AI Directive Applied'}
              </summary>
              <p className="mt-2 p-3 bg-muted/30 rounded-lg text-muted-foreground leading-relaxed whitespace-pre-line">
                {selectedVariantData.quantumDirective}
              </p>
            </details>
          )}
        </div>

      ) : iterationCount === 0 ? (
        /* ══ No variant yet: show original score ring ══ */
        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase">
            {t('details.originalScores')}
          </h4>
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

      ) : (
        /* ══ Variant generated but no quantum (legacy): show 4-factor deltas ══ */
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase">
            {t('scores.evolution')}
          </h4>
          <ScoreDelta label={t('scores.theme')}
            before={iterationCount === 1 ? (originalTheme ?? originalScore) : (previousTheme ?? currentTheme ?? originalScore)}
            after={currentTheme ?? originalScore} />
          <ScoreDelta label={t('scores.technical')}
            before={iterationCount === 1 ? (originalTechnical ?? originalScore) : (previousTechnical ?? currentTechnical ?? originalScore)}
            after={currentTechnical ?? originalScore} />
          <ScoreDelta label={t('scores.aesthetic')}
            before={iterationCount === 1 ? (originalAesthetic ?? originalScore) : (previousAesthetic ?? currentAesthetic ?? originalScore)}
            after={currentAesthetic ?? originalScore} />
          <ScoreDelta label={t('scores.preservation')}
            before={iterationCount === 1 ? (originalPreservation ?? originalScore) : (previousPreservation ?? currentPreservation ?? originalScore)}
            after={currentPreservation ?? originalScore} />
        </div>
      )}

      {/* ═══════════════════════════════════════════════════
          🔬 v18.12 Expertise Appliquée — visible when variant selected in faithful mode
          ═══════════════════════════════════════════════════ */}
      {iterationCount > 0 && technicalDirectives && (
        <div className="space-y-1.5 rounded-lg border border-border/50 bg-muted/20 p-3">
          <h5 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            🔬 Expertise appliquée
          </h5>
          {strategyName && (
            <p className="text-xs font-semibold text-primary">{strategyName}</p>
          )}
          <div className="text-xs text-muted-foreground space-y-0.5">
            {technicalDirectives.split('\n').filter(l => l.trim()).map((line, i) => (
              <p key={i} className="leading-relaxed">{line.trim()}</p>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════
          📋 Accordion: initial explanation + advice
          ═══════════════════════════════════════════════════ */}
      <Accordion type="multiple" defaultValue={iterationCount === 0 ? ['initial'] : []}>
        {(initialExplanation || advice) && (
          <AccordionItem value="initial">
            <AccordionTrigger className="text-sm font-semibold">
              📋 {t('details.initialAnalysis')}
            </AccordionTrigger>
            <AccordionContent className="space-y-4 pt-2">
              {initialExplanation && (
                <div className="space-y-1.5">
                  <h5 className="text-xs font-semibold text-muted-foreground uppercase">
                    {t('details.diagnosis')}
                  </h5>
                  <div className="text-sm text-muted-foreground space-y-1">
                    {initialExplanation.split('\n').filter(l => l.trim()).map((line, idx) => (
                      <p key={idx} className="leading-relaxed">
                        {line.trim().startsWith('-') || line.trim().startsWith('•')
                          ? `• ${line.trim().replace(/^[-•]\s*/, '')}`
                          : line.trim()}
                      </p>
                    ))}
                  </div>
                </div>
              )}
              {advice && (
                <div className="space-y-1.5">
                  <h5 className="text-xs font-semibold text-muted-foreground uppercase">
                    {t('details.improvementAdvice')}
                  </h5>
                  <div className="text-sm space-y-1">
                    {advice.split('\n').filter(l => l.trim()).map((line, idx) => (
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
        )}

        {currentAdvice && currentAdvice !== advice && (
          <AccordionItem value="advice">
            <AccordionTrigger className="text-sm font-semibold">
              {t('details.advicesForPhoto')}
            </AccordionTrigger>
            <AccordionContent>
              <ScrollArea className="max-h-[40vh] overflow-y-auto pr-4">
                <div className="text-sm space-y-1">
                  {parseAdvice(currentAdvice).map((item, idx) => (
                    <div key={idx} className="flex gap-2 leading-relaxed">
                      <span className="text-primary font-semibold shrink-0">{idx + 1}.</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </AccordionContent>
          </AccordionItem>
        )}
      </Accordion>
    </div>
  );
});

DetailsTab.displayName = 'DetailsTab';
