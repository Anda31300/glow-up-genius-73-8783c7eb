/**
 * 3.15: Locale-aware date and number formatting.
 * Uses the app's language setting (not OS locale).
 */

const LOCALE_MAP: Record<string, string> = {
  en: 'en-US',
  fr: 'fr-FR',
  es: 'es-ES',
  de: 'de-DE',
  pt: 'pt-BR',
  it: 'it-IT',
};

function getLocale(language: string): string {
  return LOCALE_MAP[language] || 'en-US';
}

export function formatDate(
  date: string | Date,
  language: string,
  options?: Intl.DateTimeFormatOptions
): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return String(date);
  return d.toLocaleDateString(
    getLocale(language),
    options || { year: 'numeric', month: 'short', day: 'numeric' }
  );
}

export function formatDateTime(
  date: string | Date,
  language: string
): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return String(date);
  return d.toLocaleString(getLocale(language), {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export function formatNumber(num: number, language: string): string {
  return num.toLocaleString(getLocale(language));
}

export function formatRelativeTime(date: string | Date, language: string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = Date.now();
  const diffMs = now - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffH = Math.floor(diffMin / 60);
  const diffD = Math.floor(diffH / 24);

  if (diffMin < 1) return language === 'fr' ? "A l'instant" : 'Just now';
  if (diffMin < 60) return language === 'fr' ? `Il y a ${diffMin} min` : `${diffMin}m ago`;
  if (diffH < 24) return language === 'fr' ? `Il y a ${diffH}h` : `${diffH}h ago`;
  if (diffD < 7) return language === 'fr' ? `Il y a ${diffD}j` : `${diffD}d ago`;
  return formatDate(d, language);
}
