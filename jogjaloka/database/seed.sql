-- ============================================================================
-- JogjaLoka — Data Awal UMKM Nyata Kawasan Prawirotaman, Yogyakarta
-- Kompatibel dengan MariaDB (XAMPP) dan MySQL 5.7+/8.0
--
-- Prinsip data:
-- - Hanya memuat usaha nyata yang masih aktif di kawasan Prawirotaman
--   berdasarkan informasi publik (situs resmi usaha, GoFood, marketplace
--   resmi, media berita, dan direktori peta).
-- - Seluruh usaha dimulai dengan status 'pending' karena belum melalui
--   pemeriksaan dan persetujuan resmi oleh Admin / Dinas.
-- - Kolom kontak, jam operasional, atau produk yang belum dapat dipastikan
--   dibiarkan NULL / kosong agar tidak ada informasi buatan.
-- - Foto resmi usaha belum disertakan (umkm_photos kosong); antarmuka
--   menampilkan ilustrasi kategori netral sampai foto berizin diunggah.
-- - Daftar sumber & kebutuhan konfirmasi: docs/data-collection-prawirotaman.md
--
-- PENTING: Ganti kata sandi akun awal di bawah ini sebelum dipublikasikan.
-- ============================================================================

USE `jogjaloka`;

SET NAMES utf8mb4;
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

-- 2. Users (hash bcrypt dari password_hash; wajib diganti pada server publik)
INSERT INTO `users` (`id`, `role_id`, `name`, `email`, `password_hash`, `phone`, `is_active`) VALUES
  (1, 1, 'Admin Verifikasi JogjaLoka', 'admin@jogjaloka.local', '$2y$12$gFBZyHEXRIEmtZ.WbFvQp.RdEWrLZFjXDtztRaMkuHuPZzOabYe1.', NULL, 1),
  (2, 2, 'Pengelola Data UMKM 1', 'sari@jogjaloka.local', '$2y$12$F1MHfD1mMcBqk9q4jE/0yeExNKP7rDxeVw.r4lTfzkQsTFvoc4oGy', NULL, 1),
  (3, 2, 'Pengelola Data UMKM 2', 'budi@jogjaloka.local', '$2y$12$FLMu/jF1iNFOqFIaqlDvdOoW3px9S5sO4Feh74pYRA1UWCZt5LnFK', NULL, 1),
  (4, 2, 'Pengelola Data UMKM 3', 'dewi@jogjaloka.local', '$2y$12$NLYwJkptQS66FOSdVpu9feYWnGR8EHfIpE7pIb/aR3nhniaGXpDwC', NULL, 1);

-- 3. Categories (7 kategori usaha)
INSERT INTO `categories` (`id`, `name`, `slug`) VALUES
  (1, 'Kuliner', 'kuliner'),
  (2, 'Kerajinan', 'kerajinan'),
  (3, 'Fashion / Batik', 'fashion-batik'),
  (4, 'Oleh-oleh', 'oleh-oleh'),
  (5, 'Jasa', 'jasa'),
  (6, 'Minuman', 'minuman'),
  (7, 'Produk Kreatif', 'produk-kreatif');

-- 4. Areas (khusus cakupan kawasan Prawirotaman, Yogyakarta)
INSERT INTO `areas` (`id`, `name`, `slug`, `latitude`, `longitude`) VALUES
  (1, 'Prawirotaman', 'prawirotaman', -7.819200, 110.371400);

