// src/components/StealOrPayModal.tsx
// "Roubar ou pagar" — the download joke (25/12/2026).
// Clicking download opens this instead of a paywall: pay what you want
// (open price, existing support page), steal it free in one click, or
// pay by sharing. No guilt, no form, no e-mail gate. PT/EN, mobile first.
import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { X, Download, Heart, Share2, Check, Copy } from 'lucide-react';
import { ARTIST } from '../data/artistData';
import { getLocalizedRoute, normalizeLanguage } from '../config/routes';

export type StealChoice = 'pay' | 'steal' | 'share';

interface Props {
  open: boolean;
  onClose: () => void;
  downloadUrl: string;
  supportPath: string;
  onChoice?: (choice: StealChoice) => void;
}

export const StealOrPayModal: React.FC<Props> = ({ open, onClose, downloadUrl, supportPath, onChoice }) => {
  const { t, i18n } = useTranslation();
  const c = {
    eyebrow: t('steal_modal.eyebrow'),
    title: t('steal_modal.title'),
    body: t('steal_modal.body'),
    payTitle: t('steal_modal.payTitle'),
    paySub: t('steal_modal.paySub'),
    stealTitle: t('steal_modal.stealTitle'),
    stealSub: t('steal_modal.stealSub'),
    shareTitle: t('steal_modal.shareTitle'),
    shareSub: t('steal_modal.shareSub'),
    phrase: t('steal_modal.phrase', { musicUrl: `djzeneyer.com${getLocalizedRoute('music', normalizeLanguage(i18n.language))}` }),
    copy: t('steal_modal.copy'),
    copied: t('steal_modal.copied'),
    instagram: t('steal_modal.instagram'),
    footer: t('steal_modal.footer'),
    close: t('steal_modal.close'),
    afterTitle: t('steal_modal.afterTitle'),
    afterSub: t('steal_modal.afterSub'),
  };
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [copyFailed, setCopyFailed] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setCopied(false);
    setCopyFailed(false);
    setDownloaded(false);
    dialog.showModal();
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = prevOverflow;
      if (trigger?.isConnected) trigger.focus();
    };
  }, [open]);

  const copyPhrase = async () => {
    try {
      await navigator.clipboard.writeText(c.phrase);
      setCopied(true);
      setCopyFailed(false);
      onChoice?.('share');
    } catch {
      setCopied(false);
      setCopyFailed(true);
    }
  };

  const optionClass =
    'flex w-full items-start gap-4 rounded-3xl border p-4 text-left transition active:scale-[0.98] sm:p-5';

  if (!open) return null;

  return (
        <dialog
          ref={dialogRef}
          className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none items-end justify-center bg-black/70 p-3 backdrop:bg-transparent sm:items-center sm:p-6 open:flex"
          onCancel={(event) => { event.preventDefault(); onClose(); }}
          onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={c.title}
            className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-[28px] bg-[#1d0f14] p-5 text-[#fff7ea] shadow-2xl ring-1 ring-white/10 sm:p-7"
            initial={{ opacity: 0, y: 48, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-[#ec4899]/25 blur-3xl" />
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label={c.close}
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-[#fff7ea] transition hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative">
              <p className="inline-flex items-center gap-2 rounded-full bg-[#f5b942] px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-[#3d2403]"><span aria-hidden="true" className="h-2 w-2 animate-pulse rounded-full bg-[#7f1d3a]" />{c.eyebrow}</p>
              <h2 className="mt-2 pr-10 text-3xl font-black leading-tight tracking-tight sm:text-4xl">{c.title}</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#f7e8d5]/85">{c.body}</p>

              <div className="mt-6 space-y-3">
                <a
                  href={downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => { onChoice?.('steal'); setDownloaded(true); }}
                  className={`${optionClass} border-[#f5b942]/40 bg-gradient-to-br from-[#fff3d6] via-[#ffd98a] to-[#f5b942] text-[#3d2403] shadow-[0_16px_36px_-12px_rgba(245,185,66,0.7)]`}
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#3d2403]/10">
                    <Download className="h-6 w-6" />
                  </span>
                  <span>
                    <span className="block text-lg font-extrabold leading-tight">{c.stealTitle}</span>
                    <span className="mt-0.5 block text-[13px] font-medium leading-snug text-[#3d2403]/80">{c.stealSub}</span>
                  </span>
                </a>

                <Link
                  to={supportPath}
                  onClick={() => onChoice?.('pay')}
                  className={`${optionClass} border-[#ec4899]/40 bg-[#7f1d3a]/40 text-[#fff7ea] hover:bg-[#7f1d3a]/60`}
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#ec4899]/25">
                    <Heart className="h-6 w-6" />
                  </span>
                  <span>
                    <span className="block text-lg font-extrabold leading-tight">{c.payTitle}</span>
                    <span className="mt-0.5 block text-[13px] font-medium leading-snug text-[#f7e8d5]/85">{c.paySub}</span>
                  </span>
                </Link>

                <div className={`${optionClass} border-white/15 bg-white/5 text-[#fff7ea]`}>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10">
                    <Share2 className="h-6 w-6" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-extrabold leading-tight">{c.shareTitle}</span>
                    <span className="mt-0.5 block text-[13px] font-medium leading-snug text-[#f7e8d5]/75">{c.shareSub}</span>
                    {copyFailed && <span role="alert" className="mt-2 block text-sm">{t('steal_modal.copyFailed')} {c.phrase}</span>}
                    <span className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={copyPhrase}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#f5b942] px-4 py-2 text-[13px] font-bold text-[#3d2403] transition active:scale-95"
                      >
                        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        {copied ? c.copied : c.copy}
                      </button>
                      <a
                        href={ARTIST.social.instagram.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => onChoice?.('share')}
                        className="inline-flex items-center rounded-full border border-white/20 px-4 py-2 text-[13px] font-bold text-[#f7e8d5] transition active:scale-95"
                      >
                        {c.instagram}
                      </a>
                    </span>
                  </span>
                </div>
              </div>

              {downloaded && (
                <div role="status" className="mt-4 rounded-3xl border border-[#f5b942]/40 bg-[#f5b942]/10 p-4 text-center">
                  <p className="text-base font-extrabold leading-snug text-[#fff7ea]">{c.afterTitle}</p>
                  <p className="mt-1 text-[13px] font-medium leading-snug text-[#f7e8d5]/85">{c.afterSub}</p>
                  <a href={ARTIST.social.instagram.url} target="_blank" rel="noopener noreferrer" onClick={() => onChoice?.('share')} className="mt-3 inline-flex items-center rounded-full bg-[#f5b942] px-5 py-2.5 text-sm font-bold text-[#3d2403] transition active:scale-95">{c.instagram}</a>
                </div>
              )}

              <p className="mt-6 text-center text-xs italic text-[#f7e8d5]/75">{c.footer}</p>
            </div>
          </motion.div>
        </dialog>
  );
};
