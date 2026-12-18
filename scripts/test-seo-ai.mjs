#!/usr/bin/env node

const baseUrl = process.env.SEO_AI_SITE_URL || 'https://djzeneyer.com';
const failures = [];

async function get(path, init = {}) {
  const response = await fetch(new URL(path, baseUrl), init);
  const text = await response.text();
  return { response, text };
}

function requireStatus(path, response, expected = 200) {
  if (response.status !== expected) failures.push(`${path}: expected HTTP ${expected}, got ${response.status}`);
}

const robots = await get('/robots.txt');
requireStatus('/robots.txt', robots.response);
if (!robots.text.includes('User-agent:')) failures.push('robots.txt: missing User-agent');
if (!robots.text.includes('Sitemap:')) failures.push('robots.txt: missing Sitemap');
if (/AI-Training-Data:|Request-rate:|Model-Instruction:/.test(robots.text)) failures.push('robots.txt: contains non-standard directives');

for (const path of ['/.well-known/ai-plugin.json', '/sitemap.xml', '/sitemap-pages.xml']) {
  const result = await get(path);
  requireStatus(path, result.response);
}

const sitemapIndex = await get('/sitemap.xml');
const sitemapLinks = [...sitemapIndex.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
if (sitemapLinks.length === 0) failures.push('sitemap.xml: contains no child sitemaps');
for (const url of sitemapLinks) {
  const result = await get(new URL(url).pathname);
  requireStatus(url, result.response);
  if (!/<lastmod>[^<]+<\/lastmod>/.test(result.text)) failures.push(`${url}: missing lastmod`);
  if (url.endsWith('sitemap-pages.xml') && !/<xhtml:link[^>]+hreflang="(?:en|pt-BR)"/.test(result.text)) {
    failures.push(`${url}: missing PT/EN hreflang`);
  }
}

const home = await get('/');
requireStatus('/', home.response);
if (!/<title>[^<]+<\/title>/i.test(home.text)) failures.push('home: missing title');
if (!/<meta[^>]+name="description"[^>]+content="[^"]+"/i.test(home.text)) failures.push('home: missing meta description');
if (!home.text.includes('application/ld+json')) failures.push('home: missing JSON-LD');

if (failures.length) {
  console.error(`SEO/AI check failed (${failures.length}):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`SEO/AI check passed: ${sitemapLinks.length} sitemap children validated.`);
