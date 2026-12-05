import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');
const outputDir = path.join(root, 'public', 'assets', 'press');

const img = (relativePath) => pathToFileURL(path.join(root, 'public', relativePath)).href;

const assets = {
  hero: img('images/artist/dj-zen-eyer-performing-live.jpg'),
  deck: img('images/artist/dj-zen-eyer-smiling-at-deck.jpg'),
  trophy: img('images/artist/dj-zen-eyer-world-champion-celebration.jpg'),
  portrait: img('images/artist/dj-zen-eyer-official-hero.jpg'),
  club: img('images/artist/dj-zen-eyer-club-performance.jpg'),
};

const shared = {
  website: 'djzeneyer.com',
  bookingEmail: 'booking@djzeneyer.com',
  whatsapp: '+55 21 98741-3091',
  instagram: '@djzeneyer',
  spotify: 'open.spotify.com/artist/68SHKGndTlq3USQ2LZmyLw',
  appleMusic: 'music.apple.com/us/artist/1439280950',
  youtube: 'youtube.com/@djzeneyer',
  photos: 'photos.djzeneyer.com',
  countries: [
    ['BR', 'Brazil'],
    ['PT', 'Portugal'],
    ['ES', 'Spain'],
    ['NL', 'Netherlands'],
    ['CZ', 'Czech Republic'],
    ['CH', 'Switzerland'],
    ['PL', 'Poland'],
    ['SI', 'Slovenia'],
    ['HR', 'Croatia'],
    ['IT', 'Italy'],
    ['DE', 'Germany'],
    ['US', 'United States'],
    ['JP', 'Japan'],
    ['AU', 'Australia'],
    ['AR', 'Argentina'],
  ],
};

