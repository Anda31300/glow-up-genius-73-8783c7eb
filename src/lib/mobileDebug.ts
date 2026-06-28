/**
 * Mobile analysis diagnostic — gated by ?debugMobile=1 URL param or localStorage.
 * Records safe breadcrumbs only: no image, no base64, no token, no PII.
 */

const TRACE_KEY = 'gug_mobile_debug_trace';
const ENABLE_KEY = 'gug_debug_mobile';

export interface DebugCrumb {
  t: number;
  step: string;
  data?: Record<string, string | number | boolean | null>;
}

let _trace: DebugCrumb[] = [];

export function isMobileDebugEnabled(): boolean {
  try {
    return (
      new URLSearchParams(window.location.search).has('debugMobile') ||
      localStorage.getItem(ENABLE_KEY) === '1'
    );
  } catch {
    return false;
  }
}

/** Add a breadcrumb. No-op when debug mode is disabled. */
export function debugCrumb(
  step: string,
  data?: Record<string, string | number | boolean | null>
): void {
  if (!isMobileDebugEnabled()) return;
  const crumb: DebugCrumb = { t: Date.now(), step, ...(data ? { data } : {}) };
  _trace.push(crumb);
  try {
    localStorage.setItem(TRACE_KEY, JSON.stringify(_trace));
  } catch {
    // ignore storage quota errors
  }
}

export function resetDebugTrace(): void {
  _trace = [];
  try {
    localStorage.removeItem(TRACE_KEY);
  } catch {
    // ignore
  }
}

export function loadPersistedTrace(): DebugCrumb[] {
  try {
    const raw = localStorage.getItem(TRACE_KEY);
    return raw ? (JSON.parse(raw) as DebugCrumb[]) : [];
  } catch {
    return [];
  }
}

export function getDebugReport(): string {
  const trace = loadPersistedTrace();
  return JSON.stringify(trace, null, 2);
}