-- 5. UMKM Nyata Kawasan Prawirotaman (9 usaha aktif, seluruhnya status 'pending')
-- Sumber koordinat, alamat, kontak, dan jam tercatat di docs/data-collection-prawirotaman.md
INSERT INTO `umkm` (`id`, `owner_id`, `category_id`, `area_id`, `name`, `slug`, `description`, `address`, `latitude`, `longitude`, `phone`, `video_url`, `status`) VALUES
  (1, 2, 1, 1, 'ViaVia Jogja (Restaurant)', 'viavia-jogja-restaurant',
   'Restoran di koridor Prawirotaman yang menyajikan hidangan Nusantara, Asia, Barat, dan Timur Tengah menggunakan bahan segar lokal untuk sarapan, makan siang, hingga makan malam. Sumber informasi: viaviajogja.com.',
   'Jl. Prawirotaman No. 30, Brontokusuman, Kec. Mergangsan, Kota Yogyakarta 55153',
   -7.819350, 110.371530, '+62 274 386557', NULL, 'pending'),

  (2, 2, 4, 1, 'ViaVia Artisan Bakery', 'viavia-artisan-bakery',
   'Toko roti artisan bagian dari ViaVia Jogja yang menawarkan roti sourdough, baguette, focaccia, pastry, dan cookies buatan tangan tanpa pengawet yang praktis dibawa pulang. Sumber informasi: viaviajogja.com dan GoFood.',
   'Jl. Prawirotaman No. 30, Brontokusuman, Kec. Mergangsan, Kota Yogyakarta 55153',
   -7.819350, 110.371530, '+62 274 386557', NULL, 'pending'),

  (3, 3, 6, 1, 'Tempo Gelato Prawirotaman', 'tempo-gelato-prawirotaman',
   'Kedai gelato dan sorbet populer di Jl. Prawirotaman yang menghadirkan beragam pilihan rasa buah, rempah, dan klasik seperti cokelat, pistachio, hazelnut, dan salted caramel. Nomor telepon resmi tidak dipublikasikan. Sumber: tempogelato.com.',
   'Jl. Prawirotaman No. 38B, Brontokusuman, Kec. Mergangsan, Kota Yogyakarta 55153',
   -7.819670, 110.372544, NULL, NULL, 'pending'),

  (4, 3, 6, 1, 'Lokabana Prawirotaman', 'lokabana-prawirotaman',
   'Kedai kopi dan eatery modern di kawasan Prawirotaman dengan pilihan kopi espresso-based, salad, wanpaku sandwich, burger, dan hidangan nasi. Sumber informasi: GoFood dan direktori ngopi-ngopi.com.',
   'Jl. Prawirotaman No. 6-8, Brontokusuman, Kec. Mergangsan, Kota Yogyakarta 55153',
   -7.819047, 110.369176, '+62 819-0388-6999', NULL, 'pending'),

  (5, 2, 1, 1, 'Warung Lawas (Lawas 613)', 'warung-lawas-613',
   'Kafe dan rumah makan bernuansa klasik di bagian depan Adhisthana Hotel Prawirotaman yang menyajikan masakan Indonesia, camilan tradisional, hidangan Barat, kopi, dan minuman herbal. Sumber informasi: adhisthanahotel.com.',
   'Jl. Prawirotaman II No. 613, Brontokusuman, Kec. Mergangsan, Kota Yogyakarta 55153',
   -7.820142, 110.372064, '(0274) 370777', NULL, 'pending'),

  (6, 4, 1, 1, 'Warung Heru', 'warung-heru',
   'Rumah makan masakan Nusantara di Jl. Prawirotaman yang menyediakan menu sarapan, makan siang, hingga malam seperti rawon, nasi campur, mangut lele, soto ayam, dan minuman tradisional. Sumber informasi: GoFood.',
   'Jl. Prawirotaman No. 27, Brontokusuman, Kec. Mergangsan, Kota Yogyakarta 55153',
   -7.819144, 110.371007, '+62 811-257-1719', NULL, 'pending'),

  (7, 4, 7, 1, 'PALKA Art Craft', 'palka-art-craft',
   'Toko konsep berkelanjutan (natural, local, upcycle) dari Palka Kreatif yang mengkurasi jurnal kertas daur ulang dluwang, perlengkapan journaling, stempel, stiker, dan aksesori buatan perajin lokal. Sumber: kanal resmi palkaartcraft.',
   'Jl. Prawirotaman No. 39, Brontokusuman, Kec. Mergangsan, Kota Yogyakarta 55153',
   -7.819331, 110.372326, '+62 895-3231-04557', NULL, 'pending'),

  (8, 3, 5, 1, 'Studio 103 (Pasar Prawirotaman)', 'studio-103-pasar-prawirotaman',
   'Ruang ekonomi kreatif dan co-working space di lantai atas Pasar Prawirotaman yang dilengkapi fasilitas studio siaran/podcast, area diskusi, dan ruang pameran seni. Jam operasional dan kontak tunggal perlu dikonfirmasi pengelola.',
   'Jl. Parangtritis No. 103 (Lantai Atas Pasar Prawirotaman), Brontokusuman, Kec. Mergangsan, Kota Yogyakarta 55153',
   -7.820015, 110.368340, NULL, NULL, 'pending'),

  (9, 4, 6, 1, 'Sellie Coffee', 'sellie-coffee',
   'Kedai kopi di kawasan Prawirotaman II / Jl. Gerilya yang menyajikan kopi Nusantara, manual brew, minuman non-kopi, serta wedang uwuh. Titik pintu pasti dan daftar harga menu terbaru menunggu konfirmasi pengelola.',
   'Jl. Gerilya No. 822 (Jl. Prawirotaman II), Brontokusuman, Kec. Mergangsan, Kota Yogyakarta 55153',
   -7.820000, 110.370500, '+62 858-7828-5872', NULL, 'pending');

