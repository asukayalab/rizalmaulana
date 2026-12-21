<?php
if (!defined('ABSPATH')) { exit; }
use function Rizal\global_social_labels;
use function Rizal\global_text;
use function Rizal\icon;

$brand = global_text('rh_footer_brand') ?: 'RME';
$logoId = (int) \Rizal\global_component_value('rh_footer_logo', 0);
$logo = $logoId ? wp_get_attachment_image($logoId, 'full', false, ['alt' => $brand]) : '';
[$copyrightOwner, $websiteCredit] = array_pad(array_map('trim', explode('|', global_text('rh_footer_copyright'), 2)), 2, '');
$copyrightOwner = preg_replace('/^©\s*(?:\d{4}(?:\s*[-–—]\s*\d{4})?\s*)?/u', '', $copyrightOwner);
$copyrightYears = '2025 – ' . wp_date('Y');
$creditParts = preg_split('/(\basukayalab\b)/iu', $websiteCredit, 2, PREG_SPLIT_DELIM_CAPTURE);
?>
<footer class="rizal-footer paper-section" id="site-footer">
  <div class="container footer-top">
    <p class="footer-brand">
      <?php if ($logo): echo $logo; else: ?>
        <img src="<?php echo esc_url(get_stylesheet_directory_uri() . '/assets/images/logo-rme.png'); ?>" width="350" height="106" alt="<?php echo esc_attr($brand); ?>">
      <?php endif; ?>
    </p>
    <p class="footer-tagline"><?php echo esc_html(global_text('rh_footer_tagline')); ?></p>
    <nav aria-label="Navigasi footer"><?php \Rizal\navigation(); ?></nav>
    <ul class="social-links" aria-label="Media sosial dan lokasi">
      <?php foreach (global_social_labels() as $key => $label):
          $url = esc_url(global_text($key), ['https', 'http']);
      ?>
        <li>
          <?php if ($url !== ''): ?>
            <a class="social-item" href="<?php echo $url; ?>" rel="noopener noreferrer" target="_blank">
              <?php echo esc_html($label); ?><?php echo icon('down-right'); ?>
            </a>
          <?php else: ?>
            <span class="social-item">
              <?php echo esc_html($label); ?><?php echo icon('down-right'); ?>
            </span>
          <?php endif; ?>
        </li>
      <?php endforeach; ?>
    </ul>
  </div>
  <p class="footer-masthead" data-reveal><?php echo esc_html(global_text('rh_footer_name')); ?></p>
  <div class="container footer-bottom">
    <a class="back-top pill" href="#main"><span>Kembali ke atas</span><span class="pill-icon"><?php echo icon('up'); ?></span></a>
    <p class="footer-copyright">
      <span><?php echo esc_html('© ' . $copyrightYears . ' ' . $copyrightOwner); ?></span><?php if ($websiteCredit !== ''): ?>
        <span class="footer-credit-separator" aria-hidden="true"> | </span><span class="footer-website-credit"><?php echo esc_html($creditParts[0]); ?><?php if (isset($creditParts[1])): ?><a href="http://asukayalab.com"><?php echo esc_html($creditParts[1]); ?></a><?php echo esc_html($creditParts[2] ?? ''); ?><?php endif; ?></span>
      <?php endif; ?>
    </p>
  </div>
</footer>
