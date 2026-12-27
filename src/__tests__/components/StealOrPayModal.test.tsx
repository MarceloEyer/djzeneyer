import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { StealOrPayModal } from '../../components/StealOrPayModal';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'pt' } }),
}));

beforeAll(() => {
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
  }
});

describe('StealOrPayModal', () => {
  it('preserves copy feedback when the parent rerenders with a new callback', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    const onChoice = vi.fn();
    const modal = () => <MemoryRouter><StealOrPayModal open onClose={() => {}} onChoice={onChoice} downloadUrl="https://example.com/file" supportPath="/support" /></MemoryRouter>;
    const { rerender } = render(modal());
    fireEvent.click(screen.getByRole('button', { name: 'steal_modal.copy' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'steal_modal.copied' })).toBeTruthy());
    rerender(modal());
    expect(screen.getByRole('button', { name: 'steal_modal.copied' })).toBeTruthy();
    expect(onChoice).toHaveBeenCalledWith('share');
  });

  it('offers manual copying without tracking a failed copy', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'));
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    const onChoice = vi.fn();
    render(<MemoryRouter><StealOrPayModal open onClose={() => {}} onChoice={onChoice} downloadUrl="https://example.com/file" supportPath="/support" /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'steal_modal.copy' }));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('steal_modal.phrase'));
    expect(onChoice).not.toHaveBeenCalled();
  });

  it('keeps the modal open after download and asks for a follow', () => {
    const onChoice = vi.fn();
    const onClose = vi.fn();
    render(<MemoryRouter><StealOrPayModal open onClose={onClose} onChoice={onChoice} downloadUrl="https://example.com/file" supportPath="/support" /></MemoryRouter>);
    fireEvent.click(screen.getByRole('link', { name: /steal_modal\.stealTitle/ }));
    expect(onChoice).toHaveBeenCalledWith('steal');
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole('status').textContent).toContain('steal_modal.afterTitle');
  });
});
