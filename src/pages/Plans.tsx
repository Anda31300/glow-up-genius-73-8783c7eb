import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "@/components/Logo";
import MobileNav from "@/components/MobileNav";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { Check, Zap, Crown, Rocket, ArrowLeft, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import LegalFooter from "@/components/legal/LegalFooter";

const Plans = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [currentPlan, setCurrentPlan] = useState("freemium");
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (user) {
      loadUserPlan();
    }
  }, [user]);

  const loadUserPlan = async () => {
    if (!user) return;

    // Check if user is admin
    const { data: rolesData } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();

    if (rolesData) {
      setIsAdmin(true);
      setCurrentPlan("Pro"); // Admins have Pro-level access
      return;
    }

    // Load subscription status from profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('subscription_status')
      .eq('id', user.id)
      .single();

    if (profile?.subscription_status) {
      // Capitalize first letter for display matching
      const status = profile.subscription_status;
      const planName = status.charAt(0).toUpperCase() + status.slice(1);
      setCurrentPlan(planName);
    }
  };

  const plans = [
    {
      name: "Freemium",
      price: "0€",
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
    },
    {
      name: "Basic",
      price: "9.99€",
      period: t('plans.periodMonthly'),
      icon: Check,
      iconBg: "bg-info/10",
      iconColor: "text-info",
      features: [
        t('plans.basicFeature1'),
        t('plans.basicFeature2'),
        t('plans.basicFeature3'),
        t('plans.basicFeature4'),
        t('plans.basicFeature5'),
      ],
      limits: t('plans.basicLimits'),
      popular: false,
    },
    {
      name: "Standard",
      price: "19.99€",
      period: t('plans.periodMonthly'),
      icon: Crown,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      features: [
        t('plans.standardFeature1'),
        t('plans.standardFeature2'),
        t('plans.standardFeature3'),
        t('plans.standardFeature4'),
        t('plans.standardFeature5'),
      ],
      limits: t('plans.standardLimits'),
      popular: true,
    },
    {
      name: "Pro",
      price: "49.99€",
      period: t('plans.periodMonthly'),
      icon: Rocket,
      iconBg: "bg-accent/10",
      iconColor: "text-accent",
      features: [
        t('plans.proFeature1'),
        t('plans.proFeature2'),
        t('plans.proFeature3'),
        t('plans.proFeature4'),
        t('plans.proFeature5'),
      ],
      limits: t('plans.proLimits'),
      popular: false,
    },
  ];

  return (
    <div className="min-h-dvh pb-20">
      <header className="sticky top-0 z-40 depth-top-bar">
        <div className="container py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
          >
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
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            {t('plans.subtitle')}
          </p>
        </div>

        <div className="space-y-4 max-w-md mx-auto card-stagger">
          {plans.map((plan) => {
            const Icon = plan.icon;
            const isCurrent = plan.name === currentPlan;
            return (
              <Card
                key={plan.name}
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
                    <p className="text-xs text-muted-foreground">{plan.limits}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-heading font-bold tracking-tight">{plan.price}</span>
                    <span className="text-xs text-muted-foreground block">{plan.period}</span>
                  </div>
                </div>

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
                    plan.popular
                      ? 'gradient-hero text-white btn-glow'
                      : ''
                  }`}
                  variant={plan.popular ? 'default' : 'outline'}
                  onClick={() => {
                    if (isCurrent) {
                      toast.info(t('plans.alreadyOnPlan'));
                    } else {
                      toast.info(t('plans.paymentComingSoon'));
                    }
                  }}
                  disabled={isCurrent}
                >
                  {isCurrent ? t('plans.currentPlan') : t('plans.choosePlan')}
                </Button>
              </Card>
            );
          })}
        </div>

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
              <li className="flex items-start gap-2"><span className="text-primary">•</span> {t('plans.creditsAdminUnlimited')}</li>
            </ul>
          </Card>
        </div>

        <LegalFooter />
      </main>

      <MobileNav />
    </div>
  );
};

export default Plans;
