import { Sparkles, User as UserIcon } from "lucide-react";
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
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * CharacterCreatePromptDialog — V32.8 PHASE 8.7 PERSONA SOVEREIGNTY.
 *
 * Contextual onboarding nudge triggered POST analyze-image SUCCESSFUL when
 * the user uploaded in image-only mode and has no character at Niveau 4+ yet.
 *
 * Differs from CharacterLockIntroDialog (C3) — that one is generic and
 * triggered after the 2nd successful human enhancement. This one is
 * contextual to the current photo, with zero-friction CTA "Crée 'Moi' à
 * partir de cette photo" that promotes the upload to a character with
 * reference photo + persists the phenotypic profile from the just-computed
 * Gemini analysis.
 *
 * Honors directive utilisateur v3 (audit AXE G).
 */

export interface CharacterCreatePromptDialogProps {
  open: boolean;
  onCreate: () => void;
  onLater: () => void;
}

const CharacterCreatePromptDialog = ({ open, onCreate, onLater }: CharacterCreatePromptDialogProps) => {
  const { t } = useLanguage();

  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && onLater()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="mx-auto w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-2">
            <UserIcon className="w-7 h-7 text-primary" aria-hidden="true" />
          </div>
          <AlertDialogTitle className="text-center">
            {t("characterCreatePrompt.title")}
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p className="text-center">{t("characterCreatePrompt.subtitle")}</p>
              <div className="rounded-lg bg-info/5 border border-info/20 p-3 space-y-1 text-xs">
                <div className="flex items-start gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-info shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{t("characterCreatePrompt.benefit1")}</span>
                </div>
                <div className="flex items-start gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-info shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{t("characterCreatePrompt.benefit2")}</span>
                </div>
                <div className="flex items-start gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-info shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{t("characterCreatePrompt.benefit3")}</span>
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground text-center">
                {t("characterCreatePrompt.privacyHint")}
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col sm:flex-col gap-2">
          <AlertDialogAction onClick={onCreate} className="w-full gradient-hero text-white">
            {t("characterCreatePrompt.createCta")}
          </AlertDialogAction>
          <AlertDialogCancel onClick={onLater} className="w-full mt-0">
            {t("characterCreatePrompt.laterCta")}
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default CharacterCreatePromptDialog;
