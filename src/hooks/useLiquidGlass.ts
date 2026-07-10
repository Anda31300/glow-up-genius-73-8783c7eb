import { useEffect, type RefObject } from 'react';

/**
 * Liquid Glass primitive hook (Brand Refresh V41 — Liquid Glass Phase 1).
 *
 * Wraps the vendored `liquid-glass.js` module (window.liquidGlass, MIT) with
 * the project's gating rules:
 *   - client/browser only (vendor is a window IIFE)
 *   - full JS refraction on desktop pointer-fine devices only
 *   - no-op on mobile/touch — the .lg-material CSS fallback carries the look
 *   - no-op under prefers-reduced-motion
 *   - graceful no-op if the vendor is missing or throws
 *   - destroy() on unmount (vendor leaks SVG filters + ResizeObservers otherwise)
 *   - duplicate-init guard per element
 *
 * Refraction is delight only — never let it carry meaning. Surfaces must stay
 * fully usable on the CSS fallback (Safari/Firefox get frosted blur from the
 * vendor itself; gated-off devices get .lg-material styling alone).
 */

// Vendor IIFE side-effect import: attaches liquidGlass() to window.
import '@/lib/vendor/liquid-glass.js';

export type LiquidGlassPreset =
  | 'card' | 'panel' | 'modal' | 'subtle'
  // Reference-calibrated "wow" tiers (2026-07-11): visible curved-glass
  // distortion + controlled chromatic rim, for surfaces with contrast behind.
  | 'showcaseWow' | 'modalWow' | 'draggableGlass';

interface LiquidGlassOptions {
  scale?: number;
  chroma?: number;
  blur?: number;
  border?: number;
  mapBlur?: number;
  saturate?: number;
  fallbackBlur?: number;
}

interface LiquidGlassInstance {
  supported: boolean;
  refresh: () => void;
  destroy: () => void;
}

declare global {
  interface Window {
    liquidGlass?: (el: HTMLElement, opts?: LiquidGlassOptions) => LiquidGlassInstance;
  }
}

/**
 * Premium-subtle presets (skill-calibrated — no rainbow/gaming look).
 * scale ≈ -40..-70, chroma 3–4, blur 4–9. Library default (-112/6) is
 * intentionally NOT exposed: too dramatic for GlowRate's premium SaaS UI.
 */
const PRESETS: Record<LiquidGlassPreset, LiquidGlassOptions> = {
  subtle: { scale: -60, chroma: 3, blur: 6, border: 0.07, mapBlur: 12, saturate: 1.3, fallbackBlur: 14 },
  card:   { scale: -60, chroma: 4, blur: 4, border: 0.08, mapBlur: 10, saturate: 1.3, fallbackBlur: 12 },
  panel:  { scale: -40, chroma: 3, blur: 8, border: 0.05, mapBlur: 10, saturate: 1.3, fallbackBlur: 14 },
  modal:  { scale: -70, chroma: 4, blur: 9, border: 0.07, mapBlur: 14, saturate: 1.4, fallbackBlur: 16 },
  // Reference-video tiers — strong optical bulge, visible prism rim.
  // Only for surfaces with contrast behind them (photos, gradients, content).
  showcaseWow:    { scale: -110, chroma: 6, blur: 10, border: 0.09, mapBlur: 12, saturate: 1.4, fallbackBlur: 14 },
  modalWow:       { scale: -95,  chroma: 5, blur: 14, border: 0.08, mapBlur: 14, saturate: 1.4, fallbackBlur: 16 },
  draggableGlass: { scale: -115, chroma: 6, blur: 14, border: 0.09, mapBlur: 14, saturate: 1.4, fallbackBlur: 16 },
};

/** Elements that already carry a live instance — duplicate-init guard. */
const activeElements = new WeakSet<HTMLElement>();

const canRunJsEffect = (): boolean => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  // Desktop pointer-fine only — mobile/touch keeps the cheap CSS fallback.
  if (!window.matchMedia('(pointer: fine)').matches) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (window.matchMedia('(prefers-reduced-transparency: reduce)').matches) return false;
  return true;
};

export const useLiquidGlass = (
  /**
   * RefObject for elements present at mount; pass a STATE-held element
   * (`useState<HTMLElement|null>` fed by a callback ref) for portal/presence
   * content that mounts later (Radix Dialog/Popover) — a plain ref would be
   * null when the effect runs and the refraction would never initialize.
   */
  target: RefObject<HTMLElement | null> | HTMLElement | null,
  preset: LiquidGlassPreset = 'subtle',
  overrides?: LiquidGlassOptions,
) => {
  useEffect(() => {
    const el = target && 'current' in target ? target.current : target;
    if (!el) return;
    if (!canRunJsEffect()) return;
    if (typeof window.liquidGlass !== 'function') return;
    if (activeElements.has(el)) return;

    let instance: LiquidGlassInstance | null = null;
    try {
      instance = window.liquidGlass(el, { ...PRESETS[preset], ...overrides });
      activeElements.add(el);
    } catch {
      // Vendor failure = progressive enhancement lost, CSS fallback remains.
      return;
    }

    return () => {
      activeElements.delete(el);
      try {
        instance?.destroy();
      } catch {
        // Already-detached DOM on unmount races — safe to ignore.
      }
    };
    // Re-init when the target element appears/changes or the preset changes;
    // overrides are captured at init.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, preset]);
};
