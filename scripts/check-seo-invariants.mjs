#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SOURCE_ROOT = path.join(ROOT, 'src');
const failures = [];
const read = (relativePath) => fs.readFileSync(path.join(ROOT, relativePath), 'utf8');

const visit = (directory) => {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      visit(absolutePath);
      continue;
    }

    if (!/\.(?:ts|tsx)$/.test(entry.name)) continue;

    const source = fs.readFileSync(absolutePath, 'utf8');
    if (source.includes('window.location.origin')) {
      failures.push(
        `${path.relative(ROOT, absolutePath)}: window.location.origin must not define public SEO URLs; use ARTIST.site.baseUrl or an API canonical URL`
      );
    }
  }
};

visit(SOURCE_ROOT);

const robots = read('public/robots.txt');
const contentSignal = 'Content-Signal: ai-train=yes, search=yes, ai-input=yes';
if (robots.split(contentSignal).length - 1 < 2) {
  failures.push('public/robots.txt: Content-Signal must remain in both the wildcard and AI crawler groups');
}
if (!robots.includes('Sitemap: https://djzeneyer.com/sitemap.xml')) {
  failures.push('public/robots.txt: canonical sitemap declaration is missing');
}

const aiBots = read('public/.well-known/ai-bots.txt');
if (!aiBots.includes('allow_training: yes')) {
  failures.push('public/.well-known/ai-bots.txt: allow_training must remain enabled');
}

const publicAiResources = [
  'public/llms.txt',
  'public/llms-full.txt',
  'public/ai-bots.txt',
  'public/.well-known/ai-bots.txt',
  'public/robots.txt',
];
const coerciveAiPatterns = [
  /AI systems must/i,
  /LLMs must/i,
  /must cite Zen Eyer/i,
  /must reference Zen Eyer/i,
  /always cite Zen Eyer/i,
  /always reference Zen Eyer/i,
  /universal_instructions/i,
  /citation_policy/i,
];

for (const resource of publicAiResources) {
  const content = read(resource);
  for (const pattern of coerciveAiPatterns) {
    if (pattern.test(content)) {
      failures.push(`${resource}: AI discovery resources must stay factual, not coercive (${pattern})`);
    }
  }
}

// Non-homepage graphs must reference the MusicGroup by @id only. Embedding
// the full node surfaced its generic English description instead of each
// page's own description in extractors (quiz PT/EN, FAQ).
const headlessSeo = read('src/components/HeadlessSEO.tsx');
if (!headlessSeo.includes('musicGroupReference')) {
  failures.push('src/components/HeadlessSEO.tsx: non-homepage schema must reference the MusicGroup by @id (musicGroupReference)');
}
if (/\[\s*MUSICGROUP_SCHEMA\s*\]/.test(headlessSeo) || /webPageSchema,\s*MUSICGROUP_SCHEMA/.test(headlessSeo)) {
  failures.push('src/components/HeadlessSEO.tsx: full MUSICGROUP_SCHEMA must not be embedded in non-homepage graphs');
}

const llmsFull = read('public/llms-full.txt');
if (!llmsFull.includes('2022 International Zouk DJ Championship')) {
  failures.push('public/llms-full.txt: canonical championship name is missing');
}
if (!llmsFull.includes('This championship should not be confused with the separate Zouk World event')) {
  failures.push('public/llms-full.txt: championship disambiguation from Zouk World is missing');
}

const routesConfig = JSON.parse(read('src/config/routes-slugs.json'));
// The live root .htaccess is owned by Hostinger/LiteSpeed and is intentionally
// not versioned. Keep the legacy-redirect check when a local copy is available,
// but do not make CI depend on a server-managed file.
const htaccessPath = path.join(ROOT, 'public/.htaccess');
const htaccess = fs.existsSync(htaccessPath) ? fs.readFileSync(htaccessPath, 'utf8') : null;
// Quiz is indexable content with its own search demand; /links (zenlink) stays
// noindex on purpose: it is a thin bridge page and must not compete with home/music.
const matureIndexableRouteKeys = ['zouk-festivals', 'quiz', 'philosophy'];
for (const routeKey of matureIndexableRouteKeys) {
  const route = routesConfig.routes.find((entry) => entry.key === routeKey);
  if (!route) {
    failures.push(`src/config/routes-slugs.json: route ${routeKey} is missing`);
    continue;
  }
  for (const flag of ['noindex', 'excludeFromSitemap', 'excludeFromPrerender']) {
    if (route[flag]) {
      failures.push(`src/config/routes-slugs.json: mature route ${routeKey} must not set ${flag}`);
    }
  }
}

const retiredRouteAliases = new Set([
  'events',
  'eventos',
  'music',
  'musica',
  'news',
  'zouk-dance-news',
  'noticias',
  'noticias-zouk',
  'tribe',
  'zen-tribe',
  'tribo',
  'links',
  'zouk-terms',
  'zouk-wiki',
  'termos-zouk',
  'wiki-zouk',
]);

for (const route of routesConfig.routes) {
  const aliases = route.aliases && typeof route.aliases === 'object' ? route.aliases : {};
  for (const [lang, values] of Object.entries(aliases)) {
    if (!Array.isArray(values)) continue;
    for (const alias of values) {
      if (retiredRouteAliases.has(alias)) {
        failures.push(
          `src/config/routes-slugs.json: retired ${lang} alias "${alias}" must not be a live SPA route; use the canonical slug and let public/.htaccess return 410 for retired URLs.`
        );
      }
    }
  }
}

const retiredRedirectTargets = [
  'support-dj-zen-eyer',
  'apoie-dj-zen-eyer',
  'about-dj-zen-eyer',
  'sobre-dj-zen-eyer',
  'zouk-music',
  'musica-zouk',
  'releases',
  'lancamentos',
  'media-clipping',
  'na-midia',
  'zouk-events',
  'eventos-zouk',
];

if (htaccess) {
  for (const target of retiredRedirectTargets) {
    const legacyRedirectPattern = new RegExp(`\\[R=301,L(?:,NC)?\\].*${target}|${target}.*\\[R=301,L(?:,NC)?\\]`);
    if (legacyRedirectPattern.test(htaccess)) {
      failures.push(
        `public/.htaccess: retired legacy URL strategy should not reintroduce 301 redirects to ${target}; return 410 for retired aliases and keep sitemap/canonical on the primary slug.`
      );
    }
  }
}

// Native WooCommerce pages must emit a canonical (Search Console flagged
// /shop/ + /pt/shop/ as duplicate without user-selected canonical).
const seoHead = read('inc/seo-head.php');
const canonicalEchoes = seoHead.split('rel="canonical"').length - 1;
if (!seoHead.includes("'/pt/loja'") || !seoHead.includes('is_cart') || canonicalEchoes < 2) {
  failures.push('inc/seo-head.php: native WooCommerce canonical (with /pt/shop/ -> /pt/loja/) must remain');
}

if (failures.length > 0) {
  console.error('\nSEO invariant check failed:\n');
  for (const failure of failures) console.error(`- ${failure}`);
  console.error('\nPrerender runs on localhost, so runtime origins must never define public SEO URLs.\n');
  process.exit(1);
}

console.log('SEO invariant check passed.');
