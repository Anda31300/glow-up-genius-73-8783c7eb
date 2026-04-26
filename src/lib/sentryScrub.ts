/**
 * Sentry PII scrubbing — partagé FE/BE-spec compatible.
 *
 * Objectif : empêcher tout email, IP, JWT, mot de passe, ou autre PII
 * d'atterrir dans les logs Sentry. Conforme à RGPD Art. 5.1.c (minimisation)
 * et à notre Politique de Confidentialité.
 *
 * Stratégie : blocklist sur clés sensibles + redaction par regex sur strings.
 *
 * Usage Sentry SDK :
 *   Sentry.init({ beforeSend: scrubSentryEvent, beforeBreadcrumb: scrubBreadcrumb })
 */

const SENSITIVE_KEYS = new Set([
  "email",
  "user_email",
  "password",
  "pwd",
  "pass",
  "secret",
  "token",
  "access_token",
  "refresh_token",
  "id_token",
  "jwt",
  "authorization",
  "auth",
  "api_key",
  "apikey",
  "x-api-key",
  "cookie",
  "set-cookie",
  "session",
  "phone",
  "phone_number",
  "birth_date",
  "birthdate",
  "country",
  "ip",
  "ip_address",
  "x-forwarded-for",
  "x-real-ip",
  "user-agent",
  "x-device-fp",
  "fingerprint",
  "card",
  "cardnumber",
  "card_number",
  "cvc",
  "cvv",
  "iban",
  "raw_user_meta_data",
  "raw_app_meta_data",
]);

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const JWT_RE = /eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g;
const BEARER_RE = /Bearer\s+[A-Za-z0-9._\-]+/gi;
const IPV4_RE = /\b(?:\d{1,3}\.){3}\d{1,3}\b/g;
const IPV6_RE = /\b(?:[a-f0-9]{1,4}:){2,7}[a-f0-9]{1,4}\b/gi;
const CC_RE = /\b(?:\d[ -]*?){13,19}\b/g;

const REDACTED = "[REDACTED]";

export function scrubString(input: string): string {
  return input
    .replace(JWT_RE, REDACTED)
    .replace(BEARER_RE, "Bearer " + REDACTED)
    .replace(EMAIL_RE, REDACTED)
    .replace(CC_RE, REDACTED)
    .replace(IPV4_RE, REDACTED)
    .replace(IPV6_RE, REDACTED);
}

const MAX_DEPTH = 8;

export function scrubObject<T = unknown>(value: T, depth = 0): T {
  if (depth > MAX_DEPTH) return REDACTED as unknown as T;

  if (value === null || value === undefined) return value;

  if (typeof value === "string") {
    return scrubString(value) as unknown as T;
  }

  if (typeof value !== "object") return value;

  if (Array.isArray(value)) {
    return value.map((v) => scrubObject(v, depth + 1)) as unknown as T;
  }

  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (SENSITIVE_KEYS.has(k.toLowerCase())) {
      out[k] = REDACTED;
      continue;
    }
    out[k] = scrubObject(v, depth + 1);
  }
  return out as unknown as T;
}

interface SentryEventLike {
  user?: Record<string, unknown> | null;
  request?: {
    headers?: Record<string, string> | null;
    cookies?: string | Record<string, string> | null;
    data?: unknown;
    query_string?: unknown;
    url?: string;
  } | null;
  extra?: Record<string, unknown> | null;
  contexts?: Record<string, unknown> | null;
  tags?: Record<string, string> | null;
  breadcrumbs?: Array<Record<string, unknown>> | null;
  message?: string;
  exception?: { values?: Array<{ value?: string; type?: string }> };
}

export function scrubSentryEvent<T extends SentryEventLike>(event: T): T {
  if (!event) return event;

  if (event.user) {
    const safeUser: Record<string, unknown> = {};
    if (typeof event.user.id === "string") safeUser.id = event.user.id;
    event.user = safeUser;
  }

  if (event.request) {
    if (event.request.headers) {
      event.request.headers = scrubObject(event.request.headers);
    }
    event.request.cookies = REDACTED;
    if (event.request.data !== undefined) {
      event.request.data = scrubObject(event.request.data);
    }
    if (event.request.query_string !== undefined) {
      event.request.query_string =
        typeof event.request.query_string === "string"
          ? scrubString(event.request.query_string)
          : scrubObject(event.request.query_string);
    }
    if (typeof event.request.url === "string") {
      event.request.url = scrubString(event.request.url);
    }
  }

  if (event.extra) event.extra = scrubObject(event.extra);
  if (event.contexts) event.contexts = scrubObject(event.contexts);
  if (event.message) event.message = scrubString(event.message);

  if (event.exception?.values) {
    event.exception.values = event.exception.values.map((v) => ({
      ...v,
      value: typeof v.value === "string" ? scrubString(v.value) : v.value,
    }));
  }

  if (Array.isArray(event.breadcrumbs)) {
    event.breadcrumbs = event.breadcrumbs.map((b) => scrubObject(b));
  }

  return event;
}
