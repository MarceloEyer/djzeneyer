import { describe, expect, it, vi } from 'vitest';
import { stripHtml } from '../utils/text';

describe('stripHtml', () => {
  it('returns plain titles without invoking DOMParser', () => {
    const parse = vi.spyOn(DOMParser.prototype, 'parseFromString');
    try {
      expect(stripHtml('Rio Zouk Congress 2027')).toBe('Rio Zouk Congress 2027');
      expect(parse).not.toHaveBeenCalled();
    } finally {
      parse.mockRestore();
    }
  });

  it.each(['<b>Rio Zouk</b>', 'Rio &amp; Zouk', '&#x5A;ouk', '  Rio Zouk', 'Rio\\r\\nZouk'])(
    'preserves HTML parser behavior for %s',
    (title) => {
      const expected = new DOMParser().parseFromString(title, 'text/html').body.textContent || '';
      expect(stripHtml(title)).toBe(expected);
    },
  );
});
