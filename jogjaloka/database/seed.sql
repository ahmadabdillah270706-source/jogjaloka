-- =====================================================================
-- JogjaLoka — Data Seed Simulasi (Khusus Kawasan Prawirotaman, Yogyakarta)
--
-- PENTING — DATA SIMULASI:
-- Seluruh nama usaha, alamat, koordinat titik simulasi, nomor kontak,
-- produk, harga, dan status verifikasi di bawah ini bersifat FIKTIF /
-- SIMULASI untuk demonstrasi akademik mata kuliah SIF302.
-- Data ini BUKAN data resmi Dinas Perindagkop UKM.
--
-- PERINGATAN KEAMANAN:
-- Kredensial demo di bawah ini HANYA untuk pengembangan lokal / expo.
-- Wajib ganti seluruh kata sandi sebelum digunakan di lingkungan publik.
--
-- Akun Admin Dinas (demo):
--   admin@jogjaloka.local  /  AdminJogja#2026
-- Akun Pelaku UMKM (demo):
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

-- 1. Roles (autentikasi aktif: admin_dinas & pelaku_umkm; peran staf/kepala dicatat sesuai cakupan dokumen)
INSERT INTO `roles` (`id`, `name`) VALUES
  (1, 'admin_dinas'),
  (2, 'pelaku_umkm');

-- 2. Users (hash bcrypt dari PHP password_hash PASSWORD_DEFAULT)
INSERT INTO `users` (`id`, `role_id`, `name`, `email`, `password_hash`, `phone`, `is_active`) VALUES
  (1, 1, 'Admin Dinas (Demo)',   'admin@jogjaloka.local', '$2y$12$gFBZyHEXRIEmtZ.WbFvQp.RdEWrLZFjXDtztRaMkuHuPZzOabYe1.', '080000000001', 1),
  (2, 2, 'Sari Rahmawati',       'sari@jogjaloka.local',  '$2y$12$F1MHfD1mMcBqk9q4jE/0yeExNKP7rDxeVw.r4lTfzkQsTFvoc4oGy', '080000000101', 1),
  (3, 2, 'Budi Santoso',         'budi@jogjaloka.local',  '$2y$12$FLMu/jF1iNFOqFIaqlDvdOoW3px9S5sO4Feh74pYRA1UWCZt5LnFK', '080000000102', 1),
  (4, 2, 'Dewi Lestari',         'dewi@jogjaloka.local',  '$2y$12$NLYwJkptQS66FOSdVpu9feYWnGR8EHfIpE7pIb/aR3nhniaGXpDwC', '080000000103', 1);

-- 3. Categories (7 kategori usaha Prawirotaman)
INSERT INTO `categories` (`id`, `name`, `slug`) VALUES
  (1, 'Kuliner',         'kuliner'),
  (2, 'Kerajinan',       'kerajinan'),
  (3, 'Fashion / Batik', 'fashion-batik'),
  (4, 'Oleh-oleh',       'oleh-oleh'),
  (5, 'Jasa',            'jasa'),
  (6, 'Minuman',         'minuman'),
  (7, 'Produk Kreatif',  'produk-kreatif');

-- 4. Areas (khusus 1 kawasan proyek: Prawirotaman, Yogyakarta)
INSERT INTO `areas` (`id`, `name`, `slug`, `latitude`, `longitude`) VALUES
  (1, 'Prawirotaman', 'prawirotaman', -7.8189000, 110.3712000);

-- 5. UMKM Simulasi (12 data di kawasan Prawirotaman: 9 verified, 2 pending, 1 rejected)
-- Catatan: alamat nomor fiktif & titik koordinat perkiraan koridor Prawirotaman untuk demo peta.
INSERT INTO `umkm`
  (`id`, `owner_id`, `category_id`, `area_id`, `name`, `slug`, `description`, `address`, `latitude`, `longitude`, `phone`, `video_url`, `status`)
