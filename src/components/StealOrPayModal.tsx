// src/components/StealOrPayModal.tsx
// "Roubar ou pagar" — the download joke (25/12/2026).
// Clicking download opens this instead of a paywall: pay what you want
// (open price, existing support page), steal it free in one click, or
// pay by sharing. No guilt, no form, no e-mail gate. PT/EN, mobile first.
import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { X, Download, Heart, Share2, Check, Copy } from 'lucide-react';
import { ARTIST } from '../data/artistData';

const COPY = {
  en: {
    eyebrow: 'Hold on. Security alert.',
    title: "You're about to steal from me.",
    body: 'Good news: I left the door open on purpose. The price is whatever you feel like — including zero. No guilt, no forms, no "are you sure?" popups. Well… except this one.',
    payTitle: 'Pay what you want',
    paySub: 'Any amount, any currency. Even the price of a coffee you were going to spill anyway.',
    stealTitle: 'Steal it — free',
    stealSub: 'One click and it\'s yours. I insist. Tell no one. Or tell everyone: that also counts as paying.',
    shareTitle: 'Pay by sharing',
    shareSub: 'Post it, tag me, send it to a dancer friend. Fame is also currency. Allegedly.',
    phrase: 'I stole this from Zen Eyer and he let me. @djzeneyer',
    copy: 'Copy the confession',
    copied: 'Copied. No take-backs.',
    instagram: 'Open Instagram',
    footer: 'Haste is the enemy of creaminess. Guilt too.',
    close: 'Close',
  },
  pt: {
    eyebrow: 'Peraí. Alerta de segurança.',
    title: 'Você está prestes a me roubar.',
    body: 'Boa notícia: deixei a porta aberta de propósito. O preço é o que você quiser — inclusive zero. Sem culpa, sem formulário, sem pop-up de "tem certeza?". Bom… exceto este aqui.',
    payTitle: 'Pague quanto quiser',
    paySub: 'Qualquer valor, qualquer moeda. Até o preço de um café que você ia derramar mesmo.',
    stealTitle: 'Roubar — de graça',
    stealSub: 'Um clique e é seu. Eu insisto. Não conta pra ninguém. Ou conta pra todo mundo: isso também conta como pagar.',
    shareTitle: 'Pagar compartilhando',
    shareSub: 'Posta, me marca, manda pra um amigo dançarino. Fama também é moeda. Dizem.',
    phrase: 'Roubei isso do Zen Eyer e ele deixou. @djzeneyer',
    copy: 'Copiar a confissão',
    copied: 'Copiado. Sem devolução.',
    instagram: 'Abrir Instagram',
    footer: 'A pressa é inimiga da cremosidade. A culpa também.',
    close: 'Fechar',
  },
} as const;

export type StealChoice = 'pay' | 'steal' | 'share';

interface Props {
  open: boolean;
  onClose: () => void;
  downloadUrl: string;
  supportPath: string;
  onChoice?: (choice: StealChoice) => void;
}

export const StealOrPayModal: React.FC<Props> = ({ open, onClose, downloadUrl, supportPath, onChoice }) => {
  const { i18n } = useTranslation();
  const lang = i18n.language.startsWith('pt') ? 'pt' : 'en';
  const c = COPY[lang];
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    setCopied(false);
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  const copyPhrase = async () => {
    onChoice?.('share');
    try {
      await navigator.clipboard.writeText(c.phrase);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const optionClass =
    'flex w-full items-start gap-4 rounded-3xl border p-4 text-left transition active:scale-[0.98] sm:p-5';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={c.title}
            className="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-[28px] bg-[#1d0f14] p-5 text-[#fff7ea] shadow-2xl ring-1 ring-white/10 sm:p-7"
            initial={{ opacity: 0, y: 48, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 32, scale: 0.98 }}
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
              <p className="text-[11px] font-black uppercase tracking-[0.25em] text-[#f5b942]">{c.eyebrow}</p>
              <h2 className="mt-2 pr-10 text-3xl font-black leading-tight tracking-tight sm:text-4xl">{c.title}</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#f7e8d5]/85">{c.body}</p>

              <div className="mt-6 space-y-3">
                <Link
                  to={supportPath}
                  onClick={() => onChoice?.('pay')}
                  className={`${optionClass} border-[#f5b942]/40 bg-gradient-to-br from-[#fff3d6] via-[#ffd98a] to-[#f5b942] text-[#3d2403] shadow-[0_16px_36px_-12px_rgba(245,185,66,0.7)]`}
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#3d2403]/10">
                    <Heart className="h-6 w-6" />
                  </span>
                  <span>
                    <span className="block text-lg font-extrabold leading-tight">{c.payTitle}</span>
                    <span className="mt-0.5 block text-[13px] font-medium leading-snug text-[#3d2403]/75">{c.paySub}</span>
                  </span>
                </Link>

                <a
                  href={downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => { onChoice?.('steal'); onClose(); }}
                  className={`${optionClass} border-white/15 bg-white/5 text-[#fff7ea] hover:bg-white/10`}
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10">
                    <Download className="h-6 w-6" />
                  </span>
                  <span>
                    <span className="block text-lg font-extrabold leading-tight">{c.stealTitle}</span>
                    <span className="mt-0.5 block text-[13px] font-medium leading-snug text-[#f7e8d5]/75">{c.stealSub}</span>
                  </span>
                </a>

                <div className={`${optionClass} border-white/15 bg-white/5 text-[#fff7ea]`}>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10">
                    <Share2 className="h-6 w-6" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-extrabold leading-tight">{c.shareTitle}</span>
                    <span className="mt-0.5 block text-[13px] font-medium leading-snug text-[#f7e8d5]/75">{c.shareSub}</span>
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

              <p className="mt-6 text-center text-xs italic text-[#f7e8d5]/50">{c.footer}</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
