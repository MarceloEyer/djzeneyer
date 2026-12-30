import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AI_CRAWL_CACHE_EXPRESSION,
  AI_CRAWL_UNCACHED_PATHS,
  assertAiCrawlCacheRuleSafety,
  buildAiCrawlCacheRule,
  PUBLIC_HTML_CACHE_EXPRESSION,
  assertCacheRuleSafety,
  buildPublicHtmlCacheRule,
} from './cloudflare-cache-rule.mjs';
import { applyPrerenderScriptHashes } from './csp-hashes.mjs';

test('public HTML cache rule preserves private and personalized boundaries', () => {
  assertCacheRuleSafety(buildPublicHtmlCacheRule());
  for (const value of [
    '/wp-json',
    '/wp-admin',
    '/checkout',
    '/finalizar-compra',
    '/my-account',
    '/minha-conta',
    'wordpress_logged_in_',
    'wp-postpass_',
    'woocommerce_',
    'wp_woocommerce_session_',
  ]) {
    assert.match(PUBLIC_HTML_CACHE_EXPRESSION, new RegExp(value.replaceAll('/', '\\/')));
  }
});

test('cache rule respects origin TTL and enables cache deception armor', () => {
  const rule = buildPublicHtmlCacheRule();
  assert.equal(rule.action_parameters.edge_ttl.mode, 'respect_origin');
  assert.equal(rule.action_parameters.browser_ttl.mode, 'respect_origin');
  assert.equal(rule.action_parameters.cache_key.cache_deception_armor, true);
});

test('AI-Crawl rule skips /pt/shop, whose redirect depends on the query', () => {
  assert.deepEqual(AI_CRAWL_UNCACHED_PATHS, ['/pt/shop', '/pt/shop/']);
  assert.ok(AI_CRAWL_CACHE_EXPRESSION.includes('(not http.request.uri.path in {"/pt/shop" "/pt/shop/"})'));
  assertAiCrawlCacheRuleSafety(buildAiCrawlCacheRule());
  const previous = AI_CRAWL_CACHE_EXPRESSION.replace(' and (not http.request.uri.path in {"/pt/shop" "/pt/shop/"})', '');
  assert.throws(() => assertAiCrawlCacheRuleSafety({ expression: previous }), /\/pt\/shop/);
});

test('prerender replaces the CSP placeholder with hashes for every inline script', () => {
  const html = '<meta http-equiv="Content-Security-Policy" content="script-src \'self\' \'sha256-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=\'"><script>window.a=1;</script><script type="application/ld+json">{"name":"Zen Eyer"}</script><script src="/assets/app.js"></script>';
  const result = applyPrerenderScriptHashes(html, '/test');

  assert.doesNotMatch(result, /sha256-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=|'unsafe-inline'/);
  assert.equal((result.match(/'sha256-[A-Za-z0-9+/=]+'/g) ?? []).length, 2);
});

test('prerender fails closed when the CSP placeholder is absent', () => {
  assert.throws(
    () => applyPrerenderScriptHashes('<script>window.a=1;</script>', '/test'),
    /script-src missing/,
  );
});

test('prerender hashes inline scripts with whitespace in the closing tag', () => {
  const html = '<meta http-equiv="Content-Security-Policy" content="script-src \'self\' \'sha256-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=\'"><script>window.a=1;</script >';
  const result = applyPrerenderScriptHashes(html, '/test');

  assert.match(result, /'sha256-[A-Za-z0-9+/=]+'/);
  assert.doesNotMatch(result, /sha256-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=/);
});

test('AI-Crawl cache rule keeps password and session cookies out of the cache', () => {
  assertAiCrawlCacheRuleSafety(buildAiCrawlCacheRule());
  for (const cookie of ['wp-postpass_', 'wordpress_logged_in_', 'wordpress_sec_', 'woocommerce_']) {
    assert.ok(AI_CRAWL_CACHE_EXPRESSION.includes(`not http.cookie contains "${cookie}"`), cookie);
  }
});

test('AI-Crawl cache rule never caches /wp-json and ignores query strings explicitly', () => {
  const rule = buildAiCrawlCacheRule();
  assert.match(rule.expression, /wp-json/);
  assert.match(rule.expression, /rest_route=/);
  assert.deepEqual(rule.action_parameters.cache_key.custom_key.query_string.exclude, { all: true });
});
