import { useState, useEffect, memo } from "react";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { ImageViewer } from "@/components/ImageViewer";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { useLanguage } from "@/contexts/LanguageContext";
import { StrategyDetailView } from "@/components/StrategyDetailView";
import { BarChart3, User, Palette, Sparkles, Settings2, Wand2, Shield, Copy } from "lucide-react";
import { FeedbackDialog } from "@/components/FeedbackDialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Progress } from "@/components/ui/progress";
import { AutoPilotBanner, type AutoPilotSavingsData } from "@/components/AutoPilotBanner";
import type { EvaluationScores } from "@/types/enhancement";
import { t_quantum, t_refinementGoal } from "@/lib/translations";
import { QuantumScoringBadge } from "@/components/QuantumScoringBadge";

interface VariantScoreData {
  final_score?: number;
  score?: number;
  is_fallback_score?: boolean;
  fallback_reason?: string;
  identity_preservation?: number;
  aesthetic_appeal?: number;
  technical_quality?: number;
  theme_relevance?: number;
  quantum?: EvaluationScores;
  isQuantum?: boolean;
  [key: string]: unknown;
}

interface VariantData {
  url: string;
  model?: string;
  scores?: VariantScoreData;
  upscaled?: boolean;
  characterLockActive?: boolean;
  seed?: number;
  coherentPromptPreview?: string;
  strategy?: {
    name?: string;
    description?: string;
    technical_focus?: string[];
    weightDistribution?: Record<string, number>;
  };
}

interface VariantCarouselProps {
  variants: VariantData[];
  variantScores?: Map<number, VariantScoreData>;
  currentScore: number;
  onSelect: (index: number) => void;
  isAnalyzing?: boolean;
  highlight?: boolean;
  strategies?: Array<{
    strategyIndex: number;
    name: string;
    approach: string;
    aspects: string[];
  }>;
  originalImageUrl?: string; // v8.0.14: For Before/After comparison
  // 🔬 v12.9.4: Atomic Refinement support
  onRefine?: (index: number) => void;
  refinedVariants?: Record<number, number>;
  isRefining?: boolean;
  lastRefinementResult?: { goal: string; diagnosis: string; success: boolean } | null;
  // Phase 7: Nexus Oracle — Feedback & Suggestions
  historyId?: string;
  sseRequestBody?: Record<string, unknown>;
  // 🏆 v14.2: Expert's Choice — backend-selected best variant
  bestVariantIndex?: number | null;
  // v14.7: Dynamic expertise reasoning for Expert's Choice
  expertReasoning?: string | null;
  // v14.5 C.3: Accept Expert's Choice callback
  onAcceptExpert?: (index: number) => void;
  // 🤖 v14.7: Auto-Pilot v2 savings banner
  autoPilotSavings?: AutoPilotSavingsData | null;
  onGenerateRemaining?: () => void;
  isGeneratingRemaining?: boolean;
  language?: string;
  // 🔬 v18.1: Original quantum scores for delta comparison original → variant
  initialQuantumScores?: EvaluationScores | null;
}

