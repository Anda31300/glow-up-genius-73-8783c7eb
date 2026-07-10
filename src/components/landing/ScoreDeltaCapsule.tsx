import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { LiquidGlassPanel } from '@/components/ui/liquid-glass-panel';
import { useLanguage } from '@/contexts/LanguageContext';
import type { ShowcaseExample } from '@/lib/heroShowcaseData';

/**
 * Hero Score Delta Capsule (V41 — replaces the 4 generic benefit bullets).
 *
 * Quantifies what the showcase carousel shows: the current slide's REAL
 * before → after AI score with its gain (values come straight from
 * heroShowcaseData / hero_showcase_examples — never invented).
 * Desktop-only, like the block it replaces.
 *
 * The ONLY approved production Liquid Glass surface of this phase.
 */

/** One-shot count-up on value change; static under prefers-reduced-motion. */
const useCountUp = (target: number, from: number, durationMs = 600): number => {
  const [value, setValue] = useState(target);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setValue(target);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
      setValue(from + (target - from) * eased);
      if (p < 1) frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [target, from, durationMs]);

  return value;
};

const ScoreDeltaCapsule = ({ example }: { example: ShowcaseExample | null }) => {
  const { t } = useLanguage();

  const before = example?.beforeScore ?? null;
  const after = example?.afterScore ?? null;
  const gain = example?.totalGain ?? (after !== null && before !== null ? after - before : null);

  // After-score climbs from the before-score once per slide change; the gain
  // chip follows the same motion.
  const animatedAfter = useCountUp(after ?? 0, before ?? 0);

  if (before === null || after === null || gain === null) return null;

  return (
    <div className="hidden lg:block relative w-full max-w-[440px]">
      {/* Contrast field — the glass needs something to refract over the flat
          porcelain hero. Subtle brand glow, decorative only. */}
      <div aria-hidden="true" className="lg-glow-field" />
      <LiquidGlassPanel
      preset="showcaseWow"
      className="relative flex items-center gap-4 w-full px-5 py-3"
      style={{ '--lg-radius': '16px' } as React.CSSProperties}
    >
      <span className="shrink-0 text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
        AI&nbsp;Score
      </span>

      <div className="flex items-baseline gap-2 shrink-0">
        <span className="font-heading text-[18px] leading-none text-muted-foreground tabular-nums">
          {before.toFixed(1)}
        </span>
        <ArrowRight className="w-3.5 h-3.5 text-muted-foreground/60 self-center" strokeWidth={2} />
        <span className="font-heading text-[26px] leading-none tracking-tight text-foreground tabular-nums">
          {animatedAfter.toFixed(1)}
        </span>
        <span className="self-center px-2 py-[3px] rounded-full bg-primary text-primary-foreground text-[11px] font-bold leading-none tabular-nums">
          +{Math.max(animatedAfter - before, 0).toFixed(1)}
        </span>
      </div>

      <span aria-hidden="true" className="h-7 w-px bg-border shrink-0" />

      <span className="text-[11.5px] leading-snug text-muted-foreground min-w-0">
        {t('hero.scoreCaption') || '16-point analysis · every photo'}
      </span>
      </LiquidGlassPanel>
    </div>
  );
};

export default ScoreDeltaCapsule;
