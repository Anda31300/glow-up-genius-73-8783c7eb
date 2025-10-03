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
}

export const VariantCarousel = ({ 
  variants, 
  variantScores,
  currentScore,
  onSelect, 
  isAnalyzing = false 
}: VariantCarouselProps) => {
  const { t } = useLanguage();
  
  return (
    <Carousel className="w-full">
      <CarouselContent className="-ml-2 md:-ml-4">
        {variants.map((variant, idx) => {
          const variantData = variantScores?.get(idx);
          const score = variantData?.final_score ?? variantData?.score ?? currentScore;
          const scoreDisplay = typeof score === 'number' ? score : currentScore;
          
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
                  
                  {/* Badge modèle en haut à gauche (si disponible) */}
                  {variant.model && (
                    <div className="absolute top-2 left-2 bg-secondary/90 backdrop-blur-sm px-2 py-1 rounded-full">
                      <span className="text-xs font-semibold uppercase">
                        {variant.model.split('/').pop()}
                      </span>
                    </div>
                  )}
                  
                  {/* Badge amélioration (si meilleur que le score actuel) */}
                  {scoreDisplay > currentScore && (
                    <div className="absolute top-2 right-12 bg-green-500/90 backdrop-blur-sm px-2 py-1 rounded-full">
                      <span className="text-white text-xs font-bold">
                        +{(scoreDisplay - currentScore).toFixed(1)}
                      </span>
                    </div>
                  )}
                </div>
                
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
