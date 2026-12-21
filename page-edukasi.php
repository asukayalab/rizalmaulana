<?php
/**
 * Template Name: Edukasi Rizal
 */
if (!defined('ABSPATH')) { exit; }

use function Rizal\{education_category, education_date, education_topic, icon, link};

get_header();
$category = education_category();
$requested = $_GET['halaman'] ?? '';
$archive_page = is_string($requested) && ctype_digit($requested) ? max(1, (int) $requested) : 1;
$grid = ($_GET['tampilan'] ?? '') === 'grid';
$archive = get_permalink(get_queried_object_id());
$query = null;
$archive_pages = 0;
$total = 0;
$page_size = 10;

if ($category && !post_password_required()) {
    $args = [
        'post_type' => 'post',
        'post_status' => 'publish',
        'category__in' => [$category],
        'has_password' => false,
        'posts_per_page' => $page_size,
        'ignore_sticky_posts' => true,
        'orderby' => ['date' => 'DESC', 'ID' => 'DESC'],
    ];
    // Count from the first page, including when the requested offset is beyond the archive.
    $query = new WP_Query($args);
    $total = (int) $query->found_posts;
    $archive_pages = (int) $query->max_num_pages;
    $archive_page = min($archive_page, max(1, $archive_pages));
    if ($archive_page > 1) {
        $query = new WP_Query($args + ['paged' => $archive_page, 'no_found_rows' => true]);
    }
}

$url = static function (int $number, bool $show_grid) use ($archive): string {
    return add_query_arg([
        'halaman' => $number > 1 ? $number : false,
        'tampilan' => $show_grid ? 'grid' : false,
    ], $archive);
};
?>
<main id="main" class="education-wrap education-archive">
    <div class="education-toolbar">
        <h1 class="education-label"><?php the_title(); ?></h1>
        <?php if ($query && $query->have_posts()): ?>
            <a class="pill" href="<?php echo esc_url($url($archive_page, !$grid)); ?>"><?php echo $grid ? 'Tampilan daftar' : 'Tampilan grid'; ?></a>
        <?php endif; ?>
    </div>
    <?php if (post_password_required()): ?>
        <?php echo get_the_password_form(); ?>
    <?php elseif ($query && $query->have_posts()): ?>
        <div id="education-list"<?php if ($grid): ?> class="education-grid"<?php endif; ?>>
            <?php while ($query->have_posts()): $query->the_post(); ?>
                <article class="education-row" data-reveal>
                    <?php education_date(true); ?>
                    <h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2>
                    <div class="education-summary-block">
                        <p class="education-summary"><?php echo esc_html(wp_strip_all_tags(get_the_excerpt())); ?></p>
                        <div class="education-actions">
                            <?php education_topic($category); ?>
                            <?php link(get_permalink(), 'Lanjut Membaca', 'education-link'); ?>
                        </div>
                    </div>
                </article>
            <?php endwhile; wp_reset_postdata(); ?>
        </div>
        <?php $shown = min($total, ($archive_page - 1) * $page_size + $query->post_count); ?>
        <nav class="education-pagination" aria-label="Halaman artikel">
            <?php if ($archive_page > 1): ?>
                <a class="pill" aria-label="Halaman sebelumnya" href="<?php echo esc_url($url($archive_page - 1, $grid)); ?>"><?php echo icon('left'); ?></a>
            <?php else: ?>
                <button class="pill" type="button" aria-label="Halaman sebelumnya" disabled><?php echo icon('left'); ?></button>
            <?php endif; ?>
            <span aria-label="<?php echo esc_attr(sprintf('%d dari %d artikel', $shown, $total)); ?>"><?php echo (int) $shown; ?> / <?php echo (int) $total; ?></span>
            <?php if ($archive_page < $archive_pages): ?>
                <a class="pill" aria-label="Halaman berikutnya" href="<?php echo esc_url($url($archive_page + 1, $grid)); ?>"><?php echo icon('right'); ?></a>
            <?php else: ?>
                <button class="pill" type="button" aria-label="Halaman berikutnya" disabled><?php echo icon('right'); ?></button>
            <?php endif; ?>
        </nav>
    <?php else: ?>
        <p>Belum ada artikel edukasi.</p>
    <?php endif; ?>
</main>
<?php get_footer(); ?>
