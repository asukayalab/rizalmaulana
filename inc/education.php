<?php
namespace Rizal;
if (!defined('ABSPATH')) { exit; }

function education_category(): int {
    $category = get_category_by_slug('edukasi');
    return $category ? (int) $category->term_id : 0;
}

function is_education_article(): bool {
    $category = education_category();
    return is_singular('fwf_rm_education')
        || ($category > 0 && is_singular('post') && has_category($category, get_queried_object_id()));
}

add_action('registered_post_type_fwf_rm_education', static function (): void {
    register_taxonomy_for_object_type('category', 'fwf_rm_education');
});

function education_query(array $args): \WP_Query {
    $type = 'fwf_rm_education';
    $category = get_category_by_slug('edukasi');
    $types = $category ? [$type, 'post'] : [$type];
    $query = new \WP_Query();
    $include_legacy = static function (string $where, \WP_Query $current) use ($query, $category, $type): string {
        if ($current !== $query || !$category) {
            return $where;
        }

        global $wpdb;
        return $where . $wpdb->prepare(
            " AND ({$wpdb->posts}.post_type = %s OR EXISTS (
                SELECT 1 FROM {$wpdb->term_relationships}
                WHERE object_id = {$wpdb->posts}.ID AND term_taxonomy_id = %d
            ))",
            $type,
            $category->term_taxonomy_id
        );
    };
    add_filter('posts_where', $include_legacy, 10, 2);
    try {
        $query->query($args + [
            'post_type' => $types,
            'post_status' => 'publish',
            'has_password' => false,
            'ignore_sticky_posts' => true,
        ]);
    } finally {
        remove_filter('posts_where', $include_legacy, 10);
    }
    return $query;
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
