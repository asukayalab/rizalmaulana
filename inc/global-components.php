<?php
namespace Rizal;
if (!defined('ABSPATH')) { exit; }

const GLOBAL_COMPONENTS_OPTION = 'rizal_global_components';

function global_social_labels(): array {
    return [
        'rh_social_instagram' => 'Instagram',
        'rh_social_threads' => 'Threads',
        'rh_social_whatsapp' => 'WhatsApp',
        'rh_social_google_maps' => 'Google Maps',
        'rh_social_tiktok' => 'TikTok',
    ];
}

function global_component_fields(): array {
    return [
        'Navigasi' => [
            'rh_nav_wordmark' => ['Nama pada navbar', 'text', 'RIZAL MAULANA'],
            'rh_nav_home' => ['Label menu Beranda', 'text', 'Beranda'],
            'rh_nav_profile' => ['Label menu Profil', 'text', 'Profil'],
            'rh_nav_services' => ['Label menu Layanan', 'text', 'Layanan'],
            'rh_nav_work' => ['Label menu Karya', 'text', 'Karya'],
            'rh_nav_education' => ['Label menu Edukasi', 'text', 'Edukasi'],
            'rh_nav_contact' => ['Label menu Kontak', 'text', 'Kontak'],
        ],
        'Kolaborasi' => [
            'rh_contact_label' => ['Label kolaborasi', 'text', 'Kolaborasi'],
            'rh_contact_title' => ['Judul kolaborasi', 'textarea', 'Mari Mulai Percakapan.'],
            'rh_contact_description' => ['Pengantar kolaborasi', 'textarea', 'Konsultasi proyek, kolaborasi profesional, atau diskusi akademik. Kami terbuka untuk berbagi ide dan peluang bersama.'],
            'rh_contact_cta' => ['Label tombol kontak', 'text', 'Kanal Komunikasi'],
            'rh_contact_image' => ['Foto kolaborasi', 'image', 0],
        ],
        'Footer' => [
            'rh_footer_logo' => ['Logo footer', 'image', 0],
            'rh_footer_brand' => ['Identitas ringkas footer', 'text', 'RME'],
            'rh_footer_tagline' => ['Tagline footer', 'text', 'Precision in Every Structure'],
            'rh_footer_name' => ['Nama besar footer', 'text', 'RIZAL MAULANA ENGINEERING'],
            'rh_footer_copyright' => ['Copyright footer', 'text', '© Rizal Maulana Engineering | website by asukayalab'],
            ...array_map(static fn (string $label): array => ['Tautan ' . $label, 'url', ''], global_social_labels()),
        ],
    ];
}

function global_component_value(string $key, string|int $default): string|int {
    $values = get_option(GLOBAL_COMPONENTS_OPTION, []);
    if (is_array($values) && array_key_exists($key, $values)) {
        return is_int($default) ? (int) $values[$key] : (string) $values[$key];
    }

    // Falcon stored these fields as protected metadata on the mapped Beranda page.
    // Read old values until the corresponding field is saved in Komponen Global.
    $home = role('home');
    $id = $home !== '' ? url_to_postid($home) : (int) get_option('page_on_front');
    $meta = '_fwf_' . $key;
    if ($id && !post_password_required($id) && metadata_exists('post', $id, $meta)) {
        $value = get_post_meta($id, $meta, true);
        return is_int($default) ? (int) $value : (string) $value;
    }
    return $default;
}

function global_text(string $key): string {
    foreach (global_component_fields() as $fields) {
        if (isset($fields[$key])) {
            return trim((string) global_component_value($key, $fields[$key][2]));
        }
    }
    return '';
}
