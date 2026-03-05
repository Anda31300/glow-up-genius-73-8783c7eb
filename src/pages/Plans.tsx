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
      color: "text-gray-500",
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
      color: "text-blue-500",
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
      color: "text-primary",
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
      color: "text-purple-500",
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
    <div className="min-h-screen pb-20">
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
      
      <main className="container py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-heading font-bold tracking-tight mb-4">
            {t('plans.title')} <span className="text-primary">{t('plans.titleHighlight')}</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            {t('plans.subtitle')}
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {plans.map((plan) => {
            const Icon = plan.icon;
            return (
              <Card 
                key={plan.name}
                className={`relative p-6 space-y-6 transition-smooth hover:shadow-coral ${
                  plan.popular ? 'border-2 border-primary shadow-elegant' : ''
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="px-4 py-1 bg-primary text-white text-xs font-bold rounded-full">
                      {t('plans.popular')}
                    </span>
                  </div>
                )}

                <div className="text-center space-y-2">
                  <div className={`w-12 h-12 ${plan.color === 'text-primary' ? 'bg-primary/10' : 'bg-muted'} rounded-full flex items-center justify-center mx-auto`}>
                    <Icon className={`w-6 h-6 ${plan.color}`} />
                  </div>
                  <h3 className="text-2xl font-heading font-bold tracking-tight">{plan.name}</h3>
                  <div className="space-y-1">
                    <div className="flex items-baseline justify-center">
                      <span className="text-4xl font-heading font-bold tracking-tight">{plan.price}</span>
                      <span className="text-muted-foreground ml-1">{plan.period}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{plan.limits}</p>
                  </div>
                </div>

                <ul className="space-y-3">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  className={`w-full ${plan.popular ? 'gradient-hero text-white' : ''}`}
                  variant={plan.popular ? 'default' : 'outline'}
                  onClick={() => {
                    if (plan.name === currentPlan) {
                      toast.info(t('plans.alreadyOnPlan'));
                    } else {
                      toast.info(t('plans.paymentComingSoon'));
                    }
                  }}
                  disabled={plan.name === currentPlan}
                >
                  {plan.name === currentPlan ? t('plans.currentPlan') : t('plans.choosePlan')}
                </Button>
              </Card>
            );
          })}
        </div>

        <div className="mt-12 max-w-3xl mx-auto">
          <Card className="p-6 bg-primary/5 border-primary/20">
            <h3 className="font-bold text-lg mb-3">💡 {t('plans.creditsTitle')}</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• {t('plans.creditsAnalysis')}</li>
              <li>• {t('plans.creditsEnhancement')}</li>
              <li>• {t('plans.creditsNoRollover')}</li>
              <li>• {t('plans.creditsAdminUnlimited')}</li>
            </ul>
          </Card>
        </div>
      </main>
      
      <MobileNav />
    </div>
  );
};

export default Plans;
