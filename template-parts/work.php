<?php
if (!defined('ABSPATH')) { exit; }

use function Rizal\icon;
use function Rizal\role;
use function Rizal\text;
use function Rizal\value;

$projects = [];
foreach (get_posts([
    'post_type' => 'fwf_rm_project',
    'post_status' => 'publish',
    'has_password' => false,
    'numberposts' => -1,
]) as $project) {
    $id = $project->ID;
    $cover = (int) value('rp_cover', 0, $id) ?: get_post_thumbnail_id($id);
    $photos = [];
    foreach (array_unique([$cover, (int) value('rp_gallery_2', 0, $id), (int) value('rp_gallery_3', 0, $id), (int) value('rp_gallery_4', 0, $id)]) as $image) {
        $url = $image ? wp_get_attachment_image_url($image, 'large') : '';
        if ($url) {
            $photos[] = ['url' => $url, 'alt' => get_post_meta($image, '_wp_attachment_image_alt', true)];
        }
    }

    $categories = wp_get_post_terms($id, 'fwf_rm_project_cat', ['fields' => 'names']);
    if (is_wp_error($categories) || !$categories) {
        $legacy_category = text('rp_type', '', $id);
        $categories = $legacy_category === '' ? [] : [$legacy_category];
    }
    $category = implode(', ', $categories);
    $period = text('rp_period', '', $id);
    $location = text('rp_location', '', $id);
    $scope = array_values(array_unique(array_filter(array_map('trim', preg_split('/\R/', text('rp_scope', '', $id))))));
    $projects[] = [
        'title' => get_the_title($id),
        'meta' => implode(' / ', array_filter([$category, $period])),
        'image' => $cover ? wp_get_attachment_image_url($cover, 'medium_large') : ($photos[0]['url'] ?? ''),
        'url' => get_permalink($id),
        'category' => $categories,
        'period' => $period,
        'location' => $location,
        'scope' => $scope,
        'photos' => $photos,
    ];
}

$read_publications = static function (string $type, string $key, array $columns): array {
    $items = [];
    foreach (get_posts([
        'post_type' => $type,
        'post_status' => 'publish',
        'has_password' => false,
        'numberposts' => -1,
        'orderby' => ['menu_order' => 'ASC', 'date' => 'DESC', 'ID' => 'DESC'],
    ]) as $publication) {
        $id = $publication->ID;
        $item = [
            'title' => get_the_title($id),
            'abstract' => trim(wp_strip_all_tags(get_the_excerpt($id))),
        ];
        foreach (array_diff($columns, ['title', 'abstract']) as $column) {
            $item[$column] = $column === 'image'
                ? (get_the_post_thumbnail_url($id, 'medium_large') ?: '')
                : text('rpub_' . $column, '', $id);
        }
        $items[] = $item;
    }

    // Existing Karya pages can still have publications stored as text rows.
    foreach (preg_split('/\R/', text($key)) as $line) {
        $values = array_map('trim', explode('|', $line, count($columns)));
        if ($values[0] === '') { continue; }
        $items[] = array_combine($columns, array_pad($values, count($columns), ''));
    }
    return $items;
};

