import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import en from '@/i18n/en.json';
import es from '@/i18n/es.json';
import { languagePreference, translateKey, translateText } from './useLanguage';

describe('shared EN/ES preference', () => {
  const storage = new Map<string, string>();
  beforeEach(() => {
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    });
    languagePreference.set('en');
  });
  afterEach(() => vi.unstubAllGlobals());
  it('notifies every subscriber immediately and saves the same selection', () => {
    const header = vi.fn();
    const banner = vi.fn();
    const unsubscribeHeader = languagePreference.subscribe(header);
    const unsubscribeBanner = languagePreference.subscribe(banner);
    languagePreference.set('es');
    expect(languagePreference.getSnapshot()).toBe('es');
    expect(storage.get('language')).toBe('es');
    expect(header).toHaveBeenCalledOnce();
    expect(banner).toHaveBeenCalledOnce();
    unsubscribeHeader(); unsubscribeBanner();
  });
  it('switches back to English without retaining Spanish state', () => {
    languagePreference.set('es'); languagePreference.set('en');
    expect(languagePreference.getSnapshot()).toBe('en');
    expect(storage.get('language')).toBe('en');
  });
  it('keeps selection usable when browser storage is unavailable', () => {
    vi.stubGlobal('localStorage', { setItem: () => { throw new Error('blocked'); } });
    expect(() => languagePreference.set('es')).not.toThrow();
    expect(languagePreference.getSnapshot()).toBe('es');
  });
  it('preserves supplied counts and provider names when interpolating Spanish', () => {
    expect(translateText('Showing {count} of {total} results', 'es', { count: 3, total: 10 }))
      .toBe('Mostrando 3 de 10 resultados');
    expect(translateText('American Airlines', 'en')).toBe('American Airlines');
    expect(translateText('JFK', 'en')).toBe('JFK');
  });
  it('uses Spanish plurals without changing passenger counts', () => {
    expect(translateText('{count} children', 'es', { count: 2 })).toBe('2 niños');
    expect(translateText('{count} rooms', 'es', { count: 3 })).toBe('3 habitaciones');
  });
  it('looks up booking keys independently from review keys', () => {
    expect(translateKey('booking.confirmed', 'es')).toBe('Reserva Confirmada');
    expect(translateKey('reviews.writeReview', 'es')).toBe('Escribir una Reseña');
  });
  it('falls back once without corrupting a missing nested lookup', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(translateKey('unknown.nested.key', 'es')).toBe('unknown.nested.key');
    expect(translateKey('unknown.nested.key', 'es')).toBe('unknown.nested.key');
    expect(warning).toHaveBeenCalledTimes(1);
    warning.mockRestore();
  });
  it('keeps the authored UI dictionaries paired', () => {
    expect(Object.keys(es.ui).sort()).toEqual(Object.keys(en.ui).sort());
  });
});