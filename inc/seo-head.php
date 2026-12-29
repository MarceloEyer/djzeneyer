<?php
/**
 * Server-rendered SEO fallbacks for the headless shell.
 */

if (!defined('ABSPATH')) exit;

function djz_frontend_url(string $path = '/'): string
{
    return untrailingslashit(home_url()) . '/' . ltrim($path, '/');
}

// Polylang monta o hreflang das páginas Woo nativas a partir da URL pedida.
// Como a borda ignora a query no cache, um ?parametro ficaria gravado para
// todos os visitantes. /pt/shop/ vira /pt/loja/, o mesmo alvo do canonical.
add_filter('pll_rel_hreflang_attributes', function ($hreflangs) {
    if (!function_exists('djz_is_native_woocommerce_page') || !djz_is_native_woocommerce_page()) {
        return $hreflangs;
    }

    $hreflangs = array_map(static function ($url) {
        $url = strtok($url, '?');
        return preg_replace('#/pt/shop/?$#', '/pt/loja/', $url);
    }, $hreflangs);

    // Match the headless PT shop, without altering other WooCommerce pages.
    if (function_exists('is_shop') && is_shop()) {
        $hreflangs = djz_shop_hreflangs($hreflangs);
    }
    return $hreflangs;
});

/** Align the native shop's labels with the headless PT shop. */
function djz_shop_hreflangs(array $hreflangs): array
{
    if (isset($hreflangs['pt'])) {
        if (!isset($hreflangs['pt-BR'])) {
            $hreflangs['pt-BR'] = $hreflangs['pt'];
        }
        unset($hreflangs['pt']);
    }
    if (!empty($hreflangs['en']) && !empty($hreflangs['pt-BR'])) {
        $hreflangs['x-default'] = $hreflangs['en'];
    }
    return $hreflangs;
}

// O WordPress publica posts na raiz (/slug/), mas o app os exibe em
// /releases/ e /pt/lancamentos/. Sem este 301 a raiz responde 404.
add_action('template_redirect', function () {
    if (is_admin() || is_preview() || !is_singular('post')) return;

    $slug = get_post_field('post_name', get_queried_object_id());
    $path = trim((string) strtok($_SERVER['REQUEST_URI'] ?? '/', '?'), '/');
    if ($slug === '' || preg_replace('#^pt/#', '', $path) !== $slug) return;

    $lang = function_exists('pll_get_post_language') ? pll_get_post_language(get_queried_object_id()) : 'en';
    $base = preg_replace('#/pt$#', '', untrailingslashit(home_url()));
    $prefix = $lang === 'pt' ? '/pt/lancamentos/' : '/releases/';

    wp_safe_redirect($base . $prefix . $slug . '/', 301);
    exit;
}, 2);

// Slug trocado: /pt/lancamentos/antigo/ passa para o endereço atual. O
// redirect nativo do WordPress só cobre a URL na raiz, não as rotas do app.
add_action('template_redirect', function () {
    if (is_admin() || is_preview()) return;

    $path = (string) strtok($_SERVER['REQUEST_URI'] ?? '/', '?');
    if (!preg_match('#^/(?:releases|pt/lancamentos)/([^/]+)/?$#', $path, $match)) return;

    $old = sanitize_title($match[1]);
    // Um post atual com esse slug tem prioridade sobre o histórico.
    if (get_posts(['name' => $old, 'post_type' => 'post', 'post_status' => 'publish', 'fields' => 'ids', 'lang' => ''])) return;

    $ids = get_posts(['meta_key' => '_wp_old_slug', 'meta_value' => $old, 'post_type' => 'post', 'post_status' => 'publish', 'numberposts' => -1, 'fields' => 'ids', 'lang' => '']);
    if (!$ids) return;

    // Vários posts podem ter usado o slug: vale o do idioma da URL, depois a
    // tradução dele. Sem nenhum dos dois, o próprio post atende as duas rotas.
    $requested = str_starts_with($path, '/pt/') ? 'pt' : 'en';
    $same = function_exists('pll_get_post_language')
        ? array_values(array_filter($ids, static fn($id) => pll_get_post_language($id) === $requested))
        : [];
    $target = $same[0] ?? $ids[0];
    if (!$same && function_exists('pll_get_post')) {
        $translation = pll_get_post($target, $requested);
        if ($translation && get_post_status($translation) === 'publish') $target = $translation;
    }

    $lang = function_exists('pll_get_post_language') ? pll_get_post_language($target) : 'en';
    $base = preg_replace('#/pt$#', '', untrailingslashit(home_url()));
    // O post pode servir as duas rotas; mantém o idioma pedido na URL.
    $prefix = (str_starts_with($path, '/pt/') || $lang === 'pt') ? '/pt/lancamentos/' : '/releases/';

    wp_safe_redirect($base . $prefix . get_post_field('post_name', $target) . '/', 301);
    exit;
}, 2);

