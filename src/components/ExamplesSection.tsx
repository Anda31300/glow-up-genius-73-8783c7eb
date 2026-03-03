import { X, Star } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import portraitBefore from "@/assets/example-portrait-before-new.jpg";
import portraitAfter from "@/assets/example-portrait-after-new.jpg";
import landscapeBefore from "@/assets/example-landscape-before-new.jpg";
import landscapeAfter from "@/assets/example-landscape-after-new.jpg";
import productBefore from "@/assets/example-product-before-new.jpg";
import productAfter from "@/assets/example-product-after-new.jpg";

interface ExamplesSectionProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ExamplesSection = ({ open, onOpenChange }: ExamplesSectionProps) => {
  const { t } = useLanguage();
  const examples = [
    {
      id: 1,
      category: "Selfie/Portrait",
      subCategory: "Face",
      derivatives: ["Social Media", "LinkedIn"],
      before: portraitBefore,
      after: portraitAfter,
      scoreBefore: 5.5,
      scoreAfter: 9.5,
      improvements: [t('examples.portrait.imp1'), t('examples.portrait.imp2'), t('examples.portrait.imp3'), t('examples.portrait.imp4')]
    },
    {
      id: 2,
      category: "Nature/Landscape",
      subCategory: "Full View",
      derivatives: ["Travel", "Social Media"],
      before: landscapeBefore,
      after: landscapeAfter,
      scoreBefore: 5.0,
      scoreAfter: 9.5,
      improvements: [t('examples.landscape.imp1'), t('examples.landscape.imp2'), t('examples.landscape.imp3'), t('examples.landscape.imp4')]
    },
    {
      id: 3,
      category: "Products",
      subCategory: "Full Product",
      derivatives: ["Marketplace", "E-commerce"],
      before: productBefore,
      after: productAfter,
      scoreBefore: 4.5,
      scoreAfter: 9.5,
      improvements: [t('examples.product.imp1'), t('examples.product.imp2'), t('examples.product.imp3'), t('examples.product.imp4')]
    }
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[75vh] overflow-y-auto p-4">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Star className="w-6 h-6 text-primary" />
            {t('hero.examples.dialogTitle')}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-8 py-4">
          {examples.map((example) => (
            <div key={example.id} className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="space-y-1">
                  <h3 className="text-xl font-semibold">{example.category}</h3>
                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                      {example.subCategory}
                    </span>
                    {example.derivatives.map((deriv, i) => (
                      <span key={i} className="text-xs bg-secondary/10 text-secondary px-2 py-1 rounded">
                        {deriv}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    {t('hero.examples.beforeLabel')} ({t('hero.examples.scoreLabel')}: {example.scoreBefore}/10)
                  </p>
                  <div className="relative aspect-square rounded-lg overflow-hidden border-2 border-border">
                    <img
                      src={example.before}
                      alt={`${example.category} ${t('hero.examples.beforeLabel').toLowerCase()}`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-primary">
                      {t('hero.examples.afterLabel')}
                    </p>
                    <span className="text-xs font-bold bg-primary/10 text-primary px-2 py-1 rounded">
                      {t('hero.examples.pointsGain').replace('{points}', (example.scoreAfter - example.scoreBefore).toFixed(1))}
                    </span>
                  </div>
                  <div className="relative aspect-square rounded-lg overflow-hidden border-2 border-primary shadow-coral">
                    <img
                      src={example.after}
                      alt={`${example.category} ${t('hero.examples.afterLabel').toLowerCase()}`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold">{t('hero.examples.improvementsLabel')}</p>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {example.improvements.map((improvement, idx) => (
                    <li 
                      key={idx}
                      className="text-sm px-3 py-2 bg-primary/5 border border-primary/20 rounded-lg flex items-start gap-2"
                    >
                      <span className="text-primary mt-0.5">✓</span>
                      <span>{improvement}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {example.id < examples.length && (
                <div className="border-t border-border pt-4" />
              )}
            </div>
          ))}

          <div className="pt-4 text-center">
            <Button
              onClick={() => onOpenChange(false)}
              size="lg"
              className="gradient-hero text-white"
            >
              {t('hero.examples.startButton')}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ExamplesSection;
