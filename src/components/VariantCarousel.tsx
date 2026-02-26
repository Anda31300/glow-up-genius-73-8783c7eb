import { useState, useEffect, memo } from "react";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { ImageViewer } from "@/components/ImageViewer";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { useLanguage } from "@/contexts/LanguageContext";
import { StrategyDetailView } from "@/components/StrategyDetailView";
import { BarChart3, User, Palette, Sparkles, Settings2, Wand2 } from "lucide-react";
import { FeedbackDialog } from "@/components/FeedbackDialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Progress } from "@/components/ui/progress";
import { AutoPilotBanner, type AutoPilotSavingsData } from "@/components/AutoPilotBanner";

interface VariantScoreData {
  final_score?: number;
  score?: number;
  is_fallback_score?: boolean;
  fallback_reason?: string;
  identity_preservation?: number;
  aesthetic_appeal?: number;
  technical_quality?: number;
  theme_relevance?: number;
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
  refinedVariants?: Set<number>;
  isRefining?: boolean;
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
  refinedVariants = new Set(),
  isRefining = false,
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
    const translations: Record<string, string> = {
      // Lighting
      'dynamic_lighting': 'Éclairage dynamique',
      'soft_lighting': 'Éclairage doux',
      'dramatic_lighting': 'Éclairage dramatique',
      'natural_lighting': 'Éclairage naturel',
      'golden_hour': 'Heure dorée',
      'Golden Hour': 'Heure dorée',
      'backlit': 'Contre-jour',
      'lighting_adjustment': 'Ajustement éclairage',
      'studio_lighting': 'Éclairage studio',
      'cinematic_lighting': 'Éclairage cinématique',

      // Expression/Enhancement
      'expressive_enhancement': 'Expression rehaussée',
      'facial_harmony': 'Harmonie faciale',
      'skin_texture': 'Texture de peau',
      'Texture de peau': 'Texture de peau',
      'portrait_refinement': 'Raffinement portrait',
      'energetic_expression': 'Expression énergique',

      // Color
      'vibrant_colors': 'Couleurs vibrantes',
      'Couleurs Éclatantes': 'Couleurs éclatantes',
      'color_balance': 'Balance des couleurs',
      'warm_tones': 'Tons chauds',
      'cool_tones': 'Tons froids',
      'saturation_boost': 'Saturation renforcée',
      'vivid_palette': 'Palette vive',
      'color_adjustment': 'Ajustement couleurs',
      'color_enhancement': 'Renforcement couleurs',
      'color_pop': 'Couleurs vives',

      // Background
      'background_clarity': 'Clarté arrière-plan',
      'vibrant_landscape': 'Paysage vibrant',
      'depth_enhancement': 'Profondeur accentuée',
      'bokeh_effect': 'Effet bokeh',
      'epic_landscape': 'Paysage épique',
      'background_optimization': 'Optimisation arrière-plan',
      'professional_background': 'Fond professionnel',
      'Arrière-plan pro': 'Arrière-plan pro',
      'background_blur': 'Flou arrière-plan',

      // Sharpness/Detail
      'detail_enhancement': 'Détails renforcés',
      'sharpness_boost': 'Netteté augmentée',
      'clarity_improvement': 'Clarté améliorée',
      'Clarté Maximale': 'Clarté maximale',
      'ultra_sharp_details': 'Détails ultra-nets',
      'detail_sharpness': 'Netteté des détails',
      'sharpness_improvement': 'Amélioration netteté',
      'micro_sharpness': 'Micro-netteté',

      // Composition
      'dynamic_framing': 'Recadrage dynamique',
      'Recadrage Impactant': 'Recadrage impactant',
      'wide_framing': 'Cadrage large',
      'tight_framing': 'Cadrage serré',
      'composition': 'Composition',
      'composition_refinement': 'Raffinement composition',

      // Contrast
      'contrast_enhancement': 'Renforcement contraste',
      'dramatic_shadows': 'Ombres dramatiques',
      'cinematic_contrast': 'Contraste cinématique',
      'shadow_recovery': 'Récupération ombres',

      // Technical
      'exposure_correction': 'Correction exposition',
      'white_balance': 'Balance des blancs',
      'noise_reduction': 'Réduction bruit',

      // Polish
      'subtle_clarity': 'Clarté subtile',
      'micro_saturation_boost': 'Micro-saturation',
      'soft_shadows': 'Ombres douces',
      'tone_refinement': 'Raffinement tons',

      // Product
      'product_highlighting': 'Mise en valeur produit',
      'professional_polish': 'Finition professionnelle',
      'texture_refinement': 'Raffinement texture',
      'fabric_detail': 'Détails tissus',

      // Specific
      'Éclairage Dynamique': 'Éclairage dynamique',
    };

    return translations[aspect] || aspect.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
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

