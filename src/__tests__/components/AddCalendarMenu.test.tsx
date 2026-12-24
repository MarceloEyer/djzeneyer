import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AddCalendarMenu from '../../components/Events/AddCalendarMenu';
import { mockRawEvent } from '../../test/mocks/fixtures';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('../../lib/analytics', () => ({ trackSelectContent: vi.fn() }));

const exportedDates = (startsAt: string) => {
  const open = vi.spyOn(window, 'open').mockImplementation(() => null);
  render(<AddCalendarMenu event={{ ...mockRawEvent, starts_at: startsAt }} />);
  fireEvent.click(screen.getByRole('button'));
  return new URL(String(open.mock.calls[0]?.[0])).searchParams.get('dates');
};

describe('AddCalendarMenu', () => {
  afterEach(() => vi.restoreAllMocks());

  it('keeps a start time without offset local, across midnight', () => {
    expect(exportedDates('2099-12-01T22:00:00')).toBe('20991201T220000/20991202T020000');
  });

  it('converts a start time with offset to UTC', () => {
    expect(exportedDates('2099-12-01T22:00:00-03:00')).toBe('20991202T010000Z/20991202T050000Z');
  });
});
