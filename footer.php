<?php if (!defined('ABSPATH')) { exit; } ?>
<div class="closing-track">
  <?php if ($args['show_collaboration'] ?? true): ?>
    <?php get_template_part('template-parts/collaboration'); ?>
  <?php endif; ?>
  <?php get_template_part('template-parts/footer'); ?>
</div>
<?php wp_footer(); ?>
</body></html>
