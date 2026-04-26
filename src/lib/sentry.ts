import * as Sentry from '@sentry/react';
import { scrubSentryEvent, scrubObject } from './sentryScrub';

export function initSentry(): void {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn) {
    console.warn('[Sentry] No VITE_SENTRY_DSN found — monitoring disabled');
    return;
  }

  Sentry.init({
    dsn,
    sendDefaultPii: false,
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration({
        maskAllText: true,
        blockAllMedia: true,
      }),
    ],
    tracesSampleRate: import.meta.env.PROD ? 0.1 : 1.0,
    replaysSessionSampleRate: import.meta.env.PROD ? 0.01 : 1.0,
    replaysOnErrorSampleRate: 1.0,
    tracePropagationTargets: [
      'localhost',
      /^https:\/\/edokwhbnurvgirjtzmyf\.supabase\.co/,
    ],
    environment: import.meta.env.MODE,
    beforeSend(event) {
      return scrubSentryEvent(event as unknown as Parameters<typeof scrubSentryEvent>[0]) as typeof event;
    },
    beforeBreadcrumb(breadcrumb) {
      if (breadcrumb.data) breadcrumb.data = scrubObject(breadcrumb.data);
      if (typeof breadcrumb.message === 'string') {
        breadcrumb.message = (breadcrumb.message as string).replace(
          /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
          '[REDACTED]',
        );
      }
      return breadcrumb;
    },
  });

  if (import.meta.env.DEV) console.log('[Sentry] Frontend monitoring initialized (PII scrubbing active)');
}
