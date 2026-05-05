import { useEffect, useRef, useState } from "react";
import { Zap, ExternalLink, RefreshCw, Loader2, AlertTriangle, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
}

export default function BillingPage() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const { credits, subscriptionStatus, isTrial, creditsPeriodStartAt, creditsIncludedPerMonth } = useCredits();
  const { trackPageView } = useAnalytics();

  const [billingProfile, setBillingProfile] = useState<BillingProfile>({});
  const [restoringPurchases, setRestoringPurchases] = useState(false);

  const platform = getClientPlatform();
  const isIOS = platform === 'ios';
  const isAndroid = platform === 'android';
  const isFr = language === 'fr';
  const locale = isFr ? 'fr-FR' : 'en-US';

  useEffect(() => {
    trackPageView('/billing');
  }, [trackPageView]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    supabase
      .from('profiles')
      .select('billing_grace_period_until, yearly_bonus_j8_pending, yearly_bonus_j15_pending, boost_credits')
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
        toast.success(
          isFr
            ? `Abonnement restauré : plan ${result.tier} — ${result.credits} crédits disponibles.`
            : `Subscription restored: ${result.tier} plan — ${result.credits} credits available.`,
          { duration: 6000 }
        );
      } else {
        toast.info(
          isFr
            ? 'Aucun abonnement actif trouvé. Si vous avez récemment souscrit, attendez quelques minutes et réessayez.'
            : 'No active subscription found. If you subscribed recently, wait a few minutes and try again.',
          { duration: 7000 }
        );
      }
    } catch {
      toast.error(isFr ? 'Erreur lors de la restauration. Contactez support@glowrate.app.' : 'Restore failed. Contact support@glowrate.app.');
    } finally {
      setRestoringPurchases(false);
    }
  };

  return (
    <>
      <SettingsPageLayout title={isFr ? 'Plan & Crédits' : 'Plan & Credits'}>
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
                      ? (isFr ? 'Essai gratuit actif' : 'Free trial active')
                      : `${subscriptionStatus.charAt(0).toUpperCase() + subscriptionStatus.slice(1)} plan`}
                  </p>
                  <p className="text-xs text-muted-foreground">GlowRate</p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-xl font-bold tabular-nums">{(credits ?? 0).toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">
                    {isTrial
                      ? (isFr ? 'crédits d\'essai' : 'trial credits')
                      : (isFr ? 'crédits restants' : 'credits left')}
                  </p>
                </div>
              </div>

              <div className="space-y-0 text-xs text-muted-foreground">
                {/* Grace period warning */}
                {billingProfile.billing_grace_period_until && new Date(billingProfile.billing_grace_period_until) > new Date() && (
                  <div className="flex items-start gap-2 py-2 px-3 mb-2 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="text-destructive font-medium">
                      {isFr
                        ? `Problème de paiement — accès maintenu jusqu'au ${new Date(billingProfile.billing_grace_period_until).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`
                        : `Payment issue — access maintained until ${new Date(billingProfile.billing_grace_period_until).toLocaleDateString('en-US', { day: 'numeric', month: 'long' })}`}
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
                        <span>{isFr ? 'Aucun paiement avant le' : 'No payment before'}</span>
                        <span className="font-medium text-foreground">
                          {trialEnd > now ? dateStr : (isFr ? 'Essai en cours de finalisation' : 'Trial being finalized')}
                        </span>
                      </div>
                      {trialEnd > now && (
                        <div className="flex items-center justify-between py-1.5 border-t border-border">
                          <span>{isFr ? 'Fin de l\'essai gratuit (7j)' : 'Free trial ends (7 days)'}</span>
                          <span className="font-medium text-foreground">{dateStr}</span>
                        </div>
                      )}
                      {creditsIncludedPerMonth > 0 && (
                        <div className="flex items-center justify-between py-1.5 border-t border-border">
                          <span>{isFr ? 'Après l\'essai' : 'After your trial'}</span>
                          <span className="font-medium text-foreground">
                            {creditsIncludedPerMonth.toLocaleString()} {isFr ? `crédits le ${nextRefillStr}` : `credits on ${nextRefillStr}`}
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
                        <span>{isFr ? 'Crédits par renouvellement' : 'Credits per renewal'}</span>
                        <span className="font-medium text-foreground">{creditsIncludedPerMonth.toLocaleString()} {isFr ? 'crédits' : 'credits'}</span>
                      </div>
                    )}
                    {creditsPeriodStartAt && (
                      <div className="flex items-center justify-between py-1.5 border-t border-border">
                        <span>{isFr ? 'Prochaine recharge (estimée)' : 'Next refill (estimated)'}</span>
                        <span className="font-medium text-foreground">
                          {(() => { const d = new Date(creditsPeriodStartAt); d.setMonth(d.getMonth() + 1); return d.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }); })()}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between py-1.5 border-t border-border">
                      <span>{isFr ? 'Renouvellement' : 'Renewal'}</span>
                      <span className="font-medium text-foreground">
                        {isIOS ? 'App Store' : isAndroid ? 'Google Play' : 'App Store / Google Play'}
                      </span>
                    </div>
                  </>
                )}

                {/* Annual Welcome Bonus */}
                {creditsPeriodStartAt && ((billingProfile.yearly_bonus_j8_pending ?? 0) > 0 || (billingProfile.yearly_bonus_j15_pending ?? 0) > 0) && (() => {
                  const start = new Date(creditsPeriodStartAt);
                  const j8Date = new Date(start.getTime() + 8  * 24 * 60 * 60 * 1000).toLocaleDateString(locale, { day: 'numeric', month: 'long' });
                  const j15Date = new Date(start.getTime() + 15 * 24 * 60 * 60 * 1000).toLocaleDateString(locale, { day: 'numeric', month: 'long' });
                  return (
                    <div className="mt-2 pt-2 border-t border-border space-y-1">
                      <p className="flex items-center gap-1.5 text-[11px] font-medium text-primary">
                        <Gift className="w-3 h-3 shrink-0" aria-hidden="true" />
                        {isFr ? 'Annual Welcome Bonus à venir' : 'Annual Welcome Bonus incoming'}
                      </p>
                      {(billingProfile.yearly_bonus_j8_pending ?? 0) > 0 && (
                        <div className="flex items-center justify-between text-[11px]">
                          <span>{isFr ? `+${billingProfile.yearly_bonus_j8_pending} crédits bonus le` : `+${billingProfile.yearly_bonus_j8_pending} bonus credits on`}</span>
                          <span className="font-medium text-foreground">{j8Date}</span>
                        </div>
                      )}
                      {(billingProfile.yearly_bonus_j15_pending ?? 0) > 0 && (
                        <div className="flex items-center justify-between text-[11px]">
                          <span>{isFr ? `+${billingProfile.yearly_bonus_j15_pending} crédits bonus le` : `+${billingProfile.yearly_bonus_j15_pending} bonus credits on`}</span>
                          <span className="font-medium text-foreground">{j15Date}</span>
                        </div>
                      )}
                    </div>
                  );
                })()}

                <p className="pt-2 text-[11px] leading-relaxed border-t border-border mt-1">
                  {isFr
                    ? 'Les crédits se rechargent à chaque renouvellement de votre abonnement.'
                    : 'Credits renew at each billing cycle of your subscription.'}
                </p>
              </div>

              {/* Store buttons */}
              <div className="flex gap-2 mt-4 pt-4 border-t border-border">
                {(isIOS || (!isIOS && !isAndroid)) && (
                  <a href="https://apps.apple.com/account/subscriptions" target="_blank" rel="noopener noreferrer" className="flex-1">
                    <Button variant="outline" size="sm" className="w-full text-xs truncate">
                      <ExternalLink className="w-3.5 h-3.5 mr-1.5 shrink-0" />
                      {isFr ? 'Gérer (App Store)' : 'Manage (App Store)'}
                    </Button>
                  </a>
                )}
                {(isAndroid || (!isIOS && !isAndroid)) && (
                  <a href="https://play.google.com/store/account/subscriptions" target="_blank" rel="noopener noreferrer" className="flex-1">
                    <Button variant="outline" size="sm" className="w-full text-xs truncate">
                      <ExternalLink className="w-3.5 h-3.5 mr-1.5 shrink-0" />
                      {isFr ? 'Gérer (Google Play)' : 'Manage (Google Play)'}
                    </Button>
                  </a>
                )}
              </div>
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
                  <p className="font-semibold text-sm">{isFr ? 'Compte gratuit' : 'Free account'}</p>
                  <p className="text-xs text-muted-foreground">
                    {isFr
                      ? `${(billingProfile.boost_credits ?? 0).toLocaleString()} crédits boost restants (achats antérieurs)`
                      : `${(billingProfile.boost_credits ?? 0).toLocaleString()} boost credits remaining (past purchases)`}
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Restore Purchases — Apple §3.1.1 mandatory */}
          <Card className="p-6 glass-card">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="font-semibold text-sm">{isFr ? 'Restaurer les achats' : 'Restore Purchases'}</p>
                <p className="text-xs text-muted-foreground">
                  {isFr
                    ? 'Si vous avez souscrit un abonnement et qu\'il n\'est pas actif, restaurez-le ici.'
                    : 'If you subscribed and your plan is not active, restore it here.'}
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
                {!restoringPurchases && (isFr ? 'Restaurer' : 'Restore')}
              </Button>
            </div>
          </Card>

        </div>
      </SettingsPageLayout>
      <MobileNav />
    </>
  );
}
