-- =====================================================================
-- JogjaLoka — Data Seed (Contoh Demonstrasi)
-- Seluruh nama usaha dan produk bersifat fiktif untuk demonstrasi SIF302.
--
-- PERINGATAN KEAMANAN:
-- Kredensial demo di bawah ini HANYA untuk pengembangan lokal / expo.
-- Wajib ganti seluruh kata sandi sebelum digunakan di lingkungan publik.
--
-- Akun Admin Dinas:
--   admin@jogjaloka.local  /  AdminJogja#2026
-- Akun Pelaku UMKM:
--   sari@jogjaloka.local   /  PelakuJogja#2026
--   budi@jogjaloka.local   /  PelakuJogja#2026
--   dewi@jogjaloka.local   /  PelakuJogja#2026
-- =====================================================================

USE `jogjaloka`;

SET NAMES utf8mb4;
SET time_zone = '+07:00';

-- Bersihkan isi tabel secara aman agar seed bisa dijalankan ulang
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE `umkm_verifications`;
TRUNCATE TABLE `umkm_photos`;
TRUNCATE TABLE `products`;
TRUNCATE TABLE `operating_hours`;
TRUNCATE TABLE `umkm`;
TRUNCATE TABLE `areas`;
TRUNCATE TABLE `categories`;
TRUNCATE TABLE `users`;
TRUNCATE TABLE `roles`;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. Roles
INSERT INTO `roles` (`id`, `name`) VALUES
  (1, 'admin_dinas'),
  (2, 'pelaku_umkm');

-- 2. Users (hash bcrypt dari PHP password_hash PASSWORD_DEFAULT)
INSERT INTO `users` (`id`, `role_id`, `name`, `email`, `password_hash`, `phone`, `is_active`) VALUES
  (1, 1, 'Admin Dinas Perindagkop', 'admin@jogjaloka.local', '$2y$12$gFBZyHEXRIEmtZ.WbFvQp.RdEWrLZFjXDtztRaMkuHuPZzOabYe1.', '0274512345', 1),
  (2, 2, 'Sari Rahmawati',          'sari@jogjaloka.local',  '$2y$12$F1MHfD1mMcBqk9q4jE/0yeExNKP7rDxeVw.r4lTfzkQsTFvoc4oGy', '081227001101', 1),
  (3, 2, 'Budi Santoso',            'budi@jogjaloka.local',  '$2y$12$FLMu/jF1iNFOqFIaqlDvdOoW3px9S5sO4Feh74pYRA1UWCZt5LnFK', '081227001102', 1),
  (4, 2, 'Dewi Lestari',            'dewi@jogjaloka.local',  '$2y$12$NLYwJkptQS66FOSdVpu9feYWnGR8EHfIpE7pIb/aR3nhniaGXpDwC', '081227001103', 1);

-- 3. Categories (6 kategori)
INSERT INTO `categories` (`id`, `name`, `slug`) VALUES
  (1, 'Kuliner',         'kuliner'),
  (2, 'Kerajinan',       'kerajinan'),
  (3, 'Fashion / Batik', 'fashion-batik'),
  (4, 'Oleh-oleh',       'oleh-oleh'),
  (5, 'Jasa',            'jasa'),
  (6, 'Minuman',         'minuman');

-- 4. Areas (5 kawasan wisata Kota Yogyakarta)
INSERT INTO `areas` (`id`, `name`, `slug`, `latitude`, `longitude`) VALUES
  (1, 'Malioboro',       'malioboro',       -7.7926000, 110.3658000),
  (2, 'Taman Sari',      'taman-sari',      -7.8100000, 110.3594000),
  (3, 'Prawirotaman',    'prawirotaman',    -7.8189000, 110.3712000),
  (4, 'Kotagede',        'kotagede',        -7.8286000, 110.3982000),
  (5, 'Alun-alun Kidul', 'alun-alun-kidul', -7.8118000, 110.3632000);

-- 5. UMKM (14 data: 11 verified, 2 pending, 1 rejected)
INSERT INTO `umkm`
  (`id`, `owner_id`, `category_id`, `area_id`, `name`, `slug`, `description`, `address`, `latitude`, `longitude`, `phone`, `video_url`, `status`)
