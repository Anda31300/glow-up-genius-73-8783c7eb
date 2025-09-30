import { X, Star } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import portraitBefore from "@/assets/example-portrait-before.jpg";
import portraitAfter from "@/assets/example-portrait-after.jpg";
import landscapeBefore from "@/assets/example-landscape-before.jpg";
import landscapeAfter from "@/assets/example-landscape-after.jpg";
import productBefore from "@/assets/example-product-before.jpg";
import productAfter from "@/assets/example-product-after.jpg";

interface ExamplesSectionProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ExamplesSection = ({ open, onOpenChange }: ExamplesSectionProps) => {
  const examples = [
    {
      id: 1,
      category: "Portrait",
      before: portraitBefore,
      after: portraitAfter,
      score: 92,
      improvements: ["✨ Lumière studio parfaite", "📐 Angle flatté optimisé", "🎨 Couleurs éclatantes"]
    },
    {
      id: 2,
      category: "Paysage",
      before: landscapeBefore,
      after: landscapeAfter,
      score: 95,
      improvements: ["🌅 Lumière golden hour", "🎯 Horizon parfaitement nivelé", "💎 Détails cristallins"]
    },
    {
      id: 3,
      category: "Produit",
      before: productBefore,
      after: productAfter,
      score: 90,
      improvements: ["💡 Éclairage professionnel", "🎯 Focus ultra-précis", "🏆 Qualité e-commerce"]
    }
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Star className="w-6 h-6 text-primary" />
            Exemples d'Amélioration AI
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-8 py-4">
          {examples.map((example) => (
            <div key={example.id} className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">{example.category}</h3>
                <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full">
                  <Star className="w-4 h-4 text-primary fill-primary" />
                  <span className="font-bold text-primary">{example.score}/100</span>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Avant</p>
                  <div className="relative aspect-video rounded-lg overflow-hidden border-2 border-border">
                    <img 
                      src={example.before} 
                      alt={`${example.category} avant`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium text-primary">Après amélioration AI</p>
                  <div className="relative aspect-video rounded-lg overflow-hidden border-2 border-primary shadow-coral">
                    <img 
                      src={example.after} 
                      alt={`${example.category} après`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold">Améliorations appliquées:</p>
                <ul className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {example.improvements.map((improvement, idx) => (
                    <li 
                      key={idx}
                      className="text-sm px-3 py-2 bg-primary/5 border border-primary/20 rounded-lg"
                    >
                      ✨ {improvement}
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
              Commencer maintenant
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ExamplesSection;
