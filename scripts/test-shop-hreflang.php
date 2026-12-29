<?php
/** Run with: php scripts/test-shop-hreflang.php (no WordPress required). */
declare(strict_types=1);
define('ABSPATH', __DIR__);
$filters = [];
$isNativeWoo = true;
$isShop = true;
function add_filter($tag, $callback, ...$rest) { global $filters; $filters[$tag] = $callback; }
function add_action($tag, $callback, ...$rest) {}
function djz_is_native_woocommerce_page() { global $isNativeWoo; return $isNativeWoo; }
function is_shop() { global $isShop; return $isShop; }
require dirname(__DIR__) . '/inc/seo-head.php';
$filter = $filters['pll_rel_hreflang_attributes'];
function check_case(string $name, array $expected, array $actual): void {
    ksort($expected); ksort($actual);
    if ($expected !== $actual) {
        fwrite(STDERR, "FAIL: $name\nexpected " . var_export($expected, true) . "\nactual " . var_export($actual, true) . "\n");
        exit(1);
    }
    echo "PASS: $name\n";
}
$en = 'https://djzeneyer.com/shop/';
$pt = 'https://djzeneyer.com/pt/loja/';
$input = ['en' => $en . '?ref=x', 'pt' => 'https://djzeneyer.com/pt/shop/?ref=x'];
check_case('shop aligns with SPA and sitemap', ['en' => $en, 'pt-BR' => $pt, 'x-default' => $en], $filter($input));
check_case('other languages are preserved', ['en' => $en, 'pt-BR' => $pt, 'x-default' => $en, 'es' => 'https://djzeneyer.com/es/tienda/'], $filter($input + ['es' => 'https://djzeneyer.com/es/tienda/?q=1']));
check_case('missing Portuguese does not invent a translation or default', ['en' => $en], $filter(['en' => $en]));
check_case('existing pt-BR takes precedence', ['en' => $en, 'pt-BR' => $pt, 'x-default' => $en], $filter(['en' => $en, 'pt' => 'https://djzeneyer.com/pt/shop/', 'pt-BR' => $pt]));
$isShop = false;
check_case('other Woo pages retain language labels', ['en' => $en, 'pt' => $pt], $filter($input));
$isNativeWoo = false;
check_case('non-Woo pages remain untouched', $input, $filter($input));