VALUES
  (1,  2, 1, 5, 'Pawon Gudeg Wijilan', 'pawon-gudeg-wijilan',
       'Gudeg kendil resep keluarga tiga generasi yang dimasak perlahan menggunakan kayu bakar, disajikan hangat bersama sambal krecek pedas manis, areh kental, dan ayam kampung ungkep gula kelapa.',
       'Jl. Wijilan No. 28, Panembahan, Kraton, Kota Yogyakarta',
       -7.8049500, 110.3666200, '081227100101', NULL, 'verified'),

  (2,  4, 3, 2, 'Sanggar Batik Sogan', 'sanggar-batik-sogan',
       'Studio batik tulis dan cap pewarna alam yang mempertahankan motif klasik kawung, parang, dan truntum. Pengunjung dapat melihat langsung proses pencantingan dan pewarnaan indigo.',
       'Jl. Taman No. 14, Patehan, Kraton, Kota Yogyakarta',
       -7.8096500, 110.3599800, '081227100102', NULL, 'verified'),

  (3,  3, 2, 4, 'Kriya Perak Kemasan', 'kriya-perak-kemasan',
       'Bengkel perhiasan perak filigri tempa tangan khas Kotagede. Menghasilkan bros, cincin, liontin, dan miniatur dokar dengan pengerjaan detail oleh perajin berpengalaman.',
       'Jl. Kemasan No. 41, Prenggan, Kotagede, Kota Yogyakarta',
       -7.8278800, 110.3991200, '081227100103', NULL, 'verified'),

  (4,  2, 4, 1, 'Bakpia Lempuyangan Dapur Sari', 'bakpia-lempuyangan-dapur-sari',
       'Bakpia panggang berkulit lembut tanpa bahan pengawet dengan isian kacang hijau kupas, kumbu hitam, keju panggang, dan pandan wangi. Diproduksi segar setiap pagi dekat jalur Malioboro.',
       'Jl. Mataram No. 52, Suryatmajan, Danurejan, Kota Yogyakarta',
       -7.7918400, 110.3679500, '081227100104', NULL, 'verified'),

  (5,  3, 6, 3, 'Kopi Arang Tugu & Prawiro', 'kopi-arang-tugu-prawiro',
       'Kedai kopi santai bergaya rumah lawas yang memadukan seduhan biji kopi nusantara, kopi joss arang panas, serta teh rempah khas Jawa untuk menemani sore di kawasan Prawirotaman.',
       'Jl. Prawirotaman No. 22, Brontokusuman, Mergangsan, Kota Yogyakarta',
       -7.8186200, 110.3714500, '081227100105', NULL, 'verified'),

  (6,  2, 1, 5, 'Warung Brongkos Alkid', 'warung-brongkos-alkid',
       'Warung makan tradisional di sisi selatan Kraton yang menyajikan nasi brongkos kluwek gurih, tahu bacem, dan oseng tempe pedas dengan porsi hangat untuk santap malam keluarga.',
       'Jl. Alun-Alun Selatan No. 9, Patehan, Kraton, Kota Yogyakarta',
       -7.8124200, 110.3638500, '081227100106', NULL, 'verified'),

  (7,  4, 3, 2, 'Batik Cap Indigo Tamansari', 'batik-cap-indigo-tamansari',
       'Koleksi busana siap pakai berbahan katun prima dan linen dengan motif batik cap modern bernuansa biru indigo serta sogan cokelat yang ringan dipakai berwisata.',
       'Jl. Ngasem No. 19, Kadipaten, Kraton, Kota Yogyakarta',
       -7.8084500, 110.3587200, '081227100107', NULL, 'verified'),

  (8,  4, 6, 4, 'Wedang Uwuh Mbok Marni', 'wedang-uwuh-mbok-marni',
       'Racikan minuman hangat tradisional dari serutan kayu secang, jahe emprit bakar, cengkeh, kapulaga, dan gula batu asli. Tersedia dalam sajian gelas hangat maupun paket seduh oleh-oleh.',
       'Jl. Mondorakan No. 63, Prenggan, Kotagede, Kota Yogyakarta',
       -7.8294200, 110.3974500, '081227100108', NULL, 'verified'),

  (9,  3, 2, 2, 'Anyaman Bambu Njeron Beteng', 'anyaman-bambu-njeron-beteng',
       'Kerajinan anyaman bambu apus ramah lingkungan seperti tas jinjing, tudung saji, kap lampu meja, dan keranjang piknik dengan sentuhan finishing rotan yang rapi.',
       'Jl. Rotowijayan No. 11, Kadipaten, Kraton, Kota Yogyakarta',
       -7.8069200, 110.3612400, '081227100109', NULL, 'verified'),

  (10, 2, 4, 4, 'Yangko & Kipo Lawas Kotagede', 'yangko-kipo-lawas-kotagede',
       'Jajanan pasar legendaris khas Kotagede berbahan ketan pilihan. Kipo dipanggang di atas wajan tanah liat dengan isi enten-enten kelapa manis, berpadu tekstur kenyal yangko.',
       'Jl. Tegalgendu No. 18, Prenggan, Kotagede, Kota Yogyakarta',
       -7.8301500, 110.3963800, '081227100110', NULL, 'verified'),

  (11, 3, 5, 1, 'Pemandu Jelajah Malioboro', 'pemandu-jelajah-malioboro',
       'Layanan jalan kaki berpemandu mengenal sejarah sumbu filosofis, arsitektur Indis, lorong pasar tradisional, serta rekomendasi titik foto dan kuliner lokal di sekitar Malioboro.',
       'Jl. Malioboro No. 88 (Titik Kumpul Teras), Sosromenduran, Gedong Tengen, Kota Yogyakarta',
       -7.7931800, 110.3659200, '081227100111', NULL, 'verified'),

  -- 2 UMKM Pending (antrian verifikasi admin)
  (12, 3, 1, 3, 'Kedai Sate Klathak Pojok', 'kedai-sate-klathak-pojok',
       'Sate kambing muda tusuk jeruji besi berbumbu garam dan bawang putih yang dibakar di atas arang panas, disajikan bersama kuah gulai gurih hangat.',
       'Jl. Parangtritis No. 45, Brontokusuman, Mergangsan, Kota Yogyakarta',
       -7.8199500, 110.3694200, '081227100112', NULL, 'pending'),

  (13, 4, 2, 5, 'Studio Lukis Wayang Kertas', 'studio-lukis-wayang-kertas',
       'Karya miniatur tokoh wayang dan pembatas buku berbahan kertas daur ulang yang dilukis tangan dengan cat akrilik bernuansa sogan, merah terakota, dan emas.',
       'Jl. Gading No. 7, Patehan, Kraton, Kota Yogyakarta',
       -7.8136500, 110.3621800, '081227100113', NULL, 'pending'),

  -- 1 UMKM Rejected (contoh jejak penolakan dengan catatan)
  (14, 2, 4, 1, 'Toko Oleh-oleh Nusantara Baru', 'toko-oleh-oleh-nusantara-baru',
       'Menjual aneka camilan kering, kaus wisata, dan gantungan kunci di kawasan pusat belanja Malioboro.',
       'Jl. Sosrowijayan No. 3, Gedong Tengen, Kota Yogyakarta',
       -7.7911200, 110.3647800, '081227100114', NULL, 'rejected');

