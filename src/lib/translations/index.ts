/**
 * V4.7: Lazy-loaded translations
 * en + fr are eagerly loaded (primary languages).
 * es, de, pt, it are lazy-loaded on demand.
 */
import { en } from './en';
import { fr } from './fr';

export type Language = 'en' | 'fr' | 'es' | 'de' | 'pt' | 'it';

type TranslationData = typeof en;

// Mutable record: en+fr preloaded, others loaded on demand
export const translations: Record<Language, TranslationData> = {
  en,
  fr,
  es: en, // fallback until loaded
  de: en,
  pt: en,
  it: en,
};

const loaders: Partial<Record<Language, () => Promise<{ [k: string]: TranslationData }>>> = {
  es: () => import('./es'),
  de: () => import('./de'),
  pt: () => import('./pt'),
  it: () => import('./it'),
};

/** Translate a quantum sub-score key (e.g. 'feature_fidelity') into the current language label. */
export function t_quantum(key: string, lang: Language): string {
  const q = translations[lang]?.scores?.quantum as Record<string, string> | undefined;
  return q?.[key] ?? key.replace(/_/g, ' ');
}

/** Translate a RefinementGoal key (e.g. 'fix_osteological') into the current language label. */
export function t_refinementGoal(goal: string, lang: Language): string {
  const goals = (translations[lang]?.variant as Record<string, unknown>)?.goals as Record<string, string> | undefined;
  return goals?.[goal] ?? goal.replace(/_/g, ' ');
}

/** Load a language's translations lazily. Returns once loaded. */
export async function loadLanguage(lang: Language): Promise<void> {
  // en and fr are already loaded
  if (lang === 'en' || lang === 'fr') return;

  // Already loaded (not the fallback)
  if (translations[lang] !== en) return;

  const loader = loaders[lang];
  if (!loader) return;

  const mod = await loader();
  translations[lang] = mod[lang] as TranslationData;
}
