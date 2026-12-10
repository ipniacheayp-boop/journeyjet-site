import { useCallback, useSyncExternalStore } from 'react';
import enTranslations from '@/i18n/en.json';
import esTranslations from '@/i18n/es.json';

export type Language = 'en' | 'es';
const translations = { en: enTranslations, es: esTranslations };
const STORAGE_KEY = 'language';
const listeners = new Set<() => void>();
const missingKeys = new Set<string>();
function savedLanguage(): Language {
  try { return localStorage.getItem(STORAGE_KEY) === 'es' ? 'es' : 'en'; }
  catch { return 'en'; }
}
let language: Language = savedLanguage();
function publish(next: Language) {
  language = next;
  if (typeof document !== 'undefined') document.documentElement.lang = next;
  listeners.forEach(listener => listener());
}
if (typeof window !== 'undefined') {
  document.documentElement.lang = language;
  window.addEventListener('storage', event => {
    if (event.key === STORAGE_KEY || event.key === null) publish(savedLanguage());
  });
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export const languagePreference = {
  getSnapshot: () => language,
  subscribe,
  set(next: Language) {
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* Selection still works when storage is blocked. */ }
    publish(next);
  },
};
function lookup(dictionary: unknown, key: string): string | undefined {
  let value: unknown = dictionary;
  for (const part of key.split('.')) {
    if (!value || typeof value !== 'object' || !Object.prototype.hasOwnProperty.call(value, part)) return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return typeof value === 'string' ? value : undefined;
}
function warnMissing(key: string, lang: Language) {
  const id = `${lang}:${key}`;
  if (import.meta.env.DEV && !missingKeys.has(id)) {
    missingKeys.add(id);
    console.warn(`[i18n] Missing ${lang} translation: ${key}`);
  }
}
export function translateKey(key: string, lang: Language): string {
  const value = lookup(translations[lang], key);
  if (value !== undefined) return value;
  warnMissing(key, lang);
  return lookup(translations.en, key) ?? key;
}
export function translateText(text: string, lang: Language, values: Record<string, string | number> = {}): string {
  const interpolate = (value: string) => value.replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : match);
  if (lang === 'en' || !text.trim()) return interpolate(text);
  const key = text.trim().replace(/\s+/g, ' ');
  const dictionary = esTranslations.ui as Record<string, string>;
  const translated = dictionary[key];
  if (translated === undefined) { warnMissing(key, lang); return interpolate(text); }
  return interpolate(text.replace(text.trim(), translated));
}
export const useLanguage = () => {
  const current = useSyncExternalStore(subscribe, () => language, () => 'en' as Language);
  const t = useCallback((key: string) => translateKey(key, current), [current]);
  const tText = useCallback((text: string, values?: Record<string, string | number>) => translateText(text, languagePreference.getSnapshot(), values), []);
  const toggleLanguage = useCallback((lang?: Language) => {
    const next = lang ?? (language === 'en' ? 'es' : 'en');
    languagePreference.set(next);
  }, []);
  const formatDate = useCallback((date: Date | string, options?: Intl.DateTimeFormatOptions) => {
    // Date-only API values are calendar dates, not UTC timestamps.
    const value = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
      ? new Date(`${date}T12:00:00`) : new Date(date);
    return Number.isNaN(value.getTime()) ? String(date) : new Intl.DateTimeFormat(current === 'es' ? 'es-US' : 'en-US', options).format(value);
  }, [current]);
  return { language: current, locale: current === 'es' ? 'es-US' : 'en-US', t, tText, toggleLanguage, formatDate };
};