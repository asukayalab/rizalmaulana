<?php
if (!defined('ABSPATH')) { exit; }
use function Rizal\global_text;
use function Rizal\global_component_value;
use function Rizal\media_image;
use function Rizal\link;
$contact = \Rizal\role('contact');
$label = global_text('rh_contact_label');
?>
<section id="kolaborasi" class="collaboration-section" aria-labelledby="collaboration-title"><div class="collaboration-photo"><?php media_image((int) global_component_value('rh_contact_image', 0), 'contact'); ?></div><div class="container collaboration-copy" data-reveal><div><?php if ($label !== ''): ?><p class="collaboration-label"><?php echo esc_html($label); ?></p><?php endif; ?><h2 id="collaboration-title"><?php echo esc_html(global_text('rh_contact_title')); ?></h2><p><?php echo esc_html(global_text('rh_contact_description')); ?></p></div><?php link($contact, global_text('rh_contact_cta')); ?></div></section>
