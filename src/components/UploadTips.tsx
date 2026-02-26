/**
 * A13/BU2: UploadTips — Conditional card in Creative mode with upload guidance.
 */
import { memo } from "react";
import { Card } from "@/components/ui/card";
import { Lightbulb } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface UploadTipsProps {
  renderMode: 'faithful' | 'creative';
}

export const UploadTips = memo(({ renderMode }: UploadTipsProps) => {
  const { t } = useLanguage();

  if (renderMode !== 'creative') return null;

  return (
    <Card className="p-4 bg-gradient-to-br from-amber-50/50 to-orange-50/50 dark:from-amber-950/20 dark:to-orange-950/20 border-amber-200/50 dark:border-amber-800/30">
      <div className="flex items-start gap-3">
        <Lightbulb className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <p className="text-sm font-medium">{t('uploadTips.title')}</p>
          <ul className="text-xs text-muted-foreground space-y-0.5">
            <li>{t('uploadTips.tip1')}</li>
            <li>{t('uploadTips.tip2')}</li>
            <li>{t('uploadTips.tip3')}</li>
            <li>{t('uploadTips.tip4')}</li>
          </ul>
        </div>
      </div>
    </Card>
  );
});

UploadTips.displayName = 'UploadTips';
