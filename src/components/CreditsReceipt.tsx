import { Zap, CheckCircle2 } from "lucide-react";
import { useCredits } from "@/hooks/useCredits";
import { useLanguage } from "@/contexts/LanguageContext";

interface CreditsReceiptProps {
  variantCount: number;
  modelUsed?: string;   // 'nano_banana' | 'banana-pro' | undefined
  isRefinement?: boolean;
}

/**
 * P1-3: Credits receipt — shown inline after generation completes.
 * Displays: model used · variants generated · current balance.
 * Eliminates "the app stole my credits" reviews by making the deduction visible.
 */
const CreditsReceipt = ({ variantCount, modelUsed, isRefinement = false }: CreditsReceiptProps) => {
  const { credits, loading } = useCredits();
  const { t } = useLanguage();

  if (loading || credits === null || variantCount === 0) return null;

  const modelLabel = modelUsed === 'banana-pro' ? 'FLUX' : 'Nano';
  const balance = typeof credits === 'number' ? credits : 0;

  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs text-muted-foreground my-2">
      <div className="flex items-center gap-2">
        <CheckCircle2 className="h-3.5 w-3.5 text-green-500 shrink-0" />
        <span>
          {isRefinement
            ? `${t('receipt.refinement')} ${t('receipt.modelLine').replace('{model}', modelLabel)}`
            : `${variantCount} ${variantCount !== 1 ? t('receipt.resultPlural') : t('receipt.resultSingular')} ${t('receipt.generated')} ${t('receipt.modelLine').replace('{model}', modelLabel)}`
          }
        </span>
      </div>
      <div className="flex items-center gap-1 font-medium text-foreground tabular-nums">
        <Zap className="h-3 w-3 text-primary" />
        <span>{balance.toLocaleString()}</span>
        <span className="font-normal text-muted-foreground">
          {t('receipt.creditsLeft')}
        </span>
      </div>
    </div>
  );
};

export default CreditsReceipt;
