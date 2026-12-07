// src/pages/HomePage.tsx
// VERSÃO FINAL: DIAMOND MASTER (Integrated with Zen SEO Plugin v8.0.0)

import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import {
  PlayCircle, Calendar, Users, Music, Award, Trophy,
  Globe, Mail, ExternalLink, Sparkles, Download
} from 'lucide-react';
import { HeadlessSEO } from '../components/HeadlessSEO';
import { HomeDjFaq } from '../components/HomeDjFaq';
import { ARTIST } from '../data/artistData';
import { ARTIST_SCHEMA_BASE, MUSICGROUP_SCHEMA } from '../data/artist.schema';
import { useZenSeoSettings } from '../hooks/useQueries';
import { useBranding } from '../contexts/BrandingContext';
import { getCanonicalLocalizedRoute, normalizeLanguage } from '../config/routes';
import { safeUrl, sanitizeHtml } from '../utils/sanitize';
import { useCurrentTheme } from '../hooks/useCurrentTheme';
import type { SiteTheme } from '../utils/theme';

// ============================================================================
// 1. INTERFACES (Type Safety)
// ============================================================================

interface StatCardProps {
  value: string;
  label: string;
  icon: React.ElementType;
  iconClass?: string;
  cardClass?: string;
  valueClass?: string;
}

interface FeatureCardProps {
  icon: React.ElementType;
  title: string;
  description: string;
}

interface FestivalBadgeProps {
  name: string;
  flag: string;
}


// ============================================================================
// 2. DADOS E CONSTANTES
// ============================================================================

const FEATURES_DATA = [
  { id: 'music', icon: Music as React.ElementType, titleKey: 'feat_exclusive_title', descKey: 'feat_exclusive_desc' },
  { id: 'achievements', icon: Award as React.ElementType, titleKey: 'feat_achievements_title', descKey: 'feat_achievements_desc' },
  { id: 'community', icon: Users as React.ElementType, titleKey: 'feat_community_title', descKey: 'feat_community_desc' },
] as const;

const STATS_BASE = [{ value: '2×', labelKey: 'stat_champion', icon: Trophy }] as const;

const LazyEventsList = React.lazy(() =>
  import('../components/EventsList').then((module) => ({ default: module.EventsList }))
);

const HOME_HERO_IMAGES: Record<SiteTheme, {
  defaultSrc: string;
  mobileSrc: string;
  desktopSrcSet: string;
  imageClassName: string;
}> = {
  'mediterranean-dusk': {
    defaultSrc: '/images/hero-background-mediterranean-1440.webp',
    mobileSrc: '/images/hero-background-mediterranean-mobile.webp',
    desktopSrcSet: '/images/hero-background-mediterranean-1440.webp 1440w, /images/hero-background-mediterranean.webp?v=2 1920w',
    imageClassName: 'opacity-90',
  },
  'zen-night': {
    defaultSrc: '/images/hero-background.webp',
    mobileSrc: '/images/hero-background-mobile.webp',
    desktopSrcSet: '/images/hero-background-1440.webp 1440w, /images/hero-background.webp 1920w',
    imageClassName: 'opacity-65',
  },
};

// ============================================================================
// 3. SUB-COMPONENTES MEMOIZADOS
// ============================================================================

const StatCard = React.memo(({ value, label, icon: Icon, iconClass = 'text-primary', cardClass = '', valueClass = 'font-display' }: StatCardProps) => (
  <div className={`text-center p-2 md:p-4 transition-transform duration-200 hover:scale-[1.03] ${cardClass}`}>
    <Icon className={`w-6 h-6 mx-auto mb-2 ${iconClass}`} aria-hidden="true" />
    <div className={`text-3xl md:text-4xl font-bold text-text ${valueClass}`}>{value}</div>
    <div className="text-xs md:text-sm text-text/70 uppercase md:tracking-wider">{label}</div>
  </div>
));

const FeatureCard = React.memo(({ icon: Icon, title, description }: FeatureCardProps) => (
  <li className="card p-5 sm:p-8 text-center bg-text/5 border border-border/10 rounded-xl hover:bg-text/10 transition-colors">
    <div className="text-primary inline-block p-4 bg-primary/10 rounded-full mb-4"><Icon size={32} aria-hidden="true" /></div>
    <h3 className="text-xl font-semibold mb-2">{title}</h3>
    <p className="text-text/70">{description}</p>
  </li>
));