VALUES
  (1,  2, 1, 1, 'Dapur Joglo Prawiro', 'dapur-joglo-prawiro',
       '[Data Simulasi] Kedai makan rumahan di kawasan Prawirotaman yang menyajikan masakan Jawa hangat seperti gudeg kering, garang asem, dan lauk bacem dalam suasana santai.',
       'Jl. Prawirotaman I (Simulasi No. A1), Brontokusuman, Mergangsan, Yogyakarta',
       -7.8185500, 110.3704500, '080000001101', NULL, 'verified'),

  (2,  3, 6, 1, 'Kedai Seduh Prawiro', 'kedai-seduh-prawiro',
       '[Data Simulasi] Kedai kopi dan minuman rempah lokal bergaya rumah lawas dengan pilihan kopi tubruk nusantara, es kopi gula aren, dan teh serai hangat untuk bersantai di sore hari.',
       'Jl. Prawirotaman I (Simulasi No. A2), Brontokusuman, Mergangsan, Yogyakarta',
       -7.8187200, 110.3711500, '080000001102', NULL, 'verified'),

  (3,  4, 3, 1, 'Butik Tenun & Batik Prawiro', 'butik-tenun-batik-prawiro',
       '[Data Simulasi] Galeri busana independen berbahan katun dan linen dengan motif batik cap modern bernuansa sogan cokelat dan indigo yang nyaman dipakai harian maupun berwisata.',
       'Jl. Prawirotaman I (Simulasi No. A3), Brontokusuman, Mergangsan, Yogyakarta',
       -7.8188800, 110.3717800, '080000001103', NULL, 'verified'),

  (4,  3, 2, 1, 'Ruang Keramik & Anyam', 'ruang-keramik-anyam',
       '[Data Simulasi] Bengkel kerajinan tangan kecil yang menampilkan cangkir keramik bakar, mangkuk saji glasir tanah liat, dan keranjang anyaman rotan buatan perajin lokal.',
       'Jl. Prawirotaman II (Simulasi No. B1), Brontokusuman, Mergangsan, Yogyakarta',
       -7.8195200, 110.3706800, '080000001104', NULL, 'verified'),

  (5,  2, 4, 1, 'Toko Jajan Kemas Prawiro', 'toko-jajan-kemas-prawiro',
       '[Data Simulasi] Gerai oleh-oleh camilan tradisional kemasan rapi seperti peyek kacang renyah, emping manis pedas, dan paket kudapan gula jawa siap bawa pulang.',
       'Jl. Prawirotaman II (Simulasi No. B2), Brontokusuman, Mergangsan, Yogyakarta',
       -7.8197400, 110.3713600, '080000001105', NULL, 'verified'),

  (6,  4, 7, 1, 'Studio Cetak Sogan', 'studio-cetak-sogan',
       '[Data Simulasi] Studio produk kreatif independen yang memproduksi kartu pos ilustrasi, buku catatan kertas daur ulang, dan poster cetak saring bertema budaya lokal.',
       'Jl. Prawirotaman II (Simulasi No. B3), Brontokusuman, Mergangsan, Yogyakarta',
       -7.8198600, 110.3720500, '080000001106', NULL, 'verified'),

  (7,  2, 1, 1, 'Warung Mie & Wedang Senja', 'warung-mie-wedang-senja',
       '[Data Simulasi] Usaha kuliner sore hingga malam yang menyajikan mie godhog kuah kaldu gurih, nasi goreng kampung, dan pendamping jahe sereh hangat.',
       'Jl. Prawirotaman I (Simulasi No. A4), Brontokusuman, Mergangsan, Yogyakarta',
       -7.8191200, 110.3724200, '080000001107', NULL, 'verified'),

  (8,  4, 6, 1, 'Rumah Rempah & Teh', 'rumah-rempah-teh',
       '[Data Simulasi] Kedai minuman herbal yang meracik wedang uwuh, kunyit asam botol segar, dan paket teh melati kering dari bahan rempah pilihan.',
       'Jl. Prawirotaman III (Simulasi No. C1), Brontokusuman, Mergangsan, Yogyakarta',
       -7.8202200, 110.3710200, '080000001108', NULL, 'verified'),

  (9,  3, 5, 1, 'Layanan Jalan & Sewa Sepeda', 'layanan-jalan-sewa-sepeda',
       '[Data Simulasi] Jasa penyewaan sepeda santai harian dan pemandu jalan kaki mengenal sejarah rumah lawas serta sudut kreatif di kawasan Prawirotaman.',
       'Jl. Prawirotaman III (Simulasi No. C2), Brontokusuman, Mergangsan, Yogyakarta',
       -7.8200800, 110.3716800, '080000001109', NULL, 'verified'),

  -- 2 UMKM Simulasi Pending (antrian verifikasi admin)
  (10, 3, 1, 1, 'Angkringan Kayu Manis', 'angkringan-kayu-manis',
       '[Data Simulasi] Kedai makan malam sederhana dengan aneka nasi kucing, sate bacem, dan minuman jahe hangat di koridor Prawirotaman.',
       'Jl. Prawirotaman I (Simulasi No. A5), Brontokusuman, Mergangsan, Yogyakarta',
       -7.8184100, 110.3721400, '080000001110', NULL, 'pending'),

  (11, 4, 7, 1, 'Bengkel Ilustrasi Terracotta', 'bengkel-ilustrasi-terracotta',
       '[Data Simulasi] Kolektif seni kecil yang menawarkan pembatas buku lukis tangan, gantungan kanvas mini, dan suvenir ilustrasi edisi terbatas.',
       'Jl. Prawirotaman II (Simulasi No. B4), Brontokusuman, Mergangsan, Yogyakarta',
       -7.8194800, 110.3726200, '080000001111', NULL, 'pending'),

  -- 1 UMKM Simulasi Rejected (contoh jejak penolakan dengan catatan)
  (12, 2, 4, 1, 'Kios Cendera Contoh', 'kios-cendera-contoh',
       '[Data Simulasi] Contoh pendaftaran kios oleh-oleh yang dikembalikan pada simulasi karena deskripsi dan dokumentasi usaha belum lengkap.',
       'Jl. Prawirotaman III (Simulasi No. C3), Brontokusuman, Mergangsan, Yogyakarta',
       -7.8203400, 110.3723100, '080000001112', NULL, 'rejected');

