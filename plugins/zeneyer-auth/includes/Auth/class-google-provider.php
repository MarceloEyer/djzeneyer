<?php
/**
 * Google OAuth Provider
 *
 * @package ZenEyer_Auth_Pro
 * @since 2.0.0
 */

namespace ZenEyer\Auth\Auth;

use WP_Error;

if (!defined('ABSPATH')) {
    exit;
}

class Google_Provider {
    use Username_Generator;
    
    /**
     * Login with Google ID token
     *
     * @param string $id_token
     * @return \WP_User|WP_Error
     */
    public static function login_with_token($id_token) {
        $options = get_option('zeneyer_auth_settings', []);
        $client_id = isset($options['google_client_id']) ? trim($options['google_client_id']) : '';
        
        if (empty($client_id)) {
            return new WP_Error(
                'google_config_error',
                __('Google Client ID not configured', 'zeneyer-auth'),
                ['status' => 500]
            );
        }
        
        // Validate token with Google
        $user_data = self::validate_google_token($id_token, $client_id);
        
        if (is_wp_error($user_data)) {
            return $user_data;
        }
        
        // Find or create user
        $user = self::find_or_create_user($user_data);
        
        if (is_wp_error($user)) {
            return $user;
        }
        
        // Bind the account to the Google subject on first login and require the same
        // subject afterwards, so a recycled/changed Google e-mail cannot take over it.
        $google_sub = isset($user_data['sub']) ? (string) $user_data['sub'] : '';
        if ($google_sub === '') {
            return new WP_Error(
                'google_invalid_token',
                __('Invalid or expired Google token', 'zeneyer-auth'),
                ['status' => 401]
            );
        }

        $stored_sub = (string) get_user_meta($user->ID, 'zeneyer_google_id', true);
        if ($stored_sub !== '' && !hash_equals($stored_sub, $google_sub)) {
            return new WP_Error(
                'google_account_mismatch',
                __('This account is linked to a different Google identity', 'zeneyer-auth'),
                ['status' => 403]
            );
        }

        update_user_meta($user->ID, 'zeneyer_google_id', $google_sub);

        // Trigger standard WP login hook for GamiPress and other plugins (streak, achievements, etc.)
        do_action('wp_login', $user->user_login, $user);

        do_action('zeneyer_auth_google_login', $user->ID, $user_data);
        
        return $user;
    }
    
    /**
     * Validate Google ID token
     *
     * @param string $id_token
     * @param string $client_id
     * @return array|WP_Error
     */
    private static function validate_google_token($id_token, $client_id) {
        // Verify the signature locally against Google's public keys (no per-login HTTP call,
        // and the token never travels in a URL).
        $keys = self::get_google_jwks();
        if (is_wp_error($keys)) {
            return $keys;
        }

        try {
            $payload = \Firebase\JWT\JWT::decode($id_token, $keys);
        } catch (\Throwable $e) {
            // Google rotates its signing keys: refresh the cached set once and retry.
            $keys = self::get_google_jwks(true);
            if (is_wp_error($keys)) {
                return $keys;
            }

            try {
                $payload = \Firebase\JWT\JWT::decode($id_token, $keys);
            } catch (\Throwable $retry_error) {
                return new WP_Error(
                    'google_invalid_token',
                    __('Invalid or expired Google token', 'zeneyer-auth'),
                    ['status' => 401]
                );
            }
        }
        
        $body = (array) $payload;
        
        if (isset($body['error']) || empty($body['email'])) {
            return new WP_Error(
                'google_invalid_token',
                __('Invalid or expired Google token', 'zeneyer-auth'),
                ['status' => 401]
            );
        }
        
        // Verify token belongs to our app
        if ($body['aud'] !== $client_id) {
            return new WP_Error(
                'google_client_mismatch',
                __('Token does not belong to this application', 'zeneyer-auth'),
                ['status' => 403]
            );
        }

        // Verify issuer
        $allowed_issuers = ['accounts.google.com', 'https://accounts.google.com'];
        if (!isset($body['iss']) || !in_array($body['iss'], $allowed_issuers, true)) {
            return new WP_Error(
                'google_invalid_issuer',
                __('Invalid token issuer', 'zeneyer-auth'),
                ['status' => 403]
            );
        }
        
        // Verify email is verified (Google returns boolean true or string 'true')
        $email_verified = $body['email_verified'] ?? false;
        if (!$email_verified || ($email_verified !== true && $email_verified !== 'true')) {
            return new WP_Error(
                'google_email_not_verified',
                __('Google email not verified', 'zeneyer-auth'),
                ['status' => 403]
            );
        }
        
        return $body;
    }
    