    <Carousel setApi={setCarouselApi} className={`w-full ${highlight ? 'ring-2 ring-primary/40 rounded-lg animate-pulse' : ''}`}>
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
                    className="w-full aspect-square object-cover hover:border-primary transition-colors photo-frame"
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
                    <div className="absolute bottom-2 left-24 bg-amber-500/90 backdrop-blur-sm px-2 py-1 rounded-full border border-amber-600/30" title={(variantData?.fallback_reason || variant.scores?.fallback_reason) || 'Score estimé - analyse partielle'}>
                      <span className="text-white text-xs font-semibold">
                        ⚠️ Estimé
                      </span>
                    </div>
                  )}

                  {/* Badge amélioration - positionné sous le bouton zoom */}
                  {improvement > 0 && (
                    <div className="absolute top-12 right-2 bg-green-500/90 backdrop-blur-sm px-2 py-1 rounded-full">
                      <span className="text-white text-xs font-bold">
                        +{improvement.toFixed(1)}
                      </span>
                    </div>
                  )}

                  {/* 🔬 A1: HD badge when ESRGAN upscaled */}
                  {variant.upscaled && (
                    <div className="absolute top-2 right-2 bg-violet-600/90 backdrop-blur-sm px-2 py-0.5 rounded-full border border-violet-400/30 z-10">
                      <span className="text-white text-[10px] font-bold tracking-wider">
                        {t('variant.hd')}
                      </span>
                    </div>
                  )}

                  {/* 🏆 v14.2: Expert's Choice badge + v14.5 C.3: Accept button */}
                  {bestVariantIndex === idx && (
                    <div className="absolute top-2 left-2 flex flex-col gap-1 animate-fade-in max-w-[70%]">
                      <div className="bg-amber-500/95 backdrop-blur-sm px-2.5 py-1 rounded-full border border-amber-300/40 shadow-lg">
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
                          className="bg-amber-500 hover:bg-amber-600 text-white text-xs h-7 px-2 min-h-[44px]"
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
                          <div role="button" aria-label="View detailed scores" className="absolute bottom-2 right-2 bg-slate-800/90 backdrop-blur-sm p-1.5 rounded-full cursor-pointer hover:bg-slate-700/90 transition-colors">
                            <BarChart3 className="w-4 h-4 text-white" />
                          </div>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="w-64 p-3">
                          <div className="space-y-2">
                            <p className="font-semibold text-sm mb-2">
                              {language === 'fr' ? 'Scores Détaillés' : 'Detailed Scores'}
                            </p>

                            {/* Identity Score */}
                            <div className="flex items-center gap-2">
                              <User className="w-3 h-3 text-blue-400" />
                              <span className="text-xs w-16">{language === 'fr' ? 'Identité' : 'Identity'}</span>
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
                              <Palette className="w-3 h-3 text-purple-400" />
                              <span className="text-xs w-16">{language === 'fr' ? 'Thème' : 'Theme'}</span>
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
                              <Sparkles className="w-3 h-3 text-amber-400" />
                              <span className="text-xs w-16">{language === 'fr' ? 'Esthétique' : 'Aesthetics'}</span>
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
                              <Settings2 className="w-3 h-3 text-green-400" />
                              <span className="text-xs w-16">{language === 'fr' ? 'Technique' : 'Technical'}</span>
                              <Progress
                                value={(variantData.technical_quality ?? variantData.technical ?? 7) * 10}
                                className="h-1.5 flex-1"
                              />
                              <span className="text-xs font-mono w-8">
                                {(variantData.technical_quality ?? variantData.technical ?? 7).toFixed(1)}
                              </span>
                            </div>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                </div>

                {/* Strategy details */}
                {(() => {
                  const variantStrategy = variant.strategy;
                  const fallbackStrategy = strategies && strategies[idx];
                  const strategySource = variantStrategy || fallbackStrategy;

                  if (!strategySource) return null;

                  return (
                    <StrategyDetailView
                      strategy={{
                        name: variantStrategy?.name || fallbackStrategy?.name || `Combinaison ${idx + 1}`,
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
                            variant={refinedVariants.has(idx) ? "secondary" : "outline"}
                            size="icon"
                            disabled={isAnalyzing || isRefining || refinedVariants.has(idx)}
                            className={`flex-shrink-0 min-h-[44px] min-w-[44px] ${refinedVariants.has(idx) ? "opacity-50" : ""}`}
                            aria-label={language === 'fr' ? `Affiner variante ${idx + 1}` : `Refine variant ${idx + 1}`}
                          >
                            <Wand2 className="w-4 h-4" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent side="top">
                          {refinedVariants.has(idx)
                            ? (language === 'fr' ? 'Déjà affiné' : 'Already refined')
                            : (language === 'fr' ? 'Affiner cette variante' : 'Refine this variant')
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
