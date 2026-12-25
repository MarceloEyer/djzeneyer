import { describe, expect, it } from 'vitest';
import { isPrerenderedFor } from '../../utils/isPrerenderedFor';

const buildDocument = (root: string, canonical?: string) =>
  new DOMParser().parseFromString(
    `<html><head>${canonical ? `<link rel="canonical" href="${canonical}">` : ''}</head><body><div id="root">${root}</div></body></html>`,
    'text/html'
  );

describe('isPrerenderedFor', () => {
  it('accepts prerendered HTML of the current path, ignoring the trailing slash', () => {
    const doc = buildDocument('<main></main>', 'https://djzeneyer.com/releases/');
    expect(isPrerenderedFor('/releases', doc)).toBe(true);
  });

  it('rejects the home shell served for a route without its own file', () => {
    const doc = buildDocument('<main></main>', 'https://djzeneyer.com/');
    expect(isPrerenderedFor('/dashboard/', doc)).toBe(false);
  });

  it('rejects an empty root or a page without canonical', () => {
    expect(isPrerenderedFor('/', buildDocument('', 'https://djzeneyer.com/'))).toBe(false);
    expect(isPrerenderedFor('/', buildDocument('<main></main>'))).toBe(false);
  });
});