-- 6. Operating Hours (1 = Senin ... 7 = Minggu)
INSERT INTO `operating_hours` (`umkm_id`, `day_of_week`, `open_time`, `close_time`, `is_closed`) VALUES
  (1,1,'08:00:00','20:30:00',0),(1,2,'08:00:00','20:30:00',0),(1,3,'08:00:00','20:30:00',0),(1,4,'08:00:00','20:30:00',0),(1,5,'08:00:00','20:30:00',0),(1,6,'08:00:00','21:00:00',0),(1,7,'08:00:00','21:00:00',0),
  (2,1,'09:00:00','22:00:00',0),(2,2,'09:00:00','22:00:00',0),(2,3,'09:00:00','22:00:00',0),(2,4,'09:00:00','22:00:00',0),(2,5,'09:00:00','23:00:00',0),(2,6,'09:00:00','23:00:00',0),(2,7,'09:00:00','22:00:00',0),
  (3,1,NULL,NULL,1),(3,2,'10:00:00','18:00:00',0),(3,3,'10:00:00','18:00:00',0),(3,4,'10:00:00','18:00:00',0),(3,5,'10:00:00','18:00:00',0),(3,6,'10:00:00','19:00:00',0),(3,7,'10:00:00','17:00:00',0),
  (4,1,'09:30:00','17:30:00',0),(4,2,'09:30:00','17:30:00',0),(4,3,'09:30:00','17:30:00',0),(4,4,'09:30:00','17:30:00',0),(4,5,'09:30:00','17:30:00',0),(4,6,'09:30:00','18:00:00',0),(4,7,NULL,NULL,1),
  (5,1,'08:00:00','19:00:00',0),(5,2,'08:00:00','19:00:00',0),(5,3,'08:00:00','19:00:00',0),(5,4,'08:00:00','19:00:00',0),(5,5,'08:00:00','19:00:00',0),(5,6,'08:00:00','20:00:00',0),(5,7,'08:00:00','20:00:00',0),
  (6,1,'10:00:00','18:00:00',0),(6,2,NULL,NULL,1),(6,3,'10:00:00','18:00:00',0),(6,4,'10:00:00','18:00:00',0),(6,5,'10:00:00','18:00:00',0),(6,6,'10:00:00','19:00:00',0),(6,7,'10:00:00','18:00:00',0),
  (7,1,'16:00:00','23:00:00',0),(7,2,'16:00:00','23:00:00',0),(7,3,'16:00:00','23:00:00',0),(7,4,'16:00:00','23:00:00',0),(7,5,'16:00:00','23:30:00',0),(7,6,'16:00:00','23:59:00',0),(7,7,'16:00:00','23:00:00',0),
  (8,1,'09:00:00','20:00:00',0),(8,2,'09:00:00','20:00:00',0),(8,3,'09:00:00','20:00:00',0),(8,4,'09:00:00','20:00:00',0),(8,5,'09:00:00','20:00:00',0),(8,6,'09:00:00','20:30:00',0),(8,7,'09:00:00','20:30:00',0),
  (9,1,'07:30:00','17:00:00',0),(9,2,'07:30:00','17:00:00',0),(9,3,'07:30:00','17:00:00',0),(9,4,'07:30:00','17:00:00',0),(9,5,'07:30:00','17:00:00',0),(9,6,'07:00:00','18:00:00',0),(9,7,'07:00:00','18:00:00',0),
  (10,1,'17:00:00','23:00:00',0),(10,2,'17:00:00','23:00:00',0),(10,3,'17:00:00','23:00:00',0),(10,4,'17:00:00','23:00:00',0),(10,5,'17:00:00','23:30:00',0),(10,6,'17:00:00','23:59:00',0),(10,7,'17:00:00','23:00:00',0),
  (11,1,'10:00:00','17:30:00',0),(11,2,'10:00:00','17:30:00',0),(11,3,'10:00:00','17:30:00',0),(11,4,'10:00:00','17:30:00',0),(11,5,'10:00:00','17:30:00',0),(11,6,'10:00:00','18:00:00',0),(11,7,NULL,NULL,1),
  (12,1,'09:00:00','20:00:00',0),(12,2,'09:00:00','20:00:00',0),(12,3,'09:00:00','20:00:00',0),(12,4,'09:00:00','20:00:00',0),(12,5,'09:00:00','20:00:00',0),(12,6,'09:00:00','20:00:00',0),(12,7,'09:00:00','20:00:00',0);

