// ========================================
// SENTRY HELPER for Supabase Edge Functions (Deno)
// Lightweight wrapper: init + captureException + flush
// DSN from environment variable SENTRY_DSN
// ========================================

let _initialized = false;
let _Sentry: { init: (opts: Record<string, unknown>) => void; withScope: (cb: (scope: { setExtras: (ctx: Record<string, unknown>) => void }) => void) => void; captureException: (err: unknown) => void; captureMessage: (msg: string, level: string) => void; flush: (timeout: number) => Promise<void> } | null = null;

export async function initSentry(): Promise<void> {
  if (_initialized) return;

  const dsn = Deno.env.get('SENTRY_DSN');
  if (!dsn) {
    console.warn('[Sentry] No SENTRY_DSN found — monitoring disabled');
    return;
  }

  try {
    _Sentry = await import('https://deno.land/x/sentry@7.109.0/index.mjs');
    _Sentry.init({
      dsn,
      defaultIntegrations: false, // Required for Deno 1.45 compatibility
      tracesSampleRate: 0.2,
      environment: Deno.env.get('SENTRY_ENVIRONMENT') || 'production',
    });
    _initialized = true;
    console.log('[Sentry] Initialized successfully');
  } catch (err) {
    console.error('[Sentry] Init failed:', err);
  }
}

export function captureException(
  error: Error | unknown,
  context?: Record<string, unknown>
): void {
  if (!_Sentry || !_initialized) {
    console.warn('[Sentry] Not initialized — skipping captureException');
    return;
  }

  try {
    _Sentry.withScope((scope: { setExtras: (ctx: Record<string, unknown>) => void }) => {
      if (context) {
        scope.setExtras(context);
      }
      _Sentry.captureException(error);
    });
  } catch (err) {
    console.error('[Sentry] captureException failed:', err);
  }
}

export function captureMessage(
  message: string,
  level: 'info' | 'warning' | 'error' = 'info'
): void {
  if (!_Sentry || !_initialized) return;

  try {
    _Sentry.captureMessage(message, level);
  } catch (err) {
    console.error('[Sentry] captureMessage failed:', err);
  }
}

export async function flush(timeoutMs = 2000): Promise<void> {
  if (!_Sentry || !_initialized) return;

  try {
    await _Sentry.flush(timeoutMs);
  } catch (err) {
    console.error('[Sentry] flush failed:', err);
  }
}