$sections = [
    'projects' => ['Portofolio Proyek', $projects, 10, ''],
    'journals' => ['Jurnal', $read_publications('fwf_rm_journal', 'rw_journals', ['title', 'year', 'abstract']), 5, 'jurnal / publikasi ilmiah'],
    'books' => ['Buku', $read_publications('fwf_rm_book', 'rw_books', ['title', 'year', 'edition', 'image', 'tokopedia', 'shopee', 'abstract']), 5, 'buku'],
];
$section_ids = ['projects' => 'bangunan', 'journals' => 'jurnal', 'books' => 'buku'];
$contact = role('contact') ?: '#kolaborasi';
$filters = ['sort' => 'Urutkan Nama', 'category' => 'Kategori', 'location' => 'Lokasi', 'period' => 'Periode', 'scope' => 'Lingkup Kerja'];
$filter_options = ['sort' => ['asc' => 'A–Z', 'desc' => 'Z–A']];
foreach (array_slice(array_keys($filters), 1) as $field) {
    $values = [];
    foreach ($projects as $project) {
        foreach ((array) $project[$field] as $option) {
            if ($option !== '') { $values[$option] = $option; }
        }
    }
    natcasesort($values);
    $filter_options[$field] = $values;
}
?>
<main id="main" class="work-page">
    <section class="work-intro" aria-labelledby="work-title">
        <div class="work-intro-copy">
            <h1 id="work-title"><?php echo esc_html(text('rw_intro', "Struktur yang Terukur.\nArsitektur yang Tanpa Batas.")); ?></h1>
        </div>
    </section>

    <?php foreach ($sections as $key => [$label, $items, $page_size, $topic]): ?>
        <?php
        $is_project = $key === 'projects';
        $is_book = $key === 'books';
        $title_id = 'work-' . $key . '-title';
        ?>
        <section id="<?php echo esc_attr($section_ids[$key]); ?>" class="work-section work-<?php echo esc_attr($key); ?>" aria-labelledby="<?php echo esc_attr($title_id); ?>" data-work-section data-page-size="<?php echo esc_attr($page_size); ?>">
            <?php if ($is_project): ?>
                <img class="work-portrait" src="<?php echo esc_url(get_stylesheet_directory_uri() . '/assets/images/profile-portrait.png'); ?>" width="1122" height="1402" alt="" loading="lazy" decoding="async">
            <?php endif; ?>
            <div class="work-container">
                <h2 class="work-label" id="<?php echo esc_attr($title_id); ?>"><?php echo esc_html($label); ?></h2>
                <?php if ($items): ?>
                    <div class="work-grid" data-work-reveal>
                        <ol class="work-list" aria-label="<?php echo esc_attr($label); ?>">
                            <?php foreach ($items as $index => $item): ?>
                                <?php $panel_id = 'work-' . $key . '-' . $index; ?>
                                <li class="work-row<?php echo $index === 0 ? ' is-active' : ''; ?>" data-work-row<?php if ($is_project): ?>
                                    data-title="<?php echo esc_attr($item['title']); ?>"
                                    data-category="<?php echo esc_attr(wp_json_encode($item['category'])); ?>"
                                    data-location="<?php echo esc_attr($item['location']); ?>"
                                    data-period="<?php echo esc_attr($item['period']); ?>"
                                    data-scope="<?php echo esc_attr(json_encode($item['scope'], JSON_HEX_AMP | JSON_INVALID_UTF8_SUBSTITUTE)); ?>"
                                <?php endif; ?>>
                                    <button type="button" class="work-choice" aria-controls="<?php echo esc_attr($panel_id); ?>" aria-pressed="<?php echo $index === 0 ? 'true' : 'false'; ?>" data-work-choice>
                                        <span class="work-number" data-work-number aria-hidden="true"><?php echo esc_html(sprintf('%02d', $index + 1)); ?></span>
                                        <span class="work-name">
                                            <span><?php echo esc_html($item['title']); ?></span>
                                            <?php if (!empty($item['meta'])): ?><small><?php echo esc_html($item['meta']); ?></small><?php endif; ?>
                                        </span>
                                    </button>
                                    <?php if ($is_project && $item['url']): ?>
                                        <a class="work-open work-arrow" data-work-open aria-controls="work-project-detail" aria-expanded="false" href="<?php echo esc_url($item['url']); ?>" aria-label="<?php echo esc_attr('Buka proyek ' . $item['title']); ?>"><?php echo icon(); ?></a>
                                    <?php endif; ?>
                                </li>
                            <?php endforeach; ?>
                        </ol>
                        <div class="work-panels">
                            <?php foreach ($items as $index => $item): ?>
                                <div id="<?php echo esc_attr('work-' . $key . '-' . $index); ?>" class="work-panel" data-work-panel<?php echo $index !== 0 ? ' hidden' : ''; ?>>
                                    <?php if ($is_project): ?>
                                        <?php if (!empty($item['image'])): ?><img src="<?php echo esc_url($item['image']); ?>" alt="" loading="lazy" decoding="async"><?php endif; ?>
                                    <?php else: ?>
                                        <div class="work-abstract">
                                            <?php if ($item['year'] !== ''): ?><p><?php echo esc_html(($is_book ? 'Tahun terbit: ' : 'Tahun publikasi: ') . $item['year']); ?></p><?php endif; ?>
                                            <?php if ($is_book && $item['edition'] !== ''): ?><p><?php echo esc_html('Cetakan ke-' . $item['edition']); ?></p><?php endif; ?>
                                            <?php if ($item['abstract'] !== ''): ?>
                                                <h3>Abstrak</h3>
                                                <p><?php echo esc_html($item['abstract']); ?></p>
                                            <?php endif; ?>
                                        </div>
                                        <?php if ($is_book): ?>
                                            <div class="work-book-media">
                                                <?php $cover_url = esc_url($item['image'], ['http', 'https']); ?>
                                                <div class="work-cover"><?php if ($cover_url !== ''): ?><img src="<?php echo $cover_url; ?>" alt="<?php echo esc_attr('Sampul ' . $item['title']); ?>" loading="lazy" decoding="async"><?php endif; ?></div>
                                                <?php foreach (['tokopedia' => 'Tokopedia', 'shopee' => 'Shopee'] as $shop => $name): ?>
                                                    <?php $shop_url = esc_url($item[$shop], ['http', 'https']); ?>
                                                    <?php if ($shop_url !== ''): ?><a href="<?php echo $shop_url; ?>"><?php echo esc_html('Beli via ' . $name); ?></a><?php endif; ?>
                                                <?php endforeach; ?>
                                            </div>
                                        <?php endif; ?>
                                    <?php endif; ?>
                                </div>
                            <?php endforeach; ?>
                        </div>
                    </div>
                    <?php if ($is_project): ?>
                        <p class="work-empty" data-work-no-results role="status" hidden>Tidak ada proyek yang cocok.</p>
                    <?php endif; ?>
                    <div class="work-tools">
                        <?php if ($topic !== ''): ?>
                            <a class="work-contact" href="<?php echo esc_url($contact); ?>"><?php echo esc_html('Hubungi Rizal Maulana untuk diskusi lebih lanjut mengenai ' . $topic . '.'); ?></a>
                        <?php endif; ?>
                        <div class="work-pagination" data-work-pagination hidden role="group" aria-label="<?php echo esc_attr('Navigasi ' . $label); ?>">
                            <?php if ($is_project): ?>
                                <button class="work-display work-filter-toggle" type="button" aria-expanded="false" aria-controls="work-project-filters" data-work-filter-toggle>Tampilan</button>
                            <?php else: ?>
                                <span class="work-display">Tampilan</span>
                            <?php endif; ?>
                            <button type="button" class="work-arrow work-prev" data-work-prev aria-label="Halaman sebelumnya"><?php echo icon(); ?></button>
                            <span data-work-count aria-live="polite"></span>
                            <button type="button" class="work-arrow" data-work-next aria-label="Halaman berikutnya"><?php echo icon(); ?></button>
                        </div>
                        <?php if ($is_project): ?>
                            <div class="work-filters" id="work-project-filters" data-work-filters role="group" aria-label="Tampilan portofolio" hidden>
                                <?php foreach ($filters as $field => $filter_label): ?>
                                    <label>
                                        <span><?php echo esc_html($filter_label); ?></span>
                                        <select name="<?php echo esc_attr($field); ?>" autocomplete="off">
                                            <option value="">Default</option>
                                            <?php foreach ($filter_options[$field] as $id => $option): ?>
                                                <option value="<?php echo esc_attr($id); ?>"><?php echo esc_html($option); ?></option>
                                            <?php endforeach; ?>
                                        </select>
                                    </label>
                                <?php endforeach; ?>
                            </div>
                        <?php endif; ?>
                    </div>
                <?php else: ?>
                    <p class="work-empty">Belum ada entri.</p>
                <?php endif; ?>
            </div>
            <?php if ($is_project && $items): ?>
                <aside class="work-project-detail" id="work-project-detail" role="dialog" data-work-detail hidden>
                    <button class="work-detail-close" type="button" aria-label="Tutup detail proyek" data-work-detail-close>×</button>
                    <div data-work-detail-content></div>
                </aside>
                <?php foreach ($items as $item): ?>
                    <template data-work-detail-template>
                        <?php if ($item['photos']): ?>
                            <div class="work-detail-gallery" data-work-gallery>
                                <?php foreach ($item['photos'] as $index => $photo): ?>
                                    <img src="<?php echo esc_url($photo['url']); ?>" alt="<?php echo esc_attr($photo['alt']); ?>" data-work-slide<?php echo $index ? ' hidden loading="lazy"' : ''; ?> decoding="async">
                                <?php endforeach; ?>
                            </div>
                            <?php if (count($item['photos']) > 1): ?>
                                <div class="work-detail-controls" aria-label="Navigasi foto proyek" role="group">
                                    <div class="work-detail-dots">
                                        <?php foreach ($item['photos'] as $index => $photo): ?>
                                            <button type="button" aria-label="<?php echo esc_attr('Foto ' . ($index + 1)); ?>" aria-pressed="<?php echo $index ? 'false' : 'true'; ?>" data-work-dot></button>
                                        <?php endforeach; ?>
                                    </div>
                                    <button type="button" class="work-arrow work-prev" aria-label="Foto sebelumnya" data-work-gallery-prev><?php echo icon(); ?></button>
                                    <button type="button" class="work-arrow" aria-label="Foto berikutnya" data-work-gallery-next><?php echo icon(); ?></button>
                                </div>
                            <?php endif; ?>
                        <?php endif; ?>
                        <h3 data-work-detail-title><?php echo esc_html($item['title']); ?></h3>
                        <div class="work-detail-meta">
                            <div>
                                <?php if ($item['category']): ?><p><?php echo esc_html('Kategori: ' . implode(', ', $item['category'])); ?></p><?php endif; ?>
                                <?php foreach (['period' => 'Periode', 'location' => 'Lokasi'] as $field => $caption): ?>
                                    <?php if ($item[$field] !== ''): ?><p><?php echo esc_html($caption . ': ' . $item[$field]); ?></p><?php endif; ?>
                                <?php endforeach; ?>
                            </div>
                            <?php if ($item['scope']): ?>
                                <div>
                                    <p>Lingkup Kerja:</p>
                                    <ul>
                                        <?php foreach ($item['scope'] as $scope): ?><li><?php echo esc_html($scope); ?></li><?php endforeach; ?>
                                    </ul>
                                </div>
                            <?php endif; ?>
                        </div>
                    </template>
                <?php endforeach; ?>
            <?php endif; ?>
        </section>
    <?php endforeach; ?>
</main>
