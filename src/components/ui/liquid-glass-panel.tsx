import { forwardRef, useRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { useLiquidGlass, type LiquidGlassPreset } from '@/hooks/useLiquidGlass';

/**
 * LiquidGlassPanel — Liquid Glass Phase 1 primitive (not yet used by any
 * production surface; rollout is a separate approved mission per target).
 *
 * Renders a semantic <div> dressed with the .lg-material CSS recipe, then
 * progressively enhances it with real rim refraction via useLiquidGlass on
 * capable desktop browsers. On mobile/touch, reduced-motion, Safari/Firefox
 * or vendor failure, the CSS material alone carries the look — never put
 * meaning in the refraction.
 *
 * Keep surfaces under ~800px per side (per-frame GPU filter + O(w×h) map)
 * and never nest a LiquidGlassPanel inside another one.
 */

interface LiquidGlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  preset?: LiquidGlassPreset;
}

const LiquidGlassPanel = forwardRef<HTMLDivElement, LiquidGlassPanelProps>(
  ({ preset = 'subtle', className, children, ...props }, forwardedRef) => {
    const internalRef = useRef<HTMLDivElement | null>(null);

    useLiquidGlass(internalRef, preset);

    return (
      <div
        ref={(node) => {
          internalRef.current = node;
          if (typeof forwardedRef === 'function') forwardedRef(node);
          else if (forwardedRef) forwardedRef.current = node;
        }}
        className={cn('lg-material lg-highlight', className)}
        {...props}
      >
        {children}
      </div>
    );
  },
);
LiquidGlassPanel.displayName = 'LiquidGlassPanel';

export { LiquidGlassPanel, type LiquidGlassPanelProps };
