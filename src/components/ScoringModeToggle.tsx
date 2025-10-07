import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Shield, Sparkles } from "lucide-react";

interface ScoringModeToggleProps {
  mode: 'faithful' | 'aesthetic';
  onToggle: (mode: 'faithful' | 'aesthetic') => void;
}

/**
 * Minimalist toggle for scoring mode selection
 * "Fidèle" (Faithful) = Preserve subject identity
 * "Esthétique" (Aesthetic) = Maximize visual appeal
 */
export const ScoringModeToggle = ({ mode, onToggle }: ScoringModeToggleProps) => {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">Type de rendu et notation</Label>
      
      <div className="grid grid-cols-2 gap-2 p-1 bg-muted/30 rounded-lg">
        {/* Fidèle Mode */}
        <Button
          type="button"
          variant={mode === 'faithful' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => onToggle('faithful')}
          className={`flex items-center gap-2 h-auto py-2 transition-all ${
            mode === 'faithful' 
              ? 'bg-primary text-primary-foreground' 
              : 'hover:bg-muted'
          }`}
        >
          <Shield className="w-4 h-4" />
          <div className="text-left">
            <div className="text-xs font-semibold">Fidèle</div>
          </div>
        </Button>

        {/* Esthétique Mode */}
        <Button
          type="button"
          variant={mode === 'aesthetic' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => onToggle('aesthetic')}
          className={`flex items-center gap-2 h-auto py-2 transition-all ${
            mode === 'aesthetic' 
              ? 'bg-primary text-primary-foreground' 
              : 'hover:bg-muted'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <div className="text-left">
            <div className="text-xs font-semibold">Créatif</div>
          </div>
        </Button>
      </div>

      {/* Explanatory line */}
      <p className="text-[10px] text-destructive leading-tight">
        {mode === 'faithful' 
          ? '🛡️ Préserve l\'identité du sujet (visage, produit...) avant tout'
          : '✨ Rendu créatif : privilégie l\'impact visuel et les transformations audacieuses'
        }
      </p>
    </div>
  );
};
