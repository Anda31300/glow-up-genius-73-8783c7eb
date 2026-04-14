/**
 * v18: Lightweight browser fingerprint for free-tier abuse detection.
 * Hashes canvas + user-agent + screen resolution + timezone.
 * NOT a tracking tool — only used for duplicate account detection.
 */

let cachedFingerprint: string | null = null;

/** Generate a simple canvas-based fingerprint hash */
function getCanvasHash(): string {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 200;
    canvas.height = 50;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 'no-canvas';

    ctx.textBaseline = 'top';
    ctx.font = '14px Arial';
    ctx.fillStyle = '#f60';
    ctx.fillRect(125, 1, 62, 20);
    ctx.fillStyle = '#069';
    ctx.fillText('GlowUp', 2, 15);
    ctx.fillStyle = 'rgba(102,204,0,0.7)';
    ctx.fillText('GlowUp', 4, 17);

    return canvas.toDataURL().slice(-50);
  } catch {
    return 'canvas-error';
  }
}

/** Simple string hash (djb2) */
function djb2Hash(str: string): string {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(36);
}

/** Get or generate the device fingerprint (cached per session) */
export function getDeviceFingerprint(): string {
  if (cachedFingerprint) return cachedFingerprint;

  const signals = [
    navigator.userAgent,
    `${screen.width}x${screen.height}x${screen.colorDepth}`,
    Intl.DateTimeFormat().resolvedOptions().timeZone,
    navigator.language,
    getCanvasHash(),
  ].join('|');

  cachedFingerprint = djb2Hash(signals);
  return cachedFingerprint;
}