const FestivalBadge = React.memo(({ name, flag }: FestivalBadgeProps) => (
  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-text/5 border border-border/10 rounded-full text-sm text-text/80 hover:bg-text/10 transition-colors cursor-default">
    <span role="img" aria-label={`Flag of ${name}`}>{flag}</span>
    <span>{name}</span>
  </span>
));

// ============================================================================
// 4. PAGE COMPONENT
// ============================================================================

const HomePage: React.FC = () => {
  const { t: th, i18n } = useTranslation('home');
  const { t } = useTranslation();
  const { data: seoSettings } = useZenSeoSettings();
  const { artist } = useBranding();
  const currentTheme = useCurrentTheme();

  const currentLang = normalizeLanguage(i18n.language);
  const currentPath = currentLang === 'pt' ? '/pt' : '/';
  const baseUrl = artist?.site?.baseUrl || ARTIST.site.baseUrl;
  const currentUrl = `${baseUrl}${currentPath}`;
  const heroImages = HOME_HERO_IMAGES[currentTheme];
  const pressKitUrl = currentLang === 'pt'
    ? artist?.site?.media?.epkPdfPt || ARTIST.site.media.epkPdfPt
    : artist?.site?.media?.epkPdfEn || ARTIST.site.media.epkPdfEn;
  const translatedHeroTitle = th('hero_title');
  const heroTitle = translatedHeroTitle === 'hero_title' ? ARTIST.identity.shortName : translatedHeroTitle;
  const [heroTitleLead, ...heroTitleRestParts] = heroTitle.split(' ');
  const heroTitleRest = heroTitleRestParts.join(' ');

  const festivalsHighlight = useMemo(() => (artist?.festivals || ARTIST.festivals).slice(0, 6), [artist?.festivals]);
  const stats = useMemo(() => ([
    ...STATS_BASE,
    { value: `${artist?.stats?.countriesPlayed || ARTIST.stats.countriesPlayed}`, labelKey: 'stat_countries', icon: Globe },
    { value: `${new Date().getFullYear() - (artist?.stats?.startingYear || ARTIST.stats.startingYear)}+`, labelKey: 'stat_years', icon: Sparkles },
  ]), [artist?.stats?.countriesPlayed, artist?.stats?.startingYear]);

  // ⚡ Bolt: Memoize localized routes to avoid O(N) recalculations on every render
  const routes = useMemo(() => ({
    booking: getCanonicalLocalizedRoute('booking', currentLang),
    events: getCanonicalLocalizedRoute('events', currentLang),
    music: getCanonicalLocalizedRoute('music', currentLang),
    news: getCanonicalLocalizedRoute('news', currentLang),
    zentribe: getCanonicalLocalizedRoute('zentribe', currentLang),
    festivals: getCanonicalLocalizedRoute('zouk-festivals', currentLang),
  }), [currentLang]);

  // --- SCHEMA STATIC DATA (Rich Snippets) ---
  const schemaData = useMemo(() => ({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${baseUrl}/#website`,
        "url": baseUrl,
        "name": "Zen Eyer",
        "description": th('site_desc'),
        "publisher": { "@id": `${baseUrl}/#artist` },
        "inLanguage": ["en", "pt-BR"],
        "potentialAction": {
          "@type": "SearchAction",
          "target": {
            "@type": "EntryPoint",
            "urlTemplate": `${baseUrl}${routes.news}?search={search_term_string}`
          },
          "query-input": "required name=search_term_string"
        }
      },
      ARTIST_SCHEMA_BASE,
      MUSICGROUP_SCHEMA,
      {
        "@type": "WebPage",
        "@id": `${currentUrl}#webpage`,
        "url": currentUrl,
        "name": th('page_title'),
        "description": th('page_meta_desc'),
        "isPartOf": { "@id": `${baseUrl}/#website` },
        "speakable": {
          "@type": "SpeakableSpecification",
          "cssSelector": ["h1", "#artist-voice-bio"]
        },
        "primaryImageOfPage": {
          "@type": "ImageObject",
          "url": seoSettings?.default_og_image || `${baseUrl}/images/hero-background.webp`,
          "width": 1920,
          "height": 1080
        },
        "breadcrumb": {
          "@type": "BreadcrumbList",
          "itemListElement": [{ "@type": "ListItem", "position": 1, "name": "Home", "item": currentUrl }]
        }
      }
    ],
  }), [seoSettings, th, currentUrl, routes.news, baseUrl]);

  return (
    <>
      <HeadlessSEO
        title={th('page_title')}
        description={th('page_meta_desc')}
        url={currentUrl}
        image={seoSettings?.default_og_image || `${baseUrl}/images/og/zen-eyer-home-og.jpg`}
        imageAlt={t('og.image_alt.home')}
        isHomepage={true}
        schema={schemaData}
        keywords={th('seo.keywords')}
        leadAnswer={th('seo.lead_answer')}
        preload={[
          {
            href: heroImages.mobileSrc,
            as: 'image',
            media: '(max-width: 768px), (orientation: portrait)',
            fetchPriority: 'high',
          },
        ]}
      />

      {/* HERO SECTION */}
      <section className="relative min-h-screen flex items-center overflow-hidden pt-20 pb-12 text-center md:text-left" aria-label={th('introduction_aria')}>
        <div className="absolute inset-0 z-0 bg-background">
            <div className="w-full h-full">
              <picture>
                <source
                  media="(max-width: 768px), (orientation: portrait)"
                  srcSet={heroImages.mobileSrc}
                  sizes="100vw"
                />
                <source
                  media="(min-width: 769px) and (orientation: landscape)"
                  srcSet={heroImages.desktopSrcSet}
                  sizes="100vw"
              />
              <img
                src={heroImages.defaultSrc}
                alt={t('og.image_alt.home')}
                className={`w-full h-full object-cover object-center ${heroImages.imageClassName}`}
                width="1920"
                height="1080"
                loading="eager"
                fetchPriority="high"
                decoding="async"
              />
            </picture>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-background/20" />
        </div>

        <div className="container mx-auto px-4 relative z-10 w-full">
          <div className="max-w-4xl mx-auto md:ml-0 md:mr-auto">
            {/* H1 fora do container animado — sempre visível para crawlers e LCP */}
            <div className="mx-auto w-fit max-w-full md:mx-0">
              <h1 className="mb-3 font-hero-display text-4xl font-bold tracking-tight sm:whitespace-nowrap sm:text-5xl md:text-7xl lg:text-8xl">
                <span className="text-text">{heroTitleLead}</span>{' '}
                <span className="text-primary">{heroTitleRest}</span>
              </h1>

              {currentTheme === 'mediterranean-dusk' && (
                <div className="mb-6 flex w-full items-center gap-3" aria-hidden="true">
                  <div className="h-px flex-1 bg-secondary/60" />
                  <span className="select-none text-base leading-none text-secondary/80">✦</span>
                  <div className="h-px flex-1 bg-secondary/60" />
                </div>
              )}
            </div>

          <div>
            <p id="artist-voice-bio" className="text-base sm:text-xl md:text-2xl text-text mb-1 font-light" data-speakable>
              {th('hero_subtitle')}
              <span id="pronunciation-faq-summary" className="sr-only">{th('pronunciation_summary')}</span>
            </p>

            <p className="text-lg md:text-xl italic text-primary/90 mb-5">
              &ldquo;{th('hero_slogan')}&rdquo;
            </p>

            <div className="mb-8">
              <div className={`inline-flex items-center gap-2 rounded-full text-sm font-medium ${
                currentTheme === 'mediterranean-dusk'
                  ? 'px-3 py-1.5 bg-surface/80 border border-border/20 text-text/80 backdrop-blur-sm shadow-sm'
                  : 'px-4 py-2 bg-primary/10 border border-primary/20 text-primary font-bold tracking-widest uppercase'
              }`}>
                <Trophy size={16} />
                <span>{th('hero_badge')}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 md:gap-4 max-w-xl mx-auto md:mx-0 mb-6 md:mb-10">
              {stats.map(stat => (
                <StatCard
                  key={stat.labelKey}
                  value={stat.value}
                  label={th(stat.labelKey)}
                  icon={stat.icon}
                  iconClass={currentTheme === 'mediterranean-dusk' ? 'text-secondary' : 'text-primary'}
                  cardClass={currentTheme === 'mediterranean-dusk' ? 'bg-surface/60 border border-border/20 rounded-xl backdrop-blur-sm' : ''}
                  valueClass={currentTheme === 'mediterranean-dusk' ? '' : 'font-display'}
                />
              ))}
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 justify-center md:justify-start mb-6">
              <a
                href={safeUrl(ARTIST.social.soundcloud.url, '/')}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-lg flex items-center gap-2 min-h-[44px] shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-shadow"
                aria-label={th('cta_soundcloud')}
              >
                <PlayCircle size={22} />
                <span>{th('cta_soundcloud')}</span>
              </a>
              <Link
                to={routes.booking}
                className="btn btn-outline btn-lg flex items-center gap-2 min-h-[44px] backdrop-blur-sm"
                aria-label={th('cta_booking')}
              >
                <Mail size={22} />
                <span>{th('cta_booking')}</span>
              </Link>
            </div>

            <p className="text-sm md:text-base text-text/60 max-w-2xl mx-auto md:mx-0 leading-relaxed">
              <Trans
                i18nKey="hero_cta_text"
                ns="home"
                t={th}
                components={[
                  <Link
                    key="music-link"
                    to={routes.music}
                    className="text-primary hover:text-primary/80 underline underline-offset-4"
                  />
                ]}
              />
            </p>
          </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 motion-safe:animate-bounce" aria-hidden="true">
          <div className="w-6 h-10 border-2 border-border/30 rounded-full flex justify-center backdrop-blur-sm">
            <div className="w-1.5 h-3 bg-text/50 rounded-full mt-2" />
          </div>
        </div>
      </section>

      {/* BIO SECTION */}
      <section className="py-20 bg-surface" id="about">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <article className="prose prose-invert prose-lg max-w-none safe-html-contrast">
              <h2 className="text-3xl font-bold mb-6 text-text font-display">{th('bio_title')}</h2>
              <div className="text-xl leading-relaxed mb-6 text-text/90">
                <p dangerouslySetInnerHTML={{ __html: sanitizeHtml(th('bio_intro')) }} />
              </div>
              <p className="text-lg leading-relaxed text-text/80 mb-6" dangerouslySetInnerHTML={{ __html: sanitizeHtml(th('bio_style')) }} />
              <p className="text-lg leading-relaxed text-text/80" dangerouslySetInnerHTML={{ __html: sanitizeHtml(th('bio_mensa')) }} />
            </article>
          </div>
        </div>
      </section>

      {/* UPCOMING EVENTS PREVIEW */}
      <section className="py-16 bg-background border-y border-border/5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-3 font-display">
              {th('shows.title')}
            </h2>

            <div className="mb-8 min-h-[350px]">
              <React.Suspense
                fallback={
                  <div className="space-y-3" aria-hidden="true">
                    <div className="h-[106px] rounded-xl bg-text/5 animate-pulse" />
                    <div className="h-[106px] rounded-xl bg-text/5 animate-pulse" />
                    <div className="h-[106px] rounded-xl bg-text/5 animate-pulse" />
                  </div>
                }
              >
                <LazyEventsList limit={3} showTitle={false} variant="compact" />
              </React.Suspense>
            </div>

            <div className="flex flex-wrap justify-center gap-4">
              <Link to={routes.events} className="btn btn-primary btn-lg flex items-center gap-2">
                <Calendar size={20} />
                <span>{th('shows.cta')}</span>
              </Link>
              {ARTIST.social.bandsintown?.url && (
                <a href={safeUrl(ARTIST.social.bandsintown.url, '/')} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-lg flex items-center gap-2" aria-label={th('shows.bandsintown_aria')}>
                  <ExternalLink size={18} />
                  <span>{t('social.bandsintown')}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES GRID */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {FEATURES_DATA.map(feature => (
              <FeatureCard key={feature.id} icon={feature.icon} title={th(feature.titleKey)} description={th(feature.descKey)} />
            ))}
          </ul>
        </div>
      </section>

      {/* FESTIVALS / SOCIAL PROOF */}
      <section className="py-20 bg-surface">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-2 font-display">
              {th('festivals.presence')}
            </h2>
            <div className="flex flex-wrap justify-center gap-3 mt-8">
              {festivalsHighlight.map(festival => (<FestivalBadge key={festival.name} name={festival.name} flag={festival.flag} />))}
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 border border-primary/30 rounded-full text-sm text-primary">
                <span>+{th('festivals.many_more')}</span>
              </span>
            </div>
            <Link to={routes.festivals} className="mt-8 inline-flex items-center gap-2 text-primary font-semibold hover:text-primary/80 transition-colors">
              {th('festivals_directory_link')}
              <ExternalLink size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* PRESS & BOOKING */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <div className="p-4 sm:p-8 bg-surface border-l-4 border-primary rounded-r-lg shadow-lg hover:bg-surface/80 transition-colors" role="group" aria-labelledby="press-card-title">
              <h3 id="press-card-title" className="text-xl font-bold mb-3 flex items-center gap-2 font-display">
                <Download size={20} className="text-primary" /> {th('press.title')}
              </h3>
              <p className="text-text/70 mb-4 text-sm">{th('press.desc')}</p>
              <a href={safeUrl(pressKitUrl, '/dj-zen-eyer-presskit.pdf')} download className="inline-flex items-center gap-2 min-h-[44px] text-primary hover:text-primary/80 font-semibold transition-colors">
                {th('press.cta')} →
              </a>
            </div>
            <div className="p-4 sm:p-8 bg-surface border-l-4 border-success rounded-r-lg shadow-lg hover:bg-surface/80 transition-colors" role="group" aria-labelledby="bookers-card-title">
              <h3 id="bookers-card-title" className="text-xl font-bold mb-3 flex items-center gap-2 font-display">
                <Calendar size={20} className="text-success" /> {th('bookers.title')}
              </h3>
              <p className="text-text/70 mb-4 text-sm">{th('bookers.desc')}</p>
              <Link to={routes.booking} className="inline-flex items-center gap-2 text-success hover:text-success/80 font-semibold transition-colors">
                {th('bookers.cta')} →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <HomeDjFaq bookingPath={routes.booking} />

      {/* AUTHORITY LINKS */}
      <section className="py-12 bg-background border-t border-border/5">
        <div className="container mx-auto px-4 text-center">
          <div>
            <p className="text-xs font-semibold text-text/75 mb-4 uppercase tracking-widest">{th('verified')}</p>
            <div className="flex flex-wrap justify-center gap-6 text-sm">
              <a href={safeUrl(`https://musicbrainz.org/artist/${ARTIST.identifiers.musicbrainz}`, '/')} target="_blank" rel="noopener noreferrer" className="text-text/65 hover:text-primary transition-colors flex items-center gap-1">{t('social.musicbrainz')} <ExternalLink size={10} /></a>
              <a href={safeUrl(`https://www.wikidata.org/wiki/${ARTIST.identifiers.wikidata}`, '/')} target="_blank" rel="noopener noreferrer" className="text-text/65 hover:text-primary transition-colors flex items-center gap-1">{t('social.wikidata')} <ExternalLink size={10} /></a>
              <a href={safeUrl(ARTIST.social.spotify.url, '/')} target="_blank" rel="noopener noreferrer" className="text-text/65 hover:text-primary transition-colors flex items-center gap-1">{t('social.spotify')} <ExternalLink size={10} /></a>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA - ZEN TRIBE */}
      <section className="py-24 relative overflow-hidden bg-surface">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary/10 via-surface/50 to-surface opacity-60" />

        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-2xl sm:text-4xl md:text-6xl font-bold mb-6 font-display">
            <Trans i18nKey="tribe.title" ns="home" t={th} components={[<span className="text-primary" />]} />
          </h2>
          <p className="text-xl text-text/70 mb-10 max-w-2xl mx-auto">
            {th('tribe.subtitle')}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to={routes.zentribe} className="btn btn-primary btn-lg min-w-[200px]">
              {t('nav.tribe')}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

// ⚡ Bolt: Wrapped with React.memo to prevent unnecessary React reconciliation loops when parent layout components (like routers) trigger render cycles.
export default React.memo(HomePage);