-- 6. Operating Hours (1 = Senin ... 7 = Minggu)
INSERT INTO `operating_hours` (`umkm_id`, `day_of_week`, `open_time`, `close_time`, `is_closed`) VALUES
  -- 1. Pawon Gudeg Wijilan (setiap hari 07:00-21:00)
  (1,1,'07:00:00','21:00:00',0),(1,2,'07:00:00','21:00:00',0),(1,3,'07:00:00','21:00:00',0),(1,4,'07:00:00','21:00:00',0),(1,5,'07:00:00','21:00:00',0),(1,6,'07:00:00','21:30:00',0),(1,7,'07:00:00','21:30:00',0),
  -- 2. Sanggar Batik Sogan (tutup Senin)
  (2,1,NULL,NULL,1),(2,2,'09:00:00','17:00:00',0),(2,3,'09:00:00','17:00:00',0),(2,4,'09:00:00','17:00:00',0),(2,5,'09:00:00','17:00:00',0),(2,6,'09:00:00','17:30:00',0),(2,7,'09:00:00','16:00:00',0),
  -- 3. Kriya Perak Kemasan (setiap hari 08:30-17:30, tutup Jumat siang digabung jam normal)
  (3,1,'08:30:00','17:30:00',0),(3,2,'08:30:00','17:30:00',0),(3,3,'08:30:00','17:30:00',0),(3,4,'08:30:00','17:30:00',0),(3,5,'08:30:00','17:00:00',0),(3,6,'08:30:00','18:00:00',0),(3,7,'09:00:00','16:30:00',0),
  -- 4. Bakpia Lempuyangan Dapur Sari
  (4,1,'07:30:00','20:00:00',0),(4,2,'07:30:00','20:00:00',0),(4,3,'07:30:00','20:00:00',0),(4,4,'07:30:00','20:00:00',0),(4,5,'07:30:00','20:00:00',0),(4,6,'07:00:00','21:00:00',0),(4,7,'07:00:00','21:00:00',0),
  -- 5. Kopi Arang Tugu & Prawiro (sore-malam)
  (5,1,'15:00:00','23:00:00',0),(5,2,'15:00:00','23:00:00',0),(5,3,'15:00:00','23:00:00',0),(5,4,'15:00:00','23:00:00',0),(5,5,'15:00:00','23:30:00',0),(5,6,'14:00:00','23:59:00',0),(5,7,'14:00:00','23:00:00',0),
  -- 6. Warung Brongkos Alkid (tutup Selasa)
  (6,1,'10:00:00','22:00:00',0),(6,2,NULL,NULL,1),(6,3,'10:00:00','22:00:00',0),(6,4,'10:00:00','22:00:00',0),(6,5,'10:00:00','22:00:00',0),(6,6,'10:00:00','22:30:00',0),(6,7,'10:00:00','22:30:00',0),
  -- 7. Batik Cap Indigo Tamansari
  (7,1,'09:00:00','17:00:00',0),(7,2,'09:00:00','17:00:00',0),(7,3,'09:00:00','17:00:00',0),(7,4,'09:00:00','17:00:00',0),(7,5,'09:00:00','17:00:00',0),(7,6,'09:00:00','18:00:00',0),(7,7,'09:00:00','17:00:00',0),
  -- 8. Wedang Uwuh Mbok Marni
  (8,1,'08:00:00','19:00:00',0),(8,2,'08:00:00','19:00:00',0),(8,3,'08:00:00','19:00:00',0),(8,4,'08:00:00','19:00:00',0),(8,5,'08:00:00','19:00:00',0),(8,6,'08:00:00','20:00:00',0),(8,7,'08:00:00','20:00:00',0),
  -- 9. Anyaman Bambu Njeron Beteng (tutup Minggu)
  (9,1,'08:30:00','16:30:00',0),(9,2,'08:30:00','16:30:00',0),(9,3,'08:30:00','16:30:00',0),(9,4,'08:30:00','16:30:00',0),(9,5,'08:30:00','16:00:00',0),(9,6,'08:30:00','16:30:00',0),(9,7,NULL,NULL,1),
  -- 10. Yangko & Kipo Lawas Kotagede
  (10,1,'07:00:00','18:00:00',0),(10,2,'07:00:00','18:00:00',0),(10,3,'07:00:00','18:00:00',0),(10,4,'07:00:00','18:00:00',0),(10,5,'07:00:00','18:00:00',0),(10,6,'07:00:00','19:00:00',0),(10,7,'07:00:00','19:00:00',0),
  -- 11. Pemandu Jelajah Malioboro
  (11,1,'08:00:00','17:00:00',0),(11,2,'08:00:00','17:00:00',0),(11,3,'08:00:00','17:00:00',0),(11,4,'08:00:00','17:00:00',0),(11,5,'08:00:00','17:00:00',0),(11,6,'07:30:00','18:00:00',0),(11,7,'07:30:00','18:00:00',0),
  -- 12. Kedai Sate Klathak Pojok (pending)
  (12,1,'17:00:00','23:00:00',0),(12,2,'17:00:00','23:00:00',0),(12,3,'17:00:00','23:00:00',0),(12,4,'17:00:00','23:00:00',0),(12,5,'17:00:00','23:30:00',0),(12,6,'17:00:00','23:59:00',0),(12,7,'17:00:00','23:00:00',0),
  -- 13. Studio Lukis Wayang Kertas (pending)
  (13,1,'10:00:00','17:00:00',0),(13,2,'10:00:00','17:00:00',0),(13,3,'10:00:00','17:00:00',0),(13,4,'10:00:00','17:00:00',0),(13,5,'10:00:00','17:00:00',0),(13,6,'10:00:00','18:00:00',0),(13,7,NULL,NULL,1),
  -- 14. Toko Oleh-oleh Nusantara Baru (rejected)
  (14,1,'09:00:00','21:00:00',0),(14,2,'09:00:00','21:00:00',0),(14,3,'09:00:00','21:00:00',0),(14,4,'09:00:00','21:00:00',0),(14,5,'09:00:00','21:00:00',0),(14,6,'09:00:00','21:30:00',0),(14,7,'09:00:00','21:30:00',0);

