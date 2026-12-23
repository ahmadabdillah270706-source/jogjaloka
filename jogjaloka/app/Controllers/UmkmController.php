<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\Auth;
use App\Core\Request;
use App\Core\Response;
use App\Core\Validator;
use App\Repositories\UmkmRepository;
use PDO;

final class UmkmController
{
    /**
     * @param array<string, mixed> $uploadConfig
     */
    public function __construct(
        private UmkmRepository $umkm,
        private PDO $pdo,
        private array $uploadConfig
    ) {}

    public function index(Request $request, array $params): void
    {
        $rawLat = $request->query('lat');
        $rawLng = $request->query('lng');
        $rawRadius = $request->query('radius');

        $filters = [
            'q'        => (string) $request->query('q', ''),
            'category' => (string) $request->query('category', ''),
            'area'     => (string) $request->query('area', ''),
            'lat'      => ($rawLat !== null && $rawLat !== '' && is_numeric($rawLat)) ? (float) $rawLat : null,
            'lng'      => ($rawLng !== null && $rawLng !== '' && is_numeric($rawLng)) ? (float) $rawLng : null,
            'radius'   => ($rawRadius !== null && $rawRadius !== '' && is_numeric($rawRadius)) ? (float) $rawRadius : null,
        ];

        $items = $this->umkm->listPublic($filters);
        Response::ok($items);
    }

    public function show(Request $request, array $params): void
    {
        $idStr = (string) ($params['id'] ?? '');
        if (!ctype_digit($idStr)) {
            Response::error('INVALID_ID', 'ID UMKM tidak valid.', 400);
        }

        $item = $this->umkm->findDetail((int) $idStr, true, false);
        if ($item === null) {
            Response::error('NOT_FOUND', 'UMKM tidak ditemukan atau belum terverifikasi.', 404);
        }

        Response::ok($item);
    }

    public function mine(Request $request, array $params): void
    {
        $user = Auth::requireRole(['pelaku_umkm', 'admin_dinas']);
        $items = $this->umkm->listByOwner((int) $user['id']);
        Response::ok($items);
    }

    public function store(Request $request, array $params): void
    {
        $user = Auth::requireRole(['pelaku_umkm']);
        $data = $this->validatePayload($request);
        $hours = $this->sanitizeHours($request->input('operating_hours', []));

        $data['owner_id'] = (int) $user['id'];
        $id = $this->umkm->create($data, $hours);
        $created = $this->umkm->findDetail($id, false, true);

        Response::ok([
            'umkm'    => $created,
            'message' => 'Pendaftaran UMKM berhasil dikirim dan menunggu verifikasi Admin Dinas.',
        ], 201);
    }

    public function update(Request $request, array $params): void
    {
        $user = Auth::requireRole(['pelaku_umkm', 'admin_dinas']);
        $idStr = (string) ($params['id'] ?? '');
        if (!ctype_digit($idStr)) {
            Response::error('INVALID_ID', 'ID UMKM tidak valid.', 400);
        }

        $id = (int) $idStr;
        $existing = $this->umkm->findRaw($id);
        if ($existing === null) {
            Response::error('NOT_FOUND', 'UMKM tidak ditemukan.', 404);
        }

        if ($user['role'] !== 'admin_dinas' && (int) $existing['owner_id'] !== (int) $user['id']) {
            Response::error('FORBIDDEN', 'Anda hanya dapat mengubah data usaha milik sendiri.', 403);
        }

        $data = $this->validatePayload($request);
        $hoursInput = $request->input('operating_hours', null);
        $hours = is_array($hoursInput) ? $this->sanitizeHours($hoursInput) : null;

        $result = $this->umkm->update($existing, $data, $hours);
        $updated = $this->umkm->findDetail($id, false, true);

        $msg = $result['reverted_to_pending']
            ? 'Perubahan nama atau lokasi disimpan. Status usaha kembali menunggu verifikasi ulang Admin Dinas.'
            : 'Perubahan profil usaha berhasil disimpan.';

        Response::ok([
            'umkm'                => $updated,
            'reverted_to_pending' => $result['reverted_to_pending'],
            'message'             => $msg,
        ]);
    }

