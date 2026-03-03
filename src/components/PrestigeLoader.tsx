/**
 * 3.17: Cinematic AI loading sequence.
 * Replaces generic spinner with a staged progression
 * that reassures users and valorizes AI work.
 */
import { useState, useEffect, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Sparkles } from 'lucide-react';

interface PrestigeLoaderProps {
  /** Category being analyzed (e.g. "Selfie/Portrait") */
  category?: string;
  /** Elapsed seconds from parent */
  elapsedSeconds?: number;
  /** Retry info */
  status?: 'analyzing' | 'retrying' | 'compressing';
  attempt?: number;
  maxAttempts?: number;
}

interface AiStep {
  icon: string;
  key: string;
}

const AI_STEPS: AiStep[] = [
  { icon: '🔬', key: 'loader.step1' },
  { icon: '👤', key: 'loader.step2' },
  { icon: '🎨', key: 'loader.step3' },
  { icon: '🧬', key: 'loader.step4' },
  { icon: '💡', key: 'loader.step5' },
  { icon: '✨', key: 'loader.step6' },
  { icon: '🔮', key: 'loader.step7' },
];

const STEP_INTERVAL_MS = 4000;

export function PrestigeLoader({
  category,
  elapsedSeconds = 0,
  status = 'analyzing',
  attempt = 1,
  maxAttempts = 3,
}: PrestigeLoaderProps) {
  const { t } = useLanguage();
  const [activeStep, setActiveStep] = useState(0);

  // Advance through steps on a timer
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => Math.min(prev + 1, AI_STEPS.length - 1));
    }, STEP_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  // Progress percentage (0–100) based on steps completed
  const progress = useMemo(
    () => Math.round(((activeStep + 1) / AI_STEPS.length) * 100),
    [activeStep]
  );

  const statusLine = useMemo(() => {
    if (status === 'retrying') {
      return t('loader.retrying').replace('{attempt}', String(attempt)).replace('{maxAttempts}', String(maxAttempts));
    }
    if (status === 'compressing') {
      return t('loader.compressing');
    }
    return t('loader.analyzing').replace('{elapsed}', String(elapsedSeconds));
  }, [status, attempt, maxAttempts, elapsedSeconds, t]);

  return (
    <div className="max-w-md mx-auto space-y-6">
      {/* Animated hero icon */}
      <div className="flex justify-center">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center animate-pulse">
          <Sparkles className="w-10 h-10 text-primary" />
        </div>
      </div>

      {/* Category context */}
      {category && (
        <p className="text-center text-sm text-muted-foreground">
          {t('loader.category').replace('{category}', category)}
        </p>
      )}

      {/* AI step sequence */}
      <div className="space-y-2">
        {AI_STEPS.map((step, i) => {
          const isDone = i < activeStep;
          const isActive = i === activeStep;
          const isPending = i > activeStep;

          return (
            <div
              key={i}
              className={[
                'flex items-center gap-3 px-4 py-2 rounded-lg transition-all',
                isDone && 'opacity-60',
                isActive && 'bg-primary/10 border border-primary/20 animate-fade-in',
                isPending && 'opacity-0 h-0 overflow-hidden',
              ]
                .filter(Boolean)
                .join(' ')}
              style={
                isPending
                  ? { transition: 'opacity 0.3s, height 0.3s' }
                  : isActive
                  ? { transition: 'opacity 0.4s ease-out' }
                  : undefined
              }
            >
              <span className="text-lg flex-shrink-0">
                {isDone ? '✅' : step.icon}
              </span>
              <span
                className={[
                  'text-sm',
                  isActive && 'font-medium text-foreground',
                  isDone && 'text-muted-foreground line-through',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {t(step.key)}
              </span>
            </div>
          );
        })}
      </div>

      {/* Progress bar */}
      <div className="space-y-1">
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs text-center text-muted-foreground">{statusLine}</p>
      </div>
    </div>
  );
}
