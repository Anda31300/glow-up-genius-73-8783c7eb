import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { formatSummary } from "@/lib/utils";

interface SuccessConfirmationDialogProps {
  open: boolean;
  gain: number;
  summary: string;
  mode: 'intense' | 'balanced' | 'subtle';
  onContinue: () => void;
  onStop: () => void;
}

export const SuccessConfirmationDialog = ({
  open,
  gain,
  summary,
  mode,
  onContinue,
  onStop
}: SuccessConfirmationDialogProps) => {
  const { points, explanation } = formatSummary(summary);
  
  const modeEmojis = {
    intense: '🔥',
    balanced: '⚖️',
    subtle: '🌿'
  };

  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="max-w-lg">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-2xl flex items-center gap-2">
            {modeEmojis[mode]} Excellente progression !
          </AlertDialogTitle>
          <AlertDialogDescription className="text-base space-y-4 pt-4">
            <p className="text-foreground">
              Vous avez gagné <strong className="text-primary">+{gain.toFixed(1)} points</strong> par rapport à votre image originale.
            </p>
            
            {points.length > 0 && (
              <div className="space-y-3">
                <p className="font-medium text-foreground">Améliorations réalisées :</p>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {points.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="font-medium text-foreground">{idx + 1}.</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                {explanation && (
                  <p className="text-xs text-muted-foreground italic pt-2 border-t border-border/50">
                    {explanation}
                  </p>
                )}
              </div>
            )}
            
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 mt-4">
              <p className="text-sm text-foreground">
                ⚠️ <strong>Attention :</strong> Poursuivre les améliorations peut altérer l'authenticité de votre photo.
              </p>
            </div>
            
            <p className="text-foreground font-medium pt-2">
              Souhaitez-vous continuer les améliorations ?
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onStop}>
            Non, conserver l'image
          </AlertDialogCancel>
          <AlertDialogAction onClick={onContinue}>
            Oui, continuer
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