-- 7. Products Simulasi (3 produk per UMKM = 36 produk)
INSERT INTO `products` (`umkm_id`, `name`, `description`, `price`, `image_path`, `is_available`) VALUES
  (1, 'Paket Nasi Gudeg Kering', 'Simulasi menu gudeg nangka, telur pindang, dan sambal krecek.', 22000.00, NULL, 1),
  (1, 'Garang Asem Ayam Kampung', 'Simulasi hidangan berkuah santan ringan dengan belimbing wuluh.', 28000.00, NULL, 1),
  (1, 'Tahu & Tempe Bacem', 'Simulasi lauk pendamping manis gurih isi 4 potong.', 14000.00, NULL, 1),

  (2, 'Kopi Tubruk Nusantara', 'Simulasi seduhan kopi sangrai medium hangat.', 15000.00, NULL, 1),
  (2, 'Es Kopi Susu Gula Aren', 'Simulasi kopi susu dingin dengan gula kelapa.', 23000.00, NULL, 1),
  (2, 'Teh Sereh Jeruk Nipis', 'Simulasi seduhan teh rempah segar.', 14000.00, NULL, 1),

  (3, 'Kemeja Batik Cap Sogan', 'Simulasi kemeja katun motif geometris sogan.', 185000.00, NULL, 1),
  (3, 'Selendang Indigo Pendek', 'Simulasi selendang katun pewarna bernuansa biru tua.', 95000.00, NULL, 1),
  (3, 'Tote Bag Kain Batik', 'Simulasi tas kanvas harian beraksen kain cap.', 72000.00, NULL, 1),

  (4, 'Cangkir Keramik Glasir', 'Simulasi cangkir minum buatan tangan kapasitas 220 ml.', 85000.00, NULL, 1),
  (4, 'Mangkuk Saji Tanah Liat', 'Simulasi mangkuk saji bernuansa krem hangat.', 115000.00, NULL, 1),
  (4, 'Keranjang Anyam Rotan', 'Simulasi wadah penyimpanan serbaguna ukuran sedang.', 98000.00, NULL, 1),

  (5, 'Peyek Kacang Renyah 200g', 'Simulasi camilan gurih kemasan rapat.', 25000.00, NULL, 1),
  (5, 'Emping Manis Pedas 180g', 'Simulasi camilan tradisional siap bawa pulang.', 32000.00, NULL, 1),
  (5, 'Paket Oleh-oleh Mini', 'Simulasi paket isi dua jenis kudapan kemasan kraft.', 52000.00, NULL, 1),

  (6, 'Kartu Pos Ilustrasi (Set 4)', 'Simulasi cetakan kertas tekstur tema budaya lokal.', 35000.00, NULL, 1),
  (6, 'Buku Catatan Daur Ulang', 'Simulasi buku saku A5 sampul kertas krem.', 48000.00, NULL, 1),
  (6, 'Poster Cetak Saring A3', 'Simulasi karya cetak terbatas bernuansa terakota.', 85000.00, NULL, 1),

  (7, 'Mie Godhog Kuah Kaldu', 'Simulasi mie rebus hangat lengkap dengan telur dan sayuran.', 22000.00, NULL, 1),
  (7, 'Nasi Goreng Kampung', 'Simulasi nasi goreng bumbu sederhana.', 24000.00, NULL, 1),
  (7, 'Wedang Jahe Sereh', 'Simulasi minuman hangat peneman makan malam.', 10000.00, NULL, 1),

  (8, 'Wedang Uwuh Seduh Hangat', 'Simulasi minuman rempah secang, jahe, dan gula batu.', 12000.00, NULL, 1),
  (8, 'Kunyit Asam Botol 250ml', 'Simulasi minuman herbal segar dingin.', 16000.00, NULL, 1),
  (8, 'Paket Rempah Seduh (Isi 8)', 'Simulasi kemasan oleh-oleh rempah kering siap seduh.', 36000.00, NULL, 1),

  (9, 'Sewa Sepeda Harian', 'Simulasi layanan sewa sepeda santai untuk 1 hari.', 45000.00, NULL, 1),
  (9, 'Jalan Santai Prawirotaman (2 Jam)', 'Simulasi tur jalan kaki mengenal sudut kreatif setempat.', 75000.00, NULL, 1),
  (9, 'Paket Tur Pagi & Kopi', 'Simulasi tur singkat termasuk voucher minuman lokal.', 95000.00, NULL, 1),

  (10, 'Nasi Kucing Sambal Teri', 'Simulasi porsi hangat kemasan daun pisang.', 5000.00, NULL, 1),
  (10, 'Aneka Sate Bacem', 'Simulasi sate tahu, tempe, dan telur puyuh.', 4000.00, NULL, 1),
  (10, 'Teh Jahe Gula Jawa', 'Simulasi minuman hangat angkringan.', 6000.00, NULL, 1),

  (11, 'Pembatas Buku Lukis Tangan', 'Simulasi suvenir ilustrasi kertas tebal.', 25000.00, NULL, 1),
  (11, 'Gantungan Kanvas Mini', 'Simulasi aksesori ilustrasi akrilik.', 38000.00, NULL, 1),
  (11, 'Bingkai Mini Terracotta', 'Simulasi karya seni ukuran 15 x 20 cm.', 95000.00, NULL, 1),

  (12, 'Keripik Pisang Manis', 'Simulasi camilan kering kemasan 150g.', 18000.00, NULL, 1),
  (12, 'Gantungan Kunci Kayu', 'Simulasi cendera mata sederhana.', 10000.00, NULL, 1),
  (12, 'Kaos Suvenir Katun', 'Simulasi produk pakaian suvenir.', 65000.00, NULL, 1);

