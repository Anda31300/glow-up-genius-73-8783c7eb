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
      <AlertDialogContent className="max-w-[85vw] sm:max-w-md mx-auto max-h-[75vh] overflow-y-auto p-3 sm:p-4">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg sm:text-xl text-center mb-3 sm:mb-4">
            Quel style d'amélioration préférez-vous ?
          </AlertDialogTitle>
          <AlertDialogDescription className="sr-only">
            Choisissez le mode d'amélioration adapté à vos besoins
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <div className="space-y-2 sm:space-y-3">
          <Button
            variant="outline"
            className="w-full h-auto py-3 px-3 sm:py-4 sm:px-4 flex flex-col items-start gap-1.5 hover:bg-destructive/10 hover:border-destructive transition-all"
            onClick={() => onSelect('intense')}
          >
            <div className="flex items-center gap-3 w-full">
              <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-destructive shrink-0" />
              <div className="flex-1 text-left">
                <div className="font-semibold text-sm sm:text-base text-foreground">INTENSE</div>
                <div className="text-xs sm:text-sm text-muted-foreground">Transformations audacieuses et visibles</div>
              </div>
            </div>
            <div className="text-[10px] sm:text-xs text-muted-foreground pl-7">
              → Gains significatifs (+1.75 à +2.5 pts attendus)
            </div>
          </Button>

          <Button
            variant="outline"
            className="w-full h-auto py-3 px-3 sm:py-4 sm:px-4 flex flex-col items-start gap-1.5 hover:bg-primary/10 hover:border-primary transition-all border-2 border-primary/50"
            onClick={() => onSelect('balanced')}
          >
            <div className="flex items-center gap-3 w-full">
              <Scale className="w-4 h-4 sm:w-5 sm:h-5 text-primary shrink-0" />
              <div className="flex-1 text-left">
                <div className="font-semibold text-sm sm:text-base text-foreground flex items-center gap-2">
                  ÉQUILIBRÉ
                  <span className="text-[10px] sm:text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded">Recommandé</span>
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground">Juste milieu entre qualité et fidélité</div>
              </div>
            </div>
            <div className="text-[10px] sm:text-xs text-muted-foreground pl-7">
              → Gains modérés (+1.25 à +2 pts attendus)
            </div>
          </Button>

          <Button
            variant="outline"
            className="w-full h-auto py-3 px-3 sm:py-4 sm:px-4 flex flex-col items-start gap-1.5 hover:bg-secondary/10 hover:border-secondary transition-all"
            onClick={() => onSelect('subtle')}
          >
            <div className="flex items-center gap-3 w-full">
              <Leaf className="w-4 h-4 sm:w-5 sm:h-5 text-secondary shrink-0" />
              <div className="flex-1 text-left">
                <div className="font-semibold text-sm sm:text-base text-foreground">SUBTIL</div>
                <div className="text-xs sm:text-sm text-muted-foreground">Améliorations discrètes, proche de l'original</div>
              </div>
            </div>
            <div className="text-[10px] sm:text-xs text-muted-foreground pl-7">
              → Gains discrets (+0.75 à +1.5 pts attendus)
            </div>
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};
