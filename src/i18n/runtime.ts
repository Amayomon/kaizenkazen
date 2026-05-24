// Module-level translator registry for non-React contexts (hooks, helpers).
// The LanguageProvider keeps `currentLang` in sync; everywhere else just calls `tt(key)`.

import { translations, interpolate, type Language, type TranslationKey } from './translations';

let currentLang: Language = 'cs';

export function setCurrentLanguage(lang: Language): void {
  currentLang = lang;
}

export function getCurrentLanguage(): Language {
  return currentLang;
}

export function tt(key: TranslationKey, vars?: Record<string, string | number>): string {
  const dict = translations[currentLang] || translations.cs;
  const raw = dict[key] ?? translations.cs[key] ?? key;
  return interpolate(raw, vars);
}
