import { describe, expect, it } from 'vitest';
import { getCanonicalLocalizedRoute } from '../../config/routes';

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
