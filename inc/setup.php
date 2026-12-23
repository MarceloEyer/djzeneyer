<?php
/**
 * Core Setup & Security
 * Theme support, CORS, performance tuning, and Security Headers
 * @version 2.1.1 (WP 6.7 Textdomain Lifecycle Fix)
 */

if (!defined('ABSPATH'))
    exit;

/**
 * --------------------------------------------------
 * Constants
 * --------------------------------------------------
 */
define('DJZ_CACHE_PRODUCTS', 24 * HOUR_IN_SECONDS); // kept for back-compat; zen-commerce uses its own TTL
define('DJZ_CACHE_GAMIPRESS', 48 * HOUR_IN_SECONDS);
define('DJZ_CACHE_MENU', 6 * HOUR_IN_SECONDS); // was missing — djz_get_menu silently cached with TTL=0


/**
 * GamiPress helper: resolve points type slug with fallback.
 */
function djz_get_gamipress_points_type_slug(): string
{
    $default = 'zen-points';
    if (!function_exists('gamipress_get_points_types')) {
        return $default;
    }

    $points_types = gamipress_get_points_types();
    if (empty($points_types)) {
        return $default;
    }

    if (isset($points_types[$default])) {
        return $default;
    }

    $first = array_key_first($points_types);
    return apply_filters('djz_gamipress_points_type_slug', $first ?: $default, $points_types);
}

// NOTA: array_key_first pode retornar ordem não previsível. Use o filtro 'djz_gamipress_points_type_slug' para especificar.
/**
 * GamiPress helper: resolve rank tiers with fallback.
 *
 * @return array{tiers: array<int, array{name: string, min: int, next: int}>, source: string}
 */
function djz_get_gamipress_rank_tiers(): array
{
    $fallback = [
        ['name' => 'Zen Novice', 'min' => 0, 'next' => 100],
        ['name' => 'Zen Apprentice', 'min' => 100, 'next' => 500],
        ['name' => 'Zen Voyager', 'min' => 500, 'next' => 1500],
        ['name' => 'Zen Master', 'min' => 1500, 'next' => 4000],
        ['name' => 'Zen Legend', 'min' => 4000, 'next' => 10000],
    ];

    if (!function_exists('gamipress_get_rank_types')) {
        return [
            'tiers' => apply_filters('djz_gamipress_rank_tiers', $fallback),
            'source' => 'fallback',
        ];
    }

    $rank_types = gamipress_get_rank_types();
    // NOTA: array_key_first pode retornar ordem não previsível. Use o filtro 'djz_gamipress_rank_slug' para especificar.
    $rank_slug = apply_filters('djz_gamipress_rank_slug', !empty($rank_types) ? array_key_first($rank_types) : null, $rank_types);
    if (!$rank_slug) {
        return [
            'tiers' => apply_filters('djz_gamipress_rank_tiers', $fallback),
            'source' => 'fallback',
        ];
    }

    $ranks = get_posts([
        'post_type' => $rank_slug,
        'post_status' => 'publish',
        'numberposts' => -1,
        'orderby' => 'menu_order',
        'order' => 'ASC',
    ]);

    if (empty($ranks)) {
        return [
            'tiers' => apply_filters('djz_gamipress_rank_tiers', $fallback),
            'source' => 'fallback',
        ];
    }

    $tiers = [];
    update_meta_cache('post', wp_list_pluck($ranks, 'ID'));
    foreach ($ranks as $rank) {
        $min_points = (int) get_post_meta($rank->ID, '_gamipress_points_required', true);
        if ($min_points <= 0) {
            $min_points = (int) get_post_meta($rank->ID, '_gamipress_points', true);
        }

        $tiers[] = [
            'name' => $rank->post_title,
            'min' => max(0, $min_points),
            'next' => 0,
        ];
    }

    usort($tiers, function ($a, $b) {
        return $a['min'] <=> $b['min'];
    });

    $count = count($tiers);
    for ($i = 0; $i < $count; $i++) {
        $next_min = $tiers[$i + 1]['min'] ?? 0;
        if ($next_min <= $tiers[$i]['min']) {
            $next_min = $tiers[$i]['min'] + 1000;
        }
        $tiers[$i]['next'] = $next_min;
    }

    return [
        'tiers' => apply_filters('djz_gamipress_rank_tiers', $tiers),
        'source' => 'gamipress',
    ];
}

/**
 * --------------------------------------------------
 * CORS
 * --------------------------------------------------
 */
function djz_allowed_origins(): array
{
    return [
        'https://djzeneyer.com',
        'https://www.djzeneyer.com',
        'http://localhost:5173',
        'http://127.0.0.1:5173',
    ];
}

/**
 * --------------------------------------------------
 * Theme Setup & Translations (CORRETO PARA WP 6.7)
 * --------------------------------------------------
 */
add_action('after_setup_theme', function () {

    load_theme_textdomain('djzeneyer', get_template_directory() . '/languages');

    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('woocommerce');
    add_theme_support('html5', [
        'search-form',
        'comment-form',
        'comment-list',
        'gallery',
        'caption',
    ]);

    register_nav_menus([
        'primary_menu' => __('Menu Principal', 'djzeneyer'),
    ]);
}, 0);

function djz_is_native_woocommerce_page(): bool
{
    if (!function_exists('is_woocommerce')) {
        return false;
    }

    return is_woocommerce()
        || (function_exists('is_cart') && is_cart())
        || (function_exists('is_checkout') && is_checkout())
        || (function_exists('is_account_page') && is_account_page());
}

add_action('wp', function () {
    if (!djz_is_native_woocommerce_page()) {
        return;
    }

    remove_filter('document_title_parts', '__return_empty_array', 9999);
    add_action('wp_head', '_wp_render_title_tag', 1);
}, 0);

