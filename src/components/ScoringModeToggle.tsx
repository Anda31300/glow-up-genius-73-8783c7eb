import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Shield, Sparkles, Lock } from "lucide-react";

interface ScoringModeToggleProps {
  mode: 'faithful' | 'creative';
  onToggle: (mode: 'faithful' | 'creative') => void;
  isCreativeLocked?: boolean; // v9.6: Lock creative mode when Magic Eraser is active
}

/**
 * Minimalist toggle for scoring mode selection
 * "Fidèle" (Faithful) = Preserve subject identity
 * "Esthétique" (Aesthetic) = Maximize visual appeal
 *
 * v9.6: Added isCreativeLocked prop to disable Creative mode when Magic Eraser is active
 */
export const ScoringModeToggle = ({ mode, onToggle, isCreativeLocked = false }: ScoringModeToggleProps) => {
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

        {/* Créatif Mode - with Lock state when Magic Eraser is active */}
        <div className="relative">
          <Button
            type="button"
            variant={mode === 'creative' && !isCreativeLocked ? 'default' : 'ghost'}
            size="sm"
            onClick={() => !isCreativeLocked && onToggle('creative')}
            disabled={isCreativeLocked}
            className={`w-full flex items-center gap-2 h-auto py-2 transition-all ${
              isCreativeLocked
                ? 'opacity-50 cursor-not-allowed bg-gray-50 hover:bg-gray-50'
                : mode === 'creative'
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <div className="text-left">
              <div className="text-xs font-semibold">Créatif</div>
            </div>
          </Button>

          {/* Lock badge - positioned like Banana Pro premium badge */}
          {isCreativeLocked && (
            <div className="absolute -top-1 -right-1 bg-gray-100 rounded-full p-1 border border-gray-200 z-10">
              <Lock className="w-3 h-3 text-gray-500" />
            </div>
          )}
        </div>
      </div>

      {/* Lock warning message - displayed when Creative is locked */}
      {isCreativeLocked && (
        <p className="text-[10px] text-destructive leading-tight font-medium">
          🔒 Creative mode is unavailable with the "Remove anything/anyone" option
        </p>
      )}

      {/* Normal explanatory line - only shown when not locked */}
      {!isCreativeLocked && (
        <p className="text-[10px] text-muted-foreground leading-tight">
          {mode === 'faithful'
            ? '🛡️ Préserve l\'identité du sujet (visage, produit...) avant tout'
            : '✨ Rendu créatif : privilégie l\'impact visuel et les transformations audacieuses'
          }
        </p>
      )}
    </div>
  );
};
