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
                
                {/* 🧪 Strategy display (minimalist) */}
                {strategies && strategies[idx] && (
                  <div className="text-xs text-muted-foreground mb-2 px-2 py-1 bg-muted/30 rounded">
                    <span className="font-semibold">🧪 Combinaison {idx + 1}:</span> {strategies[idx].name}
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