// Impede o "palpite de 404" do WordPress de devolver /releases/slug/ para a
// raiz, o que formaria um loop com o redirect acima.
add_filter('do_redirect_guess_404_permalink', function ($do_guess) {
    $path = (string) strtok($_SERVER['REQUEST_URI'] ?? '/', '?');
    return preg_match('#^/(?:releases|pt/lancamentos)/#', $path) ? false : $do_guess;
});

add_action('wp_head', function () {
    if (is_admin()) return;

    // Native WooCommerce pages (shop, product, category) skip the headless
    // schema below, but they still need a canonical: without one, /shop/ and
    // its PT duplicate /pt/shop/ were reported by Search Console as
    // "Duplicate without user-selected canonical". Cart, checkout and
    // account stay canonical-free (private, noindex territory).
    if (function_exists('djz_is_native_woocommerce_page') && djz_is_native_woocommerce_page()) {
        $is_private_woo = (function_exists('is_cart') && is_cart())
            || (function_exists('is_checkout') && is_checkout())
            || (function_exists('is_account_page') && is_account_page());
        if (!$is_private_woo) {
            $woo_base = preg_replace('#/pt$#', '', untrailingslashit(home_url()));
            $woo_path = strtok($_SERVER['REQUEST_URI'] ?? '/', '?') ?: '/';
            // The PT shop canonical slug is /pt/loja/ (sitemap + routeMap);
            // /pt/shop/ is the WooCommerce/Polylang duplicate of /shop/.
            if (rtrim($woo_path, '/') === '/pt/shop') {
                $woo_path = '/pt/loja';
            }
            $woo_canonical = $woo_base . rtrim($woo_path, '/') . '/';
            echo '<link rel="canonical" href="' . esc_url($woo_canonical) . '">' . "\n";
        }
        return;
    }

    // On PT requests home_url() already ends in /pt, and REQUEST_URI carries it too.
    // Use the site root so canonical and schema URLs never become /pt/pt/.
    $base_url = preg_replace('#/pt$#', '', untrailingslashit(home_url()));
    $path = strtok($_SERVER['REQUEST_URI'] ?? '/', '?') ?: '/';
    $is_pt = preg_match('#^/pt(?:/|$)#', $path) === 1;
    $canonical = $base_url . rtrim($path, '/');
    if ($canonical === $base_url) {
        $canonical .= '/';
    } elseif (!preg_match('/\.[a-z0-9]{2,5}$/i', $canonical)) {
        $canonical .= '/';
    }

    $website_description = $is_pt
        ? 'Site oficial de Zen Eyer, DJ e produtor musical de Brazilian Zouk, vencedor de Best DJ Performance e Best Remix no Campeonato Internacional de DJs de Zouk de 2022.'
        : 'Official website of Zen Eyer, Brazilian Zouk DJ and music producer, winner of Best DJ Performance and Best Remix at the 2022 International Zouk DJ Championship.';
    $person_description = $is_pt
        ? 'Zen Eyer é DJ e produtor musical de Brazilian Zouk, vencedor de Best DJ Performance e Best Remix no Campeonato Internacional de DJs de Zouk de 2022.'
        : 'Zen Eyer is a Brazilian Zouk DJ and music producer, winner of Best DJ Performance and Best Remix at the 2022 International Zouk DJ Championship.';
    $musicgroup_description = $is_pt
        ? 'Zen Eyer é o nome artístico oficial para performances, remixes, edits e lançamentos de Brazilian Zouk.'
        : 'Zen Eyer is the official artist name for Brazilian Zouk DJ performances, remixes, edits, and official releases.';
    $awards = $is_pt
        ? [
            'Campeonato Internacional de DJs de Zouk - Best DJ Performance, 2022',
            'Campeonato Internacional de DJs de Zouk - Best Remix, 2022',
        ]
        : [
            '2022 International Zouk DJ Championship - Best DJ Performance',
            '2022 International Zouk DJ Championship - Best Remix',
        ];

    $schema = [
        '@context' => 'https://schema.org',
        '@graph' => [
            [
                '@type' => 'WebSite',
                '@id' => $base_url . '/#website',
                'url' => $base_url . '/',
                'name' => 'Zen Eyer',
                'description' => $website_description,
                'publisher' => ['@id' => $base_url . '/#artist'],
                'inLanguage' => ['en', 'pt-BR'],
            ],
            [
                '@type' => 'Person',
                '@id' => $base_url . '/#artist',
                'name' => 'Zen Eyer',
                'alternateName' => ['DJ Zen Eyer'],
                'birthName' => 'Marcelo Eyer Fernandes',
                'description' => $person_description,
                'url' => $base_url . '/',
                'image' => $base_url . '/images/zen-eyer-og-image.png',
                'genre' => ['Brazilian Zouk', 'Zouk', 'Dance Music'],
                'jobTitle' => ['DJ', 'Music Producer'],
                'sameAs' => [
                    'https://www.wikidata.org/wiki/Q136551855',
                    'https://musicbrainz.org/artist/13afa63c-8164-4697-9cad-c5100062a154',
                    'https://www.discogs.com/artist/16872046',
                    'https://isni.org/isni/0000000528931015',
                    'https://open.spotify.com/artist/68SHKGndTlq3USQ2LZmyLw',
                    'https://music.apple.com/us/artist/1439280950',
                    'https://www.youtube.com/@djzeneyer',
                    'https://soundcloud.com/djzeneyer',
                ],
                'identifier' => [
                    ['@type' => 'PropertyValue', 'propertyID' => 'Wikidata', 'value' => 'Q136551855'],
                    ['@type' => 'PropertyValue', 'propertyID' => 'MusicBrainz', 'value' => '13afa63c-8164-4697-9cad-c5100062a154'],
                    ['@type' => 'PropertyValue', 'propertyID' => 'ISNI', 'value' => '0000000528931015'],
                    ['@type' => 'PropertyValue', 'propertyID' => 'Google KG ID', 'value' => '/g/11ff3mhh10'],
                ],
                'mainEntityOfPage' => ['@id' => $base_url . '/about-dj-zen-eyer/#webpage'],
                'award' => $awards,
            ],
            [
                '@type' => 'MusicGroup',
                '@id' => $base_url . '/#musicgroup',
                'name' => 'Zen Eyer',
                'alternateName' => ['DJ Zen Eyer'],
                'description' => $musicgroup_description,
                'url' => $base_url . '/',
                'genre' => ['Brazilian Zouk', 'Zouk', 'Dance Music'],
                'member' => [['@id' => $base_url . '/#artist']],
            ],
            [
                '@type' => 'WebPage',
                '@id' => $canonical . '#webpage',
                'url' => $canonical,
                'name' => 'Zen Eyer',
                'isPartOf' => ['@id' => $base_url . '/#website'],
                'about' => ['@id' => $base_url . '/#artist'],
            ],
        ],
    ];

    // No generic meta description here: the prerender/Helmet output owns the
    // per-page description. A generic one emitted first was being picked up
    // instead of each page's own description (e.g. the quiz).
    echo '<link rel="canonical" href="' . esc_url($canonical) . '">' . "\n";
    echo '<script type="application/ld+json">' . wp_json_encode($schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . '</script>' . "\n";
}, 2);
