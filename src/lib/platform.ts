export function getClientPlatform(): 'ios' | 'android' | 'web' {
  if (typeof navigator === 'undefined') return 'web';
  // Mobile WEB browsers must checkout via Stripe like desktop — only a real
  // native shell (Capacitor) routes to the store/IAP flow. UA sniffing alone
  // wrongly classified every mobile browser as a native app (P0 2026-07-11).
  const cap = (globalThis as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  const isNativeShell = cap?.isNativePlatform?.() === true;
  if (!isNativeShell) return 'web';
  const ua = navigator.userAgent;
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIOS) return 'ios';
  if (/Android/.test(ua)) return 'android';
  return 'web';
}
