<?php
declare(strict_types=1);

date_default_timezone_set('Asia/Jakarta');

header('Content-Type: application/json; charset=utf-8');

/**
 * Titik masuk API JSON JogjaLoka.
 * Endpoint lengkap (publik, auth, pelaku UMKM, admin) akan diaktifkan pada Tahap 4–6.
 */
http_response_code(503);
echo json_encode([
    'success' => false,
    'data'    => null,
    'error'   => [
        'code'    => 'NOT_READY',
        'message' => 'API JogjaLoka belum diaktifkan pada tahap fondasi. Gunakan mode data mock (USE_MOCK = true).',
    ],
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