export const VariantCarousel = memo(({
  variants,
  variantScores,
  currentScore,
  onSelect,
  isAnalyzing = false,
  highlight = false,
  strategies,
  originalImageUrl,
  // 🔬 v12.9.4: Atomic Refinement
  onRefine,
  refinedVariants = {},
  isRefining = false,
  lastRefinementResult,
  // Phase 7: Nexus Oracle
  historyId,
  sseRequestBody,
  // 🏆 v14.2: Expert's Choice
  bestVariantIndex,
  expertReasoning,
  // v14.5 C.3: Accept Expert's Choice
  onAcceptExpert,
  // 🤖 v14.7: Auto-Pilot v2
  autoPilotSavings,
  onGenerateRemaining,
  isGeneratingRemaining = false,
  initialQuantumScores,
}: VariantCarouselProps) => {
  const { t, language } = useLanguage();

  // 🏆 v14.2: Expert's Choice — auto-scroll carousel to best variant
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();
  useEffect(() => {
    if (carouselApi && bestVariantIndex != null && bestVariantIndex > 0) {
      // Small delay to ensure carousel is fully rendered
      setTimeout(() => carouselApi.scrollTo(bestVariantIndex), 300);
    }
  }, [carouselApi, bestVariantIndex]);

  // 🎯 Humaniser les aspects techniques avec support des emojis de priorité
  const humanizeAspect = (aspect: string): string => {
    const priorityMatch = aspect.match(/^(🔥|✨)\s+(.+)$/);
    if (priorityMatch) {
      const [, emoji, cleanAspect] = priorityMatch;
      const translated = humanizeAspectCore(cleanAspect);
      return `${emoji} ${translated}`;
    }
    return humanizeAspectCore(aspect);
  };

  const humanizeAspectCore = (aspect: string): string => {
    const key = `aspects.${aspect}`;
    const translated = t(key);
    if (translated !== key) return translated;
    return aspect.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div className="space-y-3">
      {/* 🤖 v14.7: Auto-Pilot savings banner */}
      {autoPilotSavings && onGenerateRemaining && (
        <AutoPilotBanner
          savings={autoPilotSavings}
          onGenerateRemaining={onGenerateRemaining}
          loading={isGeneratingRemaining}
          language={language}
        />
      )}

      {/* 🔬 v18 Diagnosis banner — shown while refinement is processing */}
      {isRefining && lastRefinementResult && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/10 border border-primary/20 text-sm">
          <span className="text-primary animate-pulse">⚙️</span>
          <span className="text-foreground font-medium">
            {t('variant.refinementBanner').replace('{goal}', t_refinementGoal(lastRefinementResult.goal, language as import('@/lib/translations').Language))}
          </span>
        </div>
      )}

    <Carousel
      setApi={setCarouselApi}
      className={`w-full ${highlight ? 'ring-2 ring-primary/40 rounded-lg animate-pulse' : ''}`}
      opts={{ watchDrag: true }}
      onKeyDownCapture={(e: React.KeyboardEvent) => {
        if (e.key === 'ArrowLeft') { carouselApi?.scrollPrev(); e.preventDefault(); }
        if (e.key === 'ArrowRight') { carouselApi?.scrollNext(); e.preventDefault(); }
      }}
      tabIndex={0}
      role="region"
      aria-label={t('enhancement.selectVariant')}
      aria-roledescription="carousel"
    >
      <CarouselContent className="-ml-6">
        {/* v14.5 AP2: Sort variants by score descending for best-first display */}
        {[...variants].map((v, i) => ({ variant: v, originalIdx: i }))
          .sort((a, b) => {
            const scoreA = a.variant.scores?.final_score ?? a.variant.scores?.score ?? 0;
            const scoreB = b.variant.scores?.final_score ?? b.variant.scores?.score ?? 0;
            return (scoreB as number) - (scoreA as number);
          })
          .map(({ variant, originalIdx: idx }) => {
          const variantData = variantScores?.get(idx);
          const inlineScore = variant.scores?.final_score ?? variant.scores?.score;
          const score = inlineScore ?? variantData?.final_score ?? variantData?.score ?? currentScore;
          const scoreDisplay = typeof score === 'number' ? score : currentScore;

          const displayedVariant = Number(scoreDisplay.toFixed(1));
          const displayedCurrent = Number(currentScore.toFixed(1));
          const improvement = displayedVariant - displayedCurrent;

          return (
            <CarouselItem key={idx} className="pl-6 basis-4/5 sm:basis-3/4 md:basis-1/2">
              <div className="space-y-3">
                {/* Image miniature avec loupe */}
                <div className="relative group">
                  <img
                    src={variant.url}
                    alt={`AI-enhanced photo variant ${idx + 1}`}
                    loading="lazy"
                    decoding="async"
                    className="w-full aspect-square object-cover hover:border-primary transition-colors photo-frame variant-reveal"
                  />

                  {/* Action: Zoom - ImageViewer se positionne lui-même en absolute top-right */}
                  <ImageViewer
                    src={variant.url}
                    alt={`AI-enhanced photo variant ${idx + 1}`}
                  />

                  {/* Action: Before/After comparison - v8.0.14 */}
                  {originalImageUrl && (
                    <BeforeAfterSlider
                      beforeSrc={originalImageUrl}
                      afterSrc={variant.url}
                      beforeAlt="Original uploaded photo"
                      afterAlt={`AI-enhanced variant ${idx + 1}`}
                    />
                  )}

                  {/* Badge score — P2 structure-aware */}
                  <div
                    className="absolute bottom-2 left-2 bg-primary/90 glass-effect px-3 py-1.5 border border-primary-foreground/20 z-10"
                    style={{
                      borderRadius: 'var(--struct-radius, 10px)',
                      letterSpacing: 'var(--layout-label-tracking, 0)',
                      fontWeight: 'var(--layout-label-weight, 700)',
                    }}
                  >
                    <span className="text-white text-sm">
                      {scoreDisplay.toFixed(1)}/10
                    </span>
                  </div>

                  {/* Badge "Score estimé" si fallback */}
                  {(variantData?.is_fallback_score || variant.scores?.is_fallback_score) && (
                    <div className="absolute bottom-2 left-24 bg-warning/90 backdrop-blur-sm px-2 py-1 rounded-full border border-warning/50" title={(variantData?.fallback_reason || variant.scores?.fallback_reason) || t('variant.estimatedTooltip')}>
                      <span className="text-white text-xs font-semibold">
                        ⚠️ {t('variant.estimated')}
                      </span>
                    </div>
                  )}

                  {/* Badge amélioration - positionné sous le bouton zoom */}
                  {improvement > 0 && (
                    <div className="absolute top-12 right-2 bg-success/90 backdrop-blur-sm px-2 py-1 rounded-full">
                      <span className="text-white text-xs font-bold">
                        +{improvement.toFixed(1)}
                      </span>
                    </div>
                  )}

                  {/* 🔬 v18 Refinement delta badge */}
                  {variant.isRefinement && (variant.scores?.improvement_delta ?? 0) > 0 && (
                    <div className="absolute top-12 left-2 bg-emerald-500/90 backdrop-blur-sm px-2 py-1 rounded-full z-10 border border-emerald-400/50">
                      <span className="text-white text-xs font-bold">
                        +{(variant.scores!.improvement_delta!).toFixed(1)}
                      </span>
                    </div>
                  )}

                  {/* 🔬 A1: HD badge when ESRGAN upscaled */}
                  {variant.upscaled && (
                    <div className="absolute top-2 right-2 bg-accent/90 backdrop-blur-sm px-2 py-0.5 rounded-full border border-accent/40 z-10">
                      <span className="text-white text-[10px] font-bold tracking-wider">
                        {t('variant.hd')}
                      </span>
                    </div>
                  )}

                  {/* 🔐 v16.1: Character Lock badge */}
                  {variant.characterLockActive && (
                    <div className="absolute top-2 right-2 bg-success/90 backdrop-blur-sm px-2 py-0.5 rounded-full border border-success/40 z-10" style={{ right: variant.upscaled ? '3.5rem' : '0.5rem' }}>
                      <div className="flex items-center gap-1">
                        <Shield className="w-3 h-3 text-white" />
                        <span className="text-white text-[10px] font-bold tracking-wider">
                          {t('variant.characterLock')}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* 🌱 v16.1: Seed badge (copyable) */}
                  {variant.seed != null && (
                    <div
                      className="absolute bottom-2 right-12 bg-muted/90 backdrop-blur-sm px-2 py-0.5 rounded-full cursor-pointer hover:bg-muted/80 transition-colors z-10"
                      role="button"
                      tabIndex={0}
                      aria-label={`${t('variant.seed')}: ${variant.seed}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          navigator.clipboard.writeText(String(variant.seed));
                          import('sonner').then(({ toast }) => toast.success(t('variant.copiedSeed')));
                        }
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigator.clipboard.writeText(String(variant.seed));
                        import('sonner').then(({ toast }) => toast.success(t('variant.copiedSeed')));
                      }}
                    >
                      <div className="flex items-center gap-1">
                        <Copy className="w-3 h-3 text-muted-foreground" />
                        <span className="text-white text-[10px] font-mono">
                          {t('variant.seed')}: {variant.seed}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* 🔬 v18.0: Quantum badge overlay */}
                  {(variantData?.isQuantum || variant.scores?.isQuantum) && (
                    <div className="absolute top-2 left-2 z-20">
                      <QuantumScoringBadge isQuantum={true} />
                    </div>
                  )}

                  {/* 🏆 v14.2: Expert's Choice badge + v14.5 C.3: Accept button */}
                  {bestVariantIndex === idx && (
                    <div className="absolute top-2 left-2 flex flex-col gap-1 animate-fade-in max-w-[70%]">
                      <div className="bg-warning/95 backdrop-blur-sm px-2.5 py-1 rounded-full border border-warning/50 shadow-lg">
                        <span className="text-white text-xs font-bold">
                          {t('variant.expertChoice')}
                        </span>
                      </div>
                      {expertReasoning && (
                        <div className="bg-black/60 backdrop-blur-sm px-2 py-1 rounded-lg">
                          <span className="text-white/90 text-[10px] leading-tight line-clamp-2">
                            {expertReasoning}
                          </span>
                        </div>
                      )}
                      {onAcceptExpert && (
                        <Button
                          size="sm"
                          className="bg-warning hover:bg-warning/90 text-white text-xs h-7 px-2 min-h-[44px]"
                          onClick={(e) => { e.stopPropagation(); onAcceptExpert(idx); }}
                          aria-label={t('variant.acceptExpert')}
                        >
                          {t('variant.acceptExpert')}
                        </Button>
                      )}
                    </div>
                  )}

                  {/* 🔬 v12.9.3: Stats Icon with 4-Score Tooltip (Quantum Scoring) */}
                  {variantData && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div role="button" aria-label="View detailed scores" className="absolute bottom-2 right-2 bg-muted/90 backdrop-blur-sm p-1.5 rounded-full cursor-pointer hover:bg-muted/80 transition-colors">
                            <BarChart3 className="w-4 h-4 text-white" />
                          </div>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="w-80 p-3 max-h-[70vh] overflow-y-auto">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between mb-2">
                              <p className="font-semibold text-sm">
                                {t('variant.detailedScores')}
                              </p>
                              {variantData.isQuantum && <QuantumScoringBadge isQuantum={true} />}
                            </div>

                            {/* Identity Score */}
                            <div className="flex items-center gap-2">
                              <User className="w-3 h-3 text-info" />
                              <span className="text-xs w-16">{t('variant.identity')}</span>
                              <Progress
                                value={(variantData.identity_preservation ?? variantData.preservation ?? 7) * 10}
                                className="h-1.5 flex-1"
                              />
                              <span className="text-xs font-mono w-8">
                                {(variantData.identity_preservation ?? variantData.preservation ?? 7).toFixed(1)}
                              </span>
                            </div>

                            {/* Theme Score */}
                            <div className="flex items-center gap-2">
                              <Palette className="w-3 h-3 text-accent" />
                              <span className="text-xs w-16">{t('variant.theme')}</span>
                              <Progress
                                value={(variantData.theme_relevance ?? variantData.theme ?? 7) * 10}
                                className="h-1.5 flex-1"
                              />
                              <span className="text-xs font-mono w-8">
                                {(variantData.theme_relevance ?? variantData.theme ?? 7).toFixed(1)}
                              </span>
                            </div>

                            {/* Aesthetics Score */}
                            <div className="flex items-center gap-2">
                              <Sparkles className="w-3 h-3 text-warning" />
                              <span className="text-xs w-16">{t('variant.aesthetics')}</span>
                              <Progress
                                value={(variantData.aesthetic_appeal ?? variantData.aesthetic ?? 7) * 10}
                                className="h-1.5 flex-1"
                              />
                              <span className="text-xs font-mono w-8">
                                {(variantData.aesthetic_appeal ?? variantData.aesthetic ?? 7).toFixed(1)}
                              </span>
                            </div>

                            {/* Technical Score */}
                            <div className="flex items-center gap-2">
                              <Settings2 className="w-3 h-3 text-success" />
                              <span className="text-xs w-16">{t('variant.technical')}</span>
                              <Progress
                                value={(variantData.technical_quality ?? variantData.technical ?? 7) * 10}
                                className="h-1.5 flex-1"
                              />
                              <span className="text-xs font-mono w-8">
                                {(variantData.technical_quality ?? variantData.technical ?? 7).toFixed(1)}
                              </span>
                            </div>

                            {/* 🔬 v18.1: Quantum 16 sub-criteria — colored mini progress bars + delta vs original */}
                            {variantData.quantum && (
                              <div className="border-t border-border mt-2 pt-2 space-y-2">
                                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                                  ✦ 16-criteria quantum detail
                                </p>
                                {(
                                  [
                                    { key: 'identity',   label: 'Identity',   cat: variantData.quantum.identity,   orig: initialQuantumScores?.identity },
                                    { key: 'theme',      label: 'Theme',      cat: variantData.quantum.theme,      orig: initialQuantumScores?.theme },
                                    { key: 'aesthetics', label: 'Aesthetics', cat: variantData.quantum.aesthetics, orig: initialQuantumScores?.aesthetics },
                                    { key: 'technical',  label: 'Technical',  cat: variantData.quantum.technical,  orig: initialQuantumScores?.technical },
                                  ] as Array<{ key: string; label: string; cat: { score: number; subScores: Record<string, number> }; orig?: { score: number; subScores: Record<string, number> } }>
                                ).map(({ key, label, cat, orig }) => {
                                  const catDelta = orig ? cat.score - orig.score : null;
                                  return (
                                    <div key={key}>
                                      <div className="flex items-center justify-between mb-1">
                                        <span className="text-[10px] font-semibold text-foreground">{label}</span>
                                        <div className="flex items-center gap-1">
                                          {orig && (
                                            <span className="text-[9px] text-muted-foreground">{orig.score.toFixed(1)} →</span>
                                          )}
                                          <span className={`text-[10px] font-bold ${cat.score >= 8 ? 'text-green-500' : cat.score >= 6 ? 'text-amber-500' : 'text-red-500'}`}>
                                            {cat.score.toFixed(1)}
                                          </span>
                                          {catDelta !== null && (
                                            <span className={`text-[9px] font-bold ${catDelta > 0 ? 'text-green-500' : catDelta < 0 ? 'text-red-500' : 'text-muted-foreground'}`}>
                                              ({catDelta > 0 ? '+' : ''}{catDelta.toFixed(1)})
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                      <div className="space-y-0.5">
                                        {Object.entries(cat.subScores).map(([subKey, subVal]) => {
                                          const v = typeof subVal === 'number' ? subVal : 0;
                                          const origV = orig ? (orig.subScores as Record<string, number>)[subKey] : undefined;
                                          const delta = origV !== undefined ? v - origV : null;
                                          const barColor = v >= 8 ? 'bg-green-500' : v >= 6 ? 'bg-amber-500' : 'bg-red-500';
                                          return (
                                            <div key={subKey} className="flex items-center gap-1.5">
                                              <span className="text-[9px] text-muted-foreground w-20 shrink-0 truncate">
                                                {t_quantum(subKey, language)}
                                              </span>
                                              <div className="flex-1 h-1 bg-muted/40 rounded-full overflow-hidden">
                                                <div
                                                  className={`h-full rounded-full transition-all ${barColor}`}
                                                  style={{ width: `${Math.min(100, (v / 10) * 100)}%` }}
                                                />
                                              </div>
                                              <span className={`text-[9px] font-bold w-6 shrink-0 text-right ${v >= 8 ? 'text-green-500' : v >= 6 ? 'text-amber-500' : 'text-red-500'}`}>
                                                {v.toFixed(1)}
                                              </span>
                                              {delta !== null && (
                                                <span className={`text-[9px] w-8 shrink-0 text-right ${delta > 0 ? 'text-green-500' : delta < 0 ? 'text-red-500' : 'text-muted-foreground'}`}>
                                                  {delta > 0 ? '+' : ''}{delta.toFixed(1)}
                                                </span>
                                              )}
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                </div>

                {/* 🔬 v18.2: Quantum 16-criteria — persistent compact panel (moved out of Tooltip prison) */}
                {variantData?.quantum && (
                  <div className="px-3 py-2 border-t border-border/50">
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5">
                      ✦ Quantum 16
                    </p>
                    <div className="space-y-1">
                      {([
                        { label: 'Id', cat: variantData.quantum.identity,   orig: initialQuantumScores?.identity },
                        { label: 'Th', cat: variantData.quantum.theme,      orig: initialQuantumScores?.theme },
                        { label: 'Ae', cat: variantData.quantum.aesthetics, orig: initialQuantumScores?.aesthetics },
                        { label: 'Tc', cat: variantData.quantum.technical,  orig: initialQuantumScores?.technical },
                      ] as Array<{ label: string; cat: { score: number; subScores: Record<string, number> }; orig?: { score: number; subScores: Record<string, number> } }>).map(({ label, cat, orig }) => {
                        const catDelta = orig ? cat.score - orig.score : null;
                        return (
                          <div key={label} className="flex items-center gap-1.5">
                            <span className="text-[9px] font-bold text-muted-foreground w-5 shrink-0">{label}</span>
                            <div className="flex gap-0.5 flex-1">
                              {Object.entries(cat.subScores).map(([subKey, subVal]) => {
                                const v = typeof subVal === 'number' ? subVal : 0;
                                const barColor = v >= 8 ? 'bg-green-500' : v >= 6 ? 'bg-amber-500' : 'bg-red-500';
                                return (
                                  <div key={subKey} className="flex-1 h-1.5 bg-muted/40 rounded-full overflow-hidden" title={`${t_quantum(subKey, language)}: ${v.toFixed(1)}`}>
                                    <div className={`h-full rounded-full ${barColor}`} style={{ width: `${Math.min(100, (v / 10) * 100)}%` }} />
                                  </div>
                                );
                              })}
                            </div>
                            <span className={`text-[9px] font-bold w-7 shrink-0 text-right ${cat.score >= 8 ? 'text-green-500' : cat.score >= 6 ? 'text-amber-500' : 'text-red-500'}`}>
                              {cat.score.toFixed(1)}
                            </span>
                            {catDelta !== null && (
                              <span className={`text-[9px] w-8 shrink-0 text-right ${catDelta > 0 ? 'text-green-500' : catDelta < 0 ? 'text-red-500' : 'text-muted-foreground'}`}>
                                {catDelta > 0 ? '+' : ''}{catDelta.toFixed(1)}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Strategy details */}
                {(() => {
                  const variantStrategy = variant.strategy;
                  const fallbackStrategy = strategies && strategies[idx];
                  const strategySource = variantStrategy || fallbackStrategy;

                  if (!strategySource) return null;

                  return (
                    <StrategyDetailView
                      strategy={{
                        name: variantStrategy?.name || fallbackStrategy?.name || `${t('variant.combination')} ${idx + 1}`,
                        description: variantStrategy?.description || fallbackStrategy?.description || '',
                        technical_focus: variantStrategy?.technical_focus || fallbackStrategy?.technical_focus || [],
                        weightDistribution: variantStrategy?.weightDistribution || (fallbackStrategy as Record<string, unknown>)?.weightDistribution as Record<string, number> | undefined
                      }}
                      variantIndex={idx}
                      variantScore={scoreDisplay}
                      currentScore={currentScore}
                    />
                  );
                })()}

                {/* 🔬 v12.9.6: Buttons - Select + Refine (flex-shrink-0 garantit l'espace du bouton icon) */}
                <div className="flex gap-2 items-center">
                  {/* Bouton sélectionner - prend l'espace restant */}
                  <Button
                    onClick={() => onSelect(idx)}
                    className="flex-1 min-w-0"
                    disabled={isAnalyzing || isRefining}
                  >
                    {t('enhancement.selectVariant')} {idx + 1}
                  </Button>

                  {/* 🔬 Bouton Affiner - flex-shrink-0 garantit ses 40px */}
                  {onRefine && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            onClick={() => onRefine(idx)}
                            variant={(refinedVariants[idx] ?? 0) >= 2 ? "secondary" : "outline"}
                            size="icon"
                            disabled={isAnalyzing || isRefining || (refinedVariants[idx] ?? 0) >= 2}
                            className={`flex-shrink-0 min-h-[44px] min-w-[44px] ${(refinedVariants[idx] ?? 0) >= 2 ? "opacity-50" : ""}`}
                            aria-label={t('variant.refineVariant').replace('{index}', String(idx + 1))}
                          >
                            <Wand2 className="w-4 h-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="top">
                          {(refinedVariants[idx] ?? 0) >= 2
                            ? t('variant.alreadyRefined')
                            : (refinedVariants[idx] === 1
                              ? `${t('variant.refineThis')} (1/2)`
                              : t('variant.refineThis'))
                          }
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}

                  {/* Phase 7: Feedback & Suggestions button */}
                  {historyId && sseRequestBody && (
                    <FeedbackDialog
                      historyId={historyId}
                      variantIndex={idx}
                      sseRequestBody={sseRequestBody}
                      variantScores={variantData ? {
                        identity_preservation: variantData.identity_preservation,
                        theme_relevance: variantData.theme_relevance,
                        aesthetic_appeal: variantData.aesthetic_appeal,
                        technical_quality: variantData.technical_quality,
                        final_score: variantData.final_score ?? variantData.score,
                      } : undefined}
                      imageUrl={variant.url}
                      originalImageUrl={originalImageUrl}
                      disabled={isAnalyzing || isRefining}
                    />
                  )}
                </div>
              </div>
            </CarouselItem>
          );
        })}
      </CarouselContent>
      <CarouselPrevious className="left-0" />
      <CarouselNext className="right-0" />
    </Carousel>
    </div>
  );
});

VariantCarousel.displayName = 'VariantCarousel';
