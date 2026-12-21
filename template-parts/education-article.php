<?php
namespace Rizal;
if (!defined('ABSPATH')) { exit; }

$category = education_category();
$archive = role('education');
$related = new \WP_Query([
    'post_type' => 'post',
    'post_status' => 'publish',
    'category__in' => [$category],
    'post__not_in' => [get_the_ID()],
    'has_password' => false,
    'posts_per_page' => 2,
    'ignore_sticky_posts' => true,
    'no_found_rows' => true,
]);
?>
<article>
    <header class="education-cover">
        <?php if (has_post_thumbnail()): ?>
            <?php the_post_thumbnail('full', ['class' => 'media-image', 'loading' => 'eager', 'fetchpriority' => 'high']); ?>
        <?php else: ?>
            <img class="media-image" src="<?php echo esc_url(get_theme_file_uri('assets/images/education-cover.webp')); ?>" width="1602" height="902" alt="" fetchpriority="high">
        <?php endif; ?>
        <div class="education-wrap education-cover-copy">
            <?php education_date(); ?>
            <?php education_topic($category); ?>
            <h1><?php the_title(); ?></h1>
        </div>
    </header>
    <div class="education-wrap">
        <div class="education-prose">
            <?php the_content(); ?>
            <?php wp_link_pages(); ?>
        </div>
    </div>
</article>
<?php if ($related->have_posts() || $archive !== ''): ?>
    <section class="education-related" aria-label="Navigasi artikel">
        <div class="education-wrap">
            <?php if ($related->have_posts()): ?>
                <h2>Rekomendasi Artikel</h2>
                <?php while ($related->have_posts()): $related->the_post(); ?>
                    <article class="education-row" data-reveal>
                        <?php education_date(); ?>
                        <div>
                            <h3><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h3>
                            <?php education_topic($category); ?>
                        </div>
                        <?php link(get_permalink(), 'Lanjut Membaca', 'education-link'); ?>
                    </article>
                <?php endwhile; wp_reset_postdata(); ?>
            <?php endif; ?>
            <?php if ($archive !== ''): ?>
                <div class="education-return"><?php link($archive, 'Kembali ke Edukasi', 'education-link'); ?></div>
            <?php endif; ?>
        </div>
    </section>
<?php endif; ?>
