import { describe, expect, it } from 'vitest';
import { getCanonicalLocalizedRoute, getAlternateLinks } from '../../config/routes';

describe('getCanonicalLocalizedRoute', () => {
  it('adds the trailing slash to public localized routes', () => {
    expect(getCanonicalLocalizedRoute('events', 'pt')).toBe('/pt/eventos-zouk/');
    expect(getCanonicalLocalizedRoute('about', 'en')).toBe('/about-dj-zen-eyer/');
  });

  it('preserves the localized home and dynamic route templates', () => {
    expect(getCanonicalLocalizedRoute('', 'pt')).toBe('/pt/');
    expect(getCanonicalLocalizedRoute('events-detail', 'pt')).toBe('/pt/eventos-zouk/:id');
  });
});

describe('getAlternateLinks em releases', () => {
  it('troca o slug do release conforme o idioma', () => {
    const fromEn = getAlternateLinks('/zouk-music/baila-flaquita-original-single/', 'en');
    const fromPt = getAlternateLinks('/pt/musica-zouk/baila-flaquita-single-original/', 'pt');

    expect(fromEn.pt).toContain('/pt/musica-zouk/baila-flaquita-single-original');
    expect(fromPt.en).toContain('/zouk-music/baila-flaquita-original-single');
    expect(fromPt['x-default']).toBe(fromPt.en);
  });
});
