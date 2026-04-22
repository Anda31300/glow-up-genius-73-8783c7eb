/**
 * useHaptic — Premium tactile feedback hook for mobile PWA.
 *
 * P0.11 (Plan A v2.1) — Adds subtle vibrations on key interaction moments
 * (CTA tap, success, error) to deliver native-app feel.
 *
 * Platform support reality (2026-04):
 * - Android Chrome / Samsung Internet / Firefox Mobile : navigator.vibrate works.
 * - iOS Safari (any version) : navigator.vibrate is a NO-OP since iOS 9.
 *   Apple removed Web Vibration API support to protect battery. Calling
 *   it is silent and harmless — we keep the calls so when the app is
 *   later wrapped with Capacitor (@capacitor/haptics), iOS gets real
 *   Taptic Engine feedback through the same hook signature.
 * - Desktop browsers : NO-OP (no vibration motor).
 *
 * Patterns are inspired by iOS Haptic Feedback Generator semantic styles
 * (UIImpactFeedbackGenerator: light/medium/heavy + UINotificationFeedbackGenerator:
 * success/warning/error) so future Capacitor migration maps 1:1.
 *
 * Usage:
 *   const haptic = useHaptic();
 *   haptic.light();              // CTA tap
 *   haptic.success();            // Generation complete
 *   haptic.error();              // Critical failure
 */

import { useCallback, useMemo } from 'react';

// Vibration patterns (in milliseconds). Each value is "vibrate for X ms"
// or "pause for X ms" alternating. Single number = single pulse.
const PATTERNS = {
  light: 10,            // soft tap (button press)
  medium: 25,           // confirmation (selection)
  heavy: 50,            // strong impact (major action)
  success: [10, 30, 20], // pulse-pause-pulse — celebratory
  warning: [30, 50, 30], // double soft — heads up
  error: [50, 30, 50, 30, 50], // triple firm — failure
} as const satisfies Record<string, number | number[]>;

type HapticStyle = keyof typeof PATTERNS;

const isVibrateSupported = (): boolean => {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
};

const triggerVibration = (style: HapticStyle): void => {
  if (!isVibrateSupported()) return;
  try {
    navigator.vibrate(PATTERNS[style]);
  } catch {
    // Defensive: some browsers throw on certain pattern shapes.
    // Silent failure preserves UX (haptic is enhancement, never required).
  }
};

export function useHaptic() {
  const light = useCallback(() => triggerVibration('light'), []);
  const medium = useCallback(() => triggerVibration('medium'), []);
  const heavy = useCallback(() => triggerVibration('heavy'), []);
  const success = useCallback(() => triggerVibration('success'), []);
  const warning = useCallback(() => triggerVibration('warning'), []);
  const error = useCallback(() => triggerVibration('error'), []);

  return useMemo(
    () => ({ light, medium, heavy, success, warning, error, isSupported: isVibrateSupported() }),
    [light, medium, heavy, success, warning, error]
  );
}
