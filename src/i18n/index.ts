import en from './locales/en.json';
import cs from './locales/cs.json';

export const LOCALES = { en, cs } as Record<string, Record<string, string>>;
export type Lang = 'en' | 'cs';
export const LANGS: Lang[] = ['en', 'cs'];

/** Runtime overlay for content that ships its own texts (editor levels, future DLC). */
const OVERLAY: Record<string, Record<string, string>> = { en: {}, cs: {} };

export function registerTexts(lang: string, dict: Record<string, string>) {
  OVERLAY[lang] = { ...(OVERLAY[lang] ?? {}), ...Object.fromEntries(Object.entries(dict).filter(([, v]) => v)) };
}

/** Locale dictionaries merged with the overlay (used by the validator for custom levels). */
export function effectiveLocales(): Record<string, Record<string, string>> {
  return Object.fromEntries(LANGS.map((l) => [l, { ...LOCALES[l], ...OVERLAY[l] }]));
}

/** Translate a key with {param} interpolation. Missing keys fall back to English, then to the key itself. */
export function translate(lang: Lang, key: string, params: Record<string, string | number> = {}): string {
  const raw = OVERLAY[lang]?.[key] ?? LOCALES[lang]?.[key] ?? OVERLAY.en[key] ?? LOCALES.en[key] ?? key;
  return raw.replace(/\{(\w+)\}/g, (_, p) => (p in params ? String(params[p]) : `{${p}}`));
}

export function detectLang(): Lang {
  const nav = typeof navigator !== 'undefined' ? navigator.language : 'en';
  return nav.toLowerCase().startsWith('cs') ? 'cs' : 'en';
}
