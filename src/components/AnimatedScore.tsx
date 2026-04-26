import { useEffect } from "react";
import { useCountUp } from "@/hooks/useCountUp";
import { useHaptic } from "@/hooks/useHaptic";

/**
 * AnimatedScore — Affiche un score avec count-up optionnel + haptic.success() sync.
 *
 * Usage :
 *   <AnimatedScore score={8.7} animated={isTopVariant} celebrate={score > 8.5} />
 *
 * - `animated=true` : count-up sur 1.5s (easeOutCubic)
 * - `celebrate=true` : trigger haptic.success() pile au moment où le score s'arrête
 * - Reduced-motion respecté côté hook
 */

export interface AnimatedScoreProps {
  /** Valeur cible du score (0-10). */
  score: number;
  /** Active le count-up. Défaut false (affichage direct). */
  animated?: boolean;
  /** Si true, déclenche haptic.success() à la fin du count-up. Défaut = animated. */
  celebrate?: boolean;
  /** Durée en ms. Défaut 1500. */
  durationMs?: number;
  /** Format affiché — par défaut `${value.toFixed(1)}/10`. */
  format?: (value: number) => string;
  className?: string;
}

const defaultFormat = (v: number) => `${v.toFixed(1)}/10`;

const AnimatedScore = ({
  score,
  animated = false,
  celebrate,
  durationMs = 1500,
  format = defaultFormat,
  className,
}: AnimatedScoreProps) => {
  const haptic = useHaptic();
  const shouldCelebrate = celebrate ?? animated;

  const { displayValue } = useCountUp(
    animated ? score : score,
    animated ? durationMs : 0,
    shouldCelebrate ? () => haptic.success() : undefined,
  );

  // Si non animé, useCountUp avec duration 0 set direct → pas de transition.
  // Pas d'effet supplémentaire requis.
  useEffect(() => {
    // no-op : useCountUp gère tout (anti-loop via useRef interne).
  }, [score, animated]);

  return <span className={className}>{format(animated ? displayValue : score)}</span>;
};

export default AnimatedScore;