-- 7. Products (3 produk per UMKM = 42 produk)
INSERT INTO `products` (`umkm_id`, `name`, `description`, `price`, `image_path`, `is_available`) VALUES
  -- 1. Pawon Gudeg Wijilan
  (1, 'Nasi Gudeg Telur Krecek', 'Porsi nasi hangat, gudeg nangka muda, telur pindang, areh, dan sambal krecek.', 18000.00, NULL, 1),
  (1, 'Nasi Gudeg Ayam Suwir', 'Gudeg komplet dengan suwiran ayam kampung ungkep bumbu manis gurih.', 26000.00, NULL, 1),
  (1, 'Paket Kendil Keluarga (4 Porsi)', 'Kemasan kendil tanah liat tahan hingga 24 jam, cocok untuk oleh-oleh.', 115000.00, NULL, 1),
  -- 2. Sanggar Batik Sogan
  (2, 'Selendang Batik Cap Kawung', 'Katun primisima pewarna alam ukuran 55 x 200 cm.', 95000.00, NULL, 1),
  (2, 'Kain Batik Tulis Sogan Parang', 'Batik tulis asli ukuran 240 x 115 cm dengan pewarna kulit mahoni dan tingi.', 385000.00, NULL, 1),
  (2, 'Kelas Singkat Mencanting (2 Jam)', 'Termasuk kain sapu tangan, canting, dan panduan langsung perajin.', 120000.00, NULL, 1),
  -- 3. Kriya Perak Kemasan
  (3, 'Cincin Perak Filigri Daun', 'Perak 925 tempa tangan motif sulur daun khas Kotagede.', 120000.00, NULL, 1),
  (3, 'Bros Perak Motif Gunungan', 'Aksesori kebaya dan selendang dengan detail ukir halus.', 185000.00, NULL, 1),
  (3, 'Miniatur Andong Perak Berlapis', 'Cendera mata eksklusif dalam kotak kaca beludru.', 450000.00, NULL, 1),
  -- 4. Bakpia Lempuyangan Dapur Sari
  (4, 'Bakpia Kacang Hijau (Isi 15)', 'Kulit tipis lembut dengan isian kacang hijau kupas halus.', 38000.00, NULL, 1),
  (4, 'Bakpia Kumbu Hitam (Isi 15)', 'Cita rasa legit kacang hitam panggang khas resep lama.', 40000.00, NULL, 1),
  (4, 'Bakpia Keju Panggang (Isi 15)', 'Perpaduan manis gurih keju cheddar dalam balutan kulit hangat.', 45000.00, NULL, 1),
  -- 5. Kopi Arang Tugu & Prawiro
  (5, 'Kopi Joss Arang Panas', 'Kopi tubruk hitam dengan bara arang kayu jati hangat khas Jogja.', 12000.00, NULL, 1),
  (5, 'Es Kopi Susu Gula Aren', 'Espresso house blend dengan susu segar dan gula kelapa lokal.', 22000.00, NULL, 1),
  (5, 'Biji Kopi Nusantara 200g', 'Sangrai medium-dark siap seduh untuk dibawa pulang.', 65000.00, NULL, 1),
  -- 6. Warung Brongkos Alkid
  (6, 'Nasi Brongkos Telur & Tahu', 'Kuah kluwek rempah gurih dengan kacang tolo, tahu, dan telur pindang.', 20000.00, NULL, 1),
  (6, 'Nasi Brongkos Koyor Sapi', 'Brongkos klasik dengan potongan koyor sapi empuk bumbu pedas.', 30000.00, NULL, 1),
  (6, 'Tahu & Tempe Bacem (Porsi 4)', 'Dimasak dengan air kelapa, ketumbar, dan gula jawa.', 14000.00, NULL, 1),
  -- 7. Batik Cap Indigo Tamansari
  (7, 'Kemeja Batik Indigo Pendek', 'Katun ringan motif geometris modern untuk pria.', 175000.00, NULL, 1),
  (7, 'Tunik Linen Cap Truntum', 'Potongan santai bernuansa biru tua dan krem hangat.', 235000.00, NULL, 1),
  (7, 'Tote Bag Kanvas Batik', 'Tas belanja harian dengan aksen saku kain batik cap.', 68000.00, NULL, 1),
  -- 8. Wedang Uwuh Mbok Marni
  (8, 'Wedang Uwuh Seduh Hangat', 'Sajian rempah segar dengan gula batu di cangkir gerabah.', 10000.00, NULL, 1),
  (8, 'Paket Wedang Uwuh Kering (Isi 10)', 'Kemasan kertas kraft lengkap dengan gula batu siap seduh.', 35000.00, NULL, 1),
  (8, 'Sirup Jahe Secang 250ml', 'Konsentrat rempah alami tanpa pemanis buatan.', 42000.00, NULL, 1),
  -- 9. Anyaman Bambu Njeron Beteng
  (9, 'Tas Jinjing Anyam Mini', 'Anyaman bambu apus rapi dengan pegangan kulit sintetis.', 75000.00, NULL, 1),
  (9, 'Kap Lampu Meja Silinder', 'Menghasilkan bayangan hangat untuk ruang tamu atau kamar.', 135000.00, NULL, 1),
  (9, 'Tudung Saji Rotan Bambu', 'Diameter 45 cm, ringan dan kokoh dengan tepian anyam silang.', 95000.00, NULL, 1),
  -- 10. Yangko & Kipo Lawas Kotagede
  (10, 'Kipo Panggang Kotagede (Isi 10)', 'Dibungkus daun pisang, isi enten-enten kelapa gula jawa.', 18000.00, NULL, 1),
  (10, 'Yangko Aneka Rasa (Isi 20)', 'Varian kacang tanah, pandan, cokelat, dan stroberi.', 28000.00, NULL, 1),
  (10, 'Paket Nostalgia Kotagede', 'Kombinasi satu kotak yangko dan dua bungkus kipo segar.', 48000.00, NULL, 1),
  -- 11. Pemandu Jelajah Malioboro
  (11, 'Jalan Pagi Sumbu Filosofis (2 Jam)', 'Rute Stasiun Tugu, Malioboro, hingga Pasar Beringharjo.', 75000.00, NULL, 1),
  (11, 'Jelajah Kuliner Senja (2,5 Jam)', 'Panduan titik jajanan legendaris dengan cerita sejarah lokal.', 95000.00, NULL, 1),
  (11, 'Tur Privat Kelompok (maks. 6 orang)', 'Jadwal fleksibel sesuai minat sejarah, foto, atau belanja.', 320000.00, NULL, 1),
  -- 12. Kedai Sate Klathak Pojok (pending)
  (12, 'Sate Klathak (2 Tusuk)', 'Disajikan bersama nasi putih hangat dan kuah gulai.', 32000.00, NULL, 1),
  (12, 'Tongseng Kambing Pedas', 'Kuah rempah kol dan tomat segar dengan irisan cabai rawit.', 34000.00, NULL, 1),
  (12, 'Teh Poci Gula Batu', 'Seduhan teh melati wangi dalam poci tanah liat.', 12000.00, NULL, 1),
  -- 13. Studio Lukis Wayang Kertas (pending)
  (13, 'Pembatas Buku Wayang', 'Kertas daur ulang lukis tangan dengan rumbai benang katun.', 25000.00, NULL, 1),
  (13, 'Bingkai Mini Tokoh Punakawan', 'Ukuran 20 x 25 cm siap pajang dengan bingkai kayu jati.', 110000.00, NULL, 1),
  (13, 'Kartu Pos Ilustrasi Jogja (Set 4)', 'Cetakan kertas tekstur bernuansa sogan dan krem.', 35000.00, NULL, 1),
  -- 14. Toko Oleh-oleh Nusantara Baru (rejected)
  (14, 'Keripik Pisang Cokelat 200g', 'Keripik pisang renyah balut cokelat manis.', 22000.00, NULL, 1),
  (14, 'Gantungan Kunci Kayu', 'Cendera mata kayu sablon sederhana.', 10000.00, NULL, 1);

