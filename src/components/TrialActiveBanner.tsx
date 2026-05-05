import { Sparkles, CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNavigate } from "react-router-dom";

interface TrialActiveBannerProps {
  credits: number;
  creditsPeriodStartAt: string | null;
  creditsIncludedPerMonth: number;
}

/**
 * P1-4: Banner shown when user is trialing AND has 0 (or very few) credits left.
 * Explains that their full plan starts at J+8 — never shows a paywall.
 * J+8 date = credits_period_start_at + 8 days.
 */
const TrialActiveBanner = ({ credits, creditsPeriodStartAt, creditsIncludedPerMonth }: TrialActiveBannerProps) => {
  const { language, t } = useLanguage();
  const navigate = useNavigate();
  const isFr = language === 'fr';
  const localeMap: Record<string, string> = { fr: 'fr-FR', de: 'de-DE', es: 'es-ES', it: 'it-IT', pt: 'pt-PT' };

  const j8Date = creditsPeriodStartAt
    ? new Date(new Date(creditsPeriodStartAt).getTime() + 8 * 24 * 60 * 60 * 1000)
    : null;

  const daysLeft = j8Date
    ? Math.max(0, Math.ceil((j8Date.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;

  const formattedDate = j8Date
    ? j8Date.toLocaleDateString(localeMap[language] ?? 'en-US', { day: 'numeric', month: 'long' })
    : null;

  if (credits > 20) return null;

  return (
    <div className="mx-4 mb-4 rounded-xl border border-primary/25 bg-primary/5 p-4">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15">
          <CalendarClock className="h-4 w-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground mb-1">
            {t('trial.active')}
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {credits <= 0
              ? (isFr
                  ? `Vos ${creditsIncludedPerMonth} crédits de plan démarrent le ${formattedDate ?? '…'}${daysLeft !== null ? ` (dans ${daysLeft} jour${daysLeft > 1 ? 's' : ''})` : ''}.`
                  : `Your ${creditsIncludedPerMonth} plan credits start on ${formattedDate ?? '…'}${daysLeft !== null ? ` (in ${daysLeft} day${daysLeft !== 1 ? 's' : ''})` : ''}.`
                )
              : (isFr
                  ? `Il vous reste ${credits} crédit${credits > 1 ? 's' : ''} d'essai. Vos ${creditsIncludedPerMonth} crédits de plan démarrent le ${formattedDate ?? '…'}.`
                  : `You have ${credits} trial credit${credits !== 1 ? 's' : ''} left. Your ${creditsIncludedPerMonth} plan credits start on ${formattedDate ?? '…'}.`
                )
            }
          </p>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <Button
          size="sm"
          className="h-8 text-xs gradient-hero text-white btn-glow"
          onClick={() => navigate('/plans')}
        >
          <Sparkles className="mr-1.5 h-3 w-3" />
          {t('trial.startPlan')}
        </Button>
      </div>
    </div>
  );
};

export default TrialActiveBanner;