-- 8. UMKM Photos (memakai ilustrasi lokal editorial per kategori agar luring-aman)
INSERT INTO `umkm_photos` (`umkm_id`, `file_path`, `alt_text`, `is_cover`) VALUES
  (1,  'assets/img/card-kuliner.svg',   'Ilustrasi kategori kuliner untuk Dapur Joglo Prawiro', 1),
  (2,  'assets/img/card-minuman.svg',   'Ilustrasi kategori minuman untuk Kedai Seduh Prawiro', 1),
  (3,  'assets/img/card-batik.svg',     'Ilustrasi kategori fashion dan batik untuk Butik Tenun & Batik Prawiro', 1),
  (4,  'assets/img/card-kerajinan.svg', 'Ilustrasi kategori kerajinan untuk Ruang Keramik & Anyam', 1),
  (5,  'assets/img/card-oleh-oleh.svg', 'Ilustrasi kategori oleh-oleh untuk Toko Jajan Kemas Prawiro', 1),
  (6,  'assets/img/card-kreatif.svg',   'Ilustrasi kategori produk kreatif untuk Studio Cetak Sogan', 1),
  (7,  'assets/img/card-kuliner.svg',   'Ilustrasi kategori kuliner untuk Warung Mie & Wedang Senja', 1),
  (8,  'assets/img/card-minuman.svg',   'Ilustrasi kategori minuman untuk Rumah Rempah & Teh', 1),
  (9,  'assets/img/card-jasa.svg',      'Ilustrasi kategori jasa untuk Layanan Jalan & Sewa Sepeda', 1),
  (10, 'assets/img/card-kuliner.svg',   'Ilustrasi kategori kuliner untuk Angkringan Kayu Manis', 1),
  (11, 'assets/img/card-kreatif.svg',   'Ilustrasi kategori produk kreatif untuk Bengkel Ilustrasi Terracotta', 1),
  (12, 'assets/img/card-oleh-oleh.svg', 'Ilustrasi kategori oleh-oleh untuk Kios Cendera Contoh', 1);

