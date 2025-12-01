import { useLanguage } from "@/contexts/LanguageContext";
import { translations } from "@/lib/translations";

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
      <div className="text-center">
        <p className="text-sm text-muted-foreground mb-2">{t.finalScore}</p>
        <p className="text-6xl font-bold text-primary">{finalScore.toFixed(1)}</p>
        <p className="text-xs text-muted-foreground mt-2">/10</p>
      </div>
    );
  }

  const scores = [
    {
      label: t.theme,
      value: themeScore,
      gradient: "from-orange-300 via-orange-500 to-orange-700",
      barGradient: "from-orange-400 to-orange-700",
      weight: weights.theme,
      tooltip: t.themeTooltip
    },
    {
      label: t.technical,
      value: technicalScore,
      gradient: "from-blue-300 via-blue-500 to-blue-700",
      barGradient: "from-blue-400 to-blue-700",
      weight: weights.technical,
      tooltip: t.technicalTooltip
    },
    {
      label: t.aesthetic,
      value: aestheticScore,
      gradient: "from-purple-300 via-purple-500 to-purple-700",
      barGradient: "from-purple-400 to-purple-700",
      weight: weights.aesthetic,
      tooltip: t.aestheticTooltip
    },
    {
      label: isComparative ? t.preservationVsStarting : t.preservation,
      value: preservationScore,
      gradient: "from-green-300 via-green-500 to-green-700",
      barGradient: "from-green-400 to-green-700",
      weight: weights.preservation,
      emphasis: true,
      tooltip: isComparative ? t.preservationComparativeTooltip : t.preservationTooltip,
      icon: isComparative ? "⟷" : undefined
    }
  ];

  return (
    <div className="space-y-6">
      {/* Individual Dimension Scores */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {scores.map((score) => (
          <div 
            key={score.label}
            className={`relative bg-card rounded-lg border pt-5 pb-3 px-3.5 transition-all min-w-0 overflow-visible ${
              score.emphasis ? 'ring-2 ring-primary/20' : ''
            }`}
            title={`${score.tooltip}\nCe facteur compte pour ${score.weight}% dans le score final`}
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-br from-primary to-primary/70 text-primary-foreground text-[10px] px-2 py-0.5 rounded-full font-semibold shadow-sm">
              {score.weight}%
            </div>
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
            <div className="flex items-baseline justify-center gap-1">
              <span className={`text-3xl font-bold bg-gradient-to-br ${score.gradient} bg-clip-text text-transparent`}>
                {score.value != null && Number.isFinite(score.value) ? score.value.toFixed(1) : '—'}
              </span>
              <span className="text-sm text-muted-foreground">/10</span>
            </div>
            {/* Visual bar */}
            <div className="mt-2 h-1.5 bg-muted/50 rounded-full overflow-hidden">
              <div 
                className={`h-full bg-gradient-to-r ${score.barGradient} transition-all duration-500`}
                style={{ width: score.value != null && Number.isFinite(score.value) ? `${Math.min(100, (score.value / 10) * 100)}%` : '0%' }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Final Score (Weighted Average) */}
      <div className="bg-gradient-to-br from-primary/10 to-secondary/10 rounded-xl border-2 border-primary/20 p-6">
        <p className="text-sm text-muted-foreground mb-2 text-center font-medium">
          {t.finalScore}
        </p>
        <p className="text-7xl font-bold text-center bg-gradient-to-br from-primary to-primary/60 bg-clip-text text-transparent">
          {finalScore.toFixed(1)}
        </p>
        <p className="text-xs text-muted-foreground text-center mt-2">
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

export const ScoreDelta = ({ label, before, after, color = "text-primary" }: ScoreDeltaProps) => {
  const delta = after - before;
  const deltaPercent = before > 0 ? ((delta / before) * 100).toFixed(1) : '0.0';
  const isImprovement = delta > 0;
  const isRegression = delta < 0;

  // Mapper le label à sa couleur de barre
  const barColorMap: Record<string, string> = {
    'Thématique': 'from-orange-400 to-orange-700',
    'Theme': 'from-orange-400 to-orange-700',
    'Technique': 'from-blue-400 to-blue-700',
    'Technical': 'from-blue-400 to-blue-700',
    'Esthétique': 'from-purple-400 to-purple-700',
    'Aesthetic': 'from-purple-400 to-purple-700',
    'Préservation': 'from-green-400 to-green-700',
    'Preservation': 'from-green-400 to-green-700',
  };

  const barGradient = barColorMap[label] || 'from-primary/50 to-primary';

  return (
    <div className="space-y-1 py-2 px-4 bg-card rounded-lg border">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-center gap-0.5 px-2 py-1 bg-muted/50 rounded">
            <span className="text-sm text-muted-foreground">{before.toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">↓</span>
            <span className="text-sm font-semibold">{after.toFixed(1)}</span>
          </div>
          <span className={`text-sm font-semibold ${
            isImprovement ? 'text-green-600' : isRegression ? 'text-red-600' : 'text-muted-foreground'
          }`}>
            {isImprovement && '+'}{delta.toFixed(1)} ({isImprovement && '+'}{deltaPercent}%)
          </span>
        </div>
      </div>
      
      {/* Barre de progression colorée */}
      <div className="h-1.5 bg-muted/50 rounded-full overflow-hidden">
        <div 
          className={`h-full bg-gradient-to-r ${barGradient} transition-all duration-500 ease-out`}
          style={{ width: `${Math.min(100, (after / 10) * 100)}%` }}
        />
      </div>
    </div>
  );
};
