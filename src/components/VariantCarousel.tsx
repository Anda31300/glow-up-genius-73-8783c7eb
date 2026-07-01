import { useState, useEffect, useRef, memo } from "react";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { ImageViewer } from "@/components/ImageViewer";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { useLanguage } from "@/contexts/LanguageContext";
import { useEnhancement } from "@/contexts/EnhancementContext";
import { StrategyDetailView } from "@/components/StrategyDetailView";
import { BarChart3, User, Palette, Sparkles, Settings2, Wand2, Shield, Copy, Crown, Flag, RefreshCw } from "lucide-react";
import { FeedbackDialog } from "@/components/FeedbackDialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Progress } from "@/components/ui/progress";
import { AutoPilotBanner, type AutoPilotSavingsData } from "@/components/AutoPilotBanner";
import type { EvaluationScores, ComparativeScore } from "@/types/enhancement";
import { t_quantum, t_refinementGoal, type Language } from "@/lib/translations";
import { TECHNICIAN_LABELS, TECHNICIAN_CATEGORY_LABEL, DEFAULT_SLOT_TECHNICIANS, type TechnicianSlug } from "@/lib/technicianSlots";
import { QuantumScoringBadge } from "@/components/QuantumScoringBadge";
import RefinementLoader from "@/components/ui/RefinementLoader";
import { isStylisticTolerance, REFINEMENT_CEILING } from "@/lib/scoringConstants";
import { calculateRefinementGoal } from "@/lib/enhancementScoring";
import AnimatedScore from "@/components/AnimatedScore";
import ConfettiBurst from "@/components/ConfettiBurst";

// P1.3 — Score climax threshold : au-dessus de cette valeur, on déclenche
// la victory celebration (glow pulsant + confetti).
const VICTORY_SCORE_THRESHOLD = 8.5;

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
  improvement_delta?: number;
  comparative_score?: ComparativeScore;
  is_fallback_score?: boolean;
}

