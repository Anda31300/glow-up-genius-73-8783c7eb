import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ImageViewer } from "@/components/ImageViewer";
import { useLanguage } from "@/contexts/LanguageContext";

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
  const { t } = useLanguage();
  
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
                  
                  {/* Badge score en bas à gauche */}
                  <div className="absolute bottom-2 left-2 bg-primary/90 backdrop-blur-sm px-3 py-1.5 rounded-full border border-primary-foreground/20">
                    <span className="text-white font-bold text-sm">
                      {scoreDisplay.toFixed(1)}/10
                    </span>
                  </div>
                  
                  {/* Badge amélioration (si meilleur que le score actuel) */}
                  {improvement > 0 && (
                    <div className="absolute top-2 right-12 bg-green-500/90 backdrop-blur-sm px-2 py-1 rounded-full">
                      <span className="text-white text-xs font-bold">
                        +{improvement.toFixed(1)}
                      </span>
                    </div>
                  )}
                </div>
                
                {strategies && strategies[idx] && (
                  <div className="text-xs space-y-1 mb-2 px-3 py-2 bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg border border-primary/20">
                    <div className="font-semibold text-primary flex items-center gap-1">
                      <span>🧪</span>
                      <span>{strategies[idx].name || `Combinaison ${idx + 1}`}</span>
                    </div>
                    
                    {/* ✅ PHASE 4: Afficher l'approche détaillée */}
                    {strategies[idx].approach && (
                      <div className="text-muted-foreground text-[11px] leading-relaxed italic">
                        "{strategies[idx].approach}"
                      </div>
                    )}
                    
                    {/* ✅ PHASE 4: Afficher les aspects avec leurs labels humanisés (priority 1 uniquement) */}
                    {strategies[idx].aspects && strategies[idx].aspects.length > 0 && (
                      <div className="text-muted-foreground flex flex-wrap gap-1 max-h-20 overflow-y-auto mt-2">
                        {strategies[idx].aspects
                          .filter((aspect: any) => {
                            // Si c'est un objet avec priority, filtrer priority 1
                            if (typeof aspect === 'object' && aspect.priority) {
                              return aspect.priority === 1;
                            }
                            // Si c'est une string, l'afficher
                            return true;
                          })
                          .map((aspect: any, i: number) => {
                            const aspectStr = typeof aspect === 'object' ? (aspect.label || aspect.aspect) : aspect;
                            return (
                              <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 bg-white/50 rounded-full text-[10px]">
                                🔥 {humanizeAspectCore(aspectStr)}
                              </span>
                            );
                          })}
                      </div>
                    )}
                  </div>
                )}
                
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
    </Carousel>
  );
};
