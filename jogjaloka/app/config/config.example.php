<?php
/**
 * Konfigurasi contoh JogjaLoka.
 * Salin file ini menjadi config.php lalu sesuaikan nilainya.
 * File config.php diabaikan oleh Git (.gitignore).
 */

return [
    'app' => [
        'name'      => 'JogjaLoka',
        'env'       => 'local',
        'base_path' => '/jogjaloka/public',
        'timezone'  => 'Asia/Jakarta',
        'debug'     => true,
    ],
    'db' => [
        'host'    => '127.0.0.1',
        'port'    => 3306,
        'name'    => 'jogjaloka',
        'user'    => 'jogjaloka_app',
        'pass'    => '',
        'charset' => 'utf8mb4',
    ],
    'upload' => [
        'max_bytes'     => 2 * 1024 * 1024, // 2 MB
        'allowed_mimes' => ['image/jpeg', 'image/png', 'image/webp'],
        'allowed_exts'  => ['jpg', 'jpeg', 'png', 'webp'],
        'dir'           => dirname(__DIR__, 2) . '/public/uploads',
    ],
];