-- 6. Operating Hours (hanya untuk usaha yang jam operasionalnya tercantum di sumber publik)
-- Catatan: Studio 103 (id=8) sengaja dikosongkan karena jam operasional tunggal belum dikonfirmasi.
INSERT INTO `operating_hours` (`umkm_id`, `day_of_week`, `open_time`, `close_time`, `is_closed`) VALUES
  -- ViaVia Jogja (Restaurant): setiap hari 08:00-23:00 WIB (viaviajogja.com)
  (1, 1, '08:00:00', '23:00:00', 0), (1, 2, '08:00:00', '23:00:00', 0), (1, 3, '08:00:00', '23:00:00', 0),
  (1, 4, '08:00:00', '23:00:00', 0), (1, 5, '08:00:00', '23:00:00', 0), (1, 6, '08:00:00', '23:00:00', 0),
  (1, 7, '08:00:00', '23:00:00', 0),

  -- ViaVia Artisan Bakery: setiap hari 07:00-22:00 WIB
  (2, 1, '07:00:00', '22:00:00', 0), (2, 2, '07:00:00', '22:00:00', 0), (2, 3, '07:00:00', '22:00:00', 0),
  (2, 4, '07:00:00', '22:00:00', 0), (2, 5, '07:00:00', '22:00:00', 0), (2, 6, '07:00:00', '22:00:00', 0),
  (2, 7, '07:00:00', '22:00:00', 0),

  -- Tempo Gelato Prawirotaman: setiap hari 10:00-22:00 WIB
  (3, 1, '10:00:00', '22:00:00', 0), (3, 2, '10:00:00', '22:00:00', 0), (3, 3, '10:00:00', '22:00:00', 0),
  (3, 4, '10:00:00', '22:00:00', 0), (3, 5, '10:00:00', '22:00:00', 0), (3, 6, '10:00:00', '22:00:00', 0),
  (3, 7, '10:00:00', '22:00:00', 0),

  -- Lokabana Prawirotaman: Selasa-Minggu 08:00-22:00 WIB, Senin tutup
  (4, 1, NULL, NULL, 1),             (4, 2, '08:00:00', '22:00:00', 0), (4, 3, '08:00:00', '22:00:00', 0),
  (4, 4, '08:00:00', '22:00:00', 0), (4, 5, '08:00:00', '22:00:00', 0), (4, 6, '08:00:00', '22:00:00', 0),
  (4, 7, '08:00:00', '22:00:00', 0),

  -- Warung Lawas (Lawas 613): setiap hari 07:00-22:00 WIB
  (5, 1, '07:00:00', '22:00:00', 0), (5, 2, '07:00:00', '22:00:00', 0), (5, 3, '07:00:00', '22:00:00', 0),
  (5, 4, '07:00:00', '22:00:00', 0), (5, 5, '07:00:00', '22:00:00', 0), (5, 6, '07:00:00', '22:00:00', 0),
  (5, 7, '07:00:00', '22:00:00', 0),

  -- Warung Heru: Sen/Kam/Min 10:00-23:00, Sel 17:00-23:00, Rab/Jum/Sab 10:00-23:59 (GoFood)
  (6, 1, '10:00:00', '23:00:00', 0), (6, 2, '17:00:00', '23:00:00', 0), (6, 3, '10:00:00', '23:59:00', 0),
  (6, 4, '10:00:00', '23:00:00', 0), (6, 5, '10:00:00', '23:59:00', 0), (6, 6, '10:00:00', '23:59:00', 0),
  (6, 7, '10:00:00', '23:00:00', 0),

  -- PALKA Art Craft: setiap hari 10:00-20:00 WIB
  (7, 1, '10:00:00', '20:00:00', 0), (7, 2, '10:00:00', '20:00:00', 0), (7, 3, '10:00:00', '20:00:00', 0),
  (7, 4, '10:00:00', '20:00:00', 0), (7, 5, '10:00:00', '20:00:00', 0), (7, 6, '10:00:00', '20:00:00', 0),
  (7, 7, '10:00:00', '20:00:00', 0),

  -- Sellie Coffee: Selasa-Minggu 09:00-23:30 WIB, Senin tutup (ngopi-ngopi.com)
  (9, 1, NULL, NULL, 1),             (9, 2, '09:00:00', '23:30:00', 0), (9, 3, '09:00:00', '23:30:00', 0),
  (9, 4, '09:00:00', '23:30:00', 0), (9, 5, '09:00:00', '23:30:00', 0), (9, 6, '09:00:00', '23:30:00', 0),
  (9, 7, '09:00:00', '23:30:00', 0);

