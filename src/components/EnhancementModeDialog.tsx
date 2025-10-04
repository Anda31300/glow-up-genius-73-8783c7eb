import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Flame, Scale, Leaf } from "lucide-react";

interface EnhancementModeDialogProps {
  open: boolean;
  onSelect: (mode: 'intense' | 'balanced' | 'subtle') => void;
}

export const EnhancementModeDialog = ({ open, onSelect }: EnhancementModeDialogProps) => {
  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="max-w-[92vw] sm:max-w-xl lg:max-w-2xl mx-3 sm:mx-0 max-h-[80vh] overflow-y-auto p-4 sm:p-6">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-xl sm:text-2xl text-center mb-4 sm:mb-6">
            Quel style d'amélioration préférez-vous ?
          </AlertDialogTitle>
          <AlertDialogDescription className="sr-only">
            Choisissez le mode d'amélioration adapté à vos besoins
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <div className="space-y-3 sm:space-y-4">
          <Button
            variant="outline"
            className="w-full h-auto py-4 px-4 sm:py-6 sm:px-6 flex flex-col items-start gap-2 hover:bg-destructive/10 hover:border-destructive transition-all"
            onClick={() => onSelect('intense')}
          >
            <div className="flex items-center gap-3 w-full">
              <Flame className="w-5 h-5 sm:w-6 sm:h-6 text-destructive shrink-0" />
              <div className="flex-1 text-left">
                <div className="font-bold text-base sm:text-lg text-foreground">INTENSE</div>
                <div className="text-sm text-muted-foreground">Transformations audacieuses et visibles</div>
              </div>
            </div>
            <div className="text-xs text-muted-foreground pl-9">
              → Gains significatifs (+1.75 à +2.5 pts attendus)
            </div>
          </Button>

          <Button
            variant="outline"
            className="w-full h-auto py-4 px-4 sm:py-6 sm:px-6 flex flex-col items-start gap-2 hover:bg-primary/10 hover:border-primary transition-all border-2 border-primary/50"
            onClick={() => onSelect('balanced')}
          >
            <div className="flex items-center gap-3 w-full">
              <Scale className="w-5 h-5 sm:w-6 sm:h-6 text-primary shrink-0" />
              <div className="flex-1 text-left">
                <div className="font-bold text-base sm:text-lg text-foreground flex items-center gap-2">
                  ÉQUILIBRÉ
                  <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded">Recommandé</span>
                </div>
                <div className="text-sm text-muted-foreground">Juste milieu entre qualité et fidélité</div>
              </div>
            </div>
            <div className="text-xs text-muted-foreground pl-9">
              → Gains modérés (+1.25 à +2 pts attendus)
            </div>
          </Button>

          <Button
            variant="outline"
            className="w-full h-auto py-4 px-4 sm:py-6 sm:px-6 flex flex-col items-start gap-2 hover:bg-secondary/10 hover:border-secondary transition-all"
            onClick={() => onSelect('subtle')}
          >
            <div className="flex items-center gap-3 w-full">
              <Leaf className="w-5 h-5 sm:w-6 sm:h-6 text-secondary shrink-0" />
              <div className="flex-1 text-left">
                <div className="font-bold text-base sm:text-lg text-foreground">SUBTIL</div>
                <div className="text-sm text-muted-foreground">Améliorations discrètes, proche de l'original</div>
              </div>
            </div>
            <div className="text-xs text-muted-foreground pl-9">
              → Gains discrets (+0.75 à +1.5 pts attendus)
            </div>
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};
