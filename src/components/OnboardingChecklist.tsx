import { Check, Circle, PartyPopper, Gift } from "lucide-react";
import { useOnboardingChecklist } from "@/hooks/useOnboardingChecklist";
import { useLanguage } from "@/contexts/LanguageContext";

/**
 * OnboardingChecklist - v16.4
 * Progressive 5-step checklist for new user activation.
 * Shows +20 credits reward incentive and celebration on completion.
 */
export const OnboardingChecklist = () => {
  const { steps, completedCount, totalCount, progress, isComplete } = useOnboardingChecklist();
  const { t } = useLanguage();

  const stepLabels: Record<string, string> = {
    first_enhancement:        t('onboarding.step.firstEnhancement'),
    pro_retouch_tried:        t('onboarding.step.proRetouchTried'),
    saved_after_pro_retouch:  t('onboarding.step.savedAfterProRetouch'),
    magic_transform_tried:    t('onboarding.step.magicTransformTried'),
    saved_after_magic_transform: t('onboarding.step.savedAfterMagicTransform'),
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-heading font-semibold">{t('onboarding.title')}</h3>
        <span className="text-xs text-muted-foreground font-medium">
          {completedCount}/{totalCount}
        </span>
      </div>

      {/* Reward incentive — visible tant que non complété */}
      {!isComplete && (
        <div className="flex items-center gap-2 px-3 py-2 bg-primary/5 border border-primary/15 rounded-lg">
          <Gift className="w-3.5 h-3.5 text-primary shrink-0" />
          <p className="text-xs text-primary font-medium">{t('onboarding.reward')}</p>
        </div>
      )}

      {/* Progress bar */}
      <div className="h-2 bg-muted/40 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-primary via-accent to-primary rounded-full transition-all duration-500"
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      {/* Steps */}
      <ul className="space-y-2">
        {steps.map((step) => (
          <li key={step.id} className="flex items-center gap-2">
            {step.done ? (
              <Check className="w-4 h-4 text-primary shrink-0" />
            ) : (
              <Circle className="w-4 h-4 text-muted-foreground/40 shrink-0" />
            )}
            <span className={`text-sm ${step.done ? 'text-foreground line-through opacity-60' : 'text-foreground'}`}>
              {stepLabels[step.id] || step.id}
            </span>
          </li>
        ))}
      </ul>

      {/* Celebration */}
      {isComplete && (
        <div className="flex items-center gap-2 p-3 bg-primary/10 border border-primary/20 rounded-lg">
          <PartyPopper className="w-5 h-5 text-primary shrink-0" />
          <p className="text-sm font-medium text-primary">{t('onboarding.complete')}</p>
        </div>
      )}
    </div>
  );
};

/**
 * OnboardingBadge - Mini badge for nav/header showing progress.
 */
export const OnboardingBadge = () => {
  const { completedCount, totalCount, isComplete } = useOnboardingChecklist();

  if (isComplete) return null;

  return (
    <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[10px] font-bold bg-primary text-primary-foreground rounded-full">
      {completedCount}/{totalCount}
    </span>
  );
};
