import { X, Star } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ExamplesSectionProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ExamplesSection = ({ open, onOpenChange }: ExamplesSectionProps) => {
  const examples = [
    {
      id: 1,
      category: "Portrait",
      before: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=50",
      after: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80",
      score: 85,
      improvements: ["Better lighting", "Enhanced clarity", "Balanced colors"]
    },
    {
      id: 2,
      category: "Landscape",
      before: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=50",
      after: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80",
      score: 92,
      improvements: ["Vibrant colors", "Sharp details", "Perfect contrast"]
    },
    {
      id: 3,
      category: "Product",
      before: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=50",
      after: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80",
      score: 88,
      improvements: ["Clean background", "Enhanced focus", "Professional look"]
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
