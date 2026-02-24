/**
 * v14.7 Auto-Pilot v2 — Savings Banner
 *
 * Displayed when auto-pilot stops generation early because a variant
 * scored >= 8.5. Shows savings info and offers to generate remaining
 * variants (re-debiting the refunded credits).
 */
import { Button } from '@/components/ui/button';
import { Loader2, Zap, CreditCard } from 'lucide-react';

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

export function AutoPilotBanner({ savings, onGenerateRemaining, loading, language }: AutoPilotBannerProps) {
  const fr = language === 'fr';

  return (
    <div className="rounded-xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-amber-500/10 p-4 space-y-3 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Zap className="w-5 h-5 text-amber-500" />
        <span className="font-semibold text-sm text-amber-600 dark:text-amber-400">
          {fr ? 'Auto-pilot activé' : 'Auto-pilot activated'}
        </span>
      </div>

      {/* Score + savings info */}
      <div className="space-y-1.5">
        <p className="text-sm">
          {fr
            ? <>Score excellent : <strong>{savings.triggerScore.toFixed(1)}/10</strong></>
            : <>Excellent score: <strong>{savings.triggerScore.toFixed(1)}/10</strong></>
          }
        </p>
        <p className="text-sm">
          {fr
            ? <>{savings.skipped} variante{savings.skipped > 1 ? 's' : ''} économisée{savings.skipped > 1 ? 's' : ''} → <strong>{savings.creditsRefunded} crédits rendus</strong></>
            : <>{savings.skipped} variant{savings.skipped > 1 ? 's' : ''} saved → <strong>{savings.creditsRefunded} credits refunded</strong></>
          }
        </p>
      </div>

      {/* Generate remaining button */}
      {savings.canGenerateRemaining && savings.skipped > 0 && (
        <Button
          onClick={onGenerateRemaining}
          disabled={loading}
          variant="outline"
          className="w-full border-amber-500/40 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {fr ? 'Génération en cours...' : 'Generating...'}
            </>
          ) : (
            <>
              <CreditCard className="w-4 h-4 mr-2" />
              {fr
                ? `Générer ${savings.skipped} variante${savings.skipped > 1 ? 's' : ''} de plus (${savings.remainingCost} crédits)`
                : `Generate ${savings.skipped} more variant${savings.skipped > 1 ? 's' : ''} (${savings.remainingCost} credits)`
              }
            </>
          )}
        </Button>
      )}

      {/* Hint */}
      <p className="text-xs text-muted-foreground">
        {fr
          ? 'Le résultat est déjà excellent. Les crédits économisés ont été recrédités sur votre compte.'
          : 'The result is already excellent. Saved credits have been refunded to your account.'}
      </p>
    </div>
  );
}
