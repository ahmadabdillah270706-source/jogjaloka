-- =====================================================================
-- JogjaLoka — Skema Database (3NF)
-- Kompatibel dengan MySQL & MariaDB (XAMPP)
-- Catatan: tanpa tipe JSON, tanpa ST_Distance_Sphere, tanpa fitur MySQL 8
-- =====================================================================

CREATE DATABASE IF NOT EXISTS `jogjaloka`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE `jogjaloka`;

SET NAMES utf8mb4;
SET time_zone = '+07:00';

-- Nonaktifkan sementara cek FK agar skema dapat diimpor ulang secara bersih
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `umkm_verifications`;
DROP TABLE IF EXISTS `umkm_photos`;
DROP TABLE IF EXISTS `products`;
DROP TABLE IF EXISTS `operating_hours`;
DROP TABLE IF EXISTS `umkm`;
DROP TABLE IF EXISTS `areas`;
DROP TABLE IF EXISTS `categories`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `roles`;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. Tabel Peran Pengguna
CREATE TABLE `roles` (
  `id` TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(40) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_roles_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Tabel Pengguna (Admin Dinas & Pelaku UMKM)
CREATE TABLE `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `role_id` TINYINT UNSIGNED NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(30) DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_role` (`role_id`),
  CONSTRAINT `fk_users_role`
    FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Tabel Kategori UMKM
CREATE TABLE `categories` (
  `id` SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(80) NOT NULL,
  `slug` VARCHAR(90) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_categories_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Tabel Kawasan Wisata
CREATE TABLE `areas` (
  `id` SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `slug` VARCHAR(110) NOT NULL,
  `latitude` DECIMAL(10, 7) NOT NULL,
  `longitude` DECIMAL(10, 7) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_areas_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Tabel Utama UMKM
CREATE TABLE `umkm` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `owner_id` INT UNSIGNED NOT NULL,
  `category_id` SMALLINT UNSIGNED NOT NULL,
  `area_id` SMALLINT UNSIGNED DEFAULT NULL,
  `name` VARCHAR(150) NOT NULL,
  `slug` VARCHAR(170) NOT NULL,
  `description` TEXT NOT NULL,
  `address` VARCHAR(255) NOT NULL,
  `latitude` DECIMAL(10, 7) NOT NULL,
  `longitude` DECIMAL(10, 7) NOT NULL,
  `phone` VARCHAR(30) DEFAULT NULL,
  `video_url` VARCHAR(255) DEFAULT NULL,
  `status` ENUM('pending', 'verified', 'rejected', 'inactive') NOT NULL DEFAULT 'pending',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_umkm_slug` (`slug`),
  KEY `idx_umkm_owner` (`owner_id`),
  KEY `idx_umkm_area` (`area_id`),
  KEY `idx_umkm_status_category` (`status`, `category_id`),
  KEY `idx_umkm_lat_lng` (`latitude`, `longitude`),
  FULLTEXT KEY `ft_umkm_name_desc` (`name`, `description`),
  CONSTRAINT `fk_umkm_owner`
    FOREIGN KEY (`owner_id`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_umkm_category`
    FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_umkm_area`
    FOREIGN KEY (`area_id`) REFERENCES `areas` (`id`)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Tabel Jam Operasional (1 = Senin ... 7 = Minggu)
CREATE TABLE `operating_hours` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `umkm_id` INT UNSIGNED NOT NULL,
  `day_of_week` TINYINT UNSIGNED NOT NULL,
  `open_time` TIME DEFAULT NULL,
  `close_time` TIME DEFAULT NULL,
  `is_closed` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_operating_hours_umkm_day` (`umkm_id`, `day_of_week`),
  CONSTRAINT `fk_hours_umkm`
    FOREIGN KEY (`umkm_id`) REFERENCES `umkm` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `chk_hours_day` CHECK (`day_of_week` BETWEEN 1 AND 7)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Tabel Produk / Layanan UMKM
CREATE TABLE `products` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `umkm_id` INT UNSIGNED NOT NULL,
  `name` VARCHAR(140) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `price` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
  `image_path` VARCHAR(255) DEFAULT NULL,
  `is_available` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_products_umkm` (`umkm_id`),
  FULLTEXT KEY `ft_products_name` (`name`),
  CONSTRAINT `fk_products_umkm`
    FOREIGN KEY (`umkm_id`) REFERENCES `umkm` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Tabel Foto Galeri UMKM
CREATE TABLE `umkm_photos` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `umkm_id` INT UNSIGNED NOT NULL,
  `file_path` VARCHAR(255) NOT NULL,
  `alt_text` VARCHAR(200) NOT NULL,
  `is_cover` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_photos_umkm` (`umkm_id`),
  CONSTRAINT `fk_photos_umkm`
    FOREIGN KEY (`umkm_id`) REFERENCES `umkm` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Tabel Jejak Verifikasi Admin Dinas
CREATE TABLE `umkm_verifications` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `umkm_id` INT UNSIGNED NOT NULL,
  `admin_id` INT UNSIGNED NOT NULL,
  `decision` ENUM('verified', 'rejected') NOT NULL,
  `note` TEXT DEFAULT NULL,
  `decided_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_verifications_umkm` (`umkm_id`),
  KEY `idx_verifications_admin` (`admin_id`),
  CONSTRAINT `fk_verifications_umkm`
    FOREIGN KEY (`umkm_id`) REFERENCES `umkm` (`id`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `fk_verifications_admin`
    FOREIGN KEY (`admin_id`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
