import { describe, expect, it } from 'vitest';
import i18n from '../i18n';

describe('initial translation namespaces', () => {
  it('loads route translations on demand', async () => {
    if (!i18n.isInitialized) {
      await new Promise<void>((resolve) => {
        i18n.on('initialized', () => resolve());
      });
    }
    const language = i18n.resolvedLanguage || i18n.language;
    expect(i18n.hasResourceBundle(language, 'translation')).toBe(true);
    expect(i18n.hasResourceBundle(language, 'faq')).toBe(false);
    await i18n.loadNamespaces('faq');
    expect(i18n.hasResourceBundle(language, 'faq')).toBe(true);
  });
});
