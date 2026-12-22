# Tempat edit dan materi sebelum peluncuran

Semua naskah baru adalah draft kerja untuk review. Foto bundled berasal dari `stock/img01` milik workspace pengguna dan hanya dipakai sebagai referensi sementara. Keberadaan file tidak membuktikan identitas portrait, hak distribusi, atau keterlibatan Rizal pada bangunan yang terlihat.

| Bagian | Lokasi edit | Kosong / fallback |
|---|---|---|
| Hero | Beranda → Hero: dua frasa judul (mendukung multiline), pengantar, CTA, image | Default naskah paket melalui schema. Gambar kosong memakai referensi hero. |
| Perkenalan di Beranda | Beranda → Profil dan statistik | Foto referensi `02.png`, bukan portrait terverifikasi. Alt dapat diisi. |
| Statistik Beranda | Beranda → Profil dan statistik, empat slot nilai integer, label, dan suffix | 0/kosong menyembunyikan statistik. Nilai preview 10/500/5/25 hanya fixture lokal. |
| Karya pilihan | Beranda → Lima karya pilihan | Maksimal lima relationship ke Proyek Rizal. Duplikat, draft, private dan password disaring. Seluruh seksi disembunyikan jika kosong. |
| Detail proyek | Proyek Rizal: native title/body + foto dan lokasi | Halaman single dasar. Tanpa foto memakai gambar referensi; wajib diganti sebelum tayang. |
| Spirit kerja | Beranda → Spirit kerja, empat judul/uraian | Copy dari pengguna; review klaim sebelum publish. |
| Layanan | Beranda → Ragam layanan, judul/pengantar dan empat judul/uraian | Empat slot tetap; bukan repeater. Copy draft, termasuk uraian PBG/SLF yang perlu persetujuan. |
| Jurnal/Buku/Edukasi | Beranda → Karya lainnya | Gambar, teks, dan label tombol. Jurnal dan Buku menuju bagian terkait di Karya. Edukasi menuju halaman Edukasi. |
| Kolaborasi global | Komponen Global → Kolaborasi | Label, judul, pengantar, teks tombol, dan foto. Tombol memakai halaman role Kontak. |
| Footer global | Komponen Global → Footer | Logo, teks alternatif, tagline, nama besar, copyright, dan tautan sosial. Logo kosong memakai Logo RME bawaan. |
| Navigasi | Menu native WordPress, lokasi Navigasi utama Rizal | Fallback role blueprint memakai permalink Page published aktual. Tidak menebak slug/ID. |
| Maintenance | Page maintenance → field rm_* existing | Key dan jenis dipertahankan. Kontak baru kosong; isi dari data yang telah disetujui. Noindex hanya Page template ini. |
| Edukasi/Kontak | Native Page title/body | Isi sesuai kanal resmi. |

Tombol yang membutuhkan role published hanya tampil saat target tersedia. Diskusi Proyek di Layanan bisa menuju Kolaborasi jika role Kontak belum tersedia. Preview draft baru biasanya belum menampilkan seluruh nav/CTA hingga target Page terbit; ini mengikuti visibility Falcon. Form kontak tidak termasuk dalam paket awal. Tidak ada endpoint/email delivery pura-pura.

## Halaman Profil

Hubungkan role **Profil** ke halaman Profil yang sudah ada saat Review/Apply blueprint Falcon WF. Pilih template **Profil Rizal** dan terapkan ketiga grup field Profil. Kolaborasi dan Footer tetap dikelola melalui dua grup global di halaman Beranda yang dipetakan ke role **home**.

