<?php
if (!defined('ABSPATH')) { exit; }

use function Rizal\image;
use function Rizal\link;
use function Rizal\role;
use function Rizal\text;

$blueprint = json_decode(file_get_contents(dirname(__DIR__) . '/falcon-blueprint.json'), true);
$defaults = array_column($blueprint['definitions']['groups']['rsv_content']['fields'], 'default', 'key');
$content = static function (string $key) use ($defaults): string {
    $field = 'rsv_' . $key;
    return text($field, $defaults[$field] ?? '');
};
?>
<main id="main" class="services-page">
    <section class="service-hero" aria-labelledby="service-title">
        <div class="service-photo service-hero-photo"><?php image('rsv_hero_image', 'service-hero', '', true); ?></div>
        <div class="service-hero-mist-layer" aria-hidden="true"><div class="service-hero-mist"></div></div>
        <div class="service-container service-hero-copy">
            <p class="service-eyebrow" data-service-intro><?php echo esc_html($content('eyebrow')); ?></p>
            <h1 id="service-title">
                <span data-service-intro><?php echo esc_html($content('hero_title')); ?></span>
                <span class="service-hero-accent" data-service-intro><?php echo esc_html($content('hero_accent')); ?></span>
            </h1>
            <p class="service-description" data-service-intro><?php echo esc_html($content('hero_description')); ?></p>
            <div class="service-hero-action" data-service-intro><?php link(role('contact') ?: '#kolaborasi', $content('hero_cta')); ?></div>
        </div>
    </section>

    <?php foreach (['analysis', 'assessment', 'ded', 'permits'] as $service): ?>
        <div class="service-<?php echo esc_attr($service); ?>-track">
            <section class="service-panel service-<?php echo esc_attr($service); ?>" aria-labelledby="service-<?php echo esc_attr($service); ?>-title">
                <div class="service-photo"><div class="service-photo-inner">
                    <?php image('rsv_' . $service . '_image', 'service-' . $service); ?>
                </div></div>
                <div class="service-copy">
                    <div data-service-reveal>
                        <h2 id="service-<?php echo esc_attr($service); ?>-title"><?php echo esc_html($content($service . '_title')); ?></h2>
                        <?php if ($service === 'ded'): ?>
                            <p class="service-subtitle"><?php echo esc_html($content('ded_subtitle')); ?></p>
                        <?php endif; ?>
                    </div>
                    <p class="service-description" data-service-reveal><?php echo esc_html($content($service . '_description')); ?></p>
                </div>
            </section>
        </div>
    <?php endforeach; ?>
</main>
