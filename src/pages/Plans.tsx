import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "@/components/Logo";
import MobileNav from "@/components/MobileNav";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { Check, Zap, Crown, Rocket, ArrowLeft, Sparkles, Gift, Info } from "lucide-react";
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import LegalFooter from "@/components/legal/LegalFooter";
import { getClientPlatform } from "@/lib/platform";
import { getVatRate, grossAmount } from "@/lib/vatRates";
import { useCountry } from "@/hooks/useCountry";

const BOOST_SKU_FROM_CREDITS: Record<number, string> = {
  80: 'boost_s', 200: 'boost_m', 400: 'boost_l', 650: 'boost_xl', 1250: 'boost_xxl',
};

const Plans = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [currentPlan, setCurrentPlan] = useState("freemium");
  const [isAdmin, setIsAdmin] = useState(false);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);
  const platform = getClientPlatform();
  const country = useCountry();
  // Legal requirement (EU B2C): displayed prices must be the tax-inclusive
  // total for the buyer's country. Stripe prices are tax-exclusive; the
  // display converts base → gross with the buyer's VAT rate. Unknown country
  // (or no single national rate, e.g. US): show the base price and defer the
  // exact total to checkout.
  const vatRate = getVatRate(country);
  const fmtGross = (base: number) => `€${grossAmount(base, vatRate).toFixed(2)}`;

  useEffect(() => {
    if (user) loadUserPlan();
  }, [user]);

  const loadUserPlan = async () => {
    if (!user) return;
    const { data: rolesData } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();

    if (rolesData) {
      setIsAdmin(true);
      setCurrentPlan("elite");
      return;
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('subscription_status')
      .eq('id', user.id)
      .single();

    if (profile?.subscription_status) {
      // trialing maps to essential for current plan display
      const status = profile.subscription_status === 'trialing' ? 'essential' : profile.subscription_status;
      setCurrentPlan(status);
    }
  };

  const handleWebCheckout = async (sku: string) => {
    if (!sku || checkoutLoading) return;
    setCheckoutLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { sku },
      });
      if (error) throw error;
      if (data?.checkout_url) {
        window.location.href = data.checkout_url as string;
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch (err) {
      let code = '';
      const ctx = (err as { context?: Response })?.context;
      if (ctx && typeof ctx.json === 'function') {
        try { code = ((await ctx.json()) as { error?: string })?.error ?? ''; } catch { /* body not JSON */ }
      }
      if (!code && err instanceof Error) code = err.message;
      if (code === 'ALREADY_ON_PLAN') {
        toast.info(t('plans.alreadyOnPlan'));
      } else if (code === 'SUBSCRIPTION_ACTIVE_USE_PORTAL') {
        toast.info(t('plans.subActiveUsePortal'));
      } else if (code === 'MOBILE_SUBSCRIPTION_ACTIVE') {
        toast.info(t('plans.mobileSubActive'));
      } else {
        toast.error(t('plans.checkoutError') || 'Checkout unavailable. Please try again.');
      }
      setCheckoutLoading(false);
    }
  };

  const handleOpenPortal = async () => {
    if (portalLoading) return;
    setPortalLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-portal-session', { body: {} });
      if (error) throw error;
      if (data?.portal_url) {
        window.location.href = data.portal_url as string;
      } else {
        throw new Error('No portal URL returned');
      }
    } catch {
      toast.error(t('plans.portalError'));
      setPortalLoading(false);
    }
  };

  const plans = [
    {
      tier: "freemium",
      name: "Freemium",
      monthlyPrice: "€0",
      yearlyPrice: "€0",
      period: t('plans.periodForever'),
      icon: Zap,
      iconBg: "bg-muted",
      iconColor: "text-muted-foreground",
      features: [
        t('plans.freemiumFeature1'),
        t('plans.freemiumFeature2'),
        t('plans.freemiumFeature3'),
        t('plans.freemiumFeature4'),
      ],
      limits: t('plans.freemiumLimits'),
      popular: false,
      hasTrial: false,
    },
    {
      tier: "essential",
      name: "Essential",
      monthlyPrice: "€9.99",
      yearlyPrice: "€107.88",
      yearlyBonus: "+100 cr",
      period: t('plans.periodMonthly'),
      icon: Check,
      iconBg: "bg-info/10",
      iconColor: "text-info",
      features: [
        t('plans.essentialFeature1'),
        t('plans.essentialFeature2'),
        t('plans.essentialFeature3'),
        t('plans.essentialFeature4'),
        t('plans.essentialFeature5'),
      ],
      limits: t('plans.essentialLimits'),
      popular: false,
      hasTrial: false,
    },
    {
      tier: "pro",
      name: "Pro",
      monthlyPrice: "€15.99",
      yearlyPrice: "€179.88",
      yearlyBonus: "+200 cr",
      period: t('plans.periodMonthly'),
      icon: Crown,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      features: [
        t('plans.proFeature1'),
        t('plans.proFeature2'),
        t('plans.proFeature3'),
        t('plans.proFeature4'),
        t('plans.proFeature5'),
      ],
      limits: t('plans.proLimits'),
      popular: true,
      hasTrial: false,
    },
    {
      tier: "elite",
      name: "Elite",
      monthlyPrice: "€29.99",
      yearlyPrice: "€347.88",
      yearlyBonus: "+400 cr",
      period: t('plans.periodMonthly'),
      icon: Rocket,
      iconBg: "bg-accent/10",
      iconColor: "text-accent",
      features: [
        t('plans.eliteFeature1'),
        t('plans.eliteFeature2'),
        t('plans.eliteFeature3'),
        t('plans.eliteFeature4'),
        t('plans.eliteFeature5'),
      ],
      limits: t('plans.eliteLimits'),
      popular: false,
      hasTrial: false,
    },
  ];

  const getDisplayPrice = (plan: typeof plans[0]) => plan.monthlyPrice;

  const TIER_ORDER: Record<string, number> = { essential: 1, pro: 2, elite: 3 };
  const YEARLY_BONUS_TOTAL: Record<string, number> = { essential: 100, pro: 200, elite: 400 };

  return (
    <div className="min-h-dvh pb-20 lg:pb-8 lg:pr-14">
      <header className="sticky top-0 z-40 depth-top-bar lg:hidden">
        <div className="container py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <Logo />
        </div>
      </header>

      <main className="container py-8 px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-heading font-bold tracking-tight mb-3">
            {t('plans.title')} <span className="text-primary">{t('plans.titleHighlight')}</span>
          </h1>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
            {t('plans.subtitle')}
          </p>

          {/* How credits work */}
          <div className="mt-2 mb-6 max-w-md mx-auto">
            <Card className="p-5 glass-card border-primary/20">
              <h3 className="font-heading font-bold text-sm mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                {t('plans.creditsTitle')}
              </h3>
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                <li className="flex items-start gap-2"><span className="text-primary">•</span> {t('plans.creditsAnalysis')}</li>
                <li className="flex items-start gap-2"><span className="text-primary">•</span><span className="whitespace-pre-line">{t('plans.creditsEnhancement')}</span></li>
                <li className="flex items-start gap-2"><span className="text-primary">•</span><span className="whitespace-pre-line">{t('plans.creditsNoRollover')}</span></li>
              </ul>
            </Card>
          </div>

          {/* Billing cycle toggle */}
          <div className="inline-flex items-center gap-1 p-1 bg-muted rounded-full border border-border">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                billingCycle === 'monthly'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t('plans.monthlyBilling') || 'Monthly'}
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                billingCycle === 'yearly'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {t('plans.yearlyBilling') || 'Yearly'}
            </button>
          </div>

          {billingCycle === 'yearly' && (
            <p className="text-xs text-primary mt-2 font-medium">
              {t('plans.yearlyBonusHint') || '✦ Welcome Bonus — up to +400 bonus credits in your first paid month'}
            </p>
          )}
        </div>

        <div className="space-y-4 max-w-md mx-auto card-stagger lg:grid lg:grid-cols-2 2xl:grid-cols-4 lg:gap-6 lg:space-y-0 lg:max-w-5xl 2xl:max-w-7xl">
          {plans.map((plan) => {
            const Icon = plan.icon;
            const isCurrent = plan.tier === currentPlan;
            const isPaid = plan.tier !== 'freemium';
            const isYearlyPaid = billingCycle === 'yearly' && isPaid;
            const yearlyNum   = parseFloat(plan.yearlyPrice.replace('€', ''));
            const monthlyNum  = parseFloat(plan.monthlyPrice.replace('€', ''));
            // All displayed amounts are gross (tax-inclusive) when the buyer's
            // VAT rate is known — savings included, so the math stays coherent.
            const displayPrice = isPaid ? fmtGross(monthlyNum) : getDisplayPrice(plan);
            const grossYearly  = grossAmount(yearlyNum, vatRate);
            const effectiveMonthly = isYearlyPaid ? (grossYearly / 12).toFixed(2) : null;
            const yearlySaving     = isYearlyPaid
              ? String(Number((grossAmount(monthlyNum, vatRate) * 12 - grossYearly).toFixed(2)))
              : null;

            return (
              <Card
                key={plan.tier}
                className={`relative p-5 flex flex-col gap-4 transition-all btn-interactive ${
                  plan.popular
                    ? 'border-2 border-primary/50 glass-card shadow-[0_0_30px_hsl(var(--primary)_/_0.15)]'
                    : 'glass-card'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-4 py-1 bg-gradient-to-r from-primary to-accent text-primary-foreground text-xs font-bold rounded-full shadow-[0_0_12px_hsl(var(--primary)_/_0.4)]">
                      {t('plans.popular')}
                    </span>
                  </div>
                )}

                <div className="flex items-start gap-4 min-h-[72px]">
                  <div className={`w-12 h-12 ${plan.iconBg} rounded-xl flex items-center justify-center shrink-0`}>
                    <Icon className={`w-6 h-6 ${plan.iconColor}`} />
                  </div>
                  <div className="flex-1 min-w-0 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-lg font-heading font-bold tracking-tight leading-tight">{plan.name}</h3>
                      <div className="flex items-center gap-1">
                        <p className="text-xs font-medium text-muted-foreground">{plan.limits}</p>
                        {plan.tier !== 'freemium' && (
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Info className="w-3 h-3 text-muted-foreground cursor-help shrink-0" />
                              </TooltipTrigger>
                              <TooltipContent className="max-w-[200px] text-xs space-y-1">
                                <p className="font-semibold">How credits work:</p>
                                <p>🎨 Nano Banana: 5 credits / variant</p>
                                <p>⚡ Nano Banana 2: 10 credits / variant</p>
                                <p>🎲 4 variants: 20 cr (Nano) · 40 cr (Nano 2)</p>
                                <p>👥 +5 cr per extra person</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      {isYearlyPaid ? (
                        <>
                          <span className="text-2xl font-heading font-bold tracking-tight">€{effectiveMonthly}</span>
                          <span className="text-xs text-muted-foreground block">{fmtGross(yearlyNum)}/yr</span>
                          {vatRate != null && (
                            <span className="text-[10px] text-muted-foreground/80 block">{t('plans.inclVat')}</span>
                          )}
                          {parseFloat(yearlySaving ?? '0') > 0 && (
                            <span className="text-xs text-primary font-semibold block">
                              Save €{yearlySaving}/yr
                            </span>
                          )}
                        </>
                      ) : (
                        <>
                          <span className="text-2xl font-heading font-bold tracking-tight">{displayPrice}</span>
                          <span className="text-xs text-muted-foreground block">{plan.period}</span>
                          {isPaid && vatRate != null && (
                            <span className="text-[10px] text-muted-foreground/80 block">{t('plans.inclVat')}</span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Trial badge — Essential Yearly only */}
                {plan.hasTrial && (
                  <div className="flex items-center gap-2 px-3 py-2 bg-green-500/10 border border-green-500/20 rounded-lg">
                    <Gift className="w-3.5 h-3.5 text-green-500 shrink-0" />
                    <span className="text-xs text-green-600 font-medium">
                      {t('plans.trialBadge') || '✦ Best value — save vs monthly'}
                    </span>
                  </div>
                )}

                {/* Bonus badge — mutually exclusive: upgrade differential OR welcome bonus, never both */}
                {billingCycle === 'yearly' && plan.tier !== 'freemium' && 'yearlyBonus' in plan && (() => {
                  const isUpgrade = currentPlan !== 'freemium'
                    && !!TIER_ORDER[currentPlan]
                    && TIER_ORDER[plan.tier] > TIER_ORDER[currentPlan];
                  if (isUpgrade) {
                    const differential = YEARLY_BONUS_TOTAL[plan.tier] - YEARLY_BONUS_TOTAL[currentPlan];
                    return (
                      <div className="flex items-center gap-2 px-3 py-2 bg-accent/5 border border-accent/20 rounded-lg">
                        <Zap className="w-3 h-3 text-accent shrink-0" />
                        <span className="text-xs text-accent/80">
                          Upgrade now → +{differential} upgrade bonus credits*
                        </span>
                      </div>
                    );
                  }
                  return (
                    <div className="flex items-start gap-2 px-3 py-2 bg-primary/5 border border-primary/15 rounded-lg">
                      <Sparkles className="w-3 h-3 text-primary shrink-0 mt-0.5" />
                      <span className="text-xs text-primary/80">
                        <span className="block font-medium">Welcome Bonus: {plan.yearlyBonus}</span>
                        <span className="block text-primary/60">Credited in 2 installments*</span>
                      </span>
                    </div>
                  );
                })()}

                <ul className="grid grid-cols-1 gap-2 flex-1 content-start">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <Check className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${plan.popular ? 'text-primary' : 'text-muted-foreground'}`} />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  className={`w-full min-h-[44px] font-semibold ${
                    plan.popular ? 'gradient-hero text-white btn-glow' : ''
                  }`}
                  variant={plan.popular ? 'default' : 'outline'}
                  onClick={() => {
                    if (isCurrent) {
                      toast.info(t('plans.alreadyOnPlan'));
                    } else if (platform === 'web') {
                      handleWebCheckout(`${plan.tier}_${billingCycle}`);
                    } else {
                      toast.info(t('plans.mobileAppRequired') || 'Open the mobile app to subscribe');
                    }
                  }}
                  disabled={isCurrent || checkoutLoading}
                >
                  {isCurrent ? t('plans.currentPlan') : t('plans.choosePlan')}
                </Button>
              </Card>
            );
          })}
        </div>

        <p className="text-xs text-muted-foreground/70 text-center max-w-md mx-auto mt-4 px-4">
          {vatRate != null ? t('plans.pricesInclVat') : t('plans.taxAtCheckout')}
        </p>

        <p className="text-xs text-muted-foreground/70 text-center max-w-md mx-auto mt-2 px-4">
          {t('plans.autoRenewDisclosure')}{' '}
          <a href="/legal/terms" className="underline hover:text-foreground">{t('plans.viewTerms')}</a>
        </p>

        {currentPlan !== 'freemium' && platform === 'web' && (
          <div className="text-center mt-3">
            <Button variant="outline" size="sm" onClick={handleOpenPortal} disabled={portalLoading}>
              {t('plans.manageSubscription')}
            </Button>
          </div>
        )}

        {billingCycle === 'yearly' && (
          <p className="text-xs text-muted-foreground/60 text-center max-w-md mx-auto mt-4 px-4">
            {t('plans.yearlyBonusDisclaimer') || '* Welcome Bonus granted once in your first paid subscription month only. Not renewed annually.'}
          </p>
        )}

        {currentPlan !== 'freemium' && (
          <div className="mt-8 max-w-md mx-auto">
            <div className="text-center mb-4">
              <h3 className="font-heading font-bold text-lg">{t('plans.boostsTitle')}</h3>
              <p className="text-xs text-muted-foreground mt-1">{t('plans.boostsSubtitle')}</p>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {([
                { label: t('plans.boostLabelS'), base: 2.99, credits: 80 },
                { label: t('plans.boostLabelM'), base: 5.99, credits: 200 },
                { label: t('plans.boostLabelL'), base: 9.99, credits: 400 },
                { label: t('plans.boostLabelXL'), base: 15.99, credits: 650 },
                { label: t('plans.boostLabelXXL'), base: 27.99, credits: 1250 },
              ] as const).map((boost) => (
                <Card
                  key={boost.label}
                  className="p-2 glass-card flex flex-col items-center gap-1 text-center"
                >
                  <span className="text-xs font-semibold text-primary">{boost.label}</span>
                  <span className="text-sm font-bold">{fmtGross(boost.base)}</span>
                  {vatRate != null && (
                    <span className="text-[9px] text-muted-foreground/80 leading-none">{t('plans.inclVat')}</span>
                  )}
                  <span className="text-xs text-muted-foreground">{boost.credits} cr</span>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full h-6 text-xs mt-1"
                    onClick={() => {
                      if (platform === 'web') {
                        handleWebCheckout(BOOST_SKU_FROM_CREDITS[boost.credits] ?? '');
                      } else {
                        toast.info(t('plans.mobileAppRequired') || 'Open the mobile app to buy boosts');
                      }
                    }}
                    disabled={checkoutLoading}
                  >
                    {t('plans.boostBuy')}
                  </Button>
                </Card>
              ))}
            </div>
          </div>
        )}

        <LegalFooter />
      </main>

      <MobileNav />
    </div>
  );
};

export default Plans;