const documents = {
  en: {
    lang: 'en',
    title: 'DJ Zen Eyer Press Kit',
    outputPdf: 'dj-zen-eyer-presskit-en.pdf',
    outputMd: 'dj-zen-eyer-presskit-en.md',
    eyebrow: 'Official artist EPK',
    heroTitle: 'DJ Zen Eyer',
    heroLead:
      'Brazilian Zouk DJ and music producer for festivals, congresses and dance marathons that need a musical journey built for dancers.',
    heroMeta: 'Rio de Janeiro / Niteroi, Brazil - available worldwide',
    stats: [
      ['2', 'awards at the 2022 International Zouk DJ Championship'],
      ['15+', 'countries played'],
      ['4', 'continents'],
      ['2015', 'active as Zen Eyer since'],
    ],
    page2Title: 'Why Book Zen Eyer',
    bookingValue:
      'Zen Eyer is a dance-floor-first Brazilian Zouk DJ. His sets are built around long transitions, emotional continuity and precise floor reading, with Cremosidade frequently associated with his public artist materials: smooth, immersive and never rushed.',
    promoterFitTitle: 'Fit for festivals and marathons',
    promoterFit: [
      'Experienced with international Brazilian Zouk rooms, late-night socials and long-form dance floors.',
      'Musical identity focused on connection, smoothness and continuity instead of abrupt drops.',
      'Portable setup and professional communication for international bookings.',
      'Works well for headline socials, themed nights, congress parties and marathon rooms.',
    ],
    achievementsTitle: 'Credibility',
    achievements: [
      'Winner of Best DJ Performance at the 2022 International Zouk DJ Championship.',
      'Winner of Best Remix at the 2022 International Zouk DJ Championship.',
      'Brazilian Zouk DJ and music producer born in Rio de Janeiro and based in Niteroi, Rio de Janeiro, Brazil.',
      'Member of Mensa International.',
    ],
    festivalsTitle: 'Selected International Footprint',
    festivals: [
      'Rio Zouk Congress - Brazil',
      'IZC Brazil - Brazil',
      'Prague Zouk Congress - Czech Republic',
      'Dutch Zouk - Netherlands',
      'One Zouk Congress - Australia',
      'Zurich Zouk Congress - Switzerland',
      'Lisbon Zouk Marathon - Portugal',
      'LA Zouk Marathon - United States',
      'Polish Zouk Festival / Katowice - Poland',
    ],
    musicTitle: 'Music and Media',
    musicCopy:
      'Official music profiles, remixes and releases are available on the main streaming platforms. For booking decisions, the strongest assets are the artist profile, selected tracks, live performance context and recent festival references.',
    linksTitle: 'Useful Links',
    contactTitle: 'Booking Contact',
    contactCopy:
      'For festival, congress and marathon bookings, send the event city, country, dates, format, expected audience and preferred set times.',
    creditTitle: 'Suggested Credit',
    credit: 'DJ Zen Eyer (Marcelo Eyer Fernandes), Brazilian Zouk DJ and music producer.',
    footer: 'Press Kit - May 2026',
  },
  pt: {
    lang: 'pt-BR',
    title: 'Press Kit DJ Zen Eyer',
    outputPdf: 'dj-zen-eyer-presskit-pt.pdf',
    outputMd: 'dj-zen-eyer-presskit-pt.md',
    eyebrow: 'EPK oficial do artista',
    heroTitle: 'DJ Zen Eyer',
    heroLead:
      'DJ e produtor musical de Zouk Brasileiro para festivais, congressos e maratonas que precisam de uma jornada musical feita para quem dança.',
    heroMeta: 'Rio de Janeiro / Niteroi, Brasil - disponibilidade internacional',
    stats: [
      ['2', 'premios no Campeonato Internacional de DJs de Zouk de 2022'],
      ['15+', 'paises onde tocou'],
      ['4', 'continentes'],
      ['2015', 'ativo como Zen Eyer desde'],
    ],
    page2Title: 'Por que contratar Zen Eyer',
    bookingValue:
      'Zen Eyer é DJ e produtor musical de Zouk Brasileiro. Ele venceu duas categorias no Campeonato Internacional de DJs de Zouk de 2022: Best DJ Performance e Best Remix. O press kit reúne informações para organizadores de festivais, congressos, maratonas e eventos sociais de Zouk Brasileiro.',
    promoterFitTitle: 'Ideal para festivais e maratonas',
    promoterFit: [
      'Experiencia com salas internacionais de Zouk Brasileiro, sociais noturnos e pistas de longa duracao.',
      'Identidade musical focada em conexao, suavidade e continuidade, sem quebras bruscas.',
      'Setup portatil e comunicacao profissional para bookings internacionais.',
      'Adequado para sociais principais, noites tematicas, festas de congresso e salas de maratona.',
    ],
    achievementsTitle: 'Credibilidade',
    achievements: [
      'Vencedor de Best DJ Performance no Campeonato Internacional de DJs de Zouk de 2022.',
      'Vencedor de Best Remix no Campeonato Internacional de DJs de Zouk de 2022.',
      'DJ e produtor musical de Zouk Brasileiro do Rio de Janeiro, Brasil.',
      'Membro da Mensa International.',
    ],
    festivalsTitle: 'Presenca Internacional Selecionada',
    festivals: [
      'Rio Zouk Congress - Brasil',
      'IZC Brazil - Brasil',
      'Prague Zouk Congress - Republica Tcheca',
      'Dutch Zouk - Holanda',
      'One Zouk Congress - Australia',
      'Zurich Zouk Congress - Suica',
      'Lisbon Zouk Marathon - Portugal',
      'LA Zouk Marathon - Estados Unidos',
      'Polish Zouk Festival / Katowice - Polonia',
    ],
    musicTitle: 'Musica e Midia',
    musicCopy:
      'Perfis oficiais de musica, remixes e lancamentos estao disponiveis nas principais plataformas de streaming. Para contratantes, os ativos mais fortes sao o perfil artistico, faixas selecionadas, contexto de performance ao vivo e referencias recentes de festivais.',
    linksTitle: 'Links Uteis',
    contactTitle: 'Contato para Booking',
    contactCopy:
      'Para bookings em festivais, congressos e maratonas, envie cidade, pais, datas, formato do evento, publico esperado e horarios de set desejados.',
    creditTitle: 'Credito sugerido',
    credit: 'DJ Zen Eyer (Marcelo Eyer Fernandes), DJ e produtor musical de Zouk Brasileiro.',
    footer: 'Press Kit - Maio de 2026',
  },
};

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const countryBadges = (countries) =>
  countries
    .map(([code, name]) => `<span class="country"><b>${code}</b>${escapeHtml(name)}</span>`)
    .join('');

const renderMarkdown = (doc) => `# ${doc.title}

${doc.heroLead}

## ${doc.page2Title}

${doc.bookingValue}

## ${doc.promoterFitTitle}

${doc.promoterFit.map((item) => `- ${item}`).join('\n')}

## ${doc.achievementsTitle}

${doc.achievements.map((item) => `- ${item}`).join('\n')}

## ${doc.festivalsTitle}

${doc.festivals.map((item) => `- ${item}`).join('\n')}

Countries represented in the booking footprint: ${shared.countries.map(([code]) => code).join(', ')}.

## ${doc.musicTitle}

${doc.musicCopy}

- Spotify: https://${shared.spotify}
- Apple Music: https://${shared.appleMusic}
- YouTube: https://${shared.youtube}
- Instagram: https://www.instagram.com/djzeneyer/
- Photos: https://${shared.photos}

## ${doc.contactTitle}

${doc.contactCopy}

- Email: ${shared.bookingEmail}
- WhatsApp: ${shared.whatsapp}
- Instagram: ${shared.instagram}

## ${doc.creditTitle}

${doc.credit}
`;

await fs.mkdir(outputDir, { recursive: true });

// Only the Markdown sources are generated here. The published PDFs are designed
// artwork; do not overwrite them from this script.
for (const doc of Object.values(documents)) {
  await fs.writeFile(path.join(outputDir, doc.outputMd), renderMarkdown(doc), 'utf8');
  console.log(`Generated ${path.join('public', 'assets', 'press', doc.outputMd)}`);
}

await fs.copyFile(
  path.join(outputDir, documents.en.outputMd),
  path.join(outputDir, 'dj-zen-eyer-presskit.md')
);
