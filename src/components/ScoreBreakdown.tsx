import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { translations, t_quantum } from "@/lib/translations";
import type { EvaluationScores } from "@/types/enhancement";
import { QuantumScoringBadge } from "@/components/QuantumScoringBadge";
import { DEFAULT_WEIGHTS } from "@/lib/scoringConstants";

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
  /** Full 16-criteria quantum scores — shows expandable section when provided */
  quantumScores?: EvaluationScores | null;
  /**
   * P0.5 (V34.1) — sourceMode awareness for the "character baseline" banner.
   * When 'character' (generation from a trained character), the displayed
   * score is the persisted character baseline, NOT a fresh evaluation of
   * the input photo. The banner makes this explicit so users do not mistake
   * it for personalised scoring. 'character_training' and 'image' modes
   * both score the actual uploaded photo, so no banner is shown.
   */
  sourceMode?: 'image' | 'character' | 'character_training';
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
  contextWeights,
  quantumScores,
  sourceMode,
}: ScoreBreakdownProps) => {
  const { language } = useLanguage();
  const t = translations[language].scores;
  const [quantumOpen, setQuantumOpen] = useState(true);

  // P0.5 (V34.1) — Character-mode baseline banner. Only fires for
  // sourceMode='character' (generation), NOT for 'character_training' (upload
  // for learning, where the score IS based on the user's photo).
  const showCharacterBaselineBanner = sourceMode === 'character';
  const characterBaselineBannerNode = showCharacterBaselineBanner ? (
    <div
      role="note"
      className="mb-4 rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-100/90"
    >
      <span className="font-semibold">⚠️ </span>
      {(t as { characterBaselineBanner?: string }).characterBaselineBanner ??
        'Score reflects the character baseline — not the photo you uploaded'}
    </div>
  ) : null;

  // 🎯 v24.1: When quantum scores exist, use their final_score as SSOT
  const effectiveScore = quantumScores?.final_score != null
    ? quantumScores.final_score
    : finalScore;

  // Convert contextual weights from 0-1 to 0-100, or use defaults
  const weights = contextWeights ? {
    theme: Math.round(contextWeights.theme * 100),
    technical: Math.round(contextWeights.technical * 100),
    aesthetic: Math.round(contextWeights.aesthetic * 100),
    preservation: Math.round(contextWeights.preservation * 100)
  } : {
    theme: Math.round(DEFAULT_WEIGHTS.theme * 100),
    technical: Math.round(DEFAULT_WEIGHTS.technical * 100),
    aesthetic: Math.round(DEFAULT_WEIGHTS.aesthetic * 100),
    preservation: Math.round(DEFAULT_WEIGHTS.preservation * 100),
  };

  // If 4-factor scores are not available, show ring score + quantum section if available
  if (showLegacyScore || themeScore === undefined) {
    return (
      <div className="space-y-6">
        {characterBaselineBannerNode}
        {/* Animated ring — same as full-path final score */}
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
            <ScoreRing score={effectiveScore} size={120} />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-heading font-bold tracking-tight bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                {effectiveScore.toFixed(1)}
              </span>
              <span className="text-xs text-muted-foreground">/10</span>
            </div>
          </div>
        </div>

        {/* 🔬 Quantum section — shown even in legacy mode when data is available */}
        {quantumScores && (
          <div className="rounded-xl border border-primary/20 bg-card/60 backdrop-blur-sm overflow-hidden">
            <button
              type="button"
              onClick={() => setQuantumOpen(prev => !prev)}
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-foreground hover:bg-primary/5 transition-colors"
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {t.quantum?.title ?? 'Detailed Analysis — 16 criteria'}
                </span>
                <QuantumScoringBadge isQuantum={true} />
              </div>
              <ChevronDown
                className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${quantumOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {quantumOpen && (
              <div className="px-4 pb-4 space-y-3">
                {([
                  { key: 'identity',   label: t.quantum?.identity   ?? 'Identity',   score: quantumScores.identity.score,   subs: [
                    { k: 'osteological',    v: quantumScores.identity.subScores.osteological },
                    { k: 'skin_texture',    v: quantumScores.identity.subScores.skin_texture },
                    { k: 'skin_tone',       v: quantumScores.identity.subScores.skin_tone },
                    { k: 'feature_fidelity',v: quantumScores.identity.subScores.feature_fidelity },
                  ]},
                  { key: 'theme',      label: t.quantum?.theme      ?? 'Theme',      score: quantumScores.theme.score,      subs: [
                    { k: 'lighting_match',   v: quantumScores.theme.subScores.lighting_match },
                    { k: 'background_logic', v: quantumScores.theme.subScores.background_logic },
                    { k: 'outfit_coherence', v: quantumScores.theme.subScores.outfit_coherence },
                    { k: 'mood_alignment',   v: quantumScores.theme.subScores.mood_alignment },
                  ]},
                  { key: 'aesthetics', label: t.quantum?.aesthetics ?? 'Aesthetics', score: quantumScores.aesthetics.score, subs: [
                    { k: 'color_harmony', v: quantumScores.aesthetics.subScores.color_harmony },
                    { k: 'depth_bokeh',   v: quantumScores.aesthetics.subScores.depth_bokeh },
                    { k: 'composition',   v: quantumScores.aesthetics.subScores.composition },
                    { k: 'visual_pop',    v: quantumScores.aesthetics.subScores.visual_pop },
                  ]},
                  { key: 'technical',  label: t.quantum?.technical  ?? 'Technical',  score: quantumScores.technical.score,  subs: [
                    { k: 'sharpness',       v: quantumScores.technical.subScores.sharpness },
                    { k: 'denoise_quality', v: quantumScores.technical.subScores.denoise_quality },
                    { k: 'exposure',        v: quantumScores.technical.subScores.exposure },
                    { k: 'resolution',      v: quantumScores.technical.subScores.resolution },
                  ]},
                ] as Array<{ key: string; label: string; score: number; subs: Array<{ k: string; v: number }> }>).map(({ key, label, score, subs }) => (
                  <div key={key} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-foreground">{label}</span>
                      <span className="text-xs font-bold text-primary">{score.toFixed(1)}/10</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {subs.map(({ k, v }) => (
                        <div key={k} className="flex items-center justify-between px-2 py-1 rounded-md bg-muted/30">
                          <span className="text-[10px] text-muted-foreground truncate">
                            {t_quantum(k, language)}
                          </span>
                          <span className="text-[10px] font-semibold text-foreground ml-1 shrink-0">
                            {typeof v === 'number' ? v.toFixed(1) : '—'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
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
      {characterBaselineBannerNode}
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
          <ScoreRing score={effectiveScore} size={120} />
          <div className="absolute inset-0 flex flex-col items-center justify-center rotate-0">
            <span className="text-4xl font-heading font-bold tracking-tight bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
              {effectiveScore.toFixed(1)}
            </span>
            <span className="text-xs text-muted-foreground">/10</span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground text-center mt-3">
          {t.weightedFormula}
        </p>
      </div>

      {/* 🔬 Quantum 16-criteria expandable section */}
      {quantumScores && (
        <div className="rounded-xl border border-primary/20 bg-card/60 backdrop-blur-sm overflow-hidden">
          <button
            type="button"
            onClick={() => setQuantumOpen(prev => !prev)}
            className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-foreground hover:bg-primary/5 transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {t.quantum?.title ?? 'Detailed Analysis — 16 criteria'}
              </span>
              <QuantumScoringBadge isQuantum={true} />
            </div>
            <ChevronDown
              className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${quantumOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {quantumOpen && (
            <div className="px-4 pb-4 space-y-3">
              {([
                { key: 'identity', label: t.quantum?.identity ?? 'Identity', score: quantumScores.identity.score, subs: [
                  { k: 'osteological', v: quantumScores.identity.subScores.osteological },
                  { k: 'skin_texture', v: quantumScores.identity.subScores.skin_texture },
                  { k: 'skin_tone', v: quantumScores.identity.subScores.skin_tone },
                  { k: 'feature_fidelity', v: quantumScores.identity.subScores.feature_fidelity },
                ]},
                { key: 'theme', label: t.quantum?.theme ?? 'Theme', score: quantumScores.theme.score, subs: [
                  { k: 'lighting_match', v: quantumScores.theme.subScores.lighting_match },
                  { k: 'background_logic', v: quantumScores.theme.subScores.background_logic },
                  { k: 'outfit_coherence', v: quantumScores.theme.subScores.outfit_coherence },
                  { k: 'mood_alignment', v: quantumScores.theme.subScores.mood_alignment },
                ]},
                { key: 'aesthetics', label: t.quantum?.aesthetics ?? 'Aesthetics', score: quantumScores.aesthetics.score, subs: [
                  { k: 'color_harmony', v: quantumScores.aesthetics.subScores.color_harmony },
                  { k: 'depth_bokeh', v: quantumScores.aesthetics.subScores.depth_bokeh },
                  { k: 'composition', v: quantumScores.aesthetics.subScores.composition },
                  { k: 'visual_pop', v: quantumScores.aesthetics.subScores.visual_pop },
                ]},
                { key: 'technical', label: t.quantum?.technical ?? 'Technical', score: quantumScores.technical.score, subs: [
                  { k: 'sharpness', v: quantumScores.technical.subScores.sharpness },
                  { k: 'denoise_quality', v: quantumScores.technical.subScores.denoise_quality },
                  { k: 'exposure', v: quantumScores.technical.subScores.exposure },
                  { k: 'resolution', v: quantumScores.technical.subScores.resolution },
                ]},
              ] as Array<{ key: string; label: string; score: number; subs: Array<{ k: string; v: number }> }>).map(({ key, label, score, subs }) => (
                <div key={key} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-foreground">{label}</span>
                    <span className="text-xs font-bold text-primary">{score.toFixed(1)}/10</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {subs.map(({ k, v }) => (
                      <div key={k} className="flex items-center justify-between px-2 py-1 rounded-md bg-muted/30">
                        <span className="text-[10px] text-muted-foreground truncate">
                          {t_quantum(k, language)}
                        </span>
                        <span className="text-[10px] font-semibold text-foreground ml-1 shrink-0">
                          {typeof v === 'number' ? v.toFixed(1) : '—'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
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
