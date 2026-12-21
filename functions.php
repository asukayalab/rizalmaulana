<?php
if (!defined('ABSPATH')) { exit; }
require_once __DIR__ . '/inc/content.php';
require_once __DIR__ . '/inc/global-components.php';
if (is_admin()) {
    require_once __DIR__ . '/inc/global-components-admin.php';
    add_action('admin_menu', static function (): void {
        remove_menu_page('edit.php?post_type=fwf_project');
    }, 999);
}
require_once __DIR__ . '/inc/education.php';

add_action('after_setup_theme', static function (): void {
    register_nav_menus(['rizal_primary' => 'Navigasi utama Rizal']);
});

add_action('wp_enqueue_scripts', static function (): void {
    $version = wp_get_theme()->get('Version') . '-r19';
    $base = get_stylesheet_directory_uri();
    wp_enqueue_style('rizal-fonts', $base . '/assets/fonts.css', ['falcon-theme'], $version);
    wp_enqueue_style('rizal-tokens', $base . '/assets/tokens.css', ['rizal-fonts'], $version);
    wp_enqueue_style('rizal-base', $base . '/assets/base.css', ['rizal-tokens'], $version);
    if (is_page_template('page-maintenance.php')) {
        wp_enqueue_style('rizal-maintenance', $base . '/assets/maintenance.css', ['rizal-base'], $version);
        wp_enqueue_script('rizal-maintenance', $base . '/assets/maintenance.js', [], $version, true);
        return;
    }
    wp_enqueue_style('rizal-site', $base . '/assets/site.css', ['rizal-base'], $version);
    wp_enqueue_script('rizal-site', $base . '/assets/site.js', [], $version, true);
});

add_filter('wp_robots', static function (array $robots): array {
    if (is_page_template('page-maintenance.php')) {
        $robots['noindex'] = true;
        unset($robots['index']);
    }
    return $robots;
});

add_action('wp_enqueue_scripts', static function (): void {
    if (!is_page_template('page-profile.php')) { return; }

    $base = get_stylesheet_directory_uri() . '/assets';
    $version = wp_get_theme()->get('Version') . '-profile-r20';
    wp_enqueue_style('rizal-profile', $base . '/profile.css', ['rizal-site'], $version);
    wp_enqueue_script('rizal-gsap', $base . '/vendor/gsap.min.js', [], '3.13.0', true);
    wp_enqueue_script('rizal-scroll-trigger', $base . '/vendor/ScrollTrigger.min.js', ['rizal-gsap'], '3.13.0', true);
    wp_enqueue_script('rizal-profile', $base . '/profile.js', ['rizal-scroll-trigger'], $version, true);
});

add_action('wp_enqueue_scripts', static function (): void {
    if (!is_page_template('page-services.php')) { return; }

    $base = get_stylesheet_directory_uri() . '/assets';
    $version = wp_get_theme()->get('Version') . '-services-r11';
    wp_enqueue_style('rizal-services', $base . '/services.css', ['rizal-site'], $version);
    wp_enqueue_script('rizal-gsap', $base . '/vendor/gsap.min.js', [], '3.13.0', true);
    wp_enqueue_script('rizal-scroll-trigger', $base . '/vendor/ScrollTrigger.min.js', ['rizal-gsap'], '3.13.0', true);
    wp_enqueue_script('rizal-services', $base . '/services.js', ['rizal-scroll-trigger'], $version, true);
});

add_action('wp_enqueue_scripts', static function (): void {
    if (!is_page_template('page-work.php')) { return; }

    $base = get_stylesheet_directory_uri() . '/assets';
    $version = wp_get_theme()->get('Version') . '-work-r12';
    wp_enqueue_style('rizal-work', $base . '/work.css', ['rizal-site'], $version);
    wp_enqueue_script('rizal-gsap', $base . '/vendor/gsap.min.js', [], '3.13.0', true);
    wp_enqueue_script('rizal-scroll-trigger', $base . '/vendor/ScrollTrigger.min.js', ['rizal-gsap'], '3.13.0', true);
    wp_enqueue_script('rizal-work', $base . '/work.js', ['rizal-scroll-trigger'], $version, true);
});

add_action('wp_enqueue_scripts', static function (): void {
    if (!is_page_template('page-kontak.php') && !(is_page('kontak') && !get_page_template_slug())) {
        return;
    }

    $base = get_stylesheet_directory_uri() . '/assets';
    $version = wp_get_theme()->get('Version') . '-contact-r7';
    wp_enqueue_style('rizal-contact', $base . '/contact.css', ['rizal-site'], $version);
    wp_enqueue_script('rizal-gsap', $base . '/vendor/gsap.min.js', [], '3.13.0', true);
    wp_enqueue_script('rizal-contact', $base . '/contact.js', ['rizal-gsap', 'rizal-site'], $version, true);
});

add_action('wp_enqueue_scripts', static function (): void {
    if (is_page_template('page-edukasi.php') || (is_page('edukasi') && !get_page_template_slug()) || \Rizal\is_education_article()) {
        wp_enqueue_style('rizal-education', get_theme_file_uri('assets/education.css'), ['rizal-site'], wp_get_theme()->get('Version'));
    }
});
