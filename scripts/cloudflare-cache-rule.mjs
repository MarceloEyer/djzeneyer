export const CACHE_RULE_DESCRIPTION = 'Zen Eyer public HTML edge cache';

const PRIVATE_PATHS = [
  '/wp-admin',
  '/wp-login.php',
  '/wp-json',
  '/cart',
  '/carrinho',
  '/checkout',
  '/finalizar-compra',
  '/tickets-checkout',
  '/finalizar-ingressos',
  '/dashboard',
  '/painel',
  '/my-account',
  '/minha-conta',
];

const PRIVATE_COOKIES = [
  'wordpress_logged_in_',
  'wordpress_sec_',
  'wp-postpass_',
  'comment_author_',
  'woocommerce_',
  'wp_woocommerce_session_',
];

const pathGuards = PRIVATE_PATHS
  .map((path) => `not starts_with(http.request.uri.path, "${path}")`)
  .join(' and ');

const cookieGuards = PRIVATE_COOKIES
  .map((cookie) => `not http.cookie contains "${cookie}"`)
  .join(' and ');

export const PUBLIC_HTML_CACHE_EXPRESSION = [
  '(http.host eq "djzeneyer.com")',
  '(http.request.method in {"GET" "HEAD"})',
  '(http.request.uri.query eq "")',
  '(not http.request.uri.path contains ".")',
  `(${pathGuards})`,
  `(${cookieGuards})`,
].join(' and ');

export const buildPublicHtmlCacheRule = () => ({
  action: 'set_cache_settings',
  action_parameters: {
    cache: true,
    edge_ttl: {
      mode: 'respect_origin',
    },
    browser_ttl: {
      mode: 'respect_origin',
    },
    cache_key: {
      cache_deception_armor: true,
      ignore_query_strings_order: true,
    },
  },
  expression: PUBLIC_HTML_CACHE_EXPRESSION,
  description: CACHE_RULE_DESCRIPTION,
  enabled: true,
});

export const assertCacheRuleSafety = (rule) => {
  const expression = rule?.expression ?? '';
  const requiredFragments = [
    'http.request.uri.query eq ""',
    'not starts_with(http.request.uri.path, "/wp-json")',
    'not starts_with(http.request.uri.path, "/checkout")',
    'not starts_with(http.request.uri.path, "/my-account")',
    'not http.cookie contains "wordpress_logged_in_"',
    'not http.cookie contains "wp-postpass_"',
    'not http.cookie contains "woocommerce_"',
  ];

  for (const fragment of requiredFragments) {
    if (!expression.includes(fragment)) {
      throw new Error(`Unsafe Cloudflare cache rule: missing ${fragment}`);
    }
  }

  const parameters = rule?.action_parameters ?? {};
  if (parameters.edge_ttl?.mode !== 'respect_origin') {
    throw new Error('Unsafe Cloudflare cache rule: edge TTL must respect origin');
  }
  if (parameters.browser_ttl?.mode !== 'respect_origin') {
    throw new Error('Unsafe Cloudflare cache rule: browser TTL must respect origin');
  }

  return true;
};

// Regra complementar: cacheia HTML público ignorando query strings (utm, tracking,
// parâmetros de bots). Existia só no painel; agora é gerenciada pelo repo.
// Diferente da regra principal, ela aceita query strings e por isso usa
// edge_ttl do origin com teto de 1 dia. Os cookies privados precisam bater com
// PRIVATE_COOKIES, senão páginas protegidas por senha podem ser servidas a todos.
export const AI_CRAWL_CACHE_RULE_DESCRIPTION = 'AI-Crawl: cache public HTML ignoring query strings';

const AI_CRAWL_PRIVATE_PATHS = [
  '/wp-admin',
  '/wp-login.php',
  '/wp-json',
  '/cart',
  '/checkout',
  '/my-account',
  '/tickets-checkout',
  '/dashboard',
  '/pt/minha-conta',
  '/pt/painel',
];

const AI_CRAWL_PRIVATE_COOKIES = [
  'wordpress_logged_in_',
  'wordpress_sec_',
  'wp-postpass_',
  'comment_author_',
  'woocommerce_',
];

// /pt/shop/ responde 301 para /pt/loja/ só sem query (inc/seo-head.php); com
// query segue a página nativa. Como esta regra ignora a query na chave, um 301
// em cache atenderia /pt/shop/?orderby=... e um 200 esconderia o 301. A URL sem
// query continua coberta pela regra principal, que exige query vazia.
export const AI_CRAWL_UNCACHED_PATHS = ['/pt/shop', '/pt/shop/'];

const AI_CRAWL_UNCACHED_PATHS_CONDITION = `(not http.request.uri.path in {${AI_CRAWL_UNCACHED_PATHS.map((path) => `"${path}"`).join(' ')}})`;

export const AI_CRAWL_CACHE_EXPRESSION = [
  '(http.host eq "djzeneyer.com")',
  '(http.request.method in {"GET" "HEAD"})',
  '(not http.request.uri.query contains "rest_route=")',
  AI_CRAWL_UNCACHED_PATHS_CONDITION,
  ...AI_CRAWL_PRIVATE_PATHS.map((path) => `not starts_with(http.request.uri.path, "${path}")`),
  ...AI_CRAWL_PRIVATE_COOKIES.map((cookie) => `not http.cookie contains "${cookie}"`),
].join(' and ');

export const buildAiCrawlCacheRule = () => ({
  action: 'set_cache_settings',
  action_parameters: {
    cache: true,
    edge_ttl: {
      mode: 'override_origin',
      default: 86400,
    },
    browser_ttl: {
      mode: 'respect_origin',
    },
    cache_key: {
      ignore_query_strings_order: true,
      custom_key: {
        query_string: {
          exclude: { all: true },
        },
      },
    },
  },
  expression: AI_CRAWL_CACHE_EXPRESSION,
  description: AI_CRAWL_CACHE_RULE_DESCRIPTION,
  enabled: true,
});

export const assertAiCrawlCacheRuleSafety = (rule) => {
  const expression = rule?.expression ?? '';
  for (const cookie of ['wordpress_logged_in_', 'wp-postpass_', 'woocommerce_', 'wordpress_sec_']) {
    if (!expression.includes(`not http.cookie contains "${cookie}"`)) {
      throw new Error(`Unsafe AI-Crawl cache rule: missing cookie guard ${cookie}`);
    }
  }
  if (!expression.includes('not starts_with(http.request.uri.path, "/wp-json")')) {
    throw new Error('Unsafe AI-Crawl cache rule: /wp-json must not be cached');
  }
  if (!expression.includes('not http.request.uri.query contains "rest_route="')) {
    throw new Error('Unsafe AI-Crawl cache rule: rest_route requests must not be cached');
  }
  if (!expression.includes(AI_CRAWL_UNCACHED_PATHS_CONDITION)) {
    throw new Error('Unsafe AI-Crawl cache rule: /pt/shop redirect depends on the query and must not be cached here');
  }
  return true;
};

export const MANAGED_CACHE_RULES = [
  { description: CACHE_RULE_DESCRIPTION, build: buildPublicHtmlCacheRule, assert: assertCacheRuleSafety },
  { description: AI_CRAWL_CACHE_RULE_DESCRIPTION, build: buildAiCrawlCacheRule, assert: assertAiCrawlCacheRuleSafety },
];
