import { useEffect, useRef, useState } from "react";

/**
 * useCountUp — Anime un nombre de 0 (ou previousValue) jusqu'à `target` sur `durationMs`.
 *
 * Caractéristiques :
 *   - Respecte `prefers-reduced-motion` (set direct, no animation)
 *   - useRef anti-loop : ne relance que si `target` change réellement
 *   - Easing cubic out (smooth landing) — feeling premium sans overshoot
 *   - GPU-friendly : modifie un state nombre, pas de transform/opacity (le composant consommateur s'en charge)
 *   - onComplete callback — utilisé pour `haptic.success()` synchro au moment où le score s'arrête (P1.2)
 *
 * Usage :
 *   const { displayValue, isAnimating } = useCountUp(8.7, 1500, () => haptic.success());
 *   return <span>{displayValue.toFixed(1)}</span>
 */

export interface UseCountUpResult {
  displayValue: number;
  isAnimating: boolean;
}

const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);

const prefersReducedMotion = (): boolean => {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

export function useCountUp(
  target: number | null | undefined,
  durationMs = 1500,
  onComplete?: () => void,
): UseCountUpResult {
  const safeTarget = typeof target === "number" && Number.isFinite(target) ? target : 0;
  const [displayValue, setDisplayValue] = useState<number>(safeTarget);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const previousTargetRef = useRef<number>(safeTarget);
  const rafRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);

  // Toujours garder la dernière callback sans re-déclencher l'effet (anti-loop classique).
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (target === null || target === undefined || !Number.isFinite(target)) {
      return;
    }

    if (target === previousTargetRef.current) return;

    if (prefersReducedMotion()) {
      setDisplayValue(target);
      previousTargetRef.current = target;
      onCompleteRef.current?.();
      return;
    }

    const startValue = previousTargetRef.current;
    const endValue = target;
    const startTime = performance.now();
    setIsAnimating(true);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = easeOutCubic(progress);
      const current = startValue + (endValue - startValue) * eased;
      setDisplayValue(current);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDisplayValue(endValue);
        previousTargetRef.current = endValue;
        setIsAnimating(false);
        onCompleteRef.current?.();
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      setIsAnimating(false);
    };
  }, [target, durationMs]);

  return { displayValue, isAnimating };
}
