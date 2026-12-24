import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ExternalLink, Globe, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Breadcrumb } from '../components/Breadcrumb';
import { HeadlessSEO } from '../components/HeadlessSEO';
import { getLocalizedRoute, normalizeLanguage } from '../config/routes';
import { ARTIST } from '../data/artistData';
import { safeUrl } from '../utils/sanitize';
import { getDateTimeFormatter } from '../utils/date';
import { categorizeFestivals } from '../utils/festivals';
import type { Festival } from '../types';

const HERO_VARIANTS = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const getLocalDateKey = (): string => {
  const today = new Date();
  return `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
};

const getMsUntilNextLocalDay = (): number => {
  const now = new Date();
  const nextDay = new Date(now);
  nextDay.setHours(24, 0, 0, 0);
  return Math.max(1000, nextDay.getTime() - now.getTime() + 1000);
};

interface FestivalCardProps {
  festival: Festival;
  year: string;
  opensInNewTab: string;
  about?: string;
}

const FestivalCard: React.FC<FestivalCardProps> = React.memo(({ festival, year, opensInNewTab, about }) => {
  const aboutId = about ? `festival-${festival.aboutKey}` : undefined;
  const className = 'group flex items-center gap-4 rounded-2xl border border-border/10 bg-surface/35 p-5 transition-colors';
  const content = (
    <>
      <span className="flex-shrink-0 text-4xl" role="img" aria-label={festival.country}>
        {festival.flag}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-display font-bold text-text transition-colors group-hover:text-primary">
          {festival.name}
        </p>
        <p className="flex items-center gap-1 text-sm text-text/50">
          <MapPin size={12} />
          {festival.country}
          {year && <span className="ml-1">· {year}</span>}
        </p>
        {about && (
          <p id={aboutId} className="mt-2 text-sm leading-relaxed text-text/60">
            {about}
          </p>
        )}
      </div>
    </>
  );

  // Eventos encerrados não têm site: renderiza o card sem link.
  if (!festival.url) {
    return <div className={className}>{content}</div>;
  }

  return (
    <a
      href={safeUrl(festival.url, '/')}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${festival.name} (${opensInNewTab})`}
      aria-describedby={aboutId}
      className={`${className} hover:border-primary/35`}
    >
      {content}
      <ExternalLink size={16} className="flex-shrink-0 text-text/30 transition-colors group-hover:text-primary" />
    </a>
  );
});

const ZoukFestivalsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const currentLang = normalizeLanguage(i18n.language);
  const prefersReducedMotion = useReducedMotion();
  const pageUrl = `${ARTIST.site.baseUrl}${getLocalizedRoute('zouk-festivals', currentLang)}`;
  const [todayKey, setTodayKey] = useState(getLocalDateKey);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    const scheduleNextDayRefresh = () => {
      timeoutId = setTimeout(() => {
        setTodayKey(getLocalDateKey());
        scheduleNextDayRefresh();
      }, getMsUntilNextLocalDay());
    };

    scheduleNextDayRefresh();
    return () => clearTimeout(timeoutId);
  }, []);

  const { upcoming, past } = useMemo(() => {
    const [year, month, day] = todayKey.split('-').map(Number);
    const today = new Date(year, month - 1, day);
    return categorizeFestivals(ARTIST.festivals, today);
  }, [todayKey]);

  const formatYear = useCallback((date: string | undefined): string => {
    if (!date) return '';
    try {
      return getDateTimeFormatter(i18n.language, { year: 'numeric' }).format(new Date(date));
    } catch {
      return '';
    }
  }, [i18n.language]);

  const opensInNewTab = t('common.opens_in_new_tab');

  return (
    <>
      <HeadlessSEO
        title={t('hub_pages.zouk_festivals.seo_title')}
        description={t('hub_pages.zouk_festivals.seo_description')}
        url={pageUrl}
      />
      <div className="min-h-screen bg-background px-4 pb-20 pt-24 text-text">
        <div className="container mx-auto max-w-5xl">
          <Breadcrumb items={[{ label: t('hub_pages.zouk_festivals.breadcrumb') }]} className="mb-10" />

          <motion.header
            variants={HERO_VARIANTS}
            initial={prefersReducedMotion ? false : 'hidden'}
            animate={prefersReducedMotion ? undefined : 'visible'}
            className="mb-14"
          >
            <div className="badge-mediterranean mb-4">
              <Globe size={14} />
              {t('hub_pages.zouk_festivals.breadcrumb')}
            </div>
            <h1 className="mb-4 font-display text-4xl font-black md:text-6xl">
              {t('hub_pages.zouk_festivals.h1')}
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-text/65">
              {t('hub_pages.zouk_festivals.intro')}
            </p>
          </motion.header>

          {upcoming.length > 0 && (
            <section className="mb-12" aria-labelledby="upcoming-festivals">
              <h2 id="upcoming-festivals" className="mb-5 font-display text-2xl font-black text-text">
                {t('upcoming_events')}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {upcoming.map((festival) => (
                  <FestivalCard
                    key={festival.name}
                    festival={festival}
                    year={formatYear(festival.date)}
                    opensInNewTab={opensInNewTab}
                    about={festival.aboutKey ? t(`hub_pages.zouk_festivals.about.${festival.aboutKey}`) : undefined}
                  />
                ))}
              </div>
            </section>
          )}

          <section className="mb-12" aria-labelledby="festival-formats">
            <h2 id="festival-formats" className="mb-5 font-display text-2xl font-black text-text">
              {t('hub_pages.zouk_festivals.guide_title')}
            </h2>
            <div className="max-w-2xl space-y-3 leading-relaxed text-text/65">
              <p>{t('hub_pages.zouk_festivals.guide_congress')}</p>
              <p>{t('hub_pages.zouk_festivals.guide_marathon')}</p>
              <p>{t('hub_pages.zouk_festivals.guide_festival')}</p>
            </div>
          </section>

          <section aria-labelledby="past-festivals">
            <h2 id="past-festivals" className="mb-5 font-display text-2xl font-black text-text">
              {t('hub_pages.zouk_festivals.past_editions')}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {past.map((festival) => (
                <FestivalCard
                  key={festival.name}
                  festival={festival}
                  year={formatYear(festival.date)}
                  opensInNewTab={opensInNewTab}
                  about={festival.aboutKey ? t(`hub_pages.zouk_festivals.about.${festival.aboutKey}`) : undefined}
                />
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
};

export default React.memo(ZoukFestivalsPage);
