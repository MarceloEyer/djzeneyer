<?php

if (!defined('ABSPATH')) exit;

/**
 * Extends the WooCommerce Store API cart response for the headless checkout.
 *
 * The Store API only lists payment method IDs. The React checkout also needs the
 * title and description configured in WooCommerce, exposed here under
 * `extensions.zen_commerce.payment_methods`.
 */
class Zen_Commerce_Store_API_Extension {

    public static function register(): void {
        if (!function_exists('woocommerce_store_api_register_endpoint_data')) return;

        woocommerce_store_api_register_endpoint_data([
            'endpoint'        => 'cart',
            'namespace'       => 'zen_commerce',
            'data_callback'   => [self::class, 'get_data'],
            'schema_callback' => [self::class, 'get_schema'],
            'schema_type'     => ARRAY_A,
        ]);
    }

    /** @return array{payment_methods: list<array{id: string, title: string, description: string}>} */
    public static function get_data(): array {
        $methods = [];

        foreach (WC()->payment_gateways()->get_available_payment_gateways() as $gateway) {
            $methods[] = [
                'id'          => (string) $gateway->id,
                'title'       => wp_strip_all_tags((string) $gateway->get_title()),
                'description' => wp_kses_post((string) $gateway->get_description()),
            ];
        }

        return ['payment_methods' => $methods];
    }

    /** @return array<string, array<string, mixed>> */
    public static function get_schema(): array {
        return [
            'payment_methods' => [
                'description' => 'Available payment methods with their public labels.',
                'type'        => 'array',
                'context'     => ['view', 'edit'],
                'readonly'    => true,
            ],
        ];
    }
}