    /**
     * Fetch Google's public signing keys (JWKS), cached for 6 hours.
     *
     * @param bool $force Ignore the cache and fetch again (used after a key rotation).
     * @return array<string, \Firebase\JWT\Key>|WP_Error
     */
    private static function get_google_jwks($force = false) {
        $jwks = $force ? false : get_transient('zeneyer_google_jwks');

        if (!is_array($jwks) || empty($jwks['keys'])) {
            $response = wp_remote_get(
                'https://www.googleapis.com/oauth2/v3/certs',
                [
                    'timeout' => 10,
                    'sslverify' => true,
                ]
            );

            if (is_wp_error($response) || 200 !== (int) wp_remote_retrieve_response_code($response)) {
                return new WP_Error(
                    'google_connection_error',
                    __('Failed to connect to Google', 'zeneyer-auth'),
                    ['status' => 502]
                );
            }

            $jwks = json_decode(wp_remote_retrieve_body($response), true);
            if (!is_array($jwks) || empty($jwks['keys'])) {
                return new WP_Error(
                    'google_connection_error',
                    __('Failed to connect to Google', 'zeneyer-auth'),
                    ['status' => 502]
                );
            }

            set_transient('zeneyer_google_jwks', $jwks, 6 * HOUR_IN_SECONDS);
        }

        try {
            return \Firebase\JWT\JWK::parseKeySet($jwks);
        } catch (\Throwable $e) {
            return new WP_Error(
                'google_connection_error',
                __('Failed to connect to Google', 'zeneyer-auth'),
                ['status' => 502]
            );
        }
    }

    /**
     * Find or create WordPress user
     *
     * @param array $google_data
     * @return \WP_User|WP_Error
     */
    private static function find_or_create_user($google_data) {
        $email = sanitize_email($google_data['email']);
        
        // Try to find existing user
        $user = get_user_by('email', $email);
        
        if ($user) {
            return $user;
        }
        
        // Check if registration is allowed
        if (!get_option('users_can_register')) {
            return new WP_Error(
                'registration_disabled',
                __('User registration is disabled', 'zeneyer-auth'),
                ['status' => 403]
            );
        }
        
        // Create new user
        $username = self::generate_username($email);
        $password = wp_generate_password(20, true, true);
        
        // Google token already validated above: allow the Security Shield to accept this user_register.
        $user_id = \ZenEyer\Auth\Core\Security_Shield::with_validated_registration(
            static function () use ($username, $password, $email) {
                return wp_create_user($username, $password, $email);
            }
        );
        
        if (is_wp_error($user_id)) {
            return $user_id;
        }
        
        // Update user profile
        wp_update_user([
            'ID' => $user_id,
            'display_name' => isset($google_data['name']) ? sanitize_text_field($google_data['name']) : $username,
            'first_name' => isset($google_data['given_name']) ? sanitize_text_field($google_data['given_name']) : '',
            'last_name' => isset($google_data['family_name']) ? sanitize_text_field($google_data['family_name']) : '',
        ]);
        
        // Store Google profile picture
        if (!empty($google_data['picture'])) {
            update_user_meta($user_id, 'zeneyer_google_avatar', esc_url($google_data['picture']));
        }
        
        do_action('zeneyer_auth_user_created_via_google', $user_id, $google_data);
        
        return get_user_by('id', $user_id);
    }
    
}
