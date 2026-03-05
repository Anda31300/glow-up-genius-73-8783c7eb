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
    <Card className="p-4 bg-gradient-to-br from-warning-bg to-warning-bg/50 dark:from-warning/10 dark:to-warning/5 border-warning/30 dark:border-warning/20">
      <div className="flex items-start gap-3">
        <Lightbulb className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" aria-hidden="true" />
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