-- 8. UMKM Photos (memakai ilustrasi lokal editorial per kategori agar luring-aman)
INSERT INTO `umkm_photos` (`umkm_id`, `file_path`, `alt_text`, `is_cover`) VALUES
  (1,  'assets/img/card-kuliner.svg',   'Ilustrasi kuliner khas untuk Pawon Gudeg Wijilan', 1),
  (1,  'assets/img/hero-jogja-editorial.svg', 'Peta sumbu wisata sekitar Wijilan dan Alun-alun Kidul', 0),
  (2,  'assets/img/card-batik.svg',     'Ilustrasi motif batik kawung untuk Sanggar Batik Sogan', 1),
  (2,  'assets/img/hero-jogja-editorial.svg', 'Ilustrasi kawasan wisata Taman Sari', 0),
  (3,  'assets/img/card-kerajinan.svg', 'Ilustrasi kerajinan perak untuk Kriya Perak Kemasan', 1),
  (3,  'assets/img/hero-jogja-editorial.svg', 'Ilustrasi kawasan bersejarah Kotagede', 0),
  (4,  'assets/img/card-oleh-oleh.svg', 'Ilustrasi kotak oleh-oleh Bakpia Lempuyangan Dapur Sari', 1),
  (5,  'assets/img/card-minuman.svg',   'Ilustrasi cangkir kopi hangat untuk Kopi Arang Tugu & Prawiro', 1),
  (6,  'assets/img/card-kuliner.svg',   'Ilustrasi hidangan tradisional Warung Brongkos Alkid', 1),
  (7,  'assets/img/card-batik.svg',     'Ilustrasi motif indigo untuk Batik Cap Indigo Tamansari', 1),
  (8,  'assets/img/card-minuman.svg',   'Ilustrasi wedang rempah hangat Mbok Marni', 1),
  (9,  'assets/img/card-kerajinan.svg', 'Ilustrasi kerajinan tangan Anyaman Bambu Njeron Beteng', 1),
  (10, 'assets/img/card-oleh-oleh.svg', 'Ilustrasi jajanan khas Yangko & Kipo Lawas Kotagede', 1),
  (11, 'assets/img/card-jasa.svg',      'Ilustrasi kompas wisata Pemandu Jelajah Malioboro', 1),
  (12, 'assets/img/card-kuliner.svg',   'Ilustrasi kuliner Kedai Sate Klathak Pojok', 1),
  (13, 'assets/img/card-kerajinan.svg', 'Ilustrasi seni lukis Studio Lukis Wayang Kertas', 1),
  (14, 'assets/img/card-oleh-oleh.svg', 'Ilustrasi kategori oleh-oleh Toko Oleh-oleh Nusantara Baru', 1);

