import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { translations } from "@/lib/translations";

/** Animated SVG ring for score display */
const ScoreRing = ({ score, size = 120 }: { score: number; size?: number }) => {
  const [offset, setOffset] = useState(283);
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const target = circumference - (circumference * Math.min(score, 10)) / 10;

  useEffect(() => {
    const timer = setTimeout(() => setOffset(target), 100);
    return () => clearTimeout(timer);
  }, [target]);

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className="mx-auto -rotate-90">
      <circle cx="50" cy="50" r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth="6" opacity="0.3" />
      <circle
        cx="50" cy="50" r={radius} fill="none"
        stroke="url(#scoreGradient)" strokeWidth="6" strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
      />
      <defs>
        <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="hsl(var(--primary))" />
          <stop offset="50%" stopColor="hsl(var(--accent))" />
          <stop offset="100%" stopColor="hsl(var(--primary))" />
        </linearGradient>
      </defs>
    </svg>
  );
};

interface ScoreBreakdownProps {
  themeScore?: number;
  technicalScore?: number;
  aestheticScore?: number;
  preservationScore?: number;
  finalScore: number;
  showLegacyScore?: boolean;
  isComparative?: boolean;
  contextWeights?: {
    theme: number;
    technical: number;
    aesthetic: number;
    preservation: number;
  };
}

/**
 * ScoreBreakdown - v16.3 Theme-Aware
 * All colors use CSS vars only — no hardcoded hex/rgba/Tailwind colors.
 */
