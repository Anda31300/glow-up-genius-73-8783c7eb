import { useEffect } from "react";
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
import { useLanguage } from "@/contexts/LanguageContext";
import { useHaptic } from "@/hooks/useHaptic";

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
  const { t } = useLanguage();
  const haptic = useHaptic();
  const { points, explanation } = formatSummary(summary);

  // P0.11 — Celebrate success with haptic pulse on dialog reveal
  useEffect(() => {
    if (open) haptic.success();
  }, [open, haptic]);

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
            {modeEmojis[mode]} {t('successDialog.title')}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-base space-y-4 pt-4">
            <p className="text-foreground" dangerouslySetInnerHTML={{
              __html: t('successDialog.scoreGain').replace('{gain}', gain.toFixed(1))
            }} />

            {points.length > 0 && (
              <div className="space-y-3">
                <p className="font-medium text-foreground">{t('successDialog.improvementsTitle')}</p>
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
                ⚠️ {t('successDialog.warning')}
              </p>
            </div>

            <p className="text-foreground font-medium pt-2">
              {t('successDialog.continueQuestion')}
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onStop}>
            {t('successDialog.keepImage')}
          </AlertDialogCancel>
          <AlertDialogAction onClick={onContinue}>
            {t('successDialog.yesContinue')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
