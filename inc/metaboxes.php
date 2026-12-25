<?php
/**
 * Metaboxes
 * Music link manager (Download, SoundCloud, YouTube)
 */

if (!defined('ABSPATH')) exit;

/**
 * Metabox HTML
 */
function djz_music_links_html($post) {
    $download   = get_post_meta($post->ID, 'audio_url', true);
    $soundcloud = get_post_meta($post->ID, 'soundcloud_url', true);
    $youtube    = get_post_meta($post->ID, 'youtube_url', true);

    wp_nonce_field('zen_save_music', 'zen_music_nonce');
    foreach (['audio_url' => $download, 'soundcloud_url' => $soundcloud, 'youtube_url' => $youtube] as $key => $value) {
        echo '<input type="hidden" name="zen_original_' . esc_attr($key) . '" value="' . esc_attr($value) . '">';
    }
    ?>
    <div style="display:grid;gap:15px;padding:15px;background:#f0f6fc;border:1px solid #cce5ff;border-radius:5px;">

        <div style="border-bottom:1px solid #ddd;padding-bottom:15px;">
            <label for="audio_url" style="font-weight:bold;display:block;margin-bottom:5px;">
                📥 Link de Download (Principal)
            </label>
            <input type="url" id="audio_url" name="audio_url" value="<?php echo esc_attr($download); ?>"
                   style="width:100%;padding:10px;"
                   placeholder="https://drive.google.com/file/d/..." />
            <p style="color:#666;font-size:12px;margin-top:4px;">
                Link que o botão "Download Grátis" vai abrir
            </p>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
            <div>
                <label for="soundcloud_url" style="font-weight:bold;display:block;margin-bottom:5px;">
                    ☁️ SoundCloud
                </label>
                <input type="url" id="soundcloud_url" name="soundcloud_url" value="<?php echo esc_attr($soundcloud); ?>"
                       style="width:100%;padding:8px;"
                       placeholder="https://soundcloud.com/djzeneyer/..." />
            </div>

            <div>
                <label for="youtube_url" style="font-weight:bold;display:block;margin-bottom:5px;">
                    ▶️ YouTube
                </label>
                <input type="url" id="youtube_url" name="youtube_url" value="<?php echo esc_attr($youtube); ?>"
                       style="width:100%;padding:8px;"
                       placeholder="https://youtube.com/watch?v=..." />
            </div>
        </div>
    </div>
    <?php
}

/**
 * Add metabox
 */
if (is_admin()) {
    add_action('add_meta_boxes', function() {
        add_meta_box(
            'zen_music_links',
            '🔗 Links de Distribuição',
            'djz_music_links_html',
            'remixes',
            'normal',
            'high'
        );
    });

    /**
     * Save metabox
     */
    add_action('save_post_remixes', function($post_id) {
        if (!isset($_POST['zen_music_nonce']) || 
            !wp_verify_nonce($_POST['zen_music_nonce'], 'zen_save_music')) return;
        
        if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) return;
        if (!current_user_can('edit_post', $post_id)) return;
        
        $fields = ['audio_url', 'soundcloud_url', 'youtube_url'];
        
        foreach ($fields as $field) {
            $original_key = 'zen_original_' . $field;
            if (!isset($_POST[$field], $_POST[$original_key]) || !is_string($_POST[$field]) || !is_string($_POST[$original_key])) continue;
            $value = esc_url_raw(wp_unslash($_POST[$field]));
            $original = esc_url_raw(wp_unslash($_POST[$original_key]));
            // Preserve edits made in the native custom fields panel when this field was unchanged.
            if ($value !== $original) update_post_meta($post_id, $field, $value);
        }
    });
}

/**
 * Expose to REST API
 */
add_action('rest_api_init', function() {
    register_rest_field('remixes', 'links', [
        'get_callback' => function($object) {
            return [
                'download' => get_post_meta($object['id'], 'audio_url', true),
                'soundcloud' => get_post_meta($object['id'], 'soundcloud_url', true),
                'youtube' => get_post_meta($object['id'], 'youtube_url', true),
            ];
        },
    ]);
});