-- =====================================================================
-- JogjaLoka — Pembuatan User Database Khusus Aplikasi
-- Memberikan hak akses terbatas HANYA pada database `jogjaloka`.
-- Jalankan sebagai root via phpMyAdmin (tab SQL) atau CLI mysql.
--
-- PERINGATAN: Untuk lingkungan produksi/non-lokal, ganti password kosong
-- di bawah ini dengan kata sandi kuat dan sesuaikan app/config/config.php.
-- =====================================================================

CREATE USER IF NOT EXISTS 'jogjaloka_app'@'127.0.0.1' IDENTIFIED BY '';
CREATE USER IF NOT EXISTS 'jogjaloka_app'@'localhost' IDENTIFIED BY '';

GRANT SELECT, INSERT, UPDATE, DELETE
  ON `jogjaloka`.*
  TO 'jogjaloka_app'@'127.0.0.1';

GRANT SELECT, INSERT, UPDATE, DELETE
  ON `jogjaloka`.*
  TO 'jogjaloka_app'@'localhost';

FLUSH PRIVILEGES;