-- 9. Jejak Verifikasi Simulasi (khusus demo akademik)
INSERT INTO `umkm_verifications` (`umkm_id`, `admin_id`, `decision`, `note`, `decided_at`) VALUES
  (1,  1, 'verified', '[Simulasi] Profil usaha, jadwal, dan kategori sudah lengkap untuk demo.',   '2026-11-10 09:15:00'),
  (2,  1, 'verified', '[Simulasi] Data lokasi berada dalam cakupan Prawirotaman.',               '2026-11-11 10:20:00'),
  (3,  1, 'verified', '[Simulasi] Katalog produk fashion/batik terisi rapi.',                    '2026-11-12 14:05:00'),
  (4,  1, 'verified', '[Simulasi] Produk kerajinan lokal dan harga contoh lengkap.',             '2026-11-14 08:45:00'),
  (5,  1, 'verified', '[Simulasi] Data gerai oleh-oleh simulasi disetujui untuk demo.',          '2026-11-15 16:30:00'),
  (6,  1, 'verified', '[Simulasi] Produk kreatif lokal dan jam operasional sudah terisi.',       '2026-11-16 11:10:00'),
  (7,  1, 'verified', '[Simulasi] Data kuliner malam Prawirotaman lengkap.',                     '2026-11-17 09:50:00'),
  (8,  1, 'verified', '[Simulasi] Data minuman rempah contoh siap ditampilkan pada demo.',       '2026-11-18 13:40:00'),
  (9,  1, 'verified', '[Simulasi] Layanan jasa wisata lokal dalam cakupan Prawirotaman.',        '2026-11-19 10:00:00'),
  (12, 1, 'rejected', '[Simulasi] Deskripsi usaha masih terlalu umum dan belum melengkapi dokumentasi produk contoh. Silakan perbarui lalu ajukan ulang.', '2026-11-22 14:50:00');
