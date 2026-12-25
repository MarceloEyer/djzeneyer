// src/pages/ZenLinkPage.tsx
// v3.0 — Link-in-bio standalone page (mobile-first, own visual identity).
// Instagram bio ends with "Free downloads below": Spotify first, free
// downloads (Grab & Go) right below it, visible without scrolling.
// Ideology leads (Cremosidade), not awards.

import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { LanguageSelector } from '../components/Layout/Navbar/NavbarComponents';
import {
  Calendar, Mail, Download, ArrowUpRight, MessageCircle, Sparkles, Play,
} from 'lucide-react';
import { HeadlessSEO } from '../components/HeadlessSEO';
import { StealOrPayModal } from '../components/StealOrPayModal';
import { useBranding } from '../contexts/BrandingContext';
import { ARTIST } from '../data/artistData';
import { getLocalizedRoute } from '../config/routes';
import { safeUrl } from '../utils/sanitize';

const getDynamicWhatsAppUrl = (number: string, message?: string) => {
  const defaultMsg = 'Olá Zen Eyer! Gostaria de conversar sobre booking.';
  return `https://wa.me/${number}?text=${encodeURIComponent(message || defaultMsg)}`;
};

// --- Brand icons (inline SVG, no extra requests) ---
const SpotifyIcon = ({ className = 'h-7 w-7' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
  </svg>
);

const SoundCloudIcon = ({ className = 'h-7 w-7' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M1.175 9.225c-.045 0-.09.045-.09.09l-.27 2.7.27 2.655c0 .045.045.09.09.09.045 0 .09-.045.09-.09l.27-2.655-.27-2.7c0-.045-.045-.09-.09-.09zm1.35-1.08c-.045 0-.09.045-.09.09l-.225 3.78.225 3.735c0 .045.045.09.09.09.045 0 .09-.045.09-.09l.27-3.735-.27-3.78c0-.045-.045-.09-.09-.09zm1.305-.54c-.045 0-.09.045-.09.09l-.18 4.32.18 4.275c0 .045.045.09.09.09.045 0 .09-.045.09-.09l.225-4.275-.225-4.32c0-.045-.045-.09-.09-.09zm1.35-.405c-.045 0-.09.045-.09.09l-.135 4.725.135 4.68c0 .045.045.09.09.09.045 0 .09-.045.09-.09l.18-4.68-.18-4.725c0-.045-.045-.09-.09-.09zm1.305 9.63c.045 0 .09-.045.09-.09V7.335c0-.045-.045-.09-.09-.09-.045 0-.09.045-.09.09l-.135 4.68.135 4.725c0 .045.045.09.09.09zm1.35.045c.045 0 .09-.045.09-.09V6.93c0-.045-.045-.09-.09-.09-.045 0-.09.045-.09.09l-.09 5.085.09 5.04c0 .045.045.09.09.09zm1.35 0c.045 0 .09-.045.09-.09V6.525c0-.045-.045-.09-.09-.09s-.09.045-.09.09l-.045 5.49.045 5.445c0 .045.045.09.09.09zm1.305 0c.045 0 .09-.045.09-.09V6.12c0-.045-.045-.09-.09-.09-.045 0-.09.045-.09.09v10.62c0 .045.045.09.09.09zm1.35 0c.045 0 .09-.045.09-.09V5.715c0-.045-.045-.09-.09-.09s-.09.045-.09.09v11.025c0 .045.045.09.09.09zm1.35 0c.045 0 .09-.045.09-.09V5.31c0-.045-.045-.09-.09-.09-.045 0-.09.045-.09.09v11.43c0 .045.045.09.09.09zm8.73-6.615c-.63-.315-1.305-.495-2.025-.495-.405 0-.81.045-1.17.18-.27-2.115-2.07-3.735-4.275-3.735-.36 0-.72.045-1.035.135v9.675c0 .27.225.495.495.495h7.83c1.755 0 3.195-1.44 3.195-3.195 0-1.26-.72-2.34-1.755-2.88l-.26-.18z" />
  </svg>
);

const YouTubeIcon = ({ className = 'h-7 w-7' }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" />
  </svg>
);

// --- Motion (staggered, springy, tap feedback) ---
const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  visible: {
    opacity: 1, y: 0, scale: 1,
    transition: { type: 'spring' as const, stiffness: 320, damping: 26 },
  },
};
const TAP = { scale: 0.97 };
const HOVER = { scale: 1.015, y: -2 };

interface MainBlock {
  key: string;
  title: string;
  subtitle: string;
  url: string;
  internal?: boolean;
  icon: React.ReactNode;
  className: string;
  iconClassName: string;
  titleClassName?: string;
  subtitleClassName?: string;
}

const ZenLinkPageComponent = () => {
  const { t, i18n } = useTranslation();
  const { artist } = useBranding();
  const location = useLocation();
  const lang = i18n.language.startsWith('pt') ? 'pt' : 'en';
  const [stealOpen, setStealOpen] = useState(false);


  const blocks = useMemo<MainBlock[]>(() => {
    const list: MainBlock[] = [];

    // 1) Spotify — direct button, no closed card.
    if (artist.social.spotify?.url) {
      list.push({
        key: 'spotify',
        title: t('zenlink.spotify_title'),
        subtitle: t('zenlink.spotify_subtitle'),
        url: safeUrl(artist.social.spotify.url, '/'),
        icon: <SpotifyIcon />,
        className: 'bg-gradient-to-br from-[#1ed760] to-[#148a3c] text-white shadow-[0_18px_40px_-12px_rgba(29,185,84,0.65)]',
        iconClassName: 'bg-white/20 text-white',
        subtitleClassName: 'text-white/85',
      });
    }

    // 2) Free downloads — the Instagram bio promise, visible without scrolling.
    list.push({
      key: 'grab-go',
      title: t('zenlink.grab_title'),
      subtitle: t('zenlink.grab_subtitle'),
      url: 'https://download.djzeneyer.com',
      icon: <Download className="h-7 w-7" />,
      className: 'bg-gradient-to-br from-[#fff3d6] via-[#ffd98a] to-[#f5b942] text-[#3d2403] shadow-[0_18px_40px_-12px_rgba(245,185,66,0.7)]',
      iconClassName: 'bg-[#3d2403]/10 text-[#3d2403]',
      subtitleClassName: 'text-[#3d2403]/75',
    });

    // 3) SoundCloud sets.
    if (artist.social.soundcloud?.url) {
      list.push({
        key: 'soundcloud',
        title: t('zenlink.soundcloud_title'),
        subtitle: t('zenlink.soundcloud_subtitle'),
        url: safeUrl(artist.social.soundcloud.url, '/'),
        icon: <SoundCloudIcon />,
        className: 'bg-gradient-to-br from-[#ff7a1a] to-[#e63e00] text-white shadow-[0_18px_40px_-12px_rgba(255,85,0,0.6)]',
        iconClassName: 'bg-white/20 text-white',
        subtitleClassName: 'text-white/85',
      });
    }

    // 4) YouTube.
    if (artist.social.YouTube?.url) {
      list.push({
        key: 'youtube',
        title: t('zenlink.youtube_title'),
        subtitle: t('zenlink.YouTube_subtitle'),
        url: safeUrl(artist.social.YouTube.url, '/'),
        icon: <YouTubeIcon />,
        className: 'bg-gradient-to-br from-[#2b2b30] to-[#0c0c0e] text-white shadow-[0_18px_40px_-14px_rgba(0,0,0,0.8)] ring-1 ring-white/10',
        iconClassName: 'bg-[#ff0033]/90 text-white',
        subtitleClassName: 'text-white/70',
      });
    }

    // 5) Quiz — the fun, shareable block.
    list.push({
      key: 'quiz',
      title: t('zenlink.quiz_title'),
      subtitle: t('zenlink.quiz_subtitle'),
      url: getLocalizedRoute('quiz', lang),
      internal: true,
      icon: <Sparkles className="h-7 w-7" />,
      className: 'bg-gradient-to-br from-[#a855f7] via-[#ec4899] to-[#f97316] text-white shadow-[0_18px_40px_-12px_rgba(236,72,153,0.65)]',
      iconClassName: 'bg-white/20 text-white',
      subtitleClassName: 'text-white/90',
    });

    return list.filter((block) => block.url !== '/');
  }, [artist.social, lang, t]);

  const alsoOn = useMemo(() => [
    artist.social.appleMusic?.url
      ? { name: 'Apple Music', url: safeUrl(artist.social.appleMusic.url, '/') }
      : null,
    artist.social.YouTubeMusic?.url
      ? { name: t('social.youtube_music'), url: safeUrl(artist.social.YouTubeMusic.url, '/') }
      : null,
  ].filter((item): item is { name: string; url: string } => !!item && item.url !== '/'),
  [artist.social, t]);

  const discreetLinks = useMemo(() => [
    {
      key: 'booking',
      label: t('zenlink.booking_title'),
      url: getLocalizedRoute('booking', lang),
      internal: true,
      icon: <Calendar className="h-4 w-4" />,
    },
    {
      key: 'whatsapp',
      label: 'WhatsApp',
      url: safeUrl(
        getDynamicWhatsAppUrl(artist.identity.whatsapp || ARTIST.contact.whatsapp.number, t('zenlink.whatsapp_message')),
        '/',
      ),
      internal: false,
      icon: <MessageCircle className="h-4 w-4" />,
    },
    {
      key: 'email',
      label: 'E-mail',
      url: safeUrl(`mailto:${ARTIST.contact.email}`, '/'),
      internal: false,
      icon: <Mail className="h-4 w-4" />,
    },
  ].filter((link) => link.url !== '/'), [artist.identity.whatsapp, lang, t]);

  const renderBlock = (block: MainBlock) => {
    const inner = (
      <>
        <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${block.iconClassName}`}>
          {block.icon}
        </span>
        <span className="min-w-0 flex-1 text-left">
          <span className={`block text-[19px] font-extrabold leading-tight tracking-tight ${block.titleClassName ?? ''}`}>
            {block.title}
          </span>
          <span className={`mt-0.5 block text-[13px] font-medium leading-snug ${block.subtitleClassName ?? 'opacity-80'}`}>
            {block.subtitle}
          </span>
        </span>
        <ArrowUpRight className="h-5 w-5 shrink-0 opacity-70" aria-hidden="true" />
      </>
    );
    const className = `flex w-full items-center gap-4 rounded-[26px] p-4 sm:p-5 ${block.className}`;

    return (
      <motion.div key={block.key} variants={itemVariants}>
        {block.key === 'grab-go' ? (
          <motion.button
            type="button"
            onClick={() => setStealOpen(true)}
            whileHover={HOVER}
            whileTap={TAP}
            className={className}
            aria-label={`${block.title} — ${block.subtitle}`}
          >
            {inner}
          </motion.button>
        ) : block.internal ? (
          <motion.div whileHover={HOVER} whileTap={TAP}>
            <Link to={block.url} className={className} aria-label={`${block.title} — ${block.subtitle}`}>
              {inner}
            </Link>
          </motion.div>
        ) : (
          <motion.a
            href={block.url}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={HOVER}
            whileTap={TAP}
            className={className}
            aria-label={`${block.title} — ${block.subtitle}`}
          >
            {inner}
          </motion.a>
        )}
        {block.key === 'spotify' && alsoOn.length > 0 && (
          <p className="mt-2 text-center text-[13px] font-medium text-[#f7e8d5]/70">
            {t('zenlink.also_on')}{' '}
            {alsoOn.map((item, index) => (
              <React.Fragment key={item.name}>
                {index > 0 && <span aria-hidden="true"> · </span>}
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#f7e8d5] underline decoration-[#f5b942]/60 decoration-2 underline-offset-4"
                >
                  {item.name}
                </a>
              </React.Fragment>
            ))}
          </p>
        )}
      </motion.div>
    );
  };

// Canonical public address is /links (EN) and /pt/links (PT).
  // Legacy /zenlink and /pt/links-zen redirect (replace) to it, no chain.
  const normalizedPath = location.pathname.replace(/\/+$/, '') || '/';
  if (normalizedPath === '/zenlink') return <Navigate to="/links" replace />;
  if (normalizedPath === '/pt/links-zen') return <Navigate to="/pt/links" replace />;

  return (
    <>
      <HeadlessSEO
        title="Zen Link | Zen Eyer"
        description={t('zenlink.seo_description')}
        url={`${artist.site.baseUrl}${getLocalizedRoute('zenlink', lang)}`}
        image="/images/og/zen-eyer-support-og.jpg"
        imageAlt={t('og.image_alt.zenlink')}
        robots="noindex, follow"
      />

      {/* Standalone page: own warm "cremosidade" identity, not the site theme. */}
      <main className="relative min-h-screen overflow-hidden bg-[#1d0f14] font-sans text-[#fff7ea] selection:bg-[#f5b942]/40">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#ec4899]/25 blur-3xl" />
          <div className="absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-[#f5b942]/20 blur-3xl" />
          <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[#7c3aed]/25 blur-3xl" />
        </div>

        <div className="absolute right-4 top-4 z-20">
          <LanguageSelector variant="onDark" />
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="relative mx-auto flex min-h-screen w-full max-w-md flex-col px-5 pb-10 pt-10"
        >
          <motion.header variants={itemVariants} className="mb-7 text-center">
            <div className="relative mx-auto mb-4 h-28 w-28">
              <div aria-hidden="true" className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-[#f5b942] via-[#ec4899] to-[#7c3aed] opacity-90 blur-[6px]" />
              <img
                src={`${artist.site.baseUrl}/images/zen-eyer-profile.jpg`}
                alt={artist.identity.stageName}
                className="relative h-28 w-28 rounded-full border-4 border-[#1d0f14] object-cover"
                loading="eager"
                decoding="sync"
                width="112"
                height="112"
                onError={(e) => { e.currentTarget.src = `${artist.site.baseUrl}/images/zen-eyer-og-image.png`; }}
              />
              <span className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full bg-[#f5b942] text-[#3d2403] ring-4 ring-[#1d0f14]">
                <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
              </span>
            </div>
            <h1 className="text-4xl font-black uppercase italic tracking-tight">
              {artist.identity.stageName}
            </h1>
            <p className="mx-auto mt-2 max-w-[19rem] text-[15px] font-medium leading-snug text-[#f7e8d5]/85">
              {t('zenlink.tagline')}
            </p>
          </motion.header>

          <section className="space-y-3.5" aria-label={t('zenlink.listen_now')}>
            {blocks.map(renderBlock)}
          </section>

          <motion.nav
            variants={itemVariants}
            className="mt-7 flex flex-wrap items-center justify-center gap-2"
            aria-label={t('zenlink.booking_title')}
          >
            {discreetLinks.map((link) => {
              const pillClass = 'inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-[13px] font-semibold text-[#f7e8d5]/90 backdrop-blur transition hover:bg-white/10';
              return link.internal ? (
                <Link key={link.key} to={link.url} className={pillClass}>
                  {link.icon}
                  {link.label}
                </Link>
              ) : (
                <a key={link.key} href={link.url} target="_blank" rel="noopener noreferrer" className={pillClass}>
                  {link.icon}
                  {link.label}
                </a>
              );
            })}
          </motion.nav>

          <motion.footer variants={itemVariants} className="mt-auto pt-10 text-center">
            <a
              href={artist.site.baseUrl}
              className="text-[13px] font-semibold text-[#f7e8d5]/60 underline decoration-white/20 underline-offset-4 transition hover:text-[#f7e8d5]"
            >
              {artist.site.baseUrl.replace('https://', '')}
            </a>
            <p className="mt-2 text-xs italic text-[#f7e8d5]/45">{t('zenlink.footer_slogan')}</p>
          </motion.footer>
        </motion.div>
        <StealOrPayModal
          open={stealOpen}
          onClose={() => setStealOpen(false)}
          downloadUrl="https://download.djzeneyer.com"
          supportPath={getLocalizedRoute('support', lang)}
        />
      </main>
    </>
  );
};

export const ZenLinkPage = React.memo(ZenLinkPageComponent);
