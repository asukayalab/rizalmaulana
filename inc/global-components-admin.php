<?php
namespace Rizal;
if (!defined('ABSPATH')) { exit; }

add_action('admin_menu', static function (): void {
    $screen = add_menu_page(
        'Komponen Global',
        'Komponen Global',
        'manage_options',
        'rizal-global-components',
        __NAMESPACE__ . '\render_global_components',
        'dashicons-layout'
    );
    if ($screen) {
        add_action('admin_enqueue_scripts', static function (string $current_screen) use ($screen): void {
            if ($current_screen !== $screen) { return; }
            wp_enqueue_media();
            wp_enqueue_script('rizal-global-components', get_theme_file_uri('assets/global-components-admin.js'), ['media-editor'], wp_get_theme()->get('Version'), true);
        });
    }
});

add_action('admin_init', static function (): void {
    register_setting(GLOBAL_COMPONENTS_OPTION, GLOBAL_COMPONENTS_OPTION, [
        'type' => 'array',
        'sanitize_callback' => __NAMESPACE__ . '\sanitize_global_components',
    ]);
});

function sanitize_global_components(mixed $input): array {
    $stored = get_option(GLOBAL_COMPONENTS_OPTION, []);
    $saved = is_array($stored) ? $stored : [];
    if (!is_array($input)) { return $saved; }

    foreach (global_component_fields() as $fields) {
        foreach ($fields as $key => [$label, $kind]) {
            $raw = $input[$key] ?? null;
            if (!is_string($raw) && !is_int($raw)) { continue; }
            $clean = match ($kind) {
                'image' => absint($raw),
                'url' => esc_url_raw((string) $raw, ['https', 'http']),
                'textarea' => sanitize_textarea_field((string) $raw),
                default => sanitize_text_field((string) $raw),
            };
            if (($kind === 'image' && $clean && !wp_attachment_is_image($clean))
                || ($kind === 'url' && trim($raw) !== '' && $clean === '')) {
                add_settings_error(GLOBAL_COMPONENTS_OPTION, $key, sprintf('Periksa nilai untuk %s.', $label));
                continue;
            }
            $saved[$key] = $clean;
        }
    }
    return $saved;
}

function render_global_components(): void {
    if (!current_user_can('manage_options')) { return; }
    ?>
    <div class="wrap">
        <h1>Komponen Global</h1>
        <?php settings_errors(GLOBAL_COMPONENTS_OPTION); ?>
        <form action="options.php" method="post">
            <?php settings_fields(GLOBAL_COMPONENTS_OPTION); ?>
            <?php foreach (global_component_fields() as $section => $fields): ?>
                <h2><?php echo esc_html($section); ?></h2>
                <?php if ($section === 'Navigasi' && has_nav_menu('rizal_primary')): ?>
                    <p>Label item mengikuti menu yang aktif. <a href="<?php echo esc_url(admin_url('nav-menus.php')); ?>">Edit menu utama</a></p>
                <?php endif; ?>
                <table class="form-table" role="presentation">
                    <?php foreach ($fields as $key => [$label, $kind, $default]):
                        $value = global_component_value($key, $default);
                        $name = GLOBAL_COMPONENTS_OPTION . '[' . $key . ']';
                    ?>
                        <tr>
                            <th scope="row"><label for="<?php echo esc_attr($kind === 'image' ? $key . '_select' : $key); ?>"><?php echo esc_html($label); ?></label></th>
                            <td>
                                <?php if ($kind === 'textarea'): ?>
                                    <textarea class="large-text" rows="3" id="<?php echo esc_attr($key); ?>" name="<?php echo esc_attr($name); ?>"><?php echo esc_textarea($value); ?></textarea>
                                <?php elseif ($kind === 'image'): ?>
                                    <div data-rizal-media>
                                        <input type="hidden" id="<?php echo esc_attr($key); ?>" name="<?php echo esc_attr($name); ?>" value="<?php echo esc_attr($value); ?>">
                                        <div data-rizal-preview>
                                            <?php echo wp_get_attachment_image((int) $value, 'thumbnail'); ?>
                                        </div>
                                        <button class="button" type="button" data-rizal-select id="<?php echo esc_attr($key . '_select'); ?>" aria-label="<?php echo esc_attr('Pilih ' . $label); ?>">Pilih gambar</button>
                                        <button class="button" type="button" data-rizal-remove <?php if (!$value): ?>hidden<?php endif; ?>>Hapus gambar</button>
                                    </div>
                                <?php else: ?>
                                    <input class="regular-text" type="<?php echo $kind === 'url' ? 'url' : 'text'; ?>" id="<?php echo esc_attr($key); ?>" name="<?php echo esc_attr($name); ?>" value="<?php echo esc_attr($value); ?>">
                                <?php endif; ?>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                </table>
            <?php endforeach; ?>
            <?php submit_button(); ?>
        </form>
    </div>
    <?php
}
