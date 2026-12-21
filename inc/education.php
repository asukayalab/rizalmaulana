<?php
namespace Rizal;
if (!defined('ABSPATH')) { exit; }

function education_category(): int {
    $category = get_category_by_slug('edukasi');
    return $category ? (int) $category->term_id : 0;
}

function is_education_article(): bool {
    $category = education_category();
    return $category > 0 && is_singular('post') && has_category($category, get_queried_object_id());
}

function education_date(bool $compact = false): void {
    ?>
    <time class="education-date" datetime="<?php echo esc_attr(get_the_date('Y-m-d')); ?>">
        <span><?php echo esc_html(get_the_date('d')); ?></span>
        <?php if ($compact): ?>
            <?php echo esc_html(get_the_date('m / y')); ?>
        <?php else: ?>
            <?php echo esc_html(get_the_date('F')); ?><br><?php echo esc_html(get_the_date('Y')); ?>
        <?php endif; ?>
    </time>
    <?php
}

function education_topic(int $category): void {
    $topics = array_filter(get_the_category(), static fn ($term) => (int) $term->term_id !== $category);
    if ($topics) {
        echo '<p class="education-category">' . esc_html(implode(', ', wp_list_pluck($topics, 'name'))) . '</p>';
    }
}