| Grup | Isi | Format |
|---|---|---|
| Profil — Identitas dan kutipan | Tagline, nama, foto, teks alternatif, peran, kutipan, atribusi | Nama dan peran memakai Enter per baris. Foto kosong memakai potret PNG transparan bawaan. |
| Profil — Pencapaian dan lini masa | Pencapaian, judul lini masa, entri pendidikan dan karier | Satu entri per baris. Contoh pencapaian `10+ | Tahun Berkarya`. Contoh lini masa `2008–2011 | Sarjana Teknik – S1 | Universitas Islam Indonesia`. Institusi opsional. |
| Profil — Sertifikasi, karya, dan asosiasi | Judul keempat bagian serta daftar manual | Isi Sertifikasi Kompetensi dan Asosiasi Profesi satu item per baris. Karya Buku dan Karya Ilmiah / Tulis mengambil judul publik dari menu Buku dan Jurnal, lalu menampilkan entri manual tambahan. |

Falcon WF alpha.24 memakai textarea dengan batas bawaan 2.000 byte per field. Jika editor menampilkan default multibaris dalam satu baris, masukkan kembali pemisah baris dengan Enter saat mengeditnya. Empat daftar Profil kosong secara bawaan. Entri contoh hanya dipakai saat preview lokal.

## Halaman Layanan

Saat Review/Apply Falcon WF, petakan role **Layanan** ke halaman Layanan dan pilih template **Layanan Rizal**. Grup **Layanan — Isi halaman** menyediakan 19 field, termasuk lima foto. Kolaborasi dan Footer dibaca dari grup global pada halaman Beranda.

| Bagian | Field |
|---|---|
| Hero | Label, dua bagian judul, pengantar, label tombol Diskusi Proyek, dan foto. Gunakan Enter untuk pemisah baris judul. |
| Empat layanan | Judul, deskripsi, dan foto masing-masing. Pembuatan DED juga punya subjudul. |

Tombol **Diskusi Proyek** dan **Kanal Komunikasi** memakai permalink halaman yang dipetakan ke role **Kontak** sesudah halaman tersebut terbit. Sebelum itu, Diskusi Proyek menuju Kolaborasi dan Kanal Komunikasi disembunyikan. Isi tautan sosial di **Komponen Global → Footer**.

Deskripsi bawaan Konsultasi PBG & SLF mengikuti PDF dan masih sama dengan Asesmen Struktur. Field deskripsinya bisa diisi secara terpisah.

## Motion

Desktop: hero sticky ditutup profil; foto profil sticky selama narasi/statistik; karya berganti manual dengan wipe; Spirit Kerja memakai track scroll tanpa wheel hijacking; layanan kiri sticky; footer menggulung menutup kolaborasi. Sticky dinonaktifkan bila viewport terlalu pendek atau pengguna memilih reduced motion. Semua perubahan berjalan native, dengan requestAnimationFrame hanya setelah scroll/resize, tanpa loop idle.

Mobile: satu kolom, profil dan layanan tidak sticky; statistik dua kolom, karya swipe/panah, Spirit Kerja swipe/pagination tanpa pin; footer normal. Reduced motion menonaktifkan entrance/count-up/parallax dan pin tetapi kontrol tetap bekerja. Dengan JavaScript mati, semua proyek dan pendekatan tampil berurutan; menu dan seluruh isi tetap dapat diakses.

## Materi yang perlu disetujui

Foto hero arsitektur 16:9 (minimal 1600 px), foto profil vertikal 4:5, foto untuk maksimal lima proyek beserta judul/lokasi/peran asli, tiga gambar pengetahuan 16:9, foto kolaborasi 16:9, logo RME vector asli jika ingin mengganti identitas teks, font Roboto variable normal/italic 100–900 sudah dibundel lokal beserta OFL, angka statistik, kanal komunikasi dan tautan sosial. Satu materi paling membantu berikutnya: daftar lima proyek terpilih dengan foto dan peran Rizal yang terverifikasi.

## Label seksi — alpha.2

Enam label outline dari PDF dikembalikan: STRUCTURAL ENGINEER, RIZAL MAULANA ENGINEERING, KARYA PILIHAN, SPIRIT KERJA, RAGAM LAYANAN dan KARYA LAINNYA. Label dapat diedit lewat enam field opsional rh_*_label setelah Review/Apply struktur baru. Update kode saja langsung menampilkan fallback desain pada schema alpha.1. Label Karya Pilihan mengikuti visibilitas seksi proyek: pilih minimal satu Proyek Rizal published pada slot Beranda untuk memunculkannya. Tidak ada proyek dummy yang diimpor ke hosting.