    public function uploadPhoto(Request $request, array $params): void
    {
        $user = Auth::requireRole(['pelaku_umkm', 'admin_dinas']);
        $idStr = (string) ($params['id'] ?? '');
        if (!ctype_digit($idStr)) {
            Response::error('INVALID_ID', 'ID UMKM tidak valid.', 400);
        }

        $id = (int) $idStr;
        $existing = $this->umkm->findRaw($id);
        if ($existing === null) {
            Response::error('NOT_FOUND', 'UMKM tidak ditemukan.', 404);
        }
        if ($user['role'] !== 'admin_dinas' && (int) $existing['owner_id'] !== (int) $user['id']) {
            Response::error('FORBIDDEN', 'Anda tidak berhak mengunggah foto untuk usaha ini.', 403);
        }

        $file = $request->file('photo');
        if ($file === null) {
            Response::error('NO_FILE', 'Pilih berkas foto (JPG, PNG, atau WEBP maksimal 2 MB).', 422);
        }

        $stored = Validator::storeImageUpload($file, $this->uploadConfig);
        if (!$stored['ok']) {
            Response::error('UPLOAD_ERROR', (string) ($stored['error'] ?? 'Gagal mengunggah foto.'), 422);
        }

        $alt = trim((string) $request->input('alt_text', ''));
        if ($alt === '') {
            $alt = 'Foto ' . (string) $existing['name'];
        }
        $isCover = !empty($request->input('is_cover', false)) || $this->umkm->countPhotos($id) === 0;
        $photoId = $this->umkm->addPhoto($id, (string) $stored['path'], mb_substr($alt, 0, 200, 'UTF-8'), $isCover);

        Response::ok([
            'id'        => $photoId,
            'file_path' => $stored['path'],
            'alt_text'  => $alt,
            'is_cover'  => $isCover,
        ], 201);
    }

    /**
     * @return array<string, mixed>
     */
    private function validatePayload(Request $request): array
    {
        $name = trim((string) $request->input('name', ''));
        $categoryId = $request->input('category_id');
        $areaId = $request->input('area_id');
        $description = trim((string) $request->input('description', ''));
        $address = trim((string) $request->input('address', ''));
        $latitude = $request->input('latitude');
        $longitude = $request->input('longitude');
        $phone = trim((string) $request->input('phone', ''));
        $videoUrl = trim((string) $request->input('video_url', ''));

        $v = (new Validator())
            ->required('name', $name, 'Nama usaha')
            ->minLen('name', $name, 3, 'Nama usaha')
            ->maxLen('name', $name, 150, 'Nama usaha')
            ->positiveInt('category_id', $categoryId, 'Kategori usaha')
            ->required('description', $description, 'Deskripsi usaha')
            ->minLen('description', $description, 15, 'Deskripsi usaha')
            ->required('address', $address, 'Alamat lengkap')
            ->maxLen('address', $address, 255, 'Alamat lengkap')
            ->coords($latitude, $longitude)
            ->optionalUrl('video_url', $videoUrl, 'Tautan video');

        if ($phone !== '') {
            $v->maxLen('phone', $phone, 30, 'Nomor telepon');
        }

        if ($v->fails()) {
            Response::error('VALIDATION_ERROR', 'Mohon lengkapi seluruh kolom wajib dengan benar.', 422, $v->errors());
        }

        // Pastikan category_id ada di database
        $stmtCat = $this->pdo->prepare('SELECT id FROM categories WHERE id = :id LIMIT 1');
        $stmtCat->execute(['id' => (int) $categoryId]);
        if (!$stmtCat->fetch()) {
            Response::error('VALIDATION_ERROR', 'Kategori usaha tidak ditemukan.', 422, [
                'category_id' => 'Pilih kategori yang tersedia.',
            ]);
        }

        $resolvedAreaId = null;
        if ($areaId !== null && $areaId !== '') {
            if (!is_numeric($areaId) || (int) $areaId <= 0) {
                Response::error('VALIDATION_ERROR', 'Kawasan wisata tidak valid.', 422, [
                    'area_id' => 'Pilih kawasan wisata yang tersedia.',
                ]);
            }
            $stmtArea = $this->pdo->prepare('SELECT id FROM areas WHERE id = :id LIMIT 1');
            $stmtArea->execute(['id' => (int) $areaId]);
            if (!$stmtArea->fetch()) {
                Response::error('VALIDATION_ERROR', 'Kawasan wisata tidak ditemukan.', 422, [
                    'area_id' => 'Pilih kawasan wisata yang tersedia.',
                ]);
            }
            $resolvedAreaId = (int) $areaId;
        }

        return [
            'name'        => $name,
            'category_id' => (int) $categoryId,
            'area_id'     => $resolvedAreaId,
            'description' => $description,
            'address'     => $address,
            'latitude'    => (float) $latitude,
            'longitude'   => (float) $longitude,
            'phone'       => $phone,
            'video_url'   => $videoUrl,
        ];
    }

    /**
     * @param mixed $rawHours
     * @return list<array<string, mixed>>
     */
    private function sanitizeHours(mixed $rawHours): array
    {
        if (!is_array($rawHours)) {
            return [];
        }
        $clean = [];
        foreach ($rawHours as $h) {
            if (!is_array($h)) {
                continue;
            }
            $day = (int) ($h['day_of_week'] ?? 0);
            if ($day < 1 || $day > 7) {
                continue;
            }
            $clean[] = [
                'day_of_week' => $day,
                'open_time'   => (string) ($h['open_time'] ?? ''),
                'close_time'  => (string) ($h['close_time'] ?? ''),
                'is_closed'   => !empty($h['is_closed']),
            ];
        }
        return $clean;
    }
}
