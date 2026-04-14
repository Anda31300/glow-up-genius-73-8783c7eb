import { useCallback, useMemo } from "react";
import { Slider } from "@/components/ui/slider";
import { useLanguage } from "@/contexts/LanguageContext";

// Dimension icons for blend assignment display
const DIMENSION_ICONS: Record<string, string> = {
  atmosphere: '📍',
  colors: '🎨',
  outfit: '👔',
  lighting: '💡',
  framing: '📐',
};

// Signature strengths (mirrors backend derivativeBlender.ts)
const DERIVATIVE_SIGNATURES: Record<string, string> = {
  'dating apps': 'colors',
  'dating': 'colors',
  'linkedin': 'outfit',
  'vacation': 'atmosphere',
  'social media': 'colors',
  'supercars': 'atmosphere',
  'wedding': 'lighting',
  'fitness': 'lighting',
  'editorial': 'framing',
  'cyberpunk': 'colors',
  'party': 'atmosphere',
  'family': 'lighting',
  'portfolio': 'framing',
  'events': 'atmosphere',
  'lookbook': 'framing',
  'e-commerce': 'framing',
  'ads': 'colors',
  'luxury': 'lighting',
  'cv photo': 'outfit',
  // FR
  'applications de rencontre': 'colors',
  'rencontre': 'colors',
  'réseaux sociaux': 'colors',
  'médias sociaux': 'colors',
  'vacances': 'atmosphere',
  'mariage': 'lighting',
  'sport': 'lighting',
  'fête': 'atmosphere',
  'famille': 'lighting',
  'éditorial': 'framing',
  'photo cv': 'outfit',
  'événements': 'atmosphere',
  'publicité': 'colors',
  'luxe': 'lighting',
};

// Derivative dot colors for visual identification
const DERIVATIVE_COLORS = [
  'bg-coral',     // first selected
  'bg-blue-400',  // second
  'bg-emerald-400', // third
];

interface DerivativeBlendSliderProps {
  derivatives: string[];
  weights: Record<string, number>;
  onWeightsChange: (weights: Record<string, number>) => void;
}

const MIN_WEIGHT = 10;

export default function DerivativeBlendSlider({
  derivatives,
  weights,
  onWeightsChange,
}: DerivativeBlendSliderProps) {
  const { t } = useLanguage();

  // Compute dimension assignments (simplified client-side mirror of backend)
  const dimensionAssignments = useMemo(() => {
    const dims = ['atmosphere', 'colors', 'outfit', 'lighting', 'framing'] as const;
    const scoreMatrix: { derivative: string; dimension: string; score: number }[] = [];

    for (const d of derivatives) {
      const sig = DERIVATIVE_SIGNATURES[d.toLowerCase()] || 'atmosphere';
      for (const dim of dims) {
        scoreMatrix.push({
          derivative: d,
          dimension: dim,
          score: (weights[d] || 50) * (dim === sig ? 2.0 : 1.0),
        });
      }
    }
    scoreMatrix.sort((a, b) => b.score - a.score);

    const assigned: Record<string, string> = {};
    const usedDims = new Set<string>();
    const counts = new Map<string, number>();
    const maxPer = derivatives.length === 2 ? 3 : 2;

    for (const entry of scoreMatrix) {
      if (usedDims.has(entry.dimension)) continue;
      const count = counts.get(entry.derivative) || 0;
      if (count >= maxPer) continue;
      assigned[entry.dimension] = entry.derivative;
      usedDims.add(entry.dimension);
      counts.set(entry.derivative, count + 1);
      if (Object.keys(assigned).length === dims.length) break;
    }
    // Fill remaining
    for (const dim of dims) {
      if (!assigned[dim]) {
        assigned[dim] = derivatives[0];
      }
    }
    return assigned;
  }, [derivatives, weights]);

  const handleSliderChange = useCallback(
    (derivative: string, newValue: number) => {
      const others = derivatives.filter(d => d !== derivative);
      const clampedValue = Math.max(MIN_WEIGHT, Math.min(100 - others.length * MIN_WEIGHT, newValue));

      const remaining = 100 - clampedValue;
      const otherTotal = others.reduce((s, d) => s + (weights[d] || 50), 0);

      const newWeights: Record<string, number> = { [derivative]: clampedValue };
      if (otherTotal === 0) {
        const equalShare = Math.floor(remaining / others.length);
        others.forEach((d, i) => {
          newWeights[d] = i === 0 ? remaining - equalShare * (others.length - 1) : equalShare;
        });
      } else {
        let distributed = 0;
        others.forEach((d, i) => {
          if (i === others.length - 1) {
            newWeights[d] = Math.max(MIN_WEIGHT, remaining - distributed);
          } else {
            const proportional = Math.max(MIN_WEIGHT, Math.round((weights[d] || 50) / otherTotal * remaining));
            newWeights[d] = proportional;
            distributed += proportional;
          }
        });
      }

      onWeightsChange(newWeights);
    },
    [derivatives, weights, onWeightsChange]
  );

  if (derivatives.length < 2) return null;

  return (
    <div className="mt-3 space-y-2 p-3 rounded-lg bg-black/20 backdrop-blur-sm border border-white/10">
      <p className="text-xs text-muted-foreground font-medium">
        {t('category.blendTitle') as string}
      </p>

      {/* Sliders with animated dot size proportional to weight */}
      {derivatives.map((d, idx) => {
        const w = weights[d] || Math.floor(100 / derivatives.length);
        // Dot scales from 6px (10%) to 12px (80%+)
        const dotSize = Math.max(6, Math.min(12, Math.round(6 + (w / 100) * 8)));
        return (
          <div key={d} className="flex items-center gap-2">
            <span
              className={`rounded-full shrink-0 transition-all duration-200 ${DERIVATIVE_COLORS[idx] || 'bg-gray-400'}`}
              style={{ width: dotSize, height: dotSize }}
            />
            <span className="text-xs text-foreground/80 w-16 truncate" title={d}>
              {d}
            </span>
            <Slider
              value={[w]}
              min={MIN_WEIGHT}
              max={100 - (derivatives.length - 1) * MIN_WEIGHT}
              step={1}
              onValueChange={([val]) => handleSliderChange(d, val)}
              className="flex-1"
            />
            <span className="text-xs font-mono text-foreground/60 w-8 text-right">
              {w}%
            </span>
          </div>
        );
      })}

      {/* Dimension assignment indicator */}
      <div className="flex flex-wrap gap-1.5 pt-1 border-t border-white/5">
        {Object.entries(dimensionAssignments).map(([dim, deriv]) => {
          const derivIdx = derivatives.indexOf(deriv);
          return (
            <span
              key={dim}
              className="text-[10px] text-muted-foreground flex items-center gap-0.5"
              title={`${dim}: ${deriv}`}
            >
              {DIMENSION_ICONS[dim]}{' '}
              <span className={`w-1.5 h-1.5 rounded-full inline-block ${DERIVATIVE_COLORS[derivIdx] || 'bg-gray-400'}`} />
            </span>
          );
        })}
      </div>
    </div>
  );
}
