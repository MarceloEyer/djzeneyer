const target = process.env.LIGHTHOUSE_TARGET === 'production' ? 'production' : 'local';
const profile = process.env.LIGHTHOUSE_PROFILE === 'mobile' ? 'mobile' : 'desktop';

const isProduction = target === 'production';
const productionBaseUrl = process.env.LIGHTHOUSE_URL || 'https://djzeneyer.com';
const baseUrl = isProduction ? productionBaseUrl : 'http://127.0.0.1:4173';
const runCacheKey = [process.env.GITHUB_RUN_ID, process.env.GITHUB_RUN_ATTEMPT]
  .filter(Boolean)
  .join('-') || 'local';

const urls = [
  '/',
  '/pt/eventos-zouk/',
  '/faq/',
  '/work-with-me/',
  '/zouk-events/2026-12-18-one-zouk-brazilian-congress-2026-109206275/',
  '/releases/',
  '/zouk-music/',
  `/shop/?lhci=${runCacheKey}`,
].map((path) => new URL(path, baseUrl).toString());

const settings = profile === 'desktop'
  ? {
      preset: 'desktop',
      throttlingMethod: 'simulate',
    }
  : {
      formFactor: 'mobile',
      screenEmulation: {
        mobile: true,
        width: 390,
        height: 844,
        deviceScaleFactor: 3,
        disabled: false,
      },
      throttlingMethod: 'simulate',
    };

module.exports = {
  ci: {
    collect: {
      url: urls,
      numberOfRuns: isProduction ? 3 : 2,
      startServerCommand: isProduction ? undefined : 'npm run preview -- --host 127.0.0.1 --port 4173',
      startServerReadyPattern: isProduction ? undefined : 'Local:',
      settings,
    },
    assert: {
      preset: 'lighthouse:no-pwa',
      assertions: {
        'categories:performance': ['error', { minScore: 0.85 }],
        'categories:accessibility': ['error', { minScore: 0.85 }],
        'categories:best-practices': ['error', { minScore: 0.85 }],
        'categories:seo': ['error', { minScore: 0.8 }],
        // Production gates: fail only on user-impacting thresholds, not on
        // Lighthouse's lab-only optimization opportunities.
        'first-contentful-paint': ['error', { maxNumericValue: 3000, aggregationMethod: 'pessimistic' }],
        'largest-contentful-paint': ['error', { maxNumericValue: 4000, aggregationMethod: 'pessimistic' }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.25, aggregationMethod: 'pessimistic' }],
        'total-blocking-time': ['error', { maxNumericValue: 300, aggregationMethod: 'pessimistic' }],
        'document-title': ['error', { minScore: 1 }],
        'html-has-lang': ['error', { minScore: 1 }],
        'meta-description': ['error', { minScore: 1 }],
        canonical: ['warn', { minScore: 1 }],
        'button-name': ['error', { minScore: 1 }],
        'color-contrast': ['warn', { minScore: 1 }],
        deprecations: ['warn', { minScore: 1 }],
        'errors-in-console': ['error', { minScore: 1 }],
        'forced-reflow-insight': ['warn', { minScore: 0.9 }],
        'image-alt': ['error', { minScore: 1 }],
        'image-delivery-insight': ['warn', { minScore: 0.9 }],
        'image-size-responsive': ['warn', { minScore: 0.9 }],
        'inspector-issues': ['warn', { minScore: 0.9 }],
        'label-content-name-mismatch': ['warn', { minScore: 1 }],
        'link-name': ['error', { minScore: 1 }],
        redirects: ['warn', { minScore: 1 }],
        'target-size': ['warn', { minScore: 0.9 }],
        'uses-responsive-images': ['warn', { minScore: 1 }],
        // These are useful follow-up signals, but failing them would make the
        // gate noisy even when Core Web Vitals remain healthy.
        'unused-css-rules': ['warn', { maxLength: 0 }],
        'modern-image-formats': ['warn', { maxLength: 0 }],
        'bf-cache': ['warn', { minScore: 0.9 }],
        'cls-culprits-insight': ['warn', { minScore: 1 }],
        'document-latency-insight': ['warn', { minScore: 1 }],
        'lcp-discovery-insight': 'off',
        'network-dependency-tree-insight': 'off',
        'render-blocking-insight': 'off',
        'render-blocking-resources': 'off',
        // robots-txt desligado em produção: o Lighthouse reprova diretivas não
        // padrão, como Content-Signal (RFC 9309 manda ignorar campos desconhecidos).
        // Validação do arquivo continua nos testes de robots e no PR #1000.
        'robots-txt': 'off',
        'unused-javascript': 'off',
      },
    },
    upload: {
      target: 'temporary-public-storage',
    },
  },
};
