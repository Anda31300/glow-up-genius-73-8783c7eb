/**
 * useHaptic — Unified haptic feedback hook for mobile PWA.
 *
 * Supports BOTH consumption patterns (avoids API conflict between contributors):
 *
 *   1. Method-style:     const haptic = useHaptic(); haptic.medium();
 *   2. Vibrate-style:    const { vibrate } = useHaptic(); vibrate('selection');
 *
 * Platform support reality (2026-04):
 * - Android Chrome / Samsung Internet / Firefox Mobile: navigator.vibrate works.
 * - iOS Safari (any version): navigator.vibrate is a NO-OP since iOS 9. Apple removed
 *   Web Vibration API support to protect battery. Calls are silent and harmless — kept
 *   so when the app is later wrapped with Capacitor (@capacitor/haptics), iOS gets real
 *   Taptic Engine feedback through the same hook signature.
 * - Desktop browsers: NO-OP (no vibration motor).
 *
 * Patterns are inspired by iOS Haptic Feedback Generator semantic styles
 * (UIImpactFeedbackGenerator: light/medium/heavy + UINotificationFeedbackGenerator:
 * success/warning/error + UISelectionFeedbackGenerator: selection) so future Capacitor
 * migration maps 1:1.
 */

import { useCallback, useMemo } from 'react';

// Vibration patterns (in milliseconds). Single number = one pulse. Array = pulse-pause-pulse.
const PATTERNS = {
  selection: 5,                  // tab switch / picker change (lightest)
  light: 10,                     // soft tap (button press)
  medium: 20,                    // confirmation (selection)
  heavy: 40,                     // strong impact (major action)
  success: [10, 30, 20],         // pulse-pause-pulse (celebratory)
  warning: [20, 80, 20],         // double soft (heads up)
  error: [40, 30, 40, 30, 40],   // triple firm (failure)
} as const satisfies Record<string, number | number[]>;

export type HapticStyle = keyof typeof PATTERNS;

const isVibrateSupported = (): boolean => {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
};

const trigger = (style: HapticStyle): boolean => {
  if (!isVibrateSupported()) return false;
  try {
    navigator.vibrate(PATTERNS[style]);
    return true;
  } catch {
    // Defensive: some browsers throw on certain pattern shapes.
    // Silent failure preserves UX (haptic is enhancement, never required).
    return false;
  }
};

export function useHaptic() {
  // Vibrate-style API (Lovable-compatible): vibrate('selection'), stop()
  const vibrate = useCallback((style: HapticStyle = 'light') => trigger(style), []);
  const stop = useCallback(() => {
    if (isVibrateSupported()) {
      try { navigator.vibrate(0); } catch { /* defensive */ }
    }
  }, []);

  // Method-style API: haptic.light(), haptic.medium(), etc.
  const selection = useCallback(() => trigger('selection'), []);
  const light = useCallback(() => trigger('light'), []);
  const medium = useCallback(() => trigger('medium'), []);
  const heavy = useCallback(() => trigger('heavy'), []);
  const success = useCallback(() => trigger('success'), []);
  const warning = useCallback(() => trigger('warning'), []);
  const error = useCallback(() => trigger('error'), []);

  return useMemo(
    () => ({
      // Vibrate-style API
      vibrate,
      stop,
      // Method-style API
      selection,
      light,
      medium,
      heavy,
      success,
      warning,
      error,
      // Capability flag
      isSupported: isVibrateSupported(),
    }),
    [vibrate, stop, selection, light, medium, heavy, success, warning, error]
  );
}
