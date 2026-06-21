import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { Sparkles, Lock, Star, Zap, Crown } from "lucide-react";

interface FreemiumPaywallDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // P0.8 Case B: shown at analysis (insufficient credits to generate) vs default post-generation
  variant?: 'default' | 'caseB';
}

type BillingPeriod = 'yearly' | 'monthly';

const PLANS = [
  {
    id: 'essential',
    icon: Zap,
    nameKey: 'Essential',
    yearlyPrice: '8,99€',
    monthlyPrice: '9,99€',
    yearlyTotal: '107,88€/an',
    yearlyCredits: 400,
    monthlyCredits: 240,
    hasTrial: true,
    highlight: true,
  },
  {
    id: 'pro',
    icon: Star,
    nameKey: 'Pro',
    yearlyPrice: '14,99€',
    monthlyPrice: '15,99€',
    yearlyTotal: '179,88€/an',
    yearlyCredits: 680,
    monthlyCredits: 400,
    hasTrial: false,
    highlight: false,
  },
  {
    id: 'elite',
    icon: Crown,
    nameKey: 'Elite',
    yearlyPrice: '28,99€',
    monthlyPrice: '29,99€',
    yearlyTotal: '347,88€/an',
    yearlyCredits: 1160,
    monthlyCredits: 700,
    hasTrial: false,
    highlight: false,
  },
] as const;

export function FreemiumPaywallDialog({ open, onOpenChange, variant = 'default' }: FreemiumPaywallDialogProps) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [billing, setBilling] = useState<BillingPeriod>('yearly');
  // P0.8: Case B copy (at analysis) vs default (post-generation, blurred results)
  const titleKey = variant === 'caseB' ? 'freemiumPaywall.caseBTitle' : 'freemiumPaywall.unlockTitle';
  const descKey = variant === 'caseB' ? 'freemiumPaywall.caseBDesc' : 'freemiumPaywall.resultsReady';

  const handleSelectPlan = (planId: string) => {
    navigate('/plans', { state: { selectedPlan: planId, billing } });
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-sm mx-auto p-0 overflow-hidden rounded-2xl flex flex-col max-h-[90dvh]">
        {/* Header */}
        <div className="bg-gradient-to-br from-primary/20 via-primary/10 to-transparent px-6 pt-6 pb-4">
          <AlertDialogHeader className="text-left gap-2">
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-primary" />
              <AlertDialogTitle className="font-heading text-lg">
                {t(titleKey)}
              </AlertDialogTitle>
            </div>
            <AlertDialogDescription className="text-sm text-muted-foreground">
              {t(descKey)}
            </AlertDialogDescription>
          </AlertDialogHeader>

          {/* Quantum score teaser */}
          <div className="mt-3 flex items-center gap-2 px-3 py-2 bg-background/60 rounded-lg border border-primary/20">
            <Sparkles className="w-4 h-4 text-primary shrink-0" />
            <p className="text-xs text-foreground/80">
              {t('freemiumPaywall.quantumTeaser')}
            </p>
          </div>
        </div>

        {/* Billing toggle */}
        <div className="px-6 pt-4">
          <div className="flex items-center bg-muted rounded-lg p-1 gap-1">
            <button
              className={`flex-1 text-xs font-medium py-1.5 rounded-md transition-colors ${
                billing === 'yearly'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground'
              }`}
              onClick={() => setBilling('yearly')}
            >
              {t('freemiumPaywall.yearly')}
              <span className="ml-1 text-primary text-[10px]">
                {t('freemiumPaywall.yearlyBonus')}
              </span>
            </button>
            <button
              className={`flex-1 text-xs font-medium py-1.5 rounded-md transition-colors ${
                billing === 'monthly'
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground'
              }`}
              onClick={() => setBilling('monthly')}
            >
              {t('freemiumPaywall.monthly')}
            </button>
          </div>
        </div>

        {/* Plans */}
        <div className="px-6 pt-3 pb-4 space-y-2 overflow-y-auto flex-1 min-h-0">
          {PLANS.map((plan) => {
            const Icon = plan.icon;
            const credits = billing === 'yearly' ? plan.yearlyCredits : plan.monthlyCredits;
            const price = billing === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice;
            const images = billing === 'yearly'
              ? Math.floor(plan.yearlyCredits / (plan.id === 'essential' ? 5 : 20))
              : Math.floor(plan.monthlyCredits / (plan.id === 'essential' ? 5 : 20));

            return (
              <button
                key={plan.id}
                onClick={() => handleSelectPlan(plan.id)}
                className={`w-full text-left rounded-xl border p-3 transition-all ${
                  plan.highlight
                    ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                    : 'border-border hover:border-primary/30 hover:bg-muted/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${plan.highlight ? 'text-primary' : 'text-muted-foreground'}`} />
                    <span className="font-semibold text-sm">{plan.nameKey}</span>
                    {plan.hasTrial && billing === 'yearly' && (
                      <span className="text-[10px] font-medium bg-primary/20 text-primary px-1.5 py-0.5 rounded-full">
                        {t('freemiumPaywall.trialBadge')}
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold">{price}<span className="text-xs font-normal text-muted-foreground">/mois</span></div>
                    {billing === 'yearly' && (
                      <div className="text-[10px] text-muted-foreground">{plan.yearlyTotal}</div>
                    )}
                  </div>
                </div>
                <div className="mt-1 text-[11px] text-muted-foreground">
                  {credits} crédits/mois · ≈{images} images
                  {plan.id !== 'essential' && <span className="text-primary"> · FLUX</span>}
                </div>
              </button>
            );
          })}
        </div>

        <AlertDialogFooter className="px-6 pb-6 flex-col gap-2">
          <Button
            className="w-full gradient-hero text-white btn-glow font-semibold"
            onClick={() => handleSelectPlan('essential')}
          >
            {billing === 'yearly' ? t('freemiumPaywall.startTrial') : t('freemiumPaywall.startEssential')}
          </Button>
          <Button
            variant="ghost"
            className="w-full text-xs text-muted-foreground"
            onClick={() => onOpenChange(false)}
          >
            {t('freemiumPaywall.continueBlurred')}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
