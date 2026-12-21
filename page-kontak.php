<?php
/**
 * Template Name: Kontak Rizal
 */
if (!defined('ABSPATH')) { exit; }
get_header();
get_template_part('template-parts/contact');
get_footer(null, ['show_collaboration' => false]);
