import { useState } from "react";
import { UserPlus, Loader2 } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * CreateCharacterDialog — V32.8 wire-up.
 *
 * Lets the user create a brand new character from Settings (multi-character
 * architecture C1). 1-50 chars name, server-side validated by the
 * `manage-character` action `create_character`. The 5-max trigger (C1.1)
 * is the source of truth for the limit.
 */

export interface CreateCharacterDialogProps {
  open: boolean;
  onConfirm: (name: string) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

const CreateCharacterDialog = ({ open, onConfirm, onCancel, loading = false }: CreateCharacterDialogProps) => {
  const { t } = useLanguage();
  const [name, setName] = useState<string>("");

  const handleConfirm = async () => {
    const trimmed = name.trim();
    if (trimmed.length < 1 || trimmed.length > 50) return;
    await onConfirm(trimmed);
    setName("");
  };

  const handleCancel = () => {
    setName("");
    onCancel();
  };

  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && handleCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
            <UserPlus className="w-6 h-6 text-primary" aria-hidden="true" />
          </div>
          <AlertDialogTitle className="text-center">
            {t("createCharacterDialog.title")}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-center">
            {t("createCharacterDialog.subtitle")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="py-2">
          <Input
            placeholder={t("createCharacterDialog.placeholder")}
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, 50))}
            maxLength={50}
            autoFocus
            onKeyDown={(e) => {
              if (e.key === "Enter") handleConfirm();
              if (e.key === "Escape") handleCancel();
            }}
          />
          <p className="text-[11px] text-muted-foreground text-center mt-2">
            {t("createCharacterDialog.hint")}
          </p>
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleCancel} disabled={loading}>
            {t("common.cancel")}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={loading || name.trim().length < 1}
            className="gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
            {t("createCharacterDialog.confirmCta")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default CreateCharacterDialog;
