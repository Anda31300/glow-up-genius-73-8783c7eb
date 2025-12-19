import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "@/components/Logo";
import MobileNav from "@/components/MobileNav";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { Check, Zap, Crown, Rocket, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const Plans = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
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
      period: "forever",
      icon: Zap,
      color: "text-gray-500",
      features: [
        "5 analyses par mois",
        "0 crédits d'amélioration",
        "Historique limité (7 jours)",
        "Support communautaire"
      ],
      limits: "5 ratings/mois • 0 credits"
    },
    {
      name: "Basic",
      price: "9.99€",
      period: "/mois",
      icon: Check,
      color: "text-blue-500",
      features: [
        "Analyses illimitées",
        "500 crédits/mois",
        "Historique complet",
        "Support prioritaire",
        "Export des résultats"
      ],
      limits: "∞ ratings • 500 credits/mois",
      popular: false
    },
    {
      name: "Standard",
      price: "19.99€",
      period: "/mois",
      icon: Crown,
      color: "text-primary",
      features: [
        "Tout de Basic +",
        "850 crédits/mois",
        "Analyses prioritaires",
        "API access",
        "Branding personnalisé"
      ],
      limits: "∞ ratings • 850 credits/mois",
      popular: true
    },
    {
      name: "Pro",
      price: "49.99€",
      period: "/mois",
      icon: Rocket,
      color: "text-purple-500",
      features: [
        "Tout de Standard +",
        "1200 crédits/mois",
        "Support dédié 24/7",
        "Formations exclusives",
        "Accès bêta fonctionnalités"
      ],
      limits: "∞ ratings • 1200 credits/mois",
      popular: false
    }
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
          <h1 className="text-4xl font-bold mb-4">
            Choisissez votre <span className="text-primary">Plan</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Débloquez tout le potentiel de GlowRate avec nos plans adaptés à vos besoins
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
                      POPULAIRE
                    </span>
                  </div>
                )}

                <div className="text-center space-y-2">
                  <div className={`w-12 h-12 ${plan.color === 'text-primary' ? 'bg-primary/10' : 'bg-muted'} rounded-full flex items-center justify-center mx-auto`}>
                    <Icon className={`w-6 h-6 ${plan.color}`} />
                  </div>
                  <h3 className="text-2xl font-bold">{plan.name}</h3>
                  <div className="space-y-1">
                    <div className="flex items-baseline justify-center">
                      <span className="text-4xl font-bold">{plan.price}</span>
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
                      toast.info("Vous êtes déjà sur ce plan");
                    } else {
                      toast.info("Fonctionnalité de paiement bientôt disponible");
                    }
                  }}
                  disabled={plan.name === currentPlan}
                >
                  {plan.name === currentPlan ? 'Plan actuel' : 'Choisir ce plan'}
                </Button>
              </Card>
            );
          })}
        </div>

        <div className="mt-12 max-w-3xl mx-auto">
          <Card className="p-6 bg-primary/5 border-primary/20">
            <h3 className="font-bold text-lg mb-3">💡 Comment fonctionnent les crédits ?</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• <strong>Analyses</strong> : Toujours gratuites (sauf freemium limité à 5/mois)</li>
              <li>• <strong>Améliorations d'image</strong> : Coûtent 10 crédits par amélioration</li>
              <li>• Les crédits non utilisés ne sont <strong>pas reportés</strong> au mois suivant</li>
              <li>• Les admins ont des crédits illimités</li>
            </ul>
          </Card>
        </div>
      </main>
      
      <MobileNav />
    </div>
  );
};

export default Plans;