interface VariantData {
  url: string;
  index?: number;
  model?: string;
  scores?: VariantScoreData;
  upscaled?: boolean;
  characterLockActive?: boolean;
  isBlurrySource?: boolean;
  isRefinement?: boolean;
  refinedFrom?: number;
  refinementGoal?: string;
  secondaryRefinementGoals?: Array<{ goal: string; score: number; diagnosis: string }> | null;
  seed?: number;
  coherentPromptPreview?: string;
  strategy?: {
    name?: string;
    description?: string;
    technical_focus?: string[];
    weightDistribution?: Record<string, number>;
  };
  /** v28.1 i18n: canonical technician slug (resolved from settings by hook, language-agnostic). */
  selectedTechnician?: string;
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
  lastRefinementResult?: { goal: string; diagnosis: string; success: boolean; delta?: number; targetOutcomes?: import('@/types/enhancement').TargetOutcome[]; secondaryGoals?: Array<{ goal: string; score: number; diagnosis: string }> } | null;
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
  onReportVariant?: (idx: number, imageUrl: string) => void;
  onRetryVariant?: (variantSlot: number) => void;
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
  onReportVariant,
  onRetryVariant,
}: VariantCarouselProps) => {
  const { t, language } = useLanguage();
  const { renderMode, enhancementMode, technicianSlots } = useEnhancement();

  // v16.5: Creative mode — identity criteria are less relevant, gray them out
  const isCreativeIntense = renderMode === 'creative' && enhancementMode === 'intense';
  // Sub-criteria that are irrelevant in Creative Intense mode (identity category)
  // v17: Stylistic tolerance — replaced CREATIVE_OBSOLETE_SUBS with isStylisticTolerance()

  // 🔬 v18.5: Quantum panel — auto-opens for best variant ("effet labo"), click-toggleable
  const [openQuantumPanel, setOpenQuantumPanel] = useState<number | null>(null);

  // Auto-open quantum panel for best variant when Expert's Choice is determined
  useEffect(() => {
    if (bestVariantIndex != null) {
      setOpenQuantumPanel(bestVariantIndex);
    }
  }, [bestVariantIndex]);

  // 🏆 v14.2: Expert's Choice — auto-scroll carousel to best variant
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();
  useEffect(() => {
    if (carouselApi && bestVariantIndex != null && bestVariantIndex > 0) {
      // Small delay to ensure carousel is fully rendered
      setTimeout(() => carouselApi.scrollTo(bestVariantIndex), 300);
    }
  }, [carouselApi, bestVariantIndex]);

  // v25.2: Auto-scroll to refined variant after render (rAF timing)
  const prevVariantsLengthRef = useRef(variants.length);
  const wasRefiningRef = useRef(false);
  useEffect(() => {
    // Detect refinement completion: isRefining went false AND variants grew
    if (wasRefiningRef.current && !isRefining && variants.length > prevVariantsLengthRef.current && carouselApi) {
      const newVariantIdx = variants.length - 1;
      // Use rAF to ensure DOM is painted before scrolling
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const newVariant = variants[newVariantIdx];
          if (!newVariant?.scores?.final_score && !newVariant?.scores?.score) {
            carouselApi.scrollTo(variants.length - 1);
          } else {
            const sorted = [...variants].map((v, i) => ({ variant: v, originalIdx: i }))
              .sort((a, b) => {
                const scoreA = a.variant.scores?.final_score ?? a.variant.scores?.score ?? 0;
                const scoreB = b.variant.scores?.final_score ?? b.variant.scores?.score ?? 0;
                return (scoreB as number) - (scoreA as number);
              });
            const sortedPosition = sorted.findIndex(s => s.originalIdx === newVariantIdx);
            carouselApi.scrollTo(sortedPosition >= 0 ? sortedPosition : newVariantIdx);
          }
        });
      });
    }
    wasRefiningRef.current = isRefining;
    prevVariantsLengthRef.current = variants.length;
  }, [isRefining, variants.length, carouselApi]);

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

      {/* 🔬 v18.13 Diagnosis banner — rich format: [Category] → [Criterion] (+[Delta]) */}
      {lastRefinementResult && (() => {
        // v18.13 Axis 2: Map goal to {category key, sub key} for t_quantum display
        const GOAL_TO_CAT: Record<string, string> = {
          fix_osteological: 'identity', fix_feature_fidelity: 'identity',
          fix_skin_texture: 'identity', fix_skin_tone: 'identity',
          fix_sharpness: 'technical', fix_denoise: 'technical',
          fix_exposure: 'technical', fix_resolution: 'technical',
          fix_lighting_match: 'theme', fix_background_logic: 'theme',
          fix_outfit_coherence: 'theme', fix_mood_alignment: 'theme',
          fix_color_harmony: 'aesthetics', fix_depth_bokeh: 'aesthetics',
          fix_composition: 'aesthetics', fix_visual_pop: 'aesthetics',
        };
        const lang = language as import('@/lib/translations').Language;

        // V31: MULTI-TARGET BANNER — when targetOutcomes array present, display all 3 status badges.
        // Fallback: old mono-target format if targetOutcomes absent (V28 pre-V29 refinement or scoring failure).
        const outcomes = lastRefinementResult.targetOutcomes;
        const STATUS_ICON: Record<string, string> = { ACHIEVED: '🎯', IMPROVED: '✅', STABLE: '=', REGRESSED: '⚠️' };
        const STATUS_COLOR: Record<string, string> = {
          ACHIEVED: 'text-emerald-400',
          IMPROVED: 'text-sky-400',
          STABLE: 'text-muted-foreground',
          REGRESSED: 'text-rose-400',
        };

        const catKey = GOAL_TO_CAT[lastRefinementResult.goal];
        const subKey = lastRefinementResult.goal.replace(/^fix_/, '');

        return (
          <div className={`flex flex-col gap-1 px-3 py-2 rounded-lg border text-sm ${
            isRefining
              ? 'bg-primary/10 border-primary/20'
              : lastRefinementResult.success
                ? 'bg-green-500/10 border-green-500/20'
                : 'bg-muted/40 border-border/50'
          }`}>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={isRefining ? 'text-primary animate-pulse' : 'text-muted-foreground'}>
                {isRefining ? '⚙️' : lastRefinementResult.success ? '✅' : '🔬'}
              </span>
              {outcomes && outcomes.length > 0 && !isRefining ? (
                // V31 multi-target display: each target with its status icon + delta
                <span className="text-foreground flex items-center gap-2 flex-wrap">
                  {outcomes.map((o, idx) => {
                    const sign = o.delta >= 0 ? '+' : '';
                    const label = (o.key || '').replace(/_/g, ' ');
                    const icon = STATUS_ICON[o.status] ?? '';
                    const colorClass = STATUS_COLOR[o.status] ?? '';
                    return (
                      <span key={idx} className={`inline-flex items-center gap-1 ${colorClass}`}>
                        <span>{icon}</span>
                        <span className="font-medium">{label}</span>
                        <span className="tabular-nums">{sign}{o.delta.toFixed(1)}</span>
                        {idx < outcomes.length - 1 && <span className="text-muted-foreground/50 mx-1">·</span>}
                      </span>
                    );
                  })}
                </span>
              ) : (
                // Fallback V28 mono-target format (backward compat when targetOutcomes absent)
                <span className="text-foreground font-medium">
                  {catKey
                    ? `${t_quantum(catKey, lang)} → ${t_quantum(subKey, lang)}${
                        lastRefinementResult.delta !== undefined
                          ? ` (${lastRefinementResult.delta > 0 ? '+' : ''}${lastRefinementResult.delta.toFixed(1)})`
                          : ''
                      }`
                    : t_refinementGoal(lastRefinementResult.goal, lang)}
                </span>
              )}
            </div>
            {!isRefining && lastRefinementResult.diagnosis && (
              <p className="text-xs text-muted-foreground pl-6 leading-relaxed">
                {lastRefinementResult.diagnosis}
              </p>
            )}
          </div>
        );
      })()}

    {/* v25.1: Refinement Loader — minimal inline indicator, non-blocking
        V29: surgical banner when user is in Creative mode (refinement forces Faithful precision) */}
    <RefinementLoader
      isActive={isRefining}
      surgicalBannerLabel={renderMode === 'creative' ? t('variant.surgicalMode') : undefined}
    />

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
          .map(({ variant, originalIdx: idx }, sortedPosition) => {
          // v16.2: Fall back to inline SSE scores when Map has no entry (refinements)
          const variantData = variantScores?.get(idx) || (variant.scores as VariantScoreData | undefined);
          const inlineScore = variant.scores?.final_score ?? variant.scores?.score;
          const score = inlineScore ?? variantData?.final_score ?? variantData?.score ?? currentScore;
          const scoreDisplay = typeof score === 'number' ? score : currentScore;

          const displayedVariant = Number(scoreDisplay.toFixed(1));
          const displayedCurrent = Number(currentScore.toFixed(1));
          const improvement = displayedVariant - displayedCurrent;

          // P1.2/P1.3 — Climax : la 1ère variant après sort = top score.
          // Count-up + haptic.success uniquement sur elle.
          // Glow + confetti uniquement si score >= 8.5 (victory threshold).
          const isTopVariant = sortedPosition === 0;
          const isVictory = isTopVariant && scoreDisplay >= VICTORY_SCORE_THRESHOLD;

          return (
            <CarouselItem key={idx} className="pl-6 basis-1/2">
              <div className="space-y-3">
                {/* [v28.1] Technician header label — Faithful mode, fully localized via slug.
                    Priority: variant.selectedTechnician → technicianSlots[slot] → DEFAULT_SLOT_TECHNICIANS[slot] */}
                {renderMode === 'faithful' && (() => {
                  const slotIndex = typeof variant.index === 'number' ? variant.index : idx;
                  const lang = language as Language;
                  const catLabel = TECHNICIAN_CATEGORY_LABEL[lang] ?? TECHNICIAN_CATEGORY_LABEL['en'];
                  // B3 Card/Label Truth Invariant: if slot is 'auto', show "Auto" — never fall back to default technician
                  const ctxSlugRaw = technicianSlots?.[slotIndex]?.technician;
                  if (ctxSlugRaw === 'auto') {
                    // B4.1: Auto → resolved technician UI truth. Only trust a resolved slug that is a valid TECHNICIAN_LABELS key.
                    const resolved = variant.resolvedTechnician;
                    const autoLabel = (resolved && resolved in TECHNICIAN_LABELS)
                      ? `${catLabel} ${slotIndex + 1} — Auto → ${TECHNICIAN_LABELS[resolved as TechnicianSlug][lang] ?? TECHNICIAN_LABELS[resolved as TechnicianSlug]['en']}`
                      : `${catLabel} ${slotIndex + 1} — Auto`;
                    return (
                      <div className="flex items-center justify-between px-1">
                        <span className="text-xs font-semibold text-foreground truncate">
                          {autoLabel}
                        </span>
                      </div>
                    );
                  }
                  const rawSlug = variant.selectedTechnician as TechnicianSlug | undefined;
                  const ctxSlug: TechnicianSlug | undefined = (ctxSlugRaw && ctxSlugRaw in TECHNICIAN_LABELS) ? ctxSlugRaw as TechnicianSlug : undefined;
                  const slug: TechnicianSlug = (rawSlug && TECHNICIAN_LABELS[rawSlug])
                    ? rawSlug
                    : (ctxSlug && TECHNICIAN_LABELS[ctxSlug])
                      ? ctxSlug
                      : DEFAULT_SLOT_TECHNICIANS[slotIndex] ?? DEFAULT_SLOT_TECHNICIANS[0];
                  const techName = TECHNICIAN_LABELS[slug][lang] ?? TECHNICIAN_LABELS[slug]['en'];
                  return (
                    <div className="flex items-center justify-between px-1">
                      <span className="text-xs font-semibold text-foreground truncate">
                        {catLabel} {slotIndex + 1} — {techName}
                      </span>
                    </div>
                  );
                })()}
                {/* Image miniature avec loupe — wrap victory-glow si top + score >= 8.5 (P1.3) */}
                <div className={`relative group ${isVictory ? 'victory-glow rounded-2xl' : ''}`}>
                  <img
                    src={variant.url}
                    alt={`AI-enhanced photo variant ${idx + 1}`}
                    loading="lazy"
                    decoding="async"
                    className="w-full aspect-square object-cover hover:border-primary transition-colors photo-frame variant-reveal"
                  />

                  {/* P1.3 — Confetti burst on victory (score >= 8.5 + top variant) */}
                  {isVictory && <ConfettiBurst trigger={`v-${idx}-${displayedVariant}`} count={5} />}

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

                  {/* Retry button — regenerate this slot at user's cost (negative delta only) */}
                  {!variant.isRefinement && improvement < 0 && onRetryVariant && (
                    <button
                      onClick={(e) => { e.stopPropagation(); onRetryVariant(typeof variant.index === 'number' ? variant.index : idx); }}
                      className="absolute top-2 left-2 p-1.5 rounded-full bg-black/50 backdrop-blur-sm text-white/70 hover:text-amber-400 hover:bg-black/70 transition-colors z-10"
                      title={language === 'fr' ? 'Regénérer cette variante (crédits débités)' : 'Regenerate this variant (credits charged)'}
                      aria-label={language === 'fr' ? 'Regénérer cette variante' : 'Regenerate this variant'}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {/* Flag button — per-variant content report */}
                  {onReportVariant && (
                    <button
                      onClick={(e) => { e.stopPropagation(); onReportVariant(idx, variant.url); }}
                      className="absolute bottom-2 left-2 p-1.5 rounded-full bg-black/40 backdrop-blur-sm text-white/60 hover:text-red-400 hover:bg-black/60 transition-colors z-10"
                      title={language === 'fr' ? 'Signaler ce contenu' : 'Report this content'}
                      aria-label={language === 'fr' ? 'Signaler ce contenu' : 'Report this content'}
                    >
                      <Flag className="w-3 h-3" />
                    </button>
                  )}

                  {/* Badge score — P2 structure-aware */}
                  <div
                    className="absolute bottom-2 left-2 flex items-center gap-1.5 z-10"
                  >
                    <div
                      className="relative bg-primary/90 glass-effect px-3 py-1.5 border border-primary-foreground/20"
                      style={{
                        borderRadius: 'var(--struct-radius, 10px)',
                        letterSpacing: 'var(--layout-label-tracking, 0)',
                        fontWeight: 'var(--layout-label-weight, 700)',
                      }}
                    >
                      <AnimatedScore
                        score={scoreDisplay}
                        animated={isTopVariant}
                        celebrate={isVictory}
                        className="text-white text-sm"
                      />
                      {/* v25.2: Refinement badge — visible even when delta=0 (stability proof) */}
                      {variant.isRefinement && (
                        <div
                          className="absolute flex items-center justify-center bg-blue-500 border border-blue-300/50 rounded-full"
                          style={{ top: -8, right: -10, minWidth: 22, height: 18, padding: '0 4px' }}
                        >
                          <span className="text-white text-[9px] font-bold leading-none">
                            {(() => {
                              const delta = variant.scores?.improvement_delta;
                              if (delta === undefined || Math.abs(delta) < 0.05) return '=';
                              return `${delta > 0 ? '+' : '−'}${Math.abs(delta).toFixed(1)}`;
                            })()}
                          </span>
                        </div>
                      )}
                      {/* Fix C: Comparative refinement signal — ↑ when parent→refined improved (high/medium confidence only, does not replace improvement_delta) */}
                      {variant.isRefinement && (() => {
                        const cs = variant.scores?.comparative_score;
                        if (!cs || cs.compared_against !== 'parent_variant' || cs.confidence === 'low' || cs.comparative_delta <= 0) return null;
                        return (
                          <div
                            className="absolute flex items-center justify-center bg-violet-600 border border-violet-400/50 rounded-full"
                            style={{ top: -8, right: 20, minWidth: 22, height: 18, padding: '0 4px' }}
                          >
                            <span className="text-white text-[9px] font-bold leading-none">↑</span>
                          </div>
                        );
                      })()}
                    </div>
                    {/* v25.1: Mini-delta restored — visible improvement at a glance */}
                    {improvement > 0 && (
                      <div className="bg-emerald-500/90 glass-effect px-2 py-1 border border-emerald-300/30" style={{ borderRadius: 'var(--struct-radius, 8px)' }}>
                        <span className="text-white text-xs font-bold">+{improvement.toFixed(1)}</span>
                      </div>
                    )}
                    {improvement < -0.3 && (
                      <div className="bg-red-500/90 glass-effect px-2 py-1 border border-red-300/30" style={{ borderRadius: 'var(--struct-radius, 8px)' }}>
                        <span className="text-white text-xs font-bold">{improvement.toFixed(1)}</span>
                      </div>
                    )}
                    {improvement >= -0.3 && improvement <= 0 && (
                      <div className="bg-muted/70 glass-effect px-2 py-1 border border-muted-foreground/20" style={{ borderRadius: 'var(--struct-radius, 8px)' }}>
                        <span className="text-white/70 text-xs font-bold">0.0</span>
                      </div>
                    )}
                  </div>

                  {/* Badge "Score estimé" si fallback */}
                  {(variantData?.is_fallback_score || variant.scores?.is_fallback_score) && (
                    <div className="absolute bottom-2 left-24 bg-warning/90 backdrop-blur-sm px-2 py-1 rounded-full border border-warning/50" title={(variantData?.fallback_reason || variant.scores?.fallback_reason) || t('variant.estimatedTooltip')}>
                      <span className="text-white text-xs font-semibold">
                        ⚠️ {t('variant.estimated')}
                      </span>
                    </div>
                  )}

                  {/* v16.5: Blurry source badge removed from variant cards — unreliable detection + wrong placement */}

                  {/* v25.1: Refinement delta moved to blue circle on score badge */}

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


                  {/* 🏆 v19.2: Expert's Choice — minimalist crown icon (top-right) */}
                  {bestVariantIndex === idx && (
                    <div className="absolute top-2 right-10 animate-fade-in z-10" title={expertReasoning || t('variant.expertChoice')}>
                      <div className="bg-warning/60 backdrop-blur-sm p-1 rounded-full border border-warning/30 shadow-sm">
                        <Crown className="w-3 h-3 text-white/90" />
                      </div>
                    </div>
                  )}

                  {/* 🔬 v18.4: Stats button — coral, plain click (no hover tooltip) */}
                  {variantData && (
                    <button
                      type="button"
                      aria-label="View detailed scores"
                      className="absolute bottom-2 right-2 bg-primary/90 backdrop-blur-sm p-2 rounded-full cursor-pointer hover:bg-primary transition-colors flex items-center justify-center z-10"
                      onClick={(e) => { e.stopPropagation(); setOpenQuantumPanel(prev => prev === idx ? null : idx); }}
                    >
                      <BarChart3 className="w-4 h-4 text-white" />
                    </button>
                  )}
                </div>

                {/* 🔬 v18.4: Quantum 16-criteria panel — click-toggled, stays open, full breakdown */}
                {variantData?.quantum && openQuantumPanel === idx && (
                  <div className="px-3 sm:px-4 py-3 border-t border-border/50 space-y-3">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[11px] font-bold text-foreground uppercase tracking-wider">
                          ✦ 16-criteria quantum detail
                        </p>
                        {variantData?.isEstimated === true && (
                          <p className="text-[10px] text-red-400 mt-0.5">⚠ Estimated fallback score</p>
                        )}
                        {variantData?.isQuantum === false && variantData?.isEstimated !== true && (
                          <p className="text-[10px] text-amber-400 mt-0.5">⚠ Legacy fallback score</p>
                        )}
                      </div>
                      <button
                        type="button"
                        className="text-muted-foreground hover:text-foreground text-xs px-1"
                        onClick={() => setOpenQuantumPanel(null)}
                        aria-label="Close panel"
                      >✕</button>
                    </div>
                    {/* v25.2: Show refinement targets for refined variants */}
                    {variant.isRefinement && variant.refinementGoal && (
                      <div className="bg-blue-500/10 border border-blue-400/20 rounded-lg px-3 py-2">
                        <p className="text-[10px] font-bold text-blue-400 uppercase tracking-wider mb-1">
                          🎯 {language === 'fr' ? 'Ciblages IA' : 'AI Targets'}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full font-medium">
                            {variant.refinementGoal.replace('fix_', '').replace(/_/g, ' ')}
                          </span>
                          {variant.secondaryRefinementGoals?.map((sg, sgi) => (
                            <span key={sgi} className="text-[10px] bg-blue-500/10 text-blue-300/70 px-2 py-0.5 rounded-full">
                              {sg.goal.replace('fix_', '').replace(/_/g, ' ')}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {/* 4 categories */}
                    {([
                      // v16.2: For refinements, compare to parent variant instead of original image
                      ...(() => {
                        const isRefined = !!variant.isRefinement;
                        const parentIdx = variant.refinedFrom;
                        const parentQuantum = isRefined && parentIdx !== undefined
                          ? (variantScores?.get(parentIdx)?.quantum || variants[parentIdx]?.scores?.quantum)
                          : null;
                        const baseline = parentQuantum || initialQuantumScores;
                        return [
                          { key: 'identity',   label: t('variant.identity'),   icon: '👤', cat: variantData.quantum.identity,   orig: baseline?.identity },
                          { key: 'theme',      label: t('variant.theme'),      icon: '🎨', cat: variantData.quantum.theme,      orig: baseline?.theme },
                          { key: 'aesthetics', label: t('variant.aesthetics'), icon: '✨', cat: variantData.quantum.aesthetics, orig: baseline?.aesthetics },
                          { key: 'technical',  label: t('variant.technical'),  icon: '⚙️', cat: variantData.quantum.technical,  orig: baseline?.technical },
                        ];
                      })(),
                    ] as Array<{ key: string; label: string; icon: string; cat: { score: number; subScores: Record<string, number> }; orig?: { score: number; subScores: Record<string, number> } }>).map(({ key, label, icon, cat, orig }) => {
                      const vals = Object.values(cat.subScores).filter(v => typeof v === 'number') as number[];
                      const avgScore = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : cat.score;
                      const origVals = orig ? (Object.values(orig.subScores).filter(v => typeof v === 'number') as number[]) : [];
                      const origAvg = origVals.length > 0 ? origVals.reduce((a, b) => a + b, 0) / origVals.length : orig?.score;
                      const catDelta = origAvg !== undefined ? avgScore - origAvg : null;
                      const catColor = avgScore >= 8 ? 'text-green-500' : avgScore >= 6 ? 'text-amber-500' : 'text-red-500';
                      return (
                        <div key={key} className="space-y-1.5">
                          {/* Category header with bar */}
                          <div className="space-y-0.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-semibold text-foreground flex items-center gap-1">
                                <span>{icon}</span>{label}
                              </span>
                              <div className="flex items-center gap-1">
                                {origAvg !== undefined && (
                                  <span className="text-[9px] text-muted-foreground">{origAvg.toFixed(1)} →</span>
                                )}
                                <span className={`text-[10px] font-bold ${catColor}`}>{avgScore.toFixed(1)}</span>
                                {catDelta !== null && Math.abs(catDelta) > 0.05 ? (
                                  <span style={{ color: catDelta > 0 ? '#22c55e' : '#ef4444' }} className="text-[9px] font-bold">
                                    ({catDelta > 0 ? '+' : '−'}{Math.abs(catDelta).toFixed(1)})
                                  </span>
                                ) : catDelta !== null ? (
                                  <span className="text-[9px] font-bold text-muted-foreground">(=)</span>
                                ) : null}
                              </div>
                            </div>
                            {/* Category-level bar */}
                            {(() => {
                              const catFillColor = avgScore >= 8 ? '#22c55e' : avgScore >= 6 ? '#f59e0b' : '#ef4444';
                              const catOrigPct = origAvg !== undefined ? Math.min(100, (Math.min(avgScore, origAvg) / 10) * 100) : Math.min(100, (avgScore / 10) * 100);
                              const catDeltaVal = origAvg !== undefined ? avgScore - origAvg : null;
                              const catDeltaPct = catDeltaVal !== null ? Math.min(100, Math.abs(catDeltaVal) / 10 * 100) : 0;
                              const catDeltaStart = origAvg !== undefined ? Math.min(100, (Math.min(avgScore, origAvg) / 10) * 100) : 0;
                              return (
                                <div className="relative h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(128,128,128,0.25)' }}>
                                  <div className="absolute left-0 top-0 h-full rounded-full" style={{ width: `${origAvg !== undefined ? catOrigPct : Math.min(100, (avgScore / 10) * 100)}%`, background: catFillColor }} />
                                  {catDeltaVal !== null && Math.abs(catDeltaVal) > 0.05 && (
                                    <div className="absolute top-0 h-full rounded-full" style={{ left: `${catDeltaStart}%`, width: `${catDeltaPct}%`, background: catDeltaVal > 0 ? '#3b82f6' : '#f87171' }} />
                                  )}
                                </div>
                              );
                            })()}
                          </div>
                          {/* 4 sub-criteria */}
                          <div className="space-y-1.5 pl-1">
                            {Object.entries(cat.subScores).map(([subKey, subVal]) => {
                              const v = typeof subVal === 'number' ? subVal : 0;
                              const origV = orig ? (orig.subScores as Record<string, number>)[subKey] : undefined;
                              const delta = origV !== undefined ? v - origV : null;
                              const hasOrig = origV !== undefined;
                              // Inline styles — bypass Tailwind JIT purge for dynamic colors
                              const fillColor = v >= 8 ? '#22c55e' : v >= 6 ? '#f59e0b' : '#ef4444';
                              const scoreTextColor = v >= 8 ? '#22c55e' : v >= 6 ? '#f59e0b' : '#ef4444';
                              const basePct = hasOrig ? Math.min(100, (Math.min(v, origV!) / 10) * 100) : Math.min(100, (v / 10) * 100);
                              const deltaPct = hasOrig && delta !== null ? Math.min(100, Math.abs(delta) / 10 * 100) : 0;
                              const deltaStartPct = hasOrig && delta !== null ? Math.min(100, (Math.min(v, origV!) / 10) * 100) : 0;
                              // v17: Stylistic tolerance — show "🎨" for skin_tone/skin_texture in Creative when 6-7.5
                              const isTolerant = isStylisticTolerance(subKey, v, renderMode, enhancementMode);
                              return (
                                // v18.13 E8: label above bar on mobile, inline on sm+
                                <div key={subKey} className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-1.5">
                                  <span className="text-[9px] text-muted-foreground sm:w-24 sm:shrink-0">
                                    {isTolerant ? '🎨 ' : ''}{t_quantum(subKey, language)}
                                  </span>
                                  <div className="flex items-center gap-1.5 flex-1">
                                    {/* Layered bar — inline styles prevent Tailwind JIT purge */}
                                    <div className="relative flex-1 h-2 rounded-full overflow-hidden" style={{ background: 'rgba(128,128,128,0.25)' }}>
                                      <div className="absolute left-0 top-0 h-full" style={{ width: `${basePct}%`, background: fillColor }} />
                                      {hasOrig && delta !== null && Math.abs(delta) > 0.05 && (
                                        <div className="absolute top-0 h-full" style={{ left: `${deltaStartPct}%`, width: `${deltaPct}%`, background: delta > 0 ? '#3b82f6' : '#f87171' }} />
                                      )}
                                    </div>
                                    <span className="text-[9px] font-bold w-6 shrink-0 text-right" style={{ color: scoreTextColor }}>{v.toFixed(1)}</span>
                                    {delta !== null && Math.abs(delta) > 0.05 ? (
                                      <span className="text-[9px] font-bold w-12 shrink-0 text-right" style={{ color: delta > 0 ? '#60a5fa' : '#f87171' }}>
                                        {delta > 0 ? '+' : '−'}{Math.abs(delta).toFixed(1)} pts
                                      </span>
                                    ) : delta !== null ? (
                                      <span className="text-[9px] font-bold w-12 shrink-0 text-right text-muted-foreground">
                                        ±0 pts
                                      </span>
                                    ) : (
                                      <span className="w-12 shrink-0" />
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Strategy details */}
                {(() => {
                  // Faithful mode: display selected technician plan, never Creative recipe names.
                  // Priority: variant.selectedTechnician → technicianSlots[slot] → DEFAULT_SLOT_TECHNICIANS[slot]
                  if (renderMode === 'faithful') {
                    const slotIdx2 = typeof variant.index === 'number' ? variant.index : idx;
                    const lang = language as Language;
                    const catLabel = TECHNICIAN_CATEGORY_LABEL[lang] ?? TECHNICIAN_CATEGORY_LABEL['en'];
                    // B3 Card/Label Truth Invariant: if slot is 'auto', show "Auto" — never fall back to default technician
                    const ctxSlugRaw2 = technicianSlots?.[slotIdx2]?.technician;
                    const strategyName = (() => {
                      if (ctxSlugRaw2 === 'auto') {
                        // B4.1: Auto → resolved technician UI truth. Only trust a resolved slug that is a valid TECHNICIAN_LABELS key.
                        const resolved2 = variant.resolvedTechnician;
                        return (resolved2 && resolved2 in TECHNICIAN_LABELS)
                          ? `${catLabel} ${slotIdx2 + 1} — Auto → ${TECHNICIAN_LABELS[resolved2 as TechnicianSlug][lang] ?? TECHNICIAN_LABELS[resolved2 as TechnicianSlug]['en']}`
                          : `${catLabel} ${slotIdx2 + 1} — Auto`;
                      }
                      const rawSlug2 = variant.selectedTechnician as TechnicianSlug | undefined;
                      const ctxSlug2: TechnicianSlug | undefined = (ctxSlugRaw2 && ctxSlugRaw2 in TECHNICIAN_LABELS) ? ctxSlugRaw2 as TechnicianSlug : undefined;
                      const techSlug: TechnicianSlug = (rawSlug2 && TECHNICIAN_LABELS[rawSlug2])
                        ? rawSlug2
                        : (ctxSlug2 && TECHNICIAN_LABELS[ctxSlug2])
                          ? ctxSlug2
                          : DEFAULT_SLOT_TECHNICIANS[slotIdx2] ?? DEFAULT_SLOT_TECHNICIANS[0];
                      const techName = TECHNICIAN_LABELS[techSlug][lang] ?? TECHNICIAN_LABELS[techSlug]['en'];
                      return `${catLabel} ${slotIdx2 + 1} — ${techName}`;
                    })();
                    return (
                      <StrategyDetailView
                        strategy={{
                          name: strategyName,
                          description: variant.strategy?.description || '',
                          technical_focus: variant.strategy?.technical_focus || [],
                        }}
                        variantIndex={idx}
                        variantScore={scoreDisplay}
                        currentScore={currentScore}
                      />
                    );
                  }

                  // Creative mode: strategy name from backend or Gemini analysis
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
                          {scoreDisplay >= REFINEMENT_CEILING
                            ? (language === 'fr' ? 'Score quasi-optimal' : 'Near-optimal score')
                            : (refinedVariants[idx] ?? 0) >= 2
                              ? t('variant.alreadyRefined')
                              : (() => {
                                  // V29 QUANTUM LOCK FOCUS: pre-refine transparency — announce the top-3 targets
                                  const quantumForTooltip = variantData?.quantum;
                                  if (quantumForTooltip) {
                                    const ref = calculateRefinementGoal(quantumForTooltip, quantumForTooltip, renderMode);
                                    if (ref.goal !== 'no_refinement_needed') {
                                      const targets = [ref.goal, ...((ref.secondaryGoals ?? []).map(sg => sg.goal))]
                                        .map(g => g.replace('fix_', '').replace(/_/g, ' '))
                                        .join(', ');
                                      const label = t('variant.willFocusOn');
                                      const counter = (refinedVariants[idx] ?? 0) > 0 ? ` (${refinedVariants[idx]}/2)` : '';
                                      return `${label}: ${targets}${counter}`;
                                    }
                                  }
                                  return (refinedVariants[idx] ?? 0) > 0
                                    ? `${t('variant.refineThis')} (${refinedVariants[idx]}/2)`
                                    : t('variant.refineThis');
                                })()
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
