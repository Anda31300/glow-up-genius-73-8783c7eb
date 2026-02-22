import { TrendingDown, Minus } from "lucide-react";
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

interface RegressionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pendingRegressionData: {
    type?: string;
    bestScore?: number;
    previousScore?: number;
    newScore?: number;
    allVariants?: { url: string; model?: string }[];
    variantScores?: Map<number, Record<string, unknown>>;
  } | null;
  currentScore: number;
  t: (key: string) => string;
  onRetryWithRefund: () => void;
  onChooseAnotherVariant: () => void;
  onContinueAnyway: () => void;
}

export const RegressionDialog = ({
  open,
  onOpenChange,
  pendingRegressionData,
  currentScore,
  t,
  onRetryWithRefund,
  onChooseAnotherVariant,
  onContinueAnyway,
}: RegressionDialogProps) => {
  if (!t) return null;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            {pendingRegressionData?.type === 'no_improvement_initial' ? (
              <>
                <Minus className="w-5 h-5 text-warning" />
                {t('enhancement.noImprovementDialog.title')}
              </>
            ) : pendingRegressionData?.newScore < currentScore ? (
              <>
                <TrendingDown className="w-5 h-5 text-destructive" />
                {t('enhancement.regressionDialog.titleRegression')}
              </>
            ) : (
              <>
                <Minus className="w-5 h-5 text-warning" />
                {t('enhancement.regressionDialog.titleStagnation')}
              </>
            )}
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-3 text-left">
            {pendingRegressionData?.type === 'no_improvement_initial' ? (
              <>
                <div className="flex items-center justify-between py-2 px-3 bg-muted rounded-lg">
                  <span className="text-sm text-muted-foreground">{t('enhancement.noImprovementDialog.currentScore')}</span>
                  <span className="text-lg font-bold">{pendingRegressionData?.previousScore}/10</span>
                </div>
                <div className="flex items-center justify-between py-2 px-3 bg-muted rounded-lg">
                  <span className="text-sm text-muted-foreground">{t('enhancement.noImprovementDialog.bestVariantScore')}</span>
                  <span className="text-lg font-bold text-warning">
                    {pendingRegressionData?.bestScore}/10
                  </span>
                </div>
                <div className="pt-2 space-y-2">
                  <p className="text-sm">
                    {t('enhancement.noImprovementDialog.description')}
                  </p>
                  <p className="text-sm font-medium">
                    {t('enhancement.noImprovementDialog.optionsTitle')}
                  </p>
                  <ul className="text-sm space-y-1 list-disc list-inside">
                    <li><strong>{t('enhancement.noImprovementDialog.options.choose.button').replace('🖼️ ', '')}</strong> : {t('enhancement.noImprovementDialog.options.choose.description')}</li>
                    <li><strong>{t('enhancement.noImprovementDialog.options.retry.button').replace('🔄 ', '')}</strong> : {t('enhancement.noImprovementDialog.options.retry.description')}</li>
                  </ul>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between py-2 px-3 bg-muted rounded-lg">
                  <span className="text-sm text-muted-foreground">{t('enhancement.regressionDialog.previousScore')}</span>
                  <span className="text-lg font-bold">{currentScore.toFixed(1)}/10</span>
                </div>
                <div className="flex items-center justify-between py-2 px-3 bg-muted rounded-lg">
                  <span className="text-sm text-muted-foreground">{t('enhancement.regressionDialog.newScore')}</span>
                  <span className={`text-lg font-bold ${
                    pendingRegressionData?.newScore < currentScore
                      ? 'text-destructive'
                      : 'text-warning'
                  }`}>
                    {pendingRegressionData?.newScore.toFixed(1)}/10
                  </span>
                </div>
                <div className="pt-2 space-y-2">
                  <p className="text-sm">
                    {pendingRegressionData?.newScore < currentScore
                      ? t('enhancement.regressionDialog.descriptionRegression')
                      : t('enhancement.regressionDialog.descriptionStagnation')
                    }
                  </p>
                  <p className="text-sm font-medium">
                    {t('enhancement.regressionDialog.optionsTitle')}
                  </p>
                  <ul className="text-sm space-y-1 list-disc list-inside">
                    <li><strong>{t('enhancement.regressionDialog.options.continue.button').replace('✅ ', '')}</strong> : {t('enhancement.regressionDialog.options.continue.description')}</li>
                    <li><strong>{t('enhancement.regressionDialog.options.chooseVariant.button').replace('🖼️ ', '')}</strong> : {t('enhancement.regressionDialog.options.chooseVariant.description')}</li>
                    <li><strong>{t('enhancement.regressionDialog.options.retry.button').replace('🔄 ', '')}</strong> : {t('enhancement.regressionDialog.options.retry.description')}</li>
                  </ul>
                </div>
              </>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col sm:flex-row gap-2">
          {pendingRegressionData?.type === 'no_improvement_initial' ? (
            <>
              <AlertDialogCancel
                onClick={onRetryWithRefund}
                className="sm:w-full"
              >
                {t('enhancement.noImprovementDialog.options.retry.button')}
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={onChooseAnotherVariant}
                className="sm:w-full"
              >
                {t('enhancement.noImprovementDialog.options.choose.button')}
              </AlertDialogAction>
            </>
          ) : (
            <>
              <AlertDialogCancel
                onClick={onRetryWithRefund}
                className="sm:w-full"
              >
                {t('enhancement.regressionDialog.options.retry.button')}
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={onChooseAnotherVariant}
                className="sm:w-full bg-secondary hover:bg-secondary/80 text-secondary-foreground"
              >
                {t('enhancement.regressionDialog.options.chooseVariant.button')}
              </AlertDialogAction>
              <AlertDialogAction
                onClick={onContinueAnyway}
                className="sm:w-full"
              >
                {t('enhancement.regressionDialog.options.continue.button')}
              </AlertDialogAction>
            </>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
