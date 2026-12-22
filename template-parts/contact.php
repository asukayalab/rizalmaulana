<?php
if (!defined('ABSPATH')) { exit; }

$portrait = get_stylesheet_directory_uri() . '/assets/images/profile-portrait.png';
$email = 'rizalmaulana@gmail.com';
$maintenance_url = \Rizal\role('maintenance');
$maintenance_id = $maintenance_url !== '' ? url_to_postid($maintenance_url) : 0;
$whatsapp_url = $maintenance_id ? esc_url(\Rizal\text('rm_whatsapp', '', $maintenance_id), ['https']) : '';
$whatsapp_number = trim((string) wp_parse_url($whatsapp_url, PHP_URL_PATH), '/');
$whatsapp_label = ctype_digit($whatsapp_number) ? '+' . $whatsapp_number : 'Chat WhatsApp';
?>
<main id="main" class="contact-page">
  <div class="contact-opening">
    <section class="contact-intro" aria-labelledby="contact-title">
      <p class="contact-label">Kontak</p>
      <h1 id="contact-title"><span>Mari Mulai</span> <span>Percakapan.</span></h1>
      <p class="contact-description">
        <span>Sedang merencanakan bangunan, membutuhkan kajian struktur, atau ingin membahas kolaborasi?</span>
        <span>Ceritakan kebutuhan Anda. Kami akan meninjau informasi awal dan menghubungi Anda untuk membahas langkah berikutnya.</span>
      </p>
    </section>
    <div class="contact-portrait-track">
      <div class="contact-portrait">
        <img src="<?php echo esc_url($portrait); ?>" width="1122" height="1402" alt="Rizal Maulana" fetchpriority="high">
      </div>
    </div>
  </div>

  <form class="contact-form" action="mailto:<?php echo esc_attr($email); ?>" method="post" enctype="text/plain" aria-label="Kirim pesan kepada Rizal Maulana">
    <div class="contact-fields">
      <label><span class="visually-hidden">Nama Lengkap</span><input name="nama" placeholder="Nama Lengkap" autocomplete="name" maxlength="120" required></label>
      <label><span class="visually-hidden">Instansi / Perusahaan</span><input name="instansi" placeholder="Instansi / Perusahaan" autocomplete="organization" maxlength="160"></label>
      <label><span class="visually-hidden">Email</span><input type="email" name="email" placeholder="Email" autocomplete="email" maxlength="254" required></label>
      <label><span class="visually-hidden">Nomor Ponsel / WhatsApp</span><input type="tel" name="ponsel" placeholder="Nomor Ponsel / WhatsApp" autocomplete="tel" maxlength="40"></label>
      <label><span class="visually-hidden">Topik</span><input name="topik" placeholder="Topik" maxlength="120" required></label>
      <label><span class="visually-hidden">Keterangan</span><textarea name="keterangan" placeholder="Keterangan" rows="2" maxlength="1000" required></textarea></label>
    </div>
    <div class="contact-form-action">
      <button class="pill" type="submit" aria-describedby="contact-form-note"><span>Kirim Pesan</span><span class="pill-icon"><?php echo \Rizal\icon(); ?></span></button>
      <p id="contact-form-note">Membuka draf di aplikasi email Anda.</p>
    </div>
  </form>

  <section class="contact-direct" aria-labelledby="contact-direct-title" data-reveal>
    <h2 id="contact-direct-title">Hubungi langsung</h2>
    <dl>
      <dt>Instagram</dt><dd><a href="https://www.instagram.com/rizalmaulana13/">@rizalmaulana13</a></dd>
      <dt>Email</dt><dd><a href="mailto:<?php echo esc_attr($email); ?>"><?php echo esc_html($email); ?></a></dd>
      <?php if ($whatsapp_url !== ''): ?>
        <dt>WhatsApp</dt><dd><a href="<?php echo $whatsapp_url; ?>"><?php echo esc_html($whatsapp_label); ?></a></dd>
      <?php endif; ?>
      <dt>Alamat Kantor</dt><dd>Jln. Maju Makmur No. 666,<br>Sleman, Yogyakarta - 555555<br><a href="https://www.google.com/maps/">Google Maps</a></dd>
    </dl>
  </section>
</main>
