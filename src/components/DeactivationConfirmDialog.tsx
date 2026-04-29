import { AlertTriangle, Trash2 } from "lucide-react";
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
 * DeactivationConfirmDialog — V32.8 PHASE 8.7 PERSONA SOVEREIGNTY.
 *
 * Cascade-purge confirmation dialog triggered when the user toggles Character
 * Lock OFF. Honors RGPD Art. 17 (right to erasure) and Lei 58/2019 PT —
 * suppression executed immediately, not deferred.
 *
 * Wording explicit, single-confirm (per audit Phase 2.5 reco — double-confirm
 * is friction disproportionate for a user opt-out). The destructive button
 * variant + warning icon make the irreversibility clear.
 */

export interface DeactivationConfirmDialogProps {
  open: boolean;
  characterName: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

const DeactivationConfirmDialog = ({
  open,
  characterName,
  onConfirm,
  onCancel,
}: DeactivationConfirmDialogProps) => {
  const { t } = useLanguage();
  const safeName = characterName ?? t("deactivationDialog.fallbackName");

  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mb-2">
            <AlertTriangle className="w-6 h-6 text-destructive" aria-hidden="true" />
          </div>
          <AlertDialogTitle className="text-center">
            {t("deactivationDialog.title").replace("{name}", safeName)}
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>{t("deactivationDialog.intro")}</p>
              <ul className="list-disc pl-5 space-y-0.5 text-xs">
                <li>{t("deactivationDialog.bullet.phenotypic")}</li>
                <li>{t("deactivationDialog.bullet.cephalometric")}</li>
                <li>{t("deactivationDialog.bullet.distinctiveMarks")}</li>
                <li>{t("deactivationDialog.bullet.bodyMorphology")}</li>
                <li>{t("deactivationDialog.bullet.referencePhotos")}</li>
                <li>{t("deactivationDialog.bullet.driftHistory")}</li>
                <li>{t("deactivationDialog.bullet.styleMatrix")}</li>
              </ul>
              <p className="text-foreground font-medium pt-1">
                {t("deactivationDialog.legal")}
              </p>
              <p className="text-destructive font-medium">
                {t("deactivationDialog.irreversible")}
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>{t("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-destructive hover:bg-destructive/90 text-destructive-foreground gap-2"
          >
            <Trash2 className="w-4 h-4" />
            {t("deactivationDialog.confirmCta")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeactivationConfirmDialog;