## Karya

Di WordPress, buka **Proyek Rizal → Tambah Baru** untuk membuat entri proyek. Judul pos menjadi nama proyek. Pilih kategori dari panel **Kategori Proyek Rizal**. Di grup **Detail proyek**, isi periode, lokasi, lingkup kerja satu per baris, foto utama, dan sampai tiga foto tambahan dari Pustaka Media. Untuk proyek lama tanpa kategori dari panel, filter masih membaca field teks **Kategori proyek**. Portofolio mengambil proyek yang sudah dipublikasikan dan membentuk pilihan filter dari data yang tersedia. Pakai ejaan yang sama untuk kategori, lokasi, periode, dan lingkup yang ingin dikelompokkan.

Pada halaman **Karya**, pilih template **Karya Rizal**. Grup **Karya — Isi halaman** menyimpan kalimat pembuka dan daftar publikasi lama. Untuk entri baru gunakan menu berikut, setelah jenis konten dan grup field baru diterapkan di Falcon.

- **Buku → Add Post**. Isi judul, ringkasan (Excerpt), sampul (Featured image), tahun terbit, cetakan, dan tautan toko bila tersedia.
- **Jurnal → Add Post**. Isi judul, abstrak (Excerpt), dan tahun publikasi.
- Setelah dipublikasikan, entri muncul di bagian Buku atau Jurnal pada halaman Karya. Daftar lama masih tampil. Jika memindahkan satu publikasi lama ke editor baru, hapus baris lamanya setelah entri pengganti terbit agar publikasi tampil sekali.

Jika editor **Proyek Rizal** hanya menampilkan Foto utama dan Lokasi, pilih **Gunakan definisi paket** untuk **groups / rp_details — Detail proyek** saat Review/Apply Falcon. Paket memakai key Foto utama dan Lokasi yang sama serta menambahkan Kategori, Periode, Lingkup kerja dan tiga foto galeri.

## Edukasi

Gunakan template **Edukasi Rizal** pada halaman Edukasi. Setelah jenis konten Edukasi diterapkan di Falcon, buat artikel dari **Edukasi → Add Post** dan isi judul, isi, ringkasan, dan gambar unggulan. Kategori bisa digunakan sebagai label topik. Artikel lama di **Posts** dengan kategori `edukasi` tetap tampil dengan URL masing-masing. Daftar menampilkan hingga 10 artikel publik per halaman.

## Komponen global

Di sidebar Dashboard WordPress, buka **Komponen Global** untuk mengedit Navigasi, Kolaborasi, dan Footer. Halaman ini tersedia bagi pengguna yang dapat mengelola pengaturan WordPress. Foto kolaborasi dan logo dipilih dari Pustaka Media. Jika **Navigasi utama Rizal** memakai menu WordPress, item dan urutannya diedit dari pengelola menu.

Pengaturan baru disimpan sebagai opsi situs. Nilai lama dari Beranda tetap dibaca sampai masing-masing field disimpan di menu baru. Pada instalasi yang sebelumnya sudah menerapkan blueprint lama, grup Falcon lama bisa dinonaktifkan di Builder setelah pengaturan baru tersimpan. Setup baru tidak menambahkan grup tersebut pada editor Beranda.

## Data contoh untuk preview lokal

Fixture lokal mengisi daftar Profil dan Karya yang masih kosong. Semua judul simulasi diberi awalan **[Contoh]**. Untuk membersihkannya, hapus baris tersebut dari daftar di editor **Profil** dan **Karya**, lalu pindahkan entri proyek contoh ke Tong Sampah di **Project**. Fixture mencatat pengisian pertama agar data yang dihapus tidak kembali saat dijalankan ulang. Data contoh disimpan di database preview.

Halaman Kontak memakai Footer global dan melewati section Kolaborasi.
