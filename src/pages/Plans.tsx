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
  const platform = getClientPlatform();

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
      const msg = err instanceof Error ? err.message : String(err);
      if (msg === 'ALREADY_ON_PLAN') {
        toast.info(t('plans.alreadyOnPlan'));
      } else {
        toast.error(t('plans.checkoutError') || 'Checkout unavailable. Please try again.');
      }
      setCheckoutLoading(false);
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
      // TODO: replace with package.product.priceString from RC Offerings when App Store Connect is configured
      yearlyPrice: "€119.99",
      yearlyBonus: "+200 cr bonus",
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
      hasTrial: billingCycle === 'yearly',
    },
    {
      tier: "pro",
      name: "Pro",
      monthlyPrice: "€15.99",
      yearlyPrice: "€155.99",
      yearlyBonus: "+400 cr bonus",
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
      yearlyPrice: "€289.99",
      yearlyBonus: "+600 cr bonus",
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
  const YEARLY_BONUS_TOTAL: Record<string, number> = { essential: 200, pro: 400, elite: 600 };

  return (
    <div className="min-h-dvh pb-20">
      <header className="sticky top-0 z-40 depth-top-bar">
        <div className="container py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <Logo />
        </div>
      </header>

      <main className="container py-8 px-4">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-full mx-auto mb-4">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-medium text-primary">{t('plans.badge') || 'Choose Your Plan'}</span>
          </div>
          <h1 className="text-3xl font-heading font-bold tracking-tight mb-3">
            {t('plans.title')} <span className="text-primary">{t('plans.titleHighlight')}</span>
          </h1>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
            {t('plans.subtitle')}
          </p>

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
              <span className="px-1.5 py-0.5 bg-primary/15 text-primary text-xs font-bold rounded-full">
                ≈ 1 month free 🎁
              </span>
            </button>
          </div>

          {billingCycle === 'yearly' && (
            <p className="text-xs text-primary mt-2 font-medium">
              {t('plans.yearlyBonusHint') || '✦ Annual Welcome Bonus — up to +600 bonus credits in your first 2 weeks, renewed every year'}
            </p>
          )}
        </div>

        <div className="space-y-4 max-w-md mx-auto card-stagger lg:grid lg:grid-cols-2 xl:grid-cols-4 lg:gap-6 lg:space-y-0 lg:max-w-5xl xl:max-w-none">
          {plans.map((plan) => {
            const Icon = plan.icon;
            const isCurrent = plan.tier === currentPlan;
            const displayPrice = getDisplayPrice(plan);
            const isYearlyPaid = billingCycle === 'yearly' && plan.tier !== 'freemium';
            const yearlyNum   = parseFloat(plan.yearlyPrice.replace('€', ''));
            const monthlyNum  = parseFloat(plan.monthlyPrice.replace('€', ''));
            const effectiveMonthly = isYearlyPaid ? (yearlyNum / 12).toFixed(2) : null;
            const yearlySaving     = isYearlyPaid ? (monthlyNum * 12 - yearlyNum).toFixed(2) : null;

            return (
              <Card
                key={plan.tier}
                className={`relative p-5 space-y-4 transition-all btn-interactive ${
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

                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 ${plan.iconBg} rounded-xl flex items-center justify-center shrink-0`}>
                    <Icon className={`w-6 h-6 ${plan.iconColor}`} />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-heading font-bold tracking-tight">{plan.name}</h3>
                    <div className="flex items-center gap-1">
                      <p className="text-xs font-medium text-foreground">{plan.limits}</p>
                      {plan.tier !== 'freemium' && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="w-3 h-3 text-muted-foreground cursor-help shrink-0" />
                            </TooltipTrigger>
                            <TooltipContent className="max-w-[200px] text-xs space-y-1">
                              <p className="font-semibold">How credits work:</p>
                              <p>🎨 Nano: 5 credits / image</p>
                              <p>⚡ FLUX: 20 credits / image</p>
                              <p>🎲 4 variants = 20 credits</p>
                              <p>👥 +5 cr per extra person</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    {isYearlyPaid ? (
                      <>
                        <span className="text-2xl font-heading font-bold tracking-tight">€{effectiveMonthly}</span>
                        <span className="text-xs text-muted-foreground block">{plan.period}</span>
                        <s className="text-xs text-muted-foreground/50 block">{plan.monthlyPrice}</s>
                        <span className="text-xs text-muted-foreground/70 block">
                          {t('plans.billedAnnually')} ({plan.yearlyPrice}/yr)
                        </span>
                        <span className="text-xs text-primary font-semibold block">
                          Save €{yearlySaving}/yr ≈ 1 month free
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-2xl font-heading font-bold tracking-tight">{displayPrice}</span>
                        <span className="text-xs text-muted-foreground block">{plan.period}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Trial badge — Essential Yearly only */}
                {plan.hasTrial && (
                  <div className="flex items-center gap-2 px-3 py-2 bg-green-500/10 border border-green-500/20 rounded-lg">
                    <Gift className="w-3.5 h-3.5 text-green-500 shrink-0" />
                    <span className="text-xs text-green-600 font-medium">
                      {t('plans.trialBadge') || '7-day free trial · 120 credits · no charge until day 8'}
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
                    <div className="flex items-center gap-2 px-3 py-2 bg-primary/5 border border-primary/15 rounded-lg">
                      <Sparkles className="w-3 h-3 text-primary shrink-0" />
                      <span className="text-xs text-primary/80">
                        Annual Welcome Bonus: {plan.yearlyBonus} in your first 2 weeks*
                      </span>
                    </div>
                  );
                })()}

                <ul className="grid grid-cols-1 gap-2">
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
                      // Yearly billing is only available for Essential in Sprint 2
                      if (billingCycle === 'yearly' && plan.tier !== 'essential') {
                        toast.info(t('plans.yearlyComingSoon') || 'Yearly billing for this plan is coming soon.');
                      } else {
                        handleWebCheckout(`${plan.tier}_${billingCycle}`);
                      }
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

        {billingCycle === 'yearly' && (
          <p className="text-xs text-muted-foreground/60 text-center max-w-md mx-auto mt-4 px-4">
            {t('plans.yearlyBonusDisclaimer') || '* Annual Welcome Bonus distributed in first 2 weeks (Day 8 + Day 15). Renewed yearly on renewal.'}
          </p>
        )}

        <div className="mt-8 max-w-md mx-auto">
          <Card className="p-5 glass-card border-primary/20">
            <h3 className="font-heading font-bold text-sm mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              {t('plans.creditsTitle')}
            </h3>
            <ul className="space-y-1.5 text-xs text-muted-foreground">
              <li className="flex items-start gap-2"><span className="text-primary">•</span> {t('plans.creditsAnalysis')}</li>
              <li className="flex items-start gap-2"><span className="text-primary">•</span> {t('plans.creditsEnhancement')}</li>
              <li className="flex items-start gap-2"><span className="text-primary">•</span> {t('plans.creditsNoRollover')}</li>
            </ul>
          </Card>
        </div>

        {currentPlan !== 'freemium' && (
          <div className="mt-8 max-w-md mx-auto">
            <div className="text-center mb-4">
              <h3 className="font-heading font-bold text-lg">{t('plans.boostsTitle')}</h3>
              <p className="text-xs text-muted-foreground mt-1">{t('plans.boostsSubtitle')}</p>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {([
                { label: t('plans.boostLabelS'), price: '€2.99', credits: 80 },
                { label: t('plans.boostLabelM'), price: '€5.99', credits: 200 },
                { label: t('plans.boostLabelL'), price: '€9.99', credits: 400 },
                { label: t('plans.boostLabelXL'), price: '€15.99', credits: 650 },
                { label: t('plans.boostLabelXXL'), price: '€27.99', credits: 1250 },
              ] as const).map((boost) => (
                <Card
                  key={boost.label}
                  className="p-2 glass-card flex flex-col items-center gap-1 text-center"
                >
                  <span className="text-xs font-semibold text-primary">{boost.label}</span>
                  <span className="text-sm font-bold">{boost.price}</span>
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