-- 9. Jejak Verifikasi Admin Dinas
INSERT INTO `umkm_verifications` (`umkm_id`, `admin_id`, `decision`, `note`, `decided_at`) VALUES
  (1,  1, 'verified', 'Alamat Wijilan, jam buka, dan daftar harga sudah terkonfirmasi di lapangan.', '2026-11-10 09:15:00'),
  (2,  1, 'verified', 'Sanggar aktif berproduksi di kawasan Taman Sari dan data lengkap.',           '2026-11-11 10:20:00'),
  (3,  1, 'verified', 'Perajin perak binaan aktif di Kotagede; koordinat sesuai lokasi gerai.',     '2026-11-12 14:05:00'),
  (4,  1, 'verified', 'Produk oleh-oleh higienis dan memiliki alamat produksi yang jelas.',         '2026-11-14 08:45:00'),
  (5,  1, 'verified', 'Kedai terverifikasi di koridor wisata Prawirotaman.',                        '2026-11-15 16:30:00'),
  (6,  1, 'verified', 'Lokasi sisi Alun-alun Kidul dan jam buka sudah diverifikasi.',               '2026-11-16 11:10:00'),
  (7,  1, 'verified', 'Busana batik cap lokal dengan profil usaha lengkap.',                        '2026-11-17 09:50:00'),
  (8,  1, 'verified', 'Racikan herbal kemasan bersih dan titik lokasi Kotagede akurat.',            '2026-11-18 13:40:00'),
  (9,  1, 'verified', 'Pengrajin anyaman bambu lokal aktif menerima kunjungan wisatawan.',          '2026-11-19 10:00:00'),
  (10, 1, 'verified', 'Jajanan tradisional khas Kotagede dengan harga transparan.',                 '2026-11-20 15:25:00'),
  (11, 1, 'verified', 'Layanan pemandu wisata lokal terdata dan titik kumpul Malioboro jelas.',     '2026-11-21 11:35:00'),
  (14, 1, 'rejected', 'Deskripsi usaha masih terlalu umum dan belum mencantumkan foto produk asli maupun bukti lokasi gerai. Silakan lengkapi profil lalu ajukan ulang.', '2026-11-22 14:50:00');
