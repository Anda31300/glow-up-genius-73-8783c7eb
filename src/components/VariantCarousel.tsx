import { useState } from "react";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ImageViewer } from "@/components/ImageViewer";
import { useLanguage } from "@/contexts/LanguageContext";
import { StrategyDetailView } from "@/components/StrategyDetailView";
import { supabase } from "@/integrations/supabase/client";
import { Maximize2, Loader2, Download } from "lucide-react";
import { toast } from "sonner";

interface VariantCarouselProps {
  variants: Array<{ 
    url: string; 
    model?: string;
  }>;
  variantScores?: Map<number, any>;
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
}

export const VariantCarousel = ({
  variants,
  variantScores,
  currentScore,
  onSelect,
  isAnalyzing = false,
  highlight = false,
  strategies
}: VariantCarouselProps) => {
  const { t, language } = useLanguage();
  const [upscalingIndex, setUpscalingIndex] = useState<number | null>(null);
  const [upscalingScale, setUpscalingScale] = useState<2 | 4>(2);

  // Track upscaled URLs per variant: { variantIndex: { x2: url, x4: url } }
  const [upscaledUrls, setUpscaledUrls] = useState<Record<number, { x2?: string; x4?: string }>>({});

  // Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxVariantIdx, setLightboxVariantIdx] = useState<number | null>(null);
  const [lightboxImageUrl, setLightboxImageUrl] = useState<string>('');

  // 🔍 Progressive HD Upscale handler using Real-ESRGAN
  const handleUpscale = async (idx: number, originalImageUrl: string, scale: 2 | 4) => {
    if (upscalingIndex !== null) return; // Prevent multiple simultaneous upscales

    // Check if already upscaled at this level
    if (upscaledUrls[idx]?.[scale === 2 ? 'x2' : 'x4']) {
      // Already have this scale, just show in lightbox
      setLightboxImageUrl(upscaledUrls[idx][scale === 2 ? 'x2' : 'x4']!);
      setLightboxVariantIdx(idx);
      setLightboxOpen(true);
      return;
    }

    setUpscalingIndex(idx);
    setUpscalingScale(scale);

    toast.info(
      language === 'fr' ? `Amélioration x${scale} en cours...` : `x${scale} Enhancement...`,
      {
        description: language === 'fr'
          ? `Agrandissement x${scale} sans perte de qualité`
          : `x${scale} enlargement without quality loss`,
        duration: 15000
      }
    );

    try {
      console.log(`[VariantCarousel] Starting x${scale} upscale for variant`, idx);

      // Always upscale from original to avoid quality loss cascade
      const { data, error } = await supabase.functions.invoke('upscale-image', {
        body: { imageUrl: originalImageUrl, scaleFactor: scale }
      });

      if (error) {
        console.error('[VariantCarousel] Upscale error:', error);
        throw error;
      }

      if (!data?.upscaledUrl) {
        throw new Error('No upscaled URL returned');
      }

      console.log(`[VariantCarousel] x${scale} Upscale complete:`, data.upscaledUrl.substring(0, 80));

      // Store the upscaled URL
      setUpscaledUrls(prev => ({
        ...prev,
        [idx]: {
          ...prev[idx],
          [scale === 2 ? 'x2' : 'x4']: data.upscaledUrl
        }
      }));

      // Open in lightbox
      setLightboxImageUrl(data.upscaledUrl);
      setLightboxVariantIdx(idx);
      setLightboxOpen(true);

      toast.success(
        language === 'fr' ? `Image x${scale} prête !` : `x${scale} Image ready!`,
        {
          description: language === 'fr'
            ? 'Cliquez sur l\'image pour voir en plein écran'
            : 'Click image to view fullscreen'
        }
      );

    } catch (err: any) {
      console.error('[VariantCarousel] Upscale failed:', err);
      toast.error(language === 'fr' ? 'Échec de l\'upscale' : 'Upscale failed', {
        description: err.message || 'Unknown error'
      });
    } finally {
      setUpscalingIndex(null);
    }
  };

  // Download handler for lightbox
  const handleDownload = (url: string, idx: number, scale: number) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = `variant-${idx + 1}-x${scale}.png`;
    a.click();
  };
  
  // 🎯 Humaniser les aspects techniques avec support des emojis de priorité
  const humanizeAspect = (aspect: string): string => {
    // Extraire l'emoji de priorité si présent (🔥 = priority 1, ✨ = priority 3)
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
      
      // Polish (aspects subtils)
      'subtle_clarity': 'Clarté subtile',
      'micro_saturation_boost': 'Micro-saturation',
      'soft_shadows': 'Ombres douces',
      'tone_refinement': 'Raffinement tons',
      
      // Product
      'product_highlighting': 'Mise en valeur produit',
      'professional_polish': 'Finition professionnelle',
      'texture_refinement': 'Raffinement texture',
      'fabric_detail': 'Détails tissus',
      
      // Expression spécifiques
      'Éclairage Dynamique': 'Éclairage dynamique',
    };
    
    return translations[aspect] || aspect.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };
  
  return (
    <Carousel className={`w-full ${highlight ? 'ring-2 ring-primary/40 rounded-lg animate-pulse' : ''}`}>
      <CarouselContent className="-ml-2 md:-ml-4">
        {variants.map((variant, idx) => {
          const variantData = variantScores?.get(idx);
          // Utiliser en priorité le score inline de la variante si présent
          const inlineScore = (variant as any)?.scores?.final_score ?? (variant as any)?.scores?.score;
          const score = inlineScore ?? variantData?.final_score ?? variantData?.score ?? currentScore;
          const scoreDisplay = typeof score === 'number' ? score : currentScore;
          
          // Calculer le delta à partir des scores arrondis affichés
          const displayedVariant = Number(scoreDisplay.toFixed(1));
          const displayedCurrent = Number(currentScore.toFixed(1));
          const improvement = displayedVariant - displayedCurrent;
          
          return (
            <CarouselItem key={idx} className="pl-2 md:pl-4 basis-4/5 sm:basis-3/4 md:basis-1/2">
              <div className="space-y-3">
                {/* Image miniature avec loupe */}
                <div className="relative group">
                  <img 
                    src={variant.url}
                    alt={`Variant ${idx + 1}`}
                    className="w-full aspect-square object-cover rounded-lg border-2 border-border hover:border-primary transition-colors"
                  />
                  
                  {/* Loupe pour agrandir */}
                  <ImageViewer
                    src={variant.url}
                    alt={`Variant ${idx + 1}`}
                  />

                  {/* 🔍 Progressive Zoom buttons */}
                  <div className="absolute top-2 left-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    {/* x2 Zoom button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpscale(idx, variant.url, 2);
                      }}
                      disabled={upscalingIndex !== null}
                      className={`bg-black/60 hover:bg-black/80 backdrop-blur-sm px-2 py-1 rounded-full transition-all disabled:opacity-50 ${upscaledUrls[idx]?.x2 ? 'ring-2 ring-green-400' : ''}`}
                      title={language === 'fr' ? 'Zoom x2' : 'Zoom x2'}
                    >
                      {upscalingIndex === idx && upscalingScale === 2 ? (
                        <Loader2 className="w-3 h-3 text-white animate-spin" />
                      ) : (
                        <span className="text-white text-xs font-bold">x2</span>
                      )}
                    </button>

                    {/* x4 Ultra Zoom button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpscale(idx, variant.url, 4);
                      }}
                      disabled={upscalingIndex !== null}
                      className={`bg-black/60 hover:bg-black/80 backdrop-blur-sm px-2 py-1 rounded-full transition-all disabled:opacity-50 ${upscaledUrls[idx]?.x4 ? 'ring-2 ring-green-400' : ''}`}
                      title={language === 'fr' ? 'Ultra Zoom x4 (HD)' : 'Ultra Zoom x4 (HD)'}
                    >
                      {upscalingIndex === idx && upscalingScale === 4 ? (
                        <Loader2 className="w-3 h-3 text-white animate-spin" />
                      ) : (
                        <span className="text-white text-xs font-bold">x4</span>
                      )}
                    </button>
                  </div>
                  
                  {/* Badge score en bas à gauche */}
                  <div className="absolute bottom-2 left-2 bg-primary/90 backdrop-blur-sm px-3 py-1.5 rounded-full border border-primary-foreground/20">
                    <span className="text-white font-bold text-sm">
                      {scoreDisplay.toFixed(1)}/10
                    </span>
                  </div>

                  {/* 🎨 NEW: Badge "Score estimé" si fallback */}
                  {(variantData?.is_fallback_score || (variant as any)?.scores?.is_fallback_score) && (
                    <div className="absolute bottom-2 left-24 bg-amber-500/90 backdrop-blur-sm px-2 py-1 rounded-full border border-amber-600/30" title={(variantData?.fallback_reason || (variant as any)?.scores?.fallback_reason) || 'Score estimé - analyse partielle'}>
                      <span className="text-white text-xs font-semibold">
                        ⚠️ Estimé
                      </span>
                    </div>
                  )}

                  {/* Badge amélioration (si meilleur que le score actuel) */}
                  {improvement > 0 && (
                    <div className="absolute top-2 right-12 bg-green-500/90 backdrop-blur-sm px-2 py-1 rounded-full">
                      <span className="text-white text-xs font-bold">
                        +{improvement.toFixed(1)}
                      </span>
                    </div>
                  )}
                </div>
                
                {/* 🎯 CRITICAL FIX: Prioritize variant.strategy (attached data) over strategies[idx] (external array) */}
                {(() => {
                  // Priority 1: Use strategy attached to variant (from backend passthrough)
                  const variantStrategy = variant.strategy;
                  // Priority 2: Fallback to external strategies array (legacy)
                  const fallbackStrategy = strategies && strategies[idx];

                  // Determine which source to use
                  const strategySource = variantStrategy || fallbackStrategy;

                  if (!strategySource) return null;

                  return (
                    <StrategyDetailView
                      strategy={{
                        strategyName: variantStrategy?.name || fallbackStrategy?.name || `Combinaison ${idx + 1}`,  // ✅ Simplified: removed deprecated .title
                        improvementApproach: variantStrategy?.description || fallbackStrategy?.approach || '',
                        combinedAspects: variantStrategy?.aspects || fallbackStrategy?.aspects || [],
                        weightDistribution: (variantStrategy as any)?.weightDistribution || (fallbackStrategy as any)?.weightDistribution
                      }}
                      variantIndex={idx}
                      variantScore={scoreDisplay}
                      currentScore={currentScore}
                    />
                  );
                })()}
                
                {/* Bouton sélectionner */}
                <Button 
                  onClick={() => onSelect(idx)} 
                  className="w-full"
                  disabled={isAnalyzing}
                >
                  {t('enhancement.selectVariant')} {idx + 1}
                </Button>
              </div>
            </CarouselItem>
          );
        })}
      </CarouselContent>
      <CarouselPrevious className="left-0" />
      <CarouselNext className="right-0" />

      {/* 🔍 HD Lightbox Modal */}
      {lightboxOpen && lightboxVariantIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div className="relative max-w-[95vw] max-h-[95vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            {/* Close button */}
            <button
              onClick={() => setLightboxOpen(false)}
              className="absolute top-2 right-2 z-10 bg-white/20 hover:bg-white/40 backdrop-blur-sm p-2 rounded-full"
            >
              <span className="text-white text-xl">✕</span>
            </button>

            {/* Image */}
            <img
              src={lightboxImageUrl}
              alt={`Variant ${lightboxVariantIdx + 1} HD`}
              className="max-w-full max-h-[85vh] object-contain rounded-lg"
              style={{ cursor: 'zoom-in' }}
              onClick={() => window.open(lightboxImageUrl, '_blank')}
            />

            {/* Controls */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-3 bg-black/60 backdrop-blur-sm px-4 py-2 rounded-full">
              {/* Scale buttons */}
              <button
                onClick={() => handleUpscale(lightboxVariantIdx, variants[lightboxVariantIdx].url, 2)}
                disabled={upscalingIndex !== null}
                className={`px-3 py-1 rounded-full text-sm font-bold transition-all ${
                  upscaledUrls[lightboxVariantIdx]?.x2 && lightboxImageUrl === upscaledUrls[lightboxVariantIdx]?.x2
                    ? 'bg-green-500 text-white'
                    : 'bg-white/20 text-white hover:bg-white/40'
                }`}
              >
                {upscalingIndex === lightboxVariantIdx && upscalingScale === 2 ? (
                  <Loader2 className="w-4 h-4 animate-spin inline" />
                ) : (
                  'x2'
                )}
              </button>

              <button
                onClick={() => handleUpscale(lightboxVariantIdx, variants[lightboxVariantIdx].url, 4)}
                disabled={upscalingIndex !== null}
                className={`px-3 py-1 rounded-full text-sm font-bold transition-all ${
                  upscaledUrls[lightboxVariantIdx]?.x4 && lightboxImageUrl === upscaledUrls[lightboxVariantIdx]?.x4
                    ? 'bg-green-500 text-white'
                    : 'bg-white/20 text-white hover:bg-white/40'
                }`}
              >
                {upscalingIndex === lightboxVariantIdx && upscalingScale === 4 ? (
                  <Loader2 className="w-4 h-4 animate-spin inline" />
                ) : (
                  'x4 HD'
                )}
              </button>

              {/* Separator */}
              <div className="w-px bg-white/30" />

              {/* Download button */}
              <button
                onClick={() => {
                  const scale = lightboxImageUrl === upscaledUrls[lightboxVariantIdx]?.x4 ? 4 : 2;
                  handleDownload(lightboxImageUrl, lightboxVariantIdx, scale);
                }}
                className="px-3 py-1 rounded-full text-sm font-bold bg-blue-500 text-white hover:bg-blue-600 transition-all flex items-center gap-1"
              >
                <Download className="w-4 h-4" />
                {language === 'fr' ? 'Télécharger' : 'Download'}
              </button>
            </div>

            {/* Info badge */}
            <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full">
              <span className="text-white text-sm font-medium">
                Variante {lightboxVariantIdx + 1} •{' '}
                {lightboxImageUrl === upscaledUrls[lightboxVariantIdx]?.x4 ? 'Ultra HD (x4)' : 'HD (x2)'}
              </span>
            </div>
          </div>
        </div>
      )}
    </Carousel>
  );
};
