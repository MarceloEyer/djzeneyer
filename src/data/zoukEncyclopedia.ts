export type EncyclopediaCategory = 'fundamentals' | 'history' | 'styles' | 'music' | 'eventFormats' | 'culture';

type EncyclopediaLocale = typeof import('../locales/en/encyclopedia.json');
export type EncyclopediaTermKey = keyof EncyclopediaLocale['terms'];

export interface EncyclopediaTerm {
  key: EncyclopediaTermKey;
  category: EncyclopediaCategory;
  relatedTerms?: EncyclopediaTermKey[];
  /** ISO date of the last editorial revision; shown on the page and sent as dateModified. */
  updated?: string;
  sources?: Array<{
    labelKey: keyof EncyclopediaLocale['sources'];
    url: string;
  }>;
}

export const ZOUK_ENCYCLOPEDIA: EncyclopediaTerm[] = [
  {
    key: 'brazilianZouk',
    updated: '2026-12-24',
    category: 'fundamentals',
    relatedTerms: ['lambada', 'lambazouk', 'zoukMusic'],
    sources: [
      { labelKey: 'bzdc_history', url: 'https://www.brazilianzoukcouncil.com/educational/history/origin-bzdc' },
      { labelKey: 'wikipedia_brazilian_zouk', url: 'https://en.wikipedia.org/wiki/Brazilian_zouk' },
      { labelKey: 'brazilian_zouk_council', url: 'https://www.brazilianzoukcouncil.com/' },
      { labelKey: 'zoukology', url: 'https://www.zoukology.com/' },
    ],
  },
  {
    key: 'lambada',
    updated: '2026-12-24',
    category: 'fundamentals',
    relatedTerms: ['brazilianZouk', 'lambazouk'],
    sources: [
      { labelKey: 'wikipedia_lambada_dance', url: 'https://en.wikipedia.org/wiki/Lambada_(dance)' },
      { labelKey: 'bzdc_history', url: 'https://www.brazilianzoukcouncil.com/educational/history/origin-bzdc' },
    ],
  },
  {
    key: 'lambazouk',
    category: 'fundamentals',
    relatedTerms: ['lambada', 'brazilianZouk'],
    sources: [
      { labelKey: 'wikipedia_brazilian_zouk', url: 'https://en.wikipedia.org/wiki/Brazilian_zouk' },
      { labelKey: 'zoukology', url: 'https://www.zoukology.com/' },
    ],
  },
  {
    key: 'caribbeanVsBrazilianZouk',
    category: 'fundamentals',
    relatedTerms: ['zoukMusic', 'brazilianZouk', 'lambada'],
  },
  {
    key: 'brazilianZoukVsLambada',
    category: 'fundamentals',
    relatedTerms: ['brazilianZouk', 'lambada', 'lambazouk', 'historyOfZouk'],
  },
  {
    key: 'brazilianZoukVsKizomba',
    updated: '2026-12-24',
    category: 'fundamentals',
    relatedTerms: ['brazilianZouk', 'zoukMusic', 'kizombaInfluence'],
    sources: [
      { labelKey: 'wikipedia_kizomba', url: 'https://en.wikipedia.org/wiki/Kizomba' },
      { labelKey: 'wikipedia_zouk', url: 'https://en.wikipedia.org/wiki/Zouk' },
      { labelKey: 'bzdc_history', url: 'https://www.brazilianzoukcouncil.com/educational/history/origin-bzdc' },
    ],
  },
  {
    key: 'howToDanceBrazilianZouk',
    category: 'fundamentals',
    relatedTerms: ['brazilianZouk', 'bodyWave', 'connection', 'leading', 'following'],
  },
  {
    key: 'cabecada',
    category: 'fundamentals',
    relatedTerms: ['bodyWave', 'connection', 'leading', 'following'],
  },
  {
    key: 'cambre',
    category: 'fundamentals',
    relatedTerms: ['boneca', 'bodyWave', 'connection'],
  },
  {
    key: 'boneca',
    category: 'fundamentals',
    relatedTerms: ['cambre', 'chicote', 'connection'],
  },
  {
    key: 'chicote',
    category: 'fundamentals',
    relatedTerms: ['boneca', 'cabecada', 'connection'],
  },
  {
    key: 'bodyWave',
    category: 'fundamentals',
    relatedTerms: ['cabecada', 'flow', 'elasticity'],
  },
  {
    key: 'connection',
    category: 'fundamentals',
    relatedTerms: ['leading', 'following', 'elasticity'],
  },
  {
    key: 'leading',
    category: 'fundamentals',
    relatedTerms: ['following', 'connection', 'socialDanceEtiquette'],
  },
  {
    key: 'following',
    category: 'fundamentals',
    relatedTerms: ['leading', 'connection', 'socialDanceEtiquette'],
  },
  {
    key: 'zoukMusic',
    category: 'music',
    relatedTerms: ['brazilianZouk', 'zoukRemix', 'cremosidade', 'brazilianZoukDj'],
  },
  {
    key: 'brazilianZoukSongs',
    category: 'music',
    relatedTerms: ['zoukMusic', 'zoukRemix', 'brazilianZoukDj', 'zoukPlaylists'],
  },
  {
    key: 'brazilianZoukDj',
    category: 'music',
    relatedTerms: ['zoukMusic', 'musicality', 'zoukDjSet', 'zoukRemix'],
  },
  {
    key: 'zoukDjSet',
    category: 'music',
    relatedTerms: ['brazilianZoukDj', 'musicality', 'cremosidade', 'zoukSocialDance'],
  },
  {
    key: 'zoukBpm',
    category: 'music',
    relatedTerms: ['zoukMusic', 'musicality', 'zoukDjSet'],
  },
  {
    key: 'zoukRemix',
    category: 'music',
    relatedTerms: ['zoukMusic', 'cremosidade'],
  },
  {
    key: 'musicality',
    category: 'music',
    relatedTerms: ['zoukMusic', 'cremosidade', 'brazilianZouk', 'zoukBpm'],
    sources: [
      { labelKey: 'brazilian_zouk_council', url: 'https://www.brazilianzoukcouncil.com/' },
      { labelKey: 'zoukology', url: 'https://www.zoukology.com/' },
    ],
  },
  {
    key: 'elasticity',
    category: 'culture',
    relatedTerms: ['connection', 'bodyWave', 'flow'],
  },
  {
    key: 'flow',
    category: 'culture',
    relatedTerms: ['cremosidade', 'musicality', 'elasticity'],
  },
  {
    key: 'cremosidade',
    updated: '2026-12-24',
    category: 'culture',
    relatedTerms: ['musicality', 'zoukMusic', 'zoukRemix', 'flow'],
  },
  {
    key: 'socialDanceEtiquette',
    category: 'culture',
    relatedTerms: ['socialDance', 'connection', 'leading', 'following'],
  },
  {
    key: 'zoukCongress',
    category: 'eventFormats',
    relatedTerms: ['zoukFestival', 'zoukMarathon', 'workshop'],
  },
  {
    key: 'brazilianZoukCongress',
    category: 'eventFormats',
    relatedTerms: ['zoukCongress', 'zoukFestival', 'workshop'],
  },
  {
    key: 'zoukFestival',
    category: 'eventFormats',
    relatedTerms: ['zoukCongress', 'zoukMarathon', 'socialDance'],
  },
  {
    key: 'zoukMarathon',
    category: 'eventFormats',
    relatedTerms: ['zoukFestival', 'socialDance', 'zoukWeekender'],
  },
  {
    key: 'zoukWeekender',
    category: 'eventFormats',
    relatedTerms: ['zoukCongress', 'zoukMarathon', 'workshop'],
  },
  {
    key: 'workshop',
    category: 'eventFormats',
    relatedTerms: ['zoukCongress', 'socialDance'],
  },
  {
    key: 'socialDance',
    category: 'eventFormats',
    relatedTerms: ['zoukMusic', 'musicality', 'zoukFestival', 'zoukDjSet'],
  },
  {
    key: 'jackAndJill',
    category: 'eventFormats',
    relatedTerms: ['zoukCongress', 'socialDance', 'musicality'],
  },
  {
    key: 'zoukSocialDance',
    category: 'eventFormats',
    relatedTerms: ['socialDance', 'brazilianZoukDj', 'zoukMusic'],
  },
  {
    key: 'bookingZoukDj',
    category: 'eventFormats',
    relatedTerms: ['brazilianZoukDj', 'zoukCongress', 'zoukFestival', 'zoukDjSet'],
  },
  {
    key: 'zoukAuthority',
    category: 'culture',
    relatedTerms: ['brazilianZouk', 'brazilianZoukDj', 'zoukCongress'],
  },
  {
    key: 'historyOfZouk',
    updated: '2026-12-24',
    category: 'history',
    relatedTerms: ['lambada', 'lambazouk', 'brazilianZouk'],
    sources: [
      { labelKey: 'wikipedia_history', url: 'https://en.wikipedia.org/wiki/Brazilian_zouk#History' }
    ]
  },
  {
    key: 'zoukOrigin',
    category: 'history',
    relatedTerms: ['brazilianZouk', 'lambada'],
  },
  {
    key: 'zoukPioneers',
    category: 'history',
    relatedTerms: ['historyOfZouk', 'traditionalZouk'],
  },
  {
    key: 'traditionalZouk',
    category: 'styles',
    relatedTerms: ['historyOfZouk', 'zoukPioneers'],
  },
  {
    key: 'neozouk',
    category: 'styles',
    relatedTerms: ['traditionalZouk', 'brazilianZouk'],
  },
  {
    key: 'soulZouk',
    category: 'styles',
    relatedTerms: ['traditionalZouk', 'musicality'],
  },
  {
    key: 'rioStyle',
    category: 'styles',
    relatedTerms: ['traditionalZouk', 'brazilianZouk'],
  },
  {
    key: 'rnbZouk',
    category: 'music',
    relatedTerms: ['zoukMusic', 'musicality'],
  },
  {
    key: 'popZouk',
    category: 'music',
    relatedTerms: ['zoukMusic', 'zoukRemix'],
  },
  {
    key: 'kizombaInfluence',
    category: 'music',
    relatedTerms: ['zoukMusic', 'caribbeanVsBrazilianZouk'],
  },
  {
    key: 'zoukProducers',
    category: 'music',
    relatedTerms: ['brazilianZoukDj', 'zoukRemix'],
  },
  {
    key: 'zoukPlaylists',
    category: 'music',
    relatedTerms: ['zoukMusic', 'brazilianZoukDj'],
  },
  {
    key: 'zoukFlow',
    category: 'styles',
    relatedTerms: ['neozouk', 'brazilianZouk'],
  },
  {
    key: 'mzouk',
    category: 'styles',
    relatedTerms: ['traditionalZouk', 'brazilianZouk'],
  },
  {
    key: 'urbanZouk',
    category: 'styles',
    relatedTerms: ['rnbZouk', 'brazilianZouk'],
  },
  {
    key: 'modernZouk',
    category: 'styles',
    relatedTerms: ['neozouk', 'brazilianZouk'],
  },
  {
    key: 'zoukLove',
    category: 'music',
    relatedTerms: ['caribbeanVsBrazilianZouk', 'zoukMusic'],
  }
];


export const toEncyclopediaTermSlug = (key: string): string =>
  key.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

const TERM_BY_SLUG = new Map(ZOUK_ENCYCLOPEDIA.map((term) => [toEncyclopediaTermSlug(term.key), term]));

export const findEncyclopediaTermBySlug = (slug?: string): EncyclopediaTerm | undefined =>
  slug ? TERM_BY_SLUG.get(slug.toLowerCase()) : undefined;
