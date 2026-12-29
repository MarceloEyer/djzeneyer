import React from 'react';
import { useTranslation } from 'react-i18next';
import { HeadlessSEO } from '../components/HeadlessSEO';
import { ARTIST } from '../data/artistData';
import { getCanonicalLocalizedRoute, normalizeLanguage } from '../config/routes';
import { Breadcrumb } from '../components/Breadcrumb';

const ArtistCollaborationsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const currentLang = normalizeLanguage(i18n.language);
  const pageUrl = `${ARTIST.site.baseUrl}${getCanonicalLocalizedRoute('artist-collaborations', currentLang)}`;

  return (
    <>
      <HeadlessSEO
        title={t('hub_pages.artist_collaborations.seo_title')}
        description={t('hub_pages.artist_collaborations.seo_description')}
        url={pageUrl}
      />
      <div className="min-h-screen bg-background px-4 pb-20 pt-24 text-text">
        <div className="container mx-auto max-w-5xl">
          <Breadcrumb items={[{ label: t('hub_pages.artist_collaborations.breadcrumb') }]} className="mb-10" />
          <h1 className="mb-6 font-display text-4xl font-black md:text-6xl text-primary">{t('hub_pages.artist_collaborations.h1')}</h1>
          <p className="mb-10 max-w-3xl text-lg leading-relaxed text-text/70">{t('hub_pages.artist_collaborations.intro')}</p>
          <div className="space-y-10 leading-relaxed text-text/75">
            <section><h2 className="mb-3 font-display text-2xl font-black text-text">{t('hub_pages.artist_collaborations.kaysha_title')}</h2><p>{t('hub_pages.artist_collaborations.kaysha')}</p></section>
            <section><h2 className="mb-3 font-display text-2xl font-black text-text">{t('hub_pages.artist_collaborations.community_title')}</h2><p>{t('hub_pages.artist_collaborations.community')}</p></section>
            <section><h2 className="mb-3 font-display text-2xl font-black text-text">{t('hub_pages.artist_collaborations.work_title')}</h2><p>{t('hub_pages.artist_collaborations.work')}</p></section>
            <p><a className="text-primary underline" href={getCanonicalLocalizedRoute('music', currentLang)}>{t('hub_pages.artist_collaborations.music_link')}</a></p>
          </div>
        </div>
      </div>
    </>
  );
};

export default React.memo(ArtistCollaborationsPage);