add_filter('document_title_parts', function ($parts) {
    if (!djz_is_native_woocommerce_page()) {
        return $parts;
    }

    if (function_exists('is_shop') && is_shop()) {
        $parts['title'] = __('Shop', 'djzeneyer');
    }

    $parts['site'] = (string) get_bloginfo('name');
    return $parts;
}, 20);

add_action('wp_head', function () {
    if (!djz_is_native_woocommerce_page()) {
        return;
    }

    $description = __('Official Zen Eyer shop for Brazilian Zouk music, event tickets, digital releases, and selected artist products.', 'djzeneyer');
    echo '<meta name="description" content="' . esc_attr($description) . '">' . "\n";
    ?>
    <style id="djz-woocommerce-lighthouse-css" nonce="<?php echo esc_attr(djz_csp_nonce()); ?>">
        .woocommerce ul.products li.product .button,
        .woocommerce-page ul.products li.product .button {
            align-items: center;
            display: inline-flex;
            justify-content: center;
            min-height: 44px;
            min-width: 44px;
            padding: 12px 16px;
        }

        .woocommerce ul.products li.product,
        .woocommerce-page ul.products li.product {
            margin-bottom: 32px;
        }

        .woocommerce ul.products li.product a img,
        .woocommerce-page ul.products li.product a img {
            aspect-ratio: 1 / 1;
            height: auto;
            max-width: 320px;
            object-fit: cover;
            width: 100%;
        }
    </style>
    <?php
}, 20);

/**
 * --------------------------------------------------
 * REST API CORS
 * --------------------------------------------------
 */
add_action('rest_api_init', function () {
    add_filter('rest_pre_serve_request', function ($served) {
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        $allowed = djz_allowed_origins();

        if (in_array($origin, $allowed, true)) {
            header('Access-Control-Allow-Origin: ' . esc_url_raw($origin));
            header('Access-Control-Allow-Credentials: true');
            header('Vary: Origin', false);
        }

        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization, X-WP-Nonce, Nonce');

        if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
            status_header(200);
            exit;
        }

        return $served;
    }, 15);
});

// A Store API devolve o nonce no cabeçalho `Nonce`; origens cruzadas só o leem se exposto.
add_filter('rest_exposed_cors_headers', static function (array $headers): array {
    $headers[] = 'Nonce';
    return $headers;
});

/**
 * --------------------------------------------------
 * Cookies
 * --------------------------------------------------
 */
add_filter('woocommerce_cookie_duration', function ($duration) {
    session_set_cookie_params($duration, COOKIEPATH, COOKIE_DOMAIN, is_ssl(), true);
    return $duration;
});

/**
 * --------------------------------------------------
 * Performance
 * --------------------------------------------------
 */
add_filter('script_loader_tag', function ($tag, $handle) {
    if (is_admin()) {
        return $tag;
    }

    $defer_scripts = ['vite', 'index', 'webfontloader', 'react'];

    foreach ($defer_scripts as $script) {
        if (strpos($handle, $script) !== false) {
            return str_replace(' src', ' defer src', $tag);
        }
    }

    return $tag;
}, 10, 2);

add_filter('style_loader_src', 'djz_remove_query_strings', 10);
add_filter('script_loader_src', 'djz_remove_query_strings', 10);

function djz_remove_query_strings($src)
{
    return remove_query_arg('ver', $src);
}

// preconnect já está em header.php antes do wp_head(); dns-prefetch seria redundante e mais fraco.

add_filter('wp_lazy_loading_enabled', '__return_true');

// Miniaturas de PNG saem em WebP (a arte dos produtos é enviada em PNG).
// Vale para novos uploads; imagens antigas precisam ter as miniaturas regeradas.
add_filter('image_editor_output_format', function ($formats) {
    if (wp_image_editor_supports(['mime_type' => 'image/webp'])) {
        $formats['image/png'] = 'image/webp';
    }

    return $formats;
});

add_filter('wp_get_attachment_image_attributes', function ($attr) {
    static $first = true;

    if ($first && is_front_page()) {
        $attr['fetchpriority'] = 'high';
        $first = false;
    }

    return $attr;
}, 10);

/**
 * --------------------------------------------------
 * Database
 * --------------------------------------------------
 */
add_action('after_switch_theme', function () {
    global $wpdb;
    $wpdb->query("CREATE INDEX IF NOT EXISTS idx_autoload ON {$wpdb->options} (autoload)");
});

add_action('wp_scheduled_delete', function () {
    global $wpdb;
    $wpdb->query(
        "DELETE FROM {$wpdb->options}
         WHERE option_name LIKE '_transient_timeout_%'
         AND option_value < UNIX_TIMESTAMP()"
    );
});

/**
 * --------------------------------------------------
 * SEO
 * --------------------------------------------------
 */
add_filter('wpseo_canonical', 'djz_fix_canonical_slash');
add_filter('rank_math/frontend/canonical', 'djz_fix_canonical_slash');
add_filter('get_canonical_url', 'djz_fix_canonical_slash');

function djz_fix_canonical_slash($url)
{
    if (!is_string($url)) {
        return $url;
    }

    // Se tiver query string (?), não adiciona barra (evita quebrar assets versionados)
    if (strpos($url, '?') !== false) {
        return $url;
    }

    // Se não terminar em barra E não for um arquivo (extensão 2-4 letras)
    if (
        substr($url, -1) !== '/' &&
        !preg_match('/\.[a-z]{2,4}$/i', $url)
    ) {
        return $url . '/';
    }

    return $url;
}
