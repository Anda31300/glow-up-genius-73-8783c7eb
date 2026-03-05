/**
 * v14.7 Auto-Pilot v2 — Savings Banner
 *
 * Displayed when auto-pilot stops generation early because a variant
 * scored >= 8.5. Shows savings info and offers to generate remaining
 * variants (re-debiting the refunded credits).
 */
import { memo } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, Zap, CreditCard } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export interface AutoPilotSavingsData {
  generated: number;
  skipped: number;
  total: number;
  creditsRefunded: number;
  triggerScore: number;
  canGenerateRemaining: boolean;
  remainingCost: number;
}

interface AutoPilotBannerProps {
  savings: AutoPilotSavingsData;
  onGenerateRemaining: () => void;
  loading: boolean;
  language: string;
}

export const AutoPilotBanner = memo(function AutoPilotBanner({ savings, onGenerateRemaining, loading }: AutoPilotBannerProps) {
  const { t } = useLanguage();

  return (
    <div className="rounded-xl border border-warning/30 bg-gradient-to-r from-warning/10 via-warning/5 to-warning/10 p-4 space-y-3 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Zap className="w-5 h-5 text-warning" />
        <span className="font-semibold text-sm text-warning">
          {t('autopilot.header')}
        </span>
      </div>

      {/* Score + savings info */}
      <div className="space-y-1.5">
        <p className="text-sm">
          {t('autopilot.excellentScore')} <strong>{savings.triggerScore.toFixed(1)}/10</strong>
        </p>
        <p className="text-sm">
          {(t('autopilot.variantsSaved') as string).replace('{skipped}', String(savings.skipped))} → <strong>{(t('autopilot.creditsRefunded') as string).replace('{credits}', String(savings.creditsRefunded))}</strong>
        </p>
      </div>

      {/* Generate remaining button */}
      {savings.canGenerateRemaining && savings.skipped > 0 && (
        <Button
          onClick={onGenerateRemaining}
          disabled={loading}
          variant="outline"
          className="w-full border-warning/40 text-warning hover:bg-warning/10"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {t('autopilot.generating')}
            </>
          ) : (
            <>
              <CreditCard className="w-4 h-4 mr-2" />
              {(t('autopilot.generateRemaining') as string)
                .replace('{skipped}', String(savings.skipped))
                .replace('{cost}', String(savings.remainingCost))}
            </>
          )}
        </Button>
      )}

      {/* Hint */}
      <p className="text-xs text-muted-foreground">
        {t('autopilot.hint')}
      </p>
    </div>
  );
});
