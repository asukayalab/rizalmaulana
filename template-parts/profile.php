<?php
if (!defined('ABSPATH')) { exit; }
$blueprint = json_decode(file_get_contents(dirname(__DIR__) . '/falcon-blueprint.json'), true);
$groups = $blueprint['definitions']['groups'];
$fields = array_merge($groups['rpf_profile']['fields'], $groups['rpf_career']['fields'], $groups['rpf_records']['fields']);
$defaults = array_column(array_filter($fields, static fn ($field) => isset($field['default'])), 'default', 'key');
$field = static function (string $name) use ($defaults): string {
    $key = 'rpf_' . $name;
    $default = $defaults[$key] ?? '';
    $value = \Rizal\text($key, $default);
    // Falcon WF 0.1 normalises blueprint defaults as single-line text.
    return $value === sanitize_text_field($default) ? $default : $value;
};
$lines = static fn (string $name): array => array_values(array_filter(array_map('trim', preg_split('/\R/u', $field($name))), 'strlen'));
$publication_keys = [
    'fwf_rm_book' => 'books',
    'fwf_rm_journal' => 'publications',
];
$publication_titles = array_fill_keys(array_values($publication_keys), []);
foreach (get_posts([
    'post_type' => array_keys($publication_keys),
    'post_status' => 'publish',
    'has_password' => false,
    'numberposts' => -1,
    'orderby' => ['menu_order' => 'ASC', 'date' => 'DESC', 'ID' => 'DESC'],
]) as $publication) {
    $title = trim(get_the_title($publication));
    if ($title !== '') {
        $publication_titles[$publication_keys[$publication->post_type]][] = $title;
    }
}
$records = [];
foreach (['certificates', 'books', 'publications', 'associations'] as $key) {
    $items = array_values(array_unique(array_merge($publication_titles[$key] ?? [], $lines($key))));
    if ($items) {
        $records[$key] = $items;
    }
}
$portrait = (int) \Rizal\value('rpf_portrait', 0);
$alt = $field('portrait_alt') ?: implode(' ', $lines('name'));
?>
<main id="main" class="rizal-profile">
  <div class="rp-story">
    <div class="rp-portrait">
      <?php
      echo ($portrait ? wp_get_attachment_image($portrait, 'full', false, ['alt' => $alt]) : '')
        ?: '<img src="' . esc_url(get_stylesheet_directory_uri() . '/assets/images/profile-portrait.png?r=2') . '" width="1122" height="1402" alt="' . esc_attr($alt) . '">';
      ?>
    </div>
    <section class="rp-opening" aria-label="Pembuka">
      <p class="rp-tagline"><?php echo esc_html($field('tagline')); ?></p>
    </section>
    <section class="rp-intro" aria-labelledby="rp-name">
      <div class="rp-copy">
        <p class="rp-tagline-target" aria-hidden="true"><?php echo esc_html($field('tagline')); ?></p>
        <h1 id="rp-name"><?php foreach ($lines('name') as $line): ?><span><span data-rp-intro><?php echo esc_html($line); ?></span></span><?php endforeach; ?></h1>
        <ul><?php foreach ($lines('roles') as $line): ?><li><span data-rp-role><?php echo esc_html($line); ?></span></li><?php endforeach; ?></ul>
      </div>
    </section>
    <div class="rp-photo-travel" aria-hidden="true"></div>
    <section class="rp-quote" aria-label="Kutipan">
      <blockquote>
        <span class="rp-quote-mark" aria-hidden="true" data-rp-quote-line>“</span>
        <p><?php foreach (preg_split('/\s+/u', $field('quote'), -1, PREG_SPLIT_NO_EMPTY) as $word): ?><span data-rp-quote-word><?php echo esc_html($word); ?></span> <?php endforeach; ?></p>
        <cite data-rp-quote-line><?php echo esc_html($field('attribution')); ?></cite>
      </blockquote>
    </section>
    <section class="rp-stats" aria-label="Pencapaian">
      <dl><?php foreach ($lines('stats') as $row):
          [$value, $label] = array_pad(array_map('trim', explode('|', $row, 2)), 2, '');
          if ($label === '') { continue; }
          preg_match('/^(\d+)(.*)$/u', $value, $parts);
      ?>
        <div class="rp-stat"><dt><?php echo esc_html($label); ?></dt><dd><?php if ($parts): ?><span data-rp-count="<?php echo esc_attr($parts[1]); ?>"><?php echo esc_html($parts[1]); ?></span><?php echo esc_html($parts[2]); else: echo esc_html($value); endif; ?></dd></div>
      <?php endforeach; ?></dl>
    </section>
    <section class="rp-timeline">
      <h2 data-rp-reveal><?php echo nl2br(esc_html($field('timeline_title'))); ?></h2>
      <ol>
        <?php foreach ($lines('timeline') as $row):
            [$period, $title, $place] = array_pad(array_map('trim', explode('|', $row, 3)), 3, '');
        ?>
          <li><div data-rp-reveal><strong><?php echo esc_html($period); ?></strong><p><?php echo esc_html($title); ?></p><p><?php echo esc_html($place); ?></p></div></li>
        <?php endforeach; ?>
      </ol>
    </section>
  </div>
  <?php if ($records): ?>
  <div class="rp-records">
    <div class="rp-record-frame">
      <?php foreach ($records as $key => $items): ?>
        <section class="rp-record">
          <h2><span><?php echo esc_html($field($key . '_title')); ?></span></h2>
          <ul><?php foreach ($items as $line): ?><li><?php echo esc_html($line); ?></li><?php endforeach; ?></ul>
        </section>
      <?php endforeach; ?>
    </div>
  </div>
  <?php endif; ?>
</main>
