import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Shield, Sparkles, Lock } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface ScoringModeToggleProps {
  mode: 'faithful' | 'creative';
  onToggle: (mode: 'faithful' | 'creative') => void;
  isCreativeLocked?: boolean; // v9.6: Lock creative mode when Magic Eraser is active
  isFaithfulLocked?: boolean; // C5 LOT 4: Lock Faithful in character-only mode (no source image to restore)
}

/**
 * Minimalist toggle for scoring mode selection
 * "Fidèle" (Faithful) = Preserve subject identity
 * "Esthétique" (Aesthetic) = Maximize visual appeal
 *
 * v9.6: Added isCreativeLocked prop to disable Creative mode when Magic Eraser is active
 * C5 LOT 4: Added isFaithfulLocked — Studio Restore needs a source image; in
 * character-only mode (generate from character without upload), only Magic
 * Transform (Creative) is meaningful.
 */
export const ScoringModeToggle = ({ mode, onToggle, isCreativeLocked = false, isFaithfulLocked = false }: ScoringModeToggleProps) => {
  const { t } = useLanguage();

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">{t('scoring.label')}</Label>

      <div className="grid grid-cols-2 gap-2 p-1 bg-muted/30 rounded-lg">
        {/* Fidèle Mode - with Lock state in character-only mode */}
        <div className="relative">
          <Button
            type="button"
            variant={mode === 'faithful' && !isFaithfulLocked ? 'default' : 'ghost'}
            size="sm"
            onClick={() => !isFaithfulLocked && onToggle('faithful')}
            disabled={isFaithfulLocked}
            className={`w-full flex items-center gap-2 h-auto py-2 transition-all ${
              isFaithfulLocked
                ? 'opacity-50 cursor-not-allowed bg-muted hover:bg-muted'
                : mode === 'faithful'
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted'
            }`}
          >
            <Shield className="w-4 h-4" />
            <div className="text-left">
              <div className="text-xs font-semibold">{t('scoring.faithful')}</div>
            </div>
          </Button>

          {isFaithfulLocked && (
            <div className="absolute -top-1 -right-1 bg-muted rounded-full p-1 border border-border z-10">
              <Lock className="w-3 h-3 text-muted-foreground" />
            </div>
          )}
        </div>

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
                ? 'opacity-50 cursor-not-allowed bg-muted hover:bg-muted'
                : mode === 'creative'
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <div className="text-left">
              <div className="text-xs font-semibold">{t('scoring.creative')}</div>
            </div>
          </Button>

          {/* Lock badge - positioned like Banana Pro premium badge */}
          {isCreativeLocked && (
            <div className="absolute -top-1 -right-1 bg-muted rounded-full p-1 border border-border z-10">
              <Lock className="w-3 h-3 text-muted-foreground" />
            </div>
          )}
        </div>
      </div>

      {/* Lock warning message - displayed when Creative is locked */}
      {isCreativeLocked && (
        <p className="text-[10px] text-destructive leading-tight font-medium">
          {t('scoring.creativeLocked')}
        </p>
      )}

      {/* C5 LOT 4: Faithful lock warning (character-only mode) */}
      {isFaithfulLocked && !isCreativeLocked && (
        <p className="text-[10px] text-warning leading-tight font-medium">
          {t('scoring.faithfulLocked')}
        </p>
      )}

      {/* Normal explanatory line - only shown when not locked */}
      {!isCreativeLocked && !isFaithfulLocked && (
        <p className="text-[10px] text-muted-foreground leading-tight">
          {mode === 'faithful'
            ? t('scoring.faithfulDescription')
            : t('scoring.creativeDescription')
          }
        </p>
      )}
    </div>
  );
};
