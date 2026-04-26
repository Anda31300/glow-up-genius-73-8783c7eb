// ========================================
// SENTRY HELPER for Supabase Edge Functions (Deno)
// Lightweight wrapper: init + captureException + flush
// DSN from environment variable SENTRY_DSN
// PII scrubbing applied via beforeSend + scrubObject on all extras (RGPD Art. 5.1.c)
// ========================================

import { scrubSentryEvent, scrubObject } from "./sentryScrub.ts";

interface SentryScope {
  setExtras: (ctx: Record<string, unknown>) => void;
  setTag: (key: string, value: string) => void;
  setUser: (user: { id: string } | null) => void;
}

interface SentrySDK {
  init: (opts: Record<string, unknown>) => void;
  withScope: (cb: (scope: SentryScope) => void) => void;
  captureException: (err: unknown) => void;
  captureMessage: (msg: string, level: string) => void;
  flush: (timeout: number) => Promise<void>;
}

let _initialized = false;
let _Sentry: SentrySDK | null = null;

export async function initSentry(): Promise<void> {
  if (_initialized) return;

  const dsn = Deno.env.get('SENTRY_DSN');
  if (!dsn) {
    console.warn('[Sentry] No SENTRY_DSN found — monitoring disabled');
    return;
  }

  try {
    _Sentry = await import('https://deno.land/x/sentry@7.109.0/index.mjs') as unknown as SentrySDK;
    _Sentry!.init({
      dsn,
      defaultIntegrations: false,
      tracesSampleRate: 1.0,
      sendDefaultPii: false,
      environment: Deno.env.get('SENTRY_ENVIRONMENT') || 'production',
      beforeSend(event: unknown) {
        return scrubSentryEvent(event as Parameters<typeof scrubSentryEvent>[0]);
      },
      beforeBreadcrumb(breadcrumb: { data?: unknown; message?: string }) {
        if (breadcrumb.data) breadcrumb.data = scrubObject(breadcrumb.data);
        return breadcrumb;
      },
    });
    _initialized = true;
    console.log('[Sentry] Initialized successfully (PII scrubbing active)');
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
    _Sentry.withScope((scope: SentryScope) => {
      if (context) {
        // Scrub avant d'envoyer au scope — défense en profondeur (en plus du beforeSend global)
        const scrubbedCtx = scrubObject(context) as Record<string, unknown>;
        scope.setExtras(scrubbedCtx);
        if (context.userId) scope.setUser({ id: String(context.userId) });
        if (context.function) scope.setTag('edge_function', String(context.function));
        if (context.category) scope.setTag('category', String(context.category));
      }
      _Sentry!.captureException(error);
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