export const ScoreBreakdown = ({
  themeScore,
  technicalScore,
  aestheticScore,
  preservationScore,
  finalScore,
  showLegacyScore = false,
  isComparative = false,
  contextWeights
}: ScoreBreakdownProps) => {
  const { language } = useLanguage();
  const t = translations[language].scores;

  // Convert contextual weights from 0-1 to 0-100, or use defaults
  const weights = contextWeights ? {
    theme: Math.round(contextWeights.theme * 100),
    technical: Math.round(contextWeights.technical * 100),
    aesthetic: Math.round(contextWeights.aesthetic * 100),
    preservation: Math.round(contextWeights.preservation * 100)
  } : {
    theme: 15,
    technical: 20,
    aesthetic: 25,
    preservation: 40
  };

  // If 4-factor scores are not available, show legacy single score
  if (showLegacyScore || themeScore === undefined) {
    return (
      <div className="text-center bg-card/80 backdrop-blur-xl score-glass rounded-2xl border border-primary/30 p-6 shadow-[0_0_30px_hsl(var(--primary)_/_0.15)]">
        <p className="text-sm text-muted-foreground mb-2">{t.finalScore}</p>
        <p className="text-6xl font-heading font-bold tracking-tight bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
          {finalScore.toFixed(1)}
        </p>
        <p className="text-xs text-muted-foreground mt-2">/10</p>
      </div>
    );
  }

  const scores = [
    {
      label: t.theme,
      value: themeScore,
      weight: weights.theme,
      tooltip: t.themeTooltip
    },
    {
      label: t.technical,
      value: technicalScore,
      weight: weights.technical,
      tooltip: t.technicalTooltip
    },
    {
      label: t.aesthetic,
      value: aestheticScore,
      weight: weights.aesthetic,
      tooltip: t.aestheticTooltip
    },
    {
      label: isComparative ? t.preservationVsStarting : t.preservation,
      value: preservationScore,
      weight: weights.preservation,
      emphasis: true,
      tooltip: isComparative ? t.preservationComparativeTooltip : t.preservationTooltip,
      icon: isComparative ? "⟷" : undefined
    }
  ];

  return (
    <div className="space-y-6">
      {/* Individual Dimension Scores */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 card-stagger">
        {scores.map((score) => (
          <div
            key={score.label}
            className={`
              relative rounded-xl pt-5 pb-3 px-3.5 transition-all min-w-0 overflow-visible
              bg-card/80 backdrop-blur-xl score-glass
              border border-primary/30
              shadow-[0_0_20px_hsl(var(--primary)_/_0.1),inset_0_1px_0_hsl(var(--foreground)_/_0.05)]
              hover:shadow-[0_0_25px_hsl(var(--primary)_/_0.2)]
              hover:border-primary/50
              ${score.emphasis ? 'ring-2 ring-primary/30' : ''}
            `}
            title={`${score.tooltip}\n${t.weightContribution?.replace('{weight}', String(score.weight)) || `${score.weight}% weight`}`}
          >
            {/* Weight badge */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-primary to-accent text-primary-foreground text-[10px] px-2 py-0.5 rounded-full font-semibold shadow-[0_0_10px_hsl(var(--primary)_/_0.5)]">
              {score.weight}%
            </div>

            {/* Label */}
            <p className="text-xs text-muted-foreground mb-1 text-center leading-tight">
              {score.icon && <span className="text-lg block">{score.icon}</span>}
              <span className="block px-1 min-h-[2.75rem] flex flex-col items-center justify-center text-center">
                {score.label.includes('Esthétique') || score.label.includes('Aesthetic')
                  ? score.label.split(' ').map((word, i) => (
                      <span key={i}>{word}</span>
                    ))
                  : score.label
                }
              </span>
            </p>

            {/* Score value */}
            <div className="flex items-baseline justify-center gap-1">
              <span className="text-3xl font-heading font-bold tracking-tight bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                {score.value != null && Number.isFinite(score.value) ? score.value.toFixed(1) : '—'}
              </span>
              <span className="text-sm text-muted-foreground">/10</span>
            </div>

            {/* Progress bar */}
            <div className="mt-2 h-1.5 bg-muted/40 rounded-full overflow-hidden border border-foreground/5">
              <div
                className="h-full bg-gradient-to-r from-primary via-accent to-primary transition-all duration-500 shadow-[0_0_8px_hsl(var(--primary)_/_0.6)]"
                style={{ width: score.value != null && Number.isFinite(score.value) ? `${Math.min(100, (score.value / 10) * 100)}%` : '0%' }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Final Score (Weighted Average) */}
      <div className="
        rounded-2xl p-6 ambient-orb
        bg-card/80 backdrop-blur-xl score-glass
        border-2 border-primary/40
        shadow-[0_0_40px_hsl(var(--primary)_/_0.2),inset_0_1px_0_hsl(var(--foreground)_/_0.05)]
      ">
        <p className="text-sm text-muted-foreground mb-4 text-center font-medium">
          {t.finalScore}
        </p>
        <div className="relative w-[120px] h-[120px] mx-auto">
          <ScoreRing score={finalScore} size={120} />
          <div className="absolute inset-0 flex flex-col items-center justify-center rotate-0">
            <span className="text-4xl font-heading font-bold tracking-tight bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
              {finalScore.toFixed(1)}
            </span>
            <span className="text-xs text-muted-foreground">/10</span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground text-center mt-3">
          {t.weightedFormula}
        </p>
      </div>
    </div>
  );
};

interface ScoreDeltaProps {
  label: string;
  before: number;
  after: number;
  color?: string;
}

/**
 * ScoreDelta - v16.3 Theme-Aware
 * Score delta comparison — all colors via CSS vars.
 */
export const ScoreDelta = ({ label, before, after, color = "text-primary" }: ScoreDeltaProps) => {
  const delta = after - before;
  const deltaPercent = before > 0 ? ((delta / before) * 100).toFixed(1) : '0.0';
  const isImprovement = delta > 0;
  const isRegression = delta < 0;

  return (
    <div className="
      space-y-1 py-2 px-4 rounded-lg
      bg-card/80 backdrop-blur-xl score-glass
      border border-primary/20
      shadow-[0_0_15px_hsl(var(--primary)_/_0.08)]
    ">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-center gap-0.5 px-2 py-1 bg-muted/40 rounded border border-foreground/5">
            <span className="text-sm text-muted-foreground">{before.toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">↓</span>
            <span className="text-sm font-semibold text-foreground">{after.toFixed(1)}</span>
          </div>
          <span className={`text-sm font-semibold ${
            isImprovement ? 'text-success' : isRegression ? 'text-error' : 'text-muted-foreground'
          }`}>
            {isImprovement && '+'}{delta.toFixed(1)} ({isImprovement && '+'}{deltaPercent}%)
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-muted/40 rounded-full overflow-hidden border border-foreground/5">
        <div
          className="h-full bg-gradient-to-r from-primary via-accent to-primary transition-all duration-500 ease-out shadow-[0_0_8px_hsl(var(--primary)_/_0.6)]"
          style={{ width: `${Math.min(100, (after / 10) * 100)}%` }}
        />
      </div>
    </div>
  );
};
