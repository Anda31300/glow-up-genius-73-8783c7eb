import { Sparkles, Camera, Wand2, Flame, ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNavigate, Link } from "react-router-dom";
import { useHaptic } from "@/hooks/useHaptic";

/**
 * CharacterLockIntroDialog — Onboarding éducatif Character Lock (C3 LOT 2).
 *
 * Triggered automatiquement après le 2ème enhancement humain réussi (CL OFF)
 * via le hook useCharacterLockIntro. Affiche les 3 nuances de manière claire :
 *   1. Photo seule  — Améliorations classiques (Studio Restore + Magic Transform)
 *   2. Personnage seul — Génération AI depuis son profil (Magic Transform only)
 *   3. Photo + Personnage — Synergie premium (fidélité maximale)
 *
 * Backward compat : ne remplace PAS GdprConsentDialog qui reste utilisé dans
 * Settings pour le toggle simple. Ce composant est un overlay éducatif distinct,
 * apparaissant au moment "wow" de la révélation des résultats.
 *
 * UX features :
 *   - Pattern Tailwind animate-in slide + fade (cohérent avec autres dialogs)
 *   - 3 cards visuellement distinctes (icône + couleur palette CyberGlow)
 *   - 2 CTAs : "Activer maintenant" → /settings#character-lock | "Plus tard"
 *   - Lien direct Privacy Policy section #character-lock (anchor C1)
 *   - Haptic feedback sur CTAs
 */

export interface CharacterLockIntroDialogProps {
  open: boolean;
  onClose: () => void;
}

const CharacterLockIntroDialog = ({ open, onClose }: CharacterLockIntroDialogProps) => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const haptic = useHaptic();

  const handleActivate = () => {
    haptic.medium();
    onClose();
    navigate("/characters");
  };

  const handleLater = () => {
    haptic.selection();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) handleLater(); }}>
      <DialogContent className="max-w-md sm:max-w-lg p-0 overflow-hidden" draggableGlass>
        <div className="relative">
          {/* Premium gradient header */}
          <div className="bg-gradient-to-br from-primary/10 via-accent/5 to-transparent px-6 pt-6 pb-3 border-b border-border/50">
            <DialogHeader className="space-y-2">
              <div className="inline-flex items-center gap-2 self-start px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20">
                <Sparkles className="w-3 h-3 text-primary" aria-hidden="true" />
                <span className="text-[10px] font-semibold tracking-wider uppercase text-primary">
                  {t('characterLockIntro.badge')}
                </span>
              </div>
              <DialogTitle className="text-xl font-heading font-bold tracking-tight leading-tight">
                {t('characterLockIntro.title')}
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
                {t('characterLockIntro.subtitle')}
              </DialogDescription>
            </DialogHeader>
          </div>

          {/* 3 nuance cards */}
          <div className="px-6 py-4 space-y-3">
            {/* Card 1 — Photo seule */}
            <div className="flex items-start gap-3 p-3 rounded-xl bg-muted/40 border border-border/50">
              <div className="shrink-0 w-9 h-9 rounded-lg bg-secondary flex items-center justify-center">
                <Camera className="w-4 h-4 text-foreground" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold leading-tight">
                  {t('characterLockIntro.modeImageTitle')}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                  {t('characterLockIntro.modeImageDesc')}
                </p>
              </div>
            </div>

            {/* Card 2 — Personnage seul */}
            <div className="flex items-start gap-3 p-3 rounded-xl bg-muted/40 border border-accent/20">
              <div className="shrink-0 w-9 h-9 rounded-lg bg-accent/15 flex items-center justify-center">
                <Wand2 className="w-4 h-4 text-accent" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold leading-tight">
                  {t('characterLockIntro.modeCharTitle')}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                  {t('characterLockIntro.modeCharDesc')}
                </p>
              </div>
            </div>

            {/* Card 3 — Character Training premium (V32.10 rename) */}
            <div className="relative flex items-start gap-3 p-3 rounded-xl bg-gradient-to-br from-primary/10 via-accent/10 to-primary/5 border border-primary/30 shadow-lg shadow-primary/5">
              <div className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/20 border border-primary/40">
                <Flame className="w-2.5 h-2.5 text-primary" aria-hidden="true" />
                <span className="text-[9px] font-bold tracking-wider uppercase text-primary">
                  {t('characterLockIntro.characterTrainingBadge')}
                </span>
              </div>
              <div className="shrink-0 w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-primary" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0 pr-12">
                <h3 className="text-sm font-semibold leading-tight">
                  {t('characterLockIntro.modeCharacterTrainingTitle')}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                  {t('characterLockIntro.modeCharacterTrainingDesc')}
                </p>
              </div>
            </div>
          </div>

          {/* Privacy link */}
          <div className="px-6 pb-3">
            <Link
              to="/legal/privacy#character-lock"
              className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors underline-offset-2 hover:underline"
              onClick={() => haptic.selection()}
            >
              {t('characterLockIntro.learnMore')}
              <ExternalLink className="w-2.5 h-2.5" aria-hidden="true" />
            </Link>
          </div>

          <DialogFooter className="px-6 pb-5 pt-2 gap-2 sm:gap-2 flex-col-reverse sm:flex-row">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLater}
              className="w-full sm:w-auto"
            >
              {t('characterLockIntro.later')}
            </Button>
            <Button
              size="sm"
              onClick={handleActivate}
              className="w-full sm:w-auto gradient-hero text-white font-semibold"
            >
              <Sparkles className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
              {t('characterLockIntro.activate')}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CharacterLockIntroDialog;