-- 7. Products (hanya produk dan harga yang tercantum di sumber publik; dapat berubah sewaktu-waktu)
-- Studio 103 (id=8) dan Sellie Coffee (id=9) dibiarkan kosong hingga dikonfirmasi pengelola.
INSERT INTO `products` (`umkm_id`, `name`, `description`, `price`, `image_path`, `is_available`) VALUES
  -- ViaVia Jogja (Restaurant)
  (1, 'Pad Thai', 'Hidangan mie goreng ala Thailand yang tercantum pada menu resmi ViaVia Jogja.', 50000.00, NULL, 1),
  (1, 'Falafel Pita', 'Roti pita berisi falafel dan sayuran segar (menu viaviajogja.com).', 55000.00, NULL, 1),
  (1, 'Ramesan ViaVia', 'Hidangan nasi campur khas Nusantara versi ViaVia (harga GoFood).', 58300.00, NULL, 1),
  (1, 'Sop Buntut', 'Sop buntut sapi hangat pada menu ViaVia Jogja (harga GoFood).', 99000.00, NULL, 1),

  -- ViaVia Artisan Bakery
  (2, 'Whole Wheat Baguette', 'Roti baguette gandum utuh buatan harian (harga GoFood).', 11000.00, NULL, 1),
  (2, 'Focaccia (Olive Oil & Rosemary)', 'Roti focaccia dengan minyak zaitun, rosemary, dan garam vulkanik (harga GoFood).', 16000.00, NULL, 1),
  (2, 'Apple Cinnamon Roll', 'Pastry gulung apel dan kayu manis (harga GoFood).', 18000.00, NULL, 1),
  (2, 'Classic Sourdough (Loaf)', 'Roti sourdough fermentasi ragi alami ukuran loaf (harga GoFood).', 49000.00, NULL, 1),

  -- Tempo Gelato Prawirotaman (harga rujukan direktori; dapat berubah)
  (3, 'Cup Small (Maks. 2 Rasa)', 'Pilihan gelato/sorbet ukuran kecil dalam cup untuk maksimal 2 varian rasa.', 25000.00, NULL, 1),
  (3, 'Cone (Maks. 2 Rasa)', 'Pilihan gelato/sorbet dalam cone renyah untuk maksimal 2 varian rasa.', 30000.00, NULL, 1),
  (3, 'Cup Medium (Maks. 3 Rasa)', 'Pilihan gelato/sorbet ukuran sedang dalam cup untuk maksimal 3 varian rasa.', 45000.00, NULL, 1),
  (3, 'Cup Big (Maks. 4 Rasa)', 'Pilihan gelato/sorbet ukuran besar dalam cup untuk maksimal 4 varian rasa.', 70000.00, NULL, 1),

  -- Lokabana Prawirotaman (harga GoFood)
  (4, 'Double Espresso', 'Ekstraksi ganda espresso kopi Lokabana.', 16500.00, NULL, 1),
  (4, 'Iced Americano', 'Kopi hitam dingin tanpa gula.', 20000.00, NULL, 1),
  (4, 'Iced Caffe Latte', 'Espresso dengan susu segar dingin.', 22000.00, NULL, 1),
  (4, 'Healthy Chicken Wanpaku', 'Sandwich wanpaku isi ayam panggang dan sayuran segar.', 46000.00, NULL, 1),

  -- Warung Lawas (Lawas 613) (harga adhisthanahotel.com / GoFood)
  (5, 'Lemongrass Tea', 'Minuman teh serai hangat atau dingin.', 23000.00, NULL, 1),
  (5, 'Lumpia Gudeg', 'Lumpia isi gudeg sebagai hidangan pembuka.', 25000.00, NULL, 1),
  (5, 'Tahu Crispy Cabe Garam', 'Tahu goreng renyah bumbu cabai dan garam.', 28000.00, NULL, 1),
  (5, 'Asem-Asem Iga', 'Hidangan kuah asam segar dengan iga sapi.', 61000.00, NULL, 1),

  -- Warung Heru (harga GoFood)
  (6, 'Wedang Uwuh', 'Minuman rempah hangat tradisional Yogyakarta.', 25000.00, NULL, 1),
  (6, 'Nasi Mangut Lele', 'Nasi, mangut lele, kering tempe, kerupuk, dan sambal.', 40250.00, NULL, 1),
  (6, 'Nasi Campur Warung Heru', 'Nasi campur lengkap dengan ayam betutu, ayam suwir, dan sate lilit.', 51750.00, NULL, 1),
  (6, 'Nasi Rawon', 'Nasi, rawon daging, kering tempe, telur asin, tauge, dan sambal.', 55000.00, NULL, 1),

  -- PALKA Art Craft (harga rujukan kanal resmi Shopee / Tokopedia palkaartcraft)
  (7, 'Inkpad / Bantalan Stempel Warna', 'Bantalan tinta warna untuk stempel dan aktivitas journaling.', 10000.00, NULL, 1),
  (7, 'Pocket Notebook / Vintage Paper Set', 'Buku catatan saku atau paket kertas bergaya klasik.', 25000.00, NULL, 1),
  (7, 'Mini Jurnal Keychain', 'Gantungan kunci berbentuk jurnal mini buatan tangan.', 35000.00, NULL, 1),
  (7, 'Canvas Series Notebook (A5/A6)', 'Buku catatan / sketchbook sampul kanvas ukuran A5 atau A6.', 50000.00, NULL, 1);

-- 8. Photos & Verifications sengaja dikosongkan:
--    - Foto asli berizin pemilik belum diunggah.
--    - Belum ada proses verifikasi resmi oleh Admin / Dinas.
