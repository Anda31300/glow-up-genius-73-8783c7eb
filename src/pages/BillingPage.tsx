import { useEffect, useRef, useState } from "react";
import { Zap, ExternalLink, RefreshCw, Loader2, AlertTriangle, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SkeletonCard } from "@/components/ui/skeleton-card";
import { SettingsPageLayout } from "@/components/layout/SettingsPageLayout";
import MobileNav from "@/components/MobileNav";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCredits } from "@/hooks/useCredits";
import { useAnalytics } from "@/hooks/useAnalytics";
import { getClientPlatform } from "@/lib/platform";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface BillingProfile {
  billing_grace_period_until?: string | null;
  yearly_bonus_j8_pending?: number | null;
  yearly_bonus_j15_pending?: number | null;
  boost_credits?: number | null;
  welcome_bonus_credits_granted?: number | null;
  welcome_bonus_granted_at?: string | null;
}

export default function BillingPage() {
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const { credits, subscriptionStatus, isTrial, creditsPeriodStartAt, creditsIncludedPerMonth, loading: creditsLoading } = useCredits();
  const { trackPageView } = useAnalytics();

  const [billingProfile, setBillingProfile] = useState<BillingProfile>({});
  const [restoringPurchases, setRestoringPurchases] = useState(false);

  const platform = getClientPlatform();
  const isIOS = platform === 'ios';
  const isAndroid = platform === 'android';
  // Only show native-store UI when running inside a real native wrapper (Capacitor etc.)
  const isNativeWrapper = typeof window !== 'undefined' && !!(window as unknown as { Capacitor?: unknown }).Capacitor;
  const locale = language === 'fr' ? 'fr-FR' : language === 'de' ? 'de-DE' : language === 'es' ? 'es-ES' : language === 'it' ? 'it-IT' : language === 'pt' ? 'pt-PT' : 'en-US';

  useEffect(() => {
    trackPageView('/billing');
  }, [trackPageView]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    supabase
      .from('profiles')
      .select('billing_grace_period_until, yearly_bonus_j8_pending, yearly_bonus_j15_pending, boost_credits, welcome_bonus_credits_granted, welcome_bonus_granted_at')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (!cancelled && data) setBillingProfile(data);
      });
    return () => { cancelled = true; };
  }, [user]);

  const handleRestorePurchases = async () => {
    setRestoringPurchases(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      if (!token) throw new Error('Not authenticated');

      const res = await supabase.functions.invoke('recover-purchase', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.error) throw res.error;

      const result = res.data as { recovered: boolean; tier?: string; credits?: number };
      if (result.recovered) {
        // TODO Sprint 3: use t() with interpolation once t() supports {vars}
        toast.success(
          language === 'fr'
            ? `Abonnement restauré : plan ${result.tier} — ${result.credits} crédits disponibles.`
            : `Subscription restored: ${result.tier} plan — ${result.credits} credits available.`,
          { duration: 6000 }
        );
      } else {
        toast.info(t('billing.noActiveSubscription'), { duration: 7000 });
      }
    } catch {
      toast.error(t('billing.restoreError'));
    } finally {
      setRestoringPurchases(false);
    }
  };

  if (creditsLoading) {
    return (
      <>
        <SettingsPageLayout title={t('settingsHub.billing')}>
          <div className="space-y-4">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        </SettingsPageLayout>
        <MobileNav />
      </>
    );
  }

  return (
    <>
      <SettingsPageLayout title={t('settingsHub.billing')}>
        <div className="space-y-4">

          {/* Plan & Credits card — paid users */}
          {subscriptionStatus !== 'freemium' && (
            <Card className="p-6 glass-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                  <Zap className="h-4.5 w-4.5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-sm capitalize">
                    {isTrial
                      ? t('billing.trialActive')
                      : `${subscriptionStatus.charAt(0).toUpperCase() + subscriptionStatus.slice(1)} plan`}
                  </p>
                  <p className="text-xs text-muted-foreground">GlowRate</p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-xl font-bold tabular-nums">{(credits ?? 0).toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">
                    {isTrial ? t('billing.trialCredits') : t('billing.creditsLeft')}
                  </p>
                </div>
              </div>

              <div className="space-y-0 text-xs text-muted-foreground">
                {/* Grace period warning */}
                {billingProfile.billing_grace_period_until && new Date(billingProfile.billing_grace_period_until) > new Date() && (
                  <div className="flex items-start gap-2 py-2 px-3 mb-2 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="text-destructive font-medium">
                      {`${t('billing.gracePeriodLabel')} ${new Date(billingProfile.billing_grace_period_until).toLocaleDateString(locale, { day: 'numeric', month: 'long' })}`}
                    </span>
                  </div>
                )}

                {/* Trial state */}
                {isTrial && creditsPeriodStartAt && (() => {
                  const trialEnd = new Date(new Date(creditsPeriodStartAt).getTime() + 7 * 24 * 60 * 60 * 1000);
                  const now = new Date();
                  const dateStr = trialEnd.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
                  const nextRefill = new Date(trialEnd.getTime() + 1000);
                  const nextRefillStr = nextRefill.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
                  return (
                    <>
                      <div className="flex items-center justify-between py-1.5 border-t border-border">
                        <span>{t('billing.noPaymentBefore')}</span>
                        <span className="font-medium text-foreground">
                          {trialEnd > now ? dateStr : t('billing.trialFinalizing')}
                        </span>
                      </div>
                      {trialEnd > now && (
                        <div className="flex items-center justify-between py-1.5 border-t border-border">
                          <span>{t('billing.trialEnds')}</span>
                          <span className="font-medium text-foreground">{dateStr}</span>
                        </div>
                      )}
                      {creditsIncludedPerMonth > 0 && (
                        <div className="flex items-center justify-between py-1.5 border-t border-border">
                          <span>{t('billing.afterTrial')}</span>
                          <span className="font-medium text-foreground">
                            {creditsIncludedPerMonth.toLocaleString()} {t('billing.creditsOn')} {nextRefillStr}
                          </span>
                        </div>
                      )}
                    </>
                  );
                })()}

                {/* Active subscription */}
                {!isTrial && (
                  <>
                    {creditsIncludedPerMonth > 0 && (
                      <div className="flex items-center justify-between py-1.5 border-t border-border">
                        <span>{t('billing.creditsPerRenewal')}</span>
                        <span className="font-medium text-foreground">{creditsIncludedPerMonth.toLocaleString()} {t('billing.credits')}</span>
                      </div>
                    )}
                    {creditsPeriodStartAt && (
                      <div className="flex items-center justify-between py-1.5 border-t border-border">
                        <span>{t('billing.nextRefill')}</span>
                        <span className="font-medium text-foreground">
                          {(() => { const d = new Date(creditsPeriodStartAt); d.setMonth(d.getMonth() + 1); return d.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }); })()}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between py-1.5 border-t border-border">
                      <span>{t('billing.renewal')}</span>
                      <span className="font-medium text-foreground">
                        {t('billing.renewalProvider')}
                      </span>
                    </div>
                  </>
                )}

                {/* Annual Welcome Bonus — 3-state Plan A UI */}
                {(() => {
                  const totalGranted = billingProfile.welcome_bonus_credits_granted ?? 0;
                  const j8Pending    = billingProfile.yearly_bonus_j8_pending ?? 0;
                  const grantedAt    = billingProfile.welcome_bonus_granted_at ?? null;

                  // STATE 3: no bonus — hide section
                  if (totalGranted === 0) return null;

                  // STATE 1: bonus committed, scheduled half still pending (before J+7 cron)
                  if (j8Pending > 0 && grantedAt) {
                    const immediateAmount = totalGranted - j8Pending;
                    const grantedDate    = new Date(grantedAt).toLocaleDateString(locale, { day: 'numeric', month: 'long' });
                    const scheduledDate  = new Date(new Date(grantedAt).getTime() + 7 * 24 * 60 * 60 * 1000)
                      .toLocaleDateString(locale, { day: 'numeric', month: 'long' });
                    return (
                      <div className="mt-2 pt-2 border-t border-border space-y-1">
                        <p className="flex items-center gap-1.5 text-xs font-medium text-primary">
                          <Gift className="w-3 h-3 shrink-0" aria-hidden="true" />
                          {t('billing.annualBonus')}
                        </p>
                        <div className="flex items-center justify-between text-xs">
                          <span>+{immediateAmount} {t('billing.bonusCreditedOn')}</span>
                          <span className="font-medium text-foreground">{grantedDate}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span>+{j8Pending} {t('billing.bonusScheduledFor')}</span>
                          <span className="font-medium text-foreground">{scheduledDate}</span>
                        </div>
                      </div>
                    );
                  }

                  // STATE 2: bonus fully distributed (j8_pending = 0) — show truthful summary only
                  return (
                    <div className="mt-2 pt-2 border-t border-border space-y-1">
                      <p className="flex items-center gap-1.5 text-xs font-medium text-primary">
                        <Gift className="w-3 h-3 shrink-0" aria-hidden="true" />
                        {t('billing.annualBonus')}
                      </p>
                      <div className="flex items-center justify-between text-xs">
                        <span>+{totalGranted} {t('billing.bonusReceived')}</span>
                      </div>
                    </div>
                  );
                })()}

                <p className="pt-2 text-xs leading-relaxed border-t border-border mt-1">
                  {t('billing.creditsRenewNote')}
                </p>
              </div>

              {/* Web billing support */}
              <p className="mt-4 pt-4 border-t border-border text-xs text-muted-foreground leading-relaxed">
                {t('billing.billingContactNote')}
              </p>
            </Card>
          )}

          {/* Freemium + boost_credits */}
          {subscriptionStatus === 'freemium' && (billingProfile.boost_credits ?? 0) > 0 && (
            <Card className="p-6 glass-card">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10">
                  <Zap className="h-4.5 w-4.5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{t('billing.freeAccount')}</p>
                  <p className="text-xs text-muted-foreground">
                    {(billingProfile.boost_credits ?? 0).toLocaleString()} {t('billing.boostCreditsRemaining')}
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Restore Purchases — native-store only (Capacitor wrapper required) */}
          {isNativeWrapper && (isIOS || isAndroid) && (
            <Card className="p-6 glass-card">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="font-semibold text-sm">{t('billing.restorePurchases')}</p>
                  <p className="text-xs text-muted-foreground">
                    {t('billing.restoreDescription')}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRestorePurchases}
                  disabled={restoringPurchases}
                  className="shrink-0 ml-4"
                >
                  {restoringPurchases
                    ? <Loader2 className="w-4 h-4 animate-spin" />
                    : <RefreshCw className="w-4 h-4 mr-1.5" />}
                  {!restoringPurchases && t('billing.restore')}
                </Button>
              </div>
            </Card>
          )}

        </div>
      </SettingsPageLayout>
      <MobileNav />
    </>
  );
}
