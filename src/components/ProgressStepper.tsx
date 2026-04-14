import React from 'react';
import { Check } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

interface ProgressStepperProps {
  currentStep: 1 | 2 | 3 | 4 | 5;
  onStepClick?: (step: number) => void;
}

const ProgressStepper = React.memo(({ currentStep, onStepClick }: ProgressStepperProps) => {
  const { t } = useLanguage();

  // v16.3: Inverted flow — Style before Zone
  const steps = [
    { number: 1, label: t('stepper.upload') },
    { number: 2, label: t('stepper.style') },
    { number: 3, label: t('stepper.zone') },
    { number: 4, label: t('stepper.analysis') },
    { number: 5, label: t('stepper.enhance') },
  ];

  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-4 animate-fade-in">
      <div className="flex items-center justify-between relative">
        {/* Progress line */}
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-muted -z-10">
          <div 
            className="h-full bg-primary transition-all duration-500 ease-out"
            style={{ width: `${((currentStep - 1) / 4) * 100}%` }}
          />
        </div>

        {steps.map((step, idx) => {
          const isActive = step.number === currentStep;
          const isPast = step.number < currentStep;
          const isFuture = step.number > currentStep;

          return (
            <div key={step.number} className="flex flex-col items-center gap-2 flex-1">
              <div
                onClick={() => onStepClick?.(step.number)}
                className={cn(
                  "w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all duration-300",
                  "relative z-10",
                  isPast && "bg-primary border-primary",
                  isActive && "bg-primary border-primary scale-110 shadow-lg shadow-primary/30",
                  isFuture && "bg-background border-muted-foreground/30",
                  onStepClick && (isPast || isActive) && "cursor-pointer hover:scale-105"
                )}
              >
                {isPast ? (
                  <Check className="w-5 h-5 text-white" />
                ) : (
                  <span className={cn(
                    "text-sm font-semibold",
                    isActive && "text-white",
                    isFuture && "text-muted-foreground"
                  )}>
                    {step.number}
                  </span>
                )}
              </div>
              <span className={cn(
                "text-xs font-medium transition-colors hidden sm:block",
                isActive && "text-primary",
                isPast && "text-muted-foreground",
                isFuture && "text-muted-foreground/60"
              )}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
});

ProgressStepper.displayName = 'ProgressStepper';

export default ProgressStepper;
