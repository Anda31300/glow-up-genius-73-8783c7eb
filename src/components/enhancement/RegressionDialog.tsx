import { TrendingDown, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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

  // Wrapper handlers: execute the action, then close dialog explicitly
  const handleRetry = () => {
    onRetryWithRefund();
    onOpenChange(false);
  };

  const handleChoose = () => {
    onChooseAnotherVariant();
    onOpenChange(false);
  };

  const handleContinue = () => {
    onContinueAnyway();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {pendingRegressionData?.type === 'no_improvement_initial' ? (
              <>
                <Minus className="w-5 h-5 text-warning" />
                {t('enhancement.noImprovementDialog.title')}
              </>
            ) : pendingRegressionData?.newScore != null && pendingRegressionData.newScore < currentScore ? (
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
          </DialogTitle>
          <DialogDescription className="space-y-3 text-left">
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
                    pendingRegressionData?.newScore != null && pendingRegressionData.newScore < currentScore
                      ? 'text-destructive'
                      : 'text-warning'
                  }`}>
                    {pendingRegressionData?.newScore?.toFixed(1)}/10
                  </span>
                </div>
                <div className="pt-2 space-y-2">
                  <p className="text-sm">
                    {pendingRegressionData?.newScore != null && pendingRegressionData.newScore < currentScore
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
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-col sm:flex-row gap-2">
          {pendingRegressionData?.type === 'no_improvement_initial' ? (
            <>
              <Button
                variant="outline"
                onClick={handleRetry}
                className="sm:w-full"
              >
                {t('enhancement.noImprovementDialog.options.retry.button')}
              </Button>
              <Button
                onClick={handleChoose}
                className="sm:w-full"
              >
                {t('enhancement.noImprovementDialog.options.choose.button')}
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={handleRetry}
                className="sm:w-full"
              >
                {t('enhancement.regressionDialog.options.retry.button')}
              </Button>
              <Button
                variant="secondary"
                onClick={handleChoose}
                className="sm:w-full"
              >
                {t('enhancement.regressionDialog.options.chooseVariant.button')}
              </Button>
              <Button
                onClick={handleContinue}
                className="sm:w-full"
              >
                {t('enhancement.regressionDialog.options.continue.button')}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
