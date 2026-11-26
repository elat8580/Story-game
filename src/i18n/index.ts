import en from './locales/en.json';
import cs from './locales/cs.json';

export const LOCALES = { en, cs } as Record<string, Record<string, string>>;
export type Lang = 'en' | 'cs';
export const LANGS: Lang[] = ['en', 'cs'];

/** Translate a key with {param} interpolation. Missing keys fall back to English, then to the key itself. */
export function translate(lang: Lang, key: string, params: Record<string, string | number> = {}): string {
  const raw = LOCALES[lang]?.[key] ?? LOCALES.en[key] ?? key;
  return raw.replace(/\{(\w+)\}/g, (_, p) => (p in params ? String(params[p]) : `{${p}}`));
}

export function detectLang(): Lang {
  const nav = typeof navigator !== 'undefined' ? navigator.language : 'en';
  return nav.toLowerCase().startsWith('cs') ? 'cs' : 'en';
}
