// src/pages/ReleaseDetailPage.tsx
import React, { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { ArrowLeft, ExternalLink, Music2, Calendar, Clock, Mic2, Info, ListMusic } from 'lucide-react';
import { HeadlessSEO } from '../components/HeadlessSEO';
import { Breadcrumb } from '../components/Breadcrumb';
import { ARTIST } from '../data/artistData';
import { DISCOGRAPHY } from '../data/artist.discography';
import { getLocalizedRoute, normalizeLanguage } from '../config/routes';
import { getDateTimeFormatter } from '../utils/date';
import NotFoundPage from './NotFoundPage';

// ─── Helpers ─────────────────────────────────────────────────────────────────

const formatDuration = (iso: string): string => {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return iso;
  const h = m[1] ? `${m[1]}:` : '';
  const min = (m[2] ?? '0').padStart(h ? 2 : 1, '0');
  const sec = (m[3] ?? '0').padStart(2, '0');
  return `${h}${min}:${sec}`;
};

const getSpotifyEmbedUrl = (url?: string): string | null => {
  if (!url) return null;
  const m = url.match(/open\.spotify\.com\/(track|album|playlist)\/([A-Za-z0-9]+)/);
  if (!m) return null;
  return `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=oembed`;
};

const getAppleMusicEmbedUrl = (url?: string): string | null => {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== 'music.apple.com') return null;
    return `https://embed.music.apple.com${parsed.pathname}${parsed.search}`;
  } catch {
    return null;
  }
};

// ─── Platform config ─────────────────────────────────────────────────────────

const getMusicBrainzReleaseId = (url?: string): string | null => {
  if (!url) return null;
  const match = url.match(/musicbrainz\.org\/release\/([0-9a-f-]+)/i);
  return match?.[1] ?? null;
};

const getReleaseLanguageCode = (language: string | undefined, fallbackLang: 'en' | 'pt'): string => {
  if (!language) return fallbackLang === 'pt' ? 'pt-BR' : 'en';

  const normalized = language.trim().toLowerCase();
  const languageCodes: Record<string, string> = {
    english: 'en',
    portuguese: 'pt-BR',
    spanish: 'es',
  };

  return languageCodes[normalized] ?? language;
};

const PLATFORMS = [
  { key: 'spotifyUrl', label: 'Spotify', color: '#1DB954' },
  { key: 'appleMusicUrl', label: 'Apple Music', color: '#FA243C' },
  { key: 'youtubeMusicUrl', label: 'YouTube Music', color: '#FF0000' },
  { key: 'youtubeUrl', label: 'YouTube', color: '#FF0000' },
  { key: 'soundcloudUrl', label: 'SoundCloud', color: '#FF5500' },
  { key: 'deezerUrl', label: 'Deezer', color: '#A238FF' },
  { key: 'tidalUrl', label: 'Tidal', color: '#00FFFF' },
  { key: 'amazonMusicUrl', label: 'Amazon Music', color: '#00A8E0' },
  { key: 'musicBrainzUrl', label: 'MusicBrainz', color: '#BA478F' },
] as const;

// ─── Framer Motion ───────────────────────────────────────────────────────────

const HERO_VARIANTS = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 10 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08 + 0.2 } }),
};

const EMBED_VARIANTS = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { delay: 0.3, duration: 0.5 } },
};

// ─── Component ───────────────────────────────────────────────────────────────

const ReleaseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t, i18n } = useTranslation();
  const lang = normalizeLanguage(i18n.language);

  const release = useMemo(
    () => DISCOGRAPHY.find((r) => r.id === id || r.newsSlugs?.en === id || r.newsSlugs?.pt === id),
    [id],
  );

  const pageUrl = `${ARTIST.site.baseUrl}${getLocalizedRoute('release-detail', lang).replace(':id', id ?? '')}`;
  const musicHubRoute = getLocalizedRoute('music', lang);

  const embedUrl = useMemo(() => {
    if (!release) return null;
    return getSpotifyEmbedUrl(release.spotifyUrl) ?? getAppleMusicEmbedUrl(release.appleMusicUrl);
  }, [release]);

  const isAppleMusicEmbed = useMemo(() => {
    if (!release || !embedUrl) return false;
    return !getSpotifyEmbedUrl(release.spotifyUrl) && !!getAppleMusicEmbedUrl(release.appleMusicUrl);
  }, [release, embedUrl]);

  const releaseDescription = useMemo(() => {
    if (!release) return '';
    return release.localizedDescription?.[lang] || release.description || '';
  }, [release, lang]);

  const musicBrainzReleaseId = useMemo(
    () => getMusicBrainzReleaseId(release?.musicBrainzUrl),
    [release],
  );

  const schema = useMemo(() => {
    if (!release) return null;

    const releaseType = release.type === 'album' || release.type === 'ep'
      ? 'MusicAlbum'
      : 'MusicRecording';

    const streamingLinks = PLATFORMS
      .map((p) => release[p.key as keyof typeof release])
      .filter((v): v is string => typeof v === 'string');
    const identifiers = [
      release.barcode ? { '@type': 'PropertyValue', propertyID: 'UPC', value: release.barcode } : null,
      release.catalogNumber ? { '@type': 'PropertyValue', propertyID: 'Catalog number', value: release.catalogNumber } : null,
    ].filter(Boolean);
    const releaseLanguageCode = getReleaseLanguageCode(release.language, lang);

    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': releaseType,
          '@id': `${pageUrl}#release`,
          name: release.name,
          url: pageUrl,
          ...(release.releaseDate ? { datePublished: release.releaseDate } : {}),
          ...(release.releaseYear && !release.releaseDate ? { datePublished: release.releaseYear } : {}),
          image: release.image,
          ...(releaseDescription ? { description: releaseDescription } : {}),
          inLanguage: releaseLanguageCode,
          byArtist: { '@id': `${ARTIST.site.baseUrl}/#musicgroup` },
          ...(release.originalSong?.artistName ? {
            performer: {
              '@type': 'Person',
              name: release.originalSong.artistName,
              ...(release.originalSong.artistSameAs?.length ? { sameAs: release.originalSong.artistSameAs } : {}),
            },
            composer: {
              '@type': 'Person',
              name: release.originalSong.artistName,
              ...(release.originalSong.artistSameAs?.length ? { sameAs: release.originalSong.artistSameAs } : {}),
            },
          } : {}),
          ...(release.contributor ? { contributor: release.contributor } : {}),
          ...(release.labelName ? { recordLabel: release.labelName } : {}),
          ...(identifiers.length > 0 ? { identifier: identifiers } : {}),
          ...(streamingLinks.length > 0 ? { sameAs: streamingLinks } : {}),
          ...(release.tracks.length > 0 ? {
            track: release.tracks.map((tr) => ({
              '@type': 'MusicRecording',
              name: tr.name,
              ...(tr.duration ? { duration: tr.duration } : {}),
              ...(tr.isrcCode ? { isrcCode: tr.isrcCode } : {}),
              ...(tr.spotifyUrl ? { sameAs: tr.spotifyUrl } : {}),
            })),
          } : {}),
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${pageUrl}#breadcrumb`,
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: ARTIST.site.baseUrl },
            { '@type': 'ListItem', position: 2, name: t('music.pageTitle'), item: `${ARTIST.site.baseUrl}${musicHubRoute}` },
            { '@type': 'ListItem', position: 3, name: release.name, item: pageUrl },
          ],
        },
        {
          '@type': 'WebPage',
          '@id': `${pageUrl}#webpage`,
          url: pageUrl,
          name: release.name,
          ...(releaseDescription ? { description: releaseDescription } : {}),
          inLanguage: lang === 'pt' ? 'pt-BR' : 'en',
          isPartOf: { '@id': `${ARTIST.site.baseUrl}/#website` },
          about: { '@id': `${pageUrl}#release` },
          primaryImageOfPage: release.image,
        },
      ],
    };
  }, [release, pageUrl, musicHubRoute, t, releaseDescription, lang]);

  const contributorList = useMemo(() => {
    if (!release?.contributor) return [];
    const arr = Array.isArray(release.contributor) ? release.contributor : [release.contributor];
    return arr as Record<string, unknown>[];
  }, [release]);

  if (!release) return <NotFoundPage />;

  const displayPlatforms = PLATFORMS.filter((p) => !!release[p.key as keyof typeof release]);
  const releaseTypeLabel = t(`music.release_type.${release.type}`);
  const dateDisplay = release.releaseDate
    ? getDateTimeFormatter(lang === 'pt' ? 'pt-BR' : 'en', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(release.releaseDate))
    : release.releaseYear ?? '';
  const releaseYearDisplay = release.releaseDate ? new Date(release.releaseDate).getUTCFullYear().toString() : release.releaseYear;
  const firstTrack = release.tracks[0];
  const artistCredit = release.artistCredit || t('common.artist_name');
  const metadataRows = [
    { label: t('music.release_detail.type_label'), value: releaseTypeLabel },
    { label: t('music.release_detail.title_version_label'), value: release.titleVersion },
    { label: t('music.release_detail.date_label'), value: dateDisplay },
    { label: t('music.release_detail.duration_label'), value: firstTrack?.duration ? formatDuration(firstTrack.duration) : '' },
    { label: t('music.release_detail.country_label'), value: release.releaseCountry },
    { label: t('music.release_detail.language_label'), value: release.language },
    { label: t('music.release_detail.status_label'), value: release.releaseStatus },
    { label: t('music.release_detail.label_label'), value: release.labelName },
    { label: t('music.release_detail.distributor_label'), value: release.distributor },
    { label: t('music.release_detail.upc_label'), value: release.barcode },
    { label: t('music.release_detail.catalog_number_label'), value: release.catalogNumber },
    { label: t('music.release_detail.isrc_label'), value: firstTrack?.isrcCode },
    { label: t('music.release_detail.phonographic_copyright_label'), value: release.phonographicCopyright },
    { label: t('music.release_detail.copyright_label'), value: release.copyright },
    { label: t('music.release_detail.musicbrainz_id_label'), value: musicBrainzReleaseId },
  ].filter((row) => row.value);

  return (
    <>
      <HeadlessSEO
        title={`${release.name} — Zen Eyer`}
        description={releaseDescription || t('music.release_seo_desc_fallback', { name: release.name, type: releaseTypeLabel })}
        image={release.image}
        imageAlt={`${release.name} cover art`}
        imageWidth={1200}
        imageHeight={1200}
        type="music.song"
        url={pageUrl}
        schema={schema}
        noindex={false}
      />

      <main className="min-h-screen bg-background text-foreground">
        <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12">

          {/* Back */}
          <Link
            to={musicHubRoute}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6"
          >
            <ArrowLeft size={16} />
            {t('music.release_detail.back')}
          </Link>

          <Breadcrumb
            items={[
              { label: t('music.pageTitle'), to: musicHubRoute },
              { label: release.name },
            ]}
          />

          {/* Hero */}
          <motion.div
            variants={HERO_VARIANTS}
            initial="hidden"
            animate="visible"
            className="mt-6 flex flex-col sm:flex-row gap-6 items-start"
          >
            <img
              src={release.image}
              alt={`${release.name} cover`}
              width="192"
              height="192"
              className="w-40 h-40 sm:w-48 sm:h-48 rounded-xl object-cover shadow-lg flex-shrink-0 bg-text/5"
              fetchPriority="high"
              decoding="async"
            />
            <div className="flex-1 min-w-0">
              <span className="text-xs uppercase tracking-widest text-primary font-bold">
                {releaseTypeLabel}
              </span>
              <h1 className="mt-1 text-2xl sm:text-3xl font-bold leading-tight">{release.name}</h1>

              {/* Original song badge */}
              {release.originalSong && (
                <p className="mt-2 text-sm text-muted-foreground flex items-center gap-1.5">
                  <Mic2 size={13} className="flex-shrink-0" />
                  {t('music.release_detail.cover_of')}{' '}
                  <span className="font-medium text-foreground">
                    &ldquo;{release.originalSong.name}&rdquo;
                  </span>{' '}
                  {t('music.release_detail.by')}{' '}
                  <span className="font-medium text-foreground">
                    {release.originalSong.artistName}
                  </span>
                </p>
              )}

              <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
                {dateDisplay && (
                  <span className="flex items-center gap-1">
                    <Calendar size={14} />
                    {dateDisplay}
                  </span>
                )}
                {firstTrack?.duration && (
                  <span className="flex items-center gap-1">
                    <Clock size={14} />
                    {formatDuration(firstTrack.duration)}
                  </span>
                )}
              </div>

              {releaseDescription && (
                <p className="mt-4 text-sm text-muted-foreground leading-relaxed" data-speakable>
                  {releaseDescription}
                </p>
              )}
            </div>
          </motion.div>

          {metadataRows.length > 0 && (
            <section className="mt-8 rounded-2xl border border-border/10 bg-surface/35 p-4">
              <h2 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                <Info size={14} />
                {t('music.release_detail.facts_title')}
              </h2>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                {metadataRows.map((row) => (
                  <div key={row.label}>
                    <dt className="text-muted-foreground">{row.label}</dt>
                    <dd className="mt-1 break-words text-foreground">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {/* Embed player */}
          {embedUrl && (
            <motion.div
              variants={EMBED_VARIANTS}
              initial="hidden"
              animate="visible"
              className="mt-8"
            >
              <iframe
                src={embedUrl}
                width="100%"
                height={isAppleMusicEmbed ? 175 : 152}
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                className="rounded-xl border border-border/5"
                title={t('music.release_detail.embed_title', { name: release.name })}
              />
            </motion.div>
          )}

          {/* Streaming links */}
          {displayPlatforms.length > 0 && (
            <section className="mt-8">
              <h2 className="text-xs uppercase tracking-widest text-muted-foreground mb-3">
                {t('music.release_detail.listen_on')}
              </h2>
              <div className="flex flex-wrap gap-3">
                {displayPlatforms.map((p, i) => (
                  <motion.a
                    key={p.key}
                    href={release[p.key as keyof typeof release] as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    variants={ITEM_VARIANTS}
                    initial="hidden"
                    animate="visible"
                    custom={i}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border/10 text-sm font-medium hover:border-border/30 hover:bg-text/5 transition-colors"
                  >
                    <Music2 size={14} style={{ color: p.color }} />
                    {p.label}
                    <ExternalLink size={12} className="text-muted-foreground" />
                  </motion.a>
                ))}
              </div>
            </section>
          )}

          {/* Tracks (only for multi-track releases) */}
          {release.tracks.length > 1 && (
            <section className="mt-10">
              <h2 className="text-xs uppercase tracking-widest text-muted-foreground mb-3">
                {t('music.release_detail.tracks')}
              </h2>
              <ol className="space-y-2">
                {release.tracks.map((tr, i) => (
                  <motion.li
                    key={tr.name}
                    variants={ITEM_VARIANTS}
                    initial="hidden"
                    animate="visible"
                    custom={i}
                    className="flex items-center gap-4 p-3 rounded-lg border border-border/5 hover:border-border/10 transition-colors"
                  >
                    <span className="text-xs text-muted-foreground w-5 text-right flex-shrink-0">
                      {i + 1}
                    </span>
                    <span className="flex-1 text-sm">{tr.name}</span>
                    {tr.duration && (
                      <span className="text-xs text-muted-foreground flex-shrink-0">
                        {formatDuration(tr.duration)}
                      </span>
                    )}
                  </motion.li>
                ))}
              </ol>
            </section>
          )}

          {/* Credits */}
          {(release.originalSong || contributorList.length > 0) && (
            <section className="mt-10">
              <h2 className="text-xs uppercase tracking-widest text-muted-foreground mb-3">
                {t('music.release_detail.credits')}
              </h2>
              <dl className="space-y-2 text-sm">
                {release.originalSong && (
                  <div className="flex gap-3">
                    <dt className="text-muted-foreground min-w-28">
                      {t('music.release_detail.original_artist')}
                    </dt>
                    <dd>
                      {release.originalSong.artistName}
                      {' — '}
                      &ldquo;{release.originalSong.name}&rdquo;
                    </dd>
                  </div>
                )}
                {contributorList.map((c, i) => (
                  <div key={i} className="flex gap-3">
                    <dt className="text-muted-foreground min-w-28">
                      {String(c.roleName ?? t('music.release_detail.collaborator'))}
                    </dt>
                    <dd>{String(c.name ?? 'Zen Eyer')}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <section className="mt-10">
            <h2 className="mb-3 flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
              <ListMusic size={14} />
              {t('music.release_detail.musicbrainz_ready_title')}
            </h2>
            <div className="rounded-2xl border border-border/10 bg-surface/30 p-4">
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">{t('music.release_detail.recording_title_label')}</dt>
                  <dd className="mt-1 text-foreground">{firstTrack?.name || release.name}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">{t('music.release_detail.artist_credit_label')}</dt>
                  <dd className="mt-1 text-foreground">{artistCredit}</dd>
                </div>
                {releaseYearDisplay && (
                  <div>
                    <dt className="text-muted-foreground">{t('music.release_detail.year_label')}</dt>
                    <dd className="mt-1 text-foreground">{releaseYearDisplay}</dd>
                  </div>
                )}
                {release.genre && (
                  <div>
                    <dt className="text-muted-foreground">{t('music.release_detail.genre_label')}</dt>
                    <dd className="mt-1 text-foreground">{release.genre.join(', ')}</dd>
                  </div>
                )}
              </dl>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                {t('music.release_detail.musicbrainz_ready_note')}
              </p>
            </div>
          </section>

        </div>
      </main>
    </>
  );
};

export default ReleaseDetailPage;
