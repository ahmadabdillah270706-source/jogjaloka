<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Core\Validator;
use PDO;

final class UmkmRepository
{
    public function __construct(private PDO $pdo) {}

    /**
     * Daftar UMKM publik (hanya status = 'verified').
     *
     * @param array{q?: string, category?: string, area?: string, lat?: ?float, lng?: ?float, radius?: ?float} $filters
     * @return list<array<string, mixed>>
     */
    public function listPublic(array $filters = []): array
    {
        $q = trim((string) ($filters['q'] ?? ''));
        $category = trim((string) ($filters['category'] ?? ''));
        $area = trim((string) ($filters['area'] ?? ''));
        $lat = $filters['lat'] ?? null;
        $lng = $filters['lng'] ?? null;
        $radius = $filters['radius'] ?? null;

        $hasCoords = $lat !== null && $lng !== null && is_finite($lat) && is_finite($lng);
        $params = [];

        $distanceExpr = 'NULL AS distance_km';
        if ($hasCoords) {
            $distanceExpr = '(6371 * ACOS(
                LEAST(1, GREATEST(-1,
                    COS(RADIANS(:lat_a)) * COS(RADIANS(u.latitude)) *
                    COS(RADIANS(u.longitude) - RADIANS(:lng_a)) +
                    SIN(RADIANS(:lat_b)) * SIN(RADIANS(u.latitude))
                ))
            )) AS distance_km';
            $params['lat_a'] = $lat;
            $params['lng_a'] = $lng;
            $params['lat_b'] = $lat;
        }

        $sql = "SELECT u.id, u.owner_id, u.category_id, c.name AS category_name, c.slug AS category_slug,
                       u.area_id, a.name AS area_name, a.slug AS area_slug,
                       u.name, u.slug, u.description, u.address, u.latitude, u.longitude,
                       u.phone, u.video_url, u.status, u.created_at, u.updated_at,
                       {$distanceExpr}
                FROM umkm u
                JOIN categories c ON c.id = u.category_id
                LEFT JOIN areas a ON a.id = u.area_id
                WHERE u.status IN ('verified', 'pending')";

        if ($category !== '') {
            if (ctype_digit($category)) {
                $sql .= ' AND u.category_id = :cat_id';
                $params['cat_id'] = (int) $category;
            } else {
                $sql .= ' AND c.slug = :cat_slug';
                $params['cat_slug'] = mb_strtolower($category, 'UTF-8');
            }
        }

        if ($area !== '') {
            if (ctype_digit($area)) {
                $sql .= ' AND u.area_id = :area_id';
                $params['area_id'] = (int) $area;
            } else {
                $sql .= ' AND a.slug = :area_slug';
                $params['area_slug'] = mb_strtolower($area, 'UTF-8');
            }
        }

        if ($q !== '') {
            $like = '%' . $q . '%';
            $sql .= ' AND (
                u.name LIKE :q1
                OR u.description LIKE :q2
                OR u.address LIKE :q3
                OR c.name LIKE :q4
                OR a.name LIKE :q5
                OR EXISTS (
                    SELECT 1 FROM products p
                    WHERE p.umkm_id = u.id AND p.name LIKE :q6
                )
            )';
            $params['q1'] = $like;
            $params['q2'] = $like;
            $params['q3'] = $like;
            $params['q4'] = $like;
            $params['q5'] = $like;
            $params['q6'] = $like;
        }

        if ($hasCoords && $radius !== null && is_finite($radius) && $radius > 0) {
            $sql .= ' HAVING distance_km <= :radius';
            $params['radius'] = $radius;
        }

        $sql .= $hasCoords
            ? " ORDER BY FIELD(u.status, 'verified', 'pending'), distance_km ASC, u.id ASC"
            : " ORDER BY FIELD(u.status, 'verified', 'pending'), u.id ASC";

        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll();

        return $this->hydrateMany($rows, false);
    }

    /**
     * Daftar UMKM milik seorang pelaku (semua status).
     *
     * @return list<array<string, mixed>>
     */
    public function listByOwner(int $ownerId): array
    {
        $sql = 'SELECT u.id, u.owner_id, u.category_id, c.name AS category_name, c.slug AS category_slug,
                       u.area_id, a.name AS area_name, a.slug AS area_slug,
                       u.name, u.slug, u.description, u.address, u.latitude, u.longitude,
                       u.phone, u.video_url, u.status, u.created_at, u.updated_at,
                       NULL AS distance_km
                FROM umkm u
                JOIN categories c ON c.id = u.category_id
                LEFT JOIN areas a ON a.id = u.area_id
                WHERE u.owner_id = :owner_id
                ORDER BY u.updated_at DESC, u.id DESC';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute(['owner_id' => $ownerId]);
        return $this->hydrateMany($stmt->fetchAll(), true);
    }

    /**
     * Daftar UMKM untuk admin dinas (bisa filter status & category).
     *
     * @return list<array<string, mixed>>
     */
    public function listForAdmin(string $status = '', string $category = '', string $q = ''): array
    {
        $params = [];
        $sql = 'SELECT u.id, u.owner_id, ow.name AS owner_name, ow.email AS owner_email,
                       u.category_id, c.name AS category_name, c.slug AS category_slug,
                       u.area_id, a.name AS area_name, a.slug AS area_slug,
                       u.name, u.slug, u.description, u.address, u.latitude, u.longitude,
                       u.phone, u.video_url, u.status, u.created_at, u.updated_at,
                       NULL AS distance_km
                FROM umkm u
                JOIN users ow ON ow.id = u.owner_id
                JOIN categories c ON c.id = u.category_id
                LEFT JOIN areas a ON a.id = u.area_id
                WHERE 1 = 1';

        if ($status !== '' && in_array($status, ['pending', 'verified', 'rejected', 'inactive'], true)) {
            $sql .= ' AND u.status = :status';
            $params['status'] = $status;
        }

        if ($category !== '') {
            if (ctype_digit($category)) {
                $sql .= ' AND u.category_id = :cat_id';
                $params['cat_id'] = (int) $category;
            } else {
                $sql .= ' AND c.slug = :cat_slug';
                $params['cat_slug'] = mb_strtolower($category, 'UTF-8');
            }
        }

        if (trim($q) !== '') {
            $like = '%' . trim($q) . '%';
            $sql .= ' AND (u.name LIKE :q1 OR ow.name LIKE :q2 OR u.address LIKE :q3)';
            $params['q1'] = $like;
            $params['q2'] = $like;
            $params['q3'] = $like;
        }

        $sql .= " ORDER BY FIELD(u.status, 'pending', 'rejected', 'verified', 'inactive'), u.updated_at DESC, u.id DESC";

        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        return $this->hydrateMany($stmt->fetchAll(), true);
    }

    /**
     * Detail UMKM lengkap. Bila $onlyVerified = true, hanya mengembalikan UMKM verified.
     *
     * @return array<string, mixed>|null
     */
    public function findDetail(int $id, bool $onlyVerified = true, bool $includeVerifications = false): ?array
    {
        $sql = 'SELECT u.id, u.owner_id, ow.name AS owner_name, ow.email AS owner_email,
                       u.category_id, c.name AS category_name, c.slug AS category_slug,
                       u.area_id, a.name AS area_name, a.slug AS area_slug,
                       u.name, u.slug, u.description, u.address, u.latitude, u.longitude,
                       u.phone, u.video_url, u.status, u.created_at, u.updated_at,
                       NULL AS distance_km
                FROM umkm u
                JOIN users ow ON ow.id = u.owner_id
                JOIN categories c ON c.id = u.category_id
                LEFT JOIN areas a ON a.id = u.area_id
                WHERE u.id = :id';
        if ($onlyVerified) {
            $sql .= " AND u.status IN ('verified', 'pending')";
        }
        $sql .= ' LIMIT 1';

        $stmt = $this->pdo->prepare($sql);
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();
        if (!$row) {
            return null;
        }

        if (!$includeVerifications) {
            unset($row['owner_email']);
        }
        $hydrated = $this->hydrateMany([$row], $includeVerifications);
        return $hydrated[0] ?? null;
    }

    /**
     * Mengambil baris dasar UMKM untuk pengecekan kepemilikan & perubahan nama/lokasi.
     *
     * @return array<string, mixed>|null
     */
    public function findRaw(int $id): ?array
    {
        $stmt = $this->pdo->prepare('SELECT * FROM umkm WHERE id = :id LIMIT 1');
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    /**
     * Membuat UMKM baru (status selalu 'pending').
     *
     * @param array<string, mixed> $data
     * @param list<array<string, mixed>> $hours
     */
    public function create(array $data, array $hours = []): int
    {
        $slug = $this->uniqueSlug((string) $data['name']);

        $this->pdo->beginTransaction();
        try {
            $sql = "INSERT INTO umkm
                    (owner_id, category_id, area_id, name, slug, description, address, latitude, longitude, phone, video_url, status)
                    VALUES
                    (:owner_id, :category_id, :area_id, :name, :slug, :description, :address, :latitude, :longitude, :phone, :video_url, 'pending')";
            $stmt = $this->pdo->prepare($sql);
            $stmt->execute([
                'owner_id'    => (int) $data['owner_id'],
                'category_id' => (int) $data['category_id'],
                'area_id'     => $data['area_id'] !== null ? (int) $data['area_id'] : null,
                'name'        => (string) $data['name'],
                'slug'        => $slug,
                'description' => (string) $data['description'],
                'address'     => (string) $data['address'],
                'latitude'    => (float) $data['latitude'],
                'longitude'   => (float) $data['longitude'],
                'phone'       => $data['phone'] !== '' ? (string) $data['phone'] : null,
                'video_url'   => $data['video_url'] !== '' ? (string) $data['video_url'] : null,
            ]);

            $umkmId = (int) $this->pdo->lastInsertId();
            if ($hours !== []) {
                $this->upsertHours($umkmId, $hours);
            } else {
                $this->insertDefaultHours($umkmId);
            }

            $this->pdo->commit();
            return $umkmId;
        } catch (\Throwable $e) {
            $this->pdo->rollBack();
            throw $e;
        }
    }

    /**
     * Memperbarui data UMKM. Mengembalikan ['reverted_to_pending' => bool, 'status' => string].
     * Aturan bisnis: mengubah nama/alamat/latitude/longitude pada UMKM verified mengembalikan status ke pending.
     *
     * @param array<string, mixed> $existing
     * @param array<string, mixed> $data
     * @param list<array<string, mixed>>|null $hours
     * @return array{reverted_to_pending: bool, status: string}
     */
    public function update(array $existing, array $data, ?array $hours = null): array
    {
        $id = (int) $existing['id'];
        $nameChanged = trim((string) $data['name']) !== trim((string) $existing['name']);
        $addressChanged = trim((string) $data['address']) !== trim((string) $existing['address']);
        $latChanged = abs((float) $data['latitude'] - (float) $existing['latitude']) > 0.00001;
        $lngChanged = abs((float) $data['longitude'] - (float) $existing['longitude']) > 0.00001;

        $reverted = false;
        $newStatus = (string) $existing['status'];
        if ($existing['status'] === 'verified' && ($nameChanged || $addressChanged || $latChanged || $lngChanged)) {
            $newStatus = 'pending';
            $reverted = true;
        } elseif ($existing['status'] === 'rejected') {
            // Pengajuan ulang otomatis masuk antrian pending
            $newStatus = 'pending';
        }

        $slug = $nameChanged ? $this->uniqueSlug((string) $data['name'], $id) : (string) $existing['slug'];

        $this->pdo->beginTransaction();
        try {
            $sql = 'UPDATE umkm
                    SET category_id = :category_id,
                        area_id     = :area_id,
                        name        = :name,
                        slug        = :slug,
                        description = :description,
                        address     = :address,
                        latitude    = :latitude,
                        longitude   = :longitude,
                        phone       = :phone,
                        video_url   = :video_url,
                        status      = :status
                    WHERE id = :id';
            $stmt = $this->pdo->prepare($sql);
            $stmt->execute([
                'category_id' => (int) $data['category_id'],
                'area_id'     => $data['area_id'] !== null ? (int) $data['area_id'] : null,
                'name'        => (string) $data['name'],
                'slug'        => $slug,
                'description' => (string) $data['description'],
                'address'     => (string) $data['address'],
                'latitude'    => (float) $data['latitude'],
                'longitude'   => (float) $data['longitude'],
                'phone'       => $data['phone'] !== '' ? (string) $data['phone'] : null,
                'video_url'   => $data['video_url'] !== '' ? (string) $data['video_url'] : null,
                'status'      => $newStatus,
                'id'          => $id,
            ]);

            if ($hours !== null && $hours !== []) {
                $this->upsertHours($id, $hours);
            }

            $this->pdo->commit();
            return ['reverted_to_pending' => $reverted, 'status' => $newStatus];
        } catch (\Throwable $e) {
            $this->pdo->rollBack();
            throw $e;
        }
    }

    public function updateStatus(int $id, string $status): void
    {
        $stmt = $this->pdo->prepare('UPDATE umkm SET status = :status WHERE id = :id');
        $stmt->execute(['status' => $status, 'id' => $id]);
    }

    public function addPhoto(int $umkmId, string $filePath, string $altText, bool $isCover = false): int
    {
        $this->pdo->beginTransaction();
        try {
            if ($isCover) {
                $reset = $this->pdo->prepare('UPDATE umkm_photos SET is_cover = 0 WHERE umkm_id = :umkm_id');
                $reset->execute(['umkm_id' => $umkmId]);
            }
            $stmt = $this->pdo->prepare(
                'INSERT INTO umkm_photos (umkm_id, file_path, alt_text, is_cover)
                 VALUES (:umkm_id, :file_path, :alt_text, :is_cover)'
            );
            $stmt->execute([
                'umkm_id'   => $umkmId,
                'file_path' => $filePath,
                'alt_text'  => $altText,
                'is_cover'  => $isCover ? 1 : 0,
            ]);
            $photoId = (int) $this->pdo->lastInsertId();
            $this->pdo->commit();
            return $photoId;
        } catch (\Throwable $e) {
            $this->pdo->rollBack();
            throw $e;
        }
    }

    public function countPhotos(int $umkmId): int
    {
        $stmt = $this->pdo->prepare('SELECT COUNT(*) FROM umkm_photos WHERE umkm_id = :umkm_id');
        $stmt->execute(['umkm_id' => $umkmId]);
        return (int) $stmt->fetchColumn();
    }

    /**
     * @param list<array<string, mixed>> $hours
     */
    private function upsertHours(int $umkmId, array $hours): void
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO operating_hours (umkm_id, day_of_week, open_time, close_time, is_closed)
             VALUES (:umkm_id, :day, :open_time, :close_time, :is_closed)
             ON DUPLICATE KEY UPDATE
               open_time = VALUES(open_time),
               close_time = VALUES(close_time),
               is_closed = VALUES(is_closed)'
        );

        foreach ($hours as $h) {
            $day = (int) ($h['day_of_week'] ?? 0);
            if ($day < 1 || $day > 7) {
                continue;
            }
            $closed = !empty($h['is_closed']);
            $open = $closed ? null : $this->normalizeTime((string) ($h['open_time'] ?? ''));
            $close = $closed ? null : $this->normalizeTime((string) ($h['close_time'] ?? ''));
            $stmt->execute([
                'umkm_id'    => $umkmId,
                'day'        => $day,
                'open_time'  => $open,
                'close_time' => $close,
                'is_closed'  => $closed ? 1 : 0,
            ]);
        }
    }

    private function insertDefaultHours(int $umkmId): void
    {
        $defaults = [];
        for ($d = 1; $d <= 7; $d++) {
            $defaults[] = [
                'day_of_week' => $d,
                'open_time'   => '09:00',
                'close_time'  => '17:00',
                'is_closed'   => 0,
            ];
        }
        $this->upsertHours($umkmId, $defaults);
    }

    private function normalizeTime(string $raw): ?string
    {
        $raw = trim($raw);
        if ($raw === '') {
            return null;
        }
        if (preg_match('/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/', $raw, $m)) {
            $h = (int) $m[1];
            $i = (int) $m[2];
            $s = isset($m[3]) ? (int) $m[3] : 0;
            if ($h >= 0 && $h <= 23 && $i >= 0 && $i <= 59) {
                return sprintf('%02d:%02d:%02d', $h, $i, $s);
            }
        }
        return null;
    }

    private function uniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $base = Validator::slugify($name);
        $slug = $base;
        $suffix = 1;

        while (true) {
            if ($ignoreId !== null) {
                $stmt = $this->pdo->prepare('SELECT id FROM umkm WHERE slug = :slug AND id <> :id LIMIT 1');
                $stmt->execute(['slug' => $slug, 'id' => $ignoreId]);
            } else {
                $stmt = $this->pdo->prepare('SELECT id FROM umkm WHERE slug = :slug LIMIT 1');
                $stmt->execute(['slug' => $slug]);
            }
            if (!$stmt->fetch()) {
                return $slug;
            }
            $suffix++;
            $slug = $base . '-' . $suffix;
        }
    }

    /**
     * @param list<array<string, mixed>> $rows
     * @return list<array<string, mixed>>
     */
    private function hydrateMany(array $rows, bool $includeVerifications): array
    {
        if ($rows === []) {
            return [];
        }

        $ids = array_map(static fn(array $r): int => (int) $r['id'], $rows);
        $in = implode(',', array_fill(0, count($ids), '?'));

        $hoursMap = [];
        $stmtH = $this->pdo->prepare(
            "SELECT umkm_id, day_of_week, open_time, close_time, is_closed
             FROM operating_hours WHERE umkm_id IN ({$in}) ORDER BY day_of_week ASC"
        );
        $stmtH->execute($ids);
        foreach ($stmtH->fetchAll() as $h) {
            $hoursMap[(int) $h['umkm_id']][] = [
                'day_of_week' => (int) $h['day_of_week'],
                'open_time'   => $h['open_time'] ? substr((string) $h['open_time'], 0, 5) : null,
                'close_time'  => $h['close_time'] ? substr((string) $h['close_time'], 0, 5) : null,
                'is_closed'   => (bool) $h['is_closed'],
            ];
        }

        $productsMap = [];
        $stmtP = $this->pdo->prepare(
            "SELECT id, umkm_id, name, description, price, image_path, is_available
             FROM products WHERE umkm_id IN ({$in}) ORDER BY id ASC"
        );
        $stmtP->execute($ids);
        foreach ($stmtP->fetchAll() as $p) {
            $productsMap[(int) $p['umkm_id']][] = [
                'id'           => (int) $p['id'],
                'name'         => (string) $p['name'],
                'description'  => $p['description'],
                'price'        => (float) $p['price'],
                'image_path'   => $p['image_path'],
                'is_available' => (bool) $p['is_available'],
            ];
        }

        $photosMap = [];
        $stmtPh = $this->pdo->prepare(
            "SELECT id, umkm_id, file_path, alt_text, is_cover
             FROM umkm_photos WHERE umkm_id IN ({$in}) ORDER BY is_cover DESC, id ASC"
        );
        $stmtPh->execute($ids);
        foreach ($stmtPh->fetchAll() as $ph) {
            $photosMap[(int) $ph['umkm_id']][] = [
                'id'        => (int) $ph['id'],
                'file_path' => (string) $ph['file_path'],
                'alt_text'  => (string) $ph['alt_text'],
                'is_cover'  => (bool) $ph['is_cover'],
            ];
        }

        $verifMap = [];
        if ($includeVerifications) {
            $stmtV = $this->pdo->prepare(
                "SELECT v.id, v.umkm_id, v.admin_id, u.name AS admin_name, v.decision, v.note, v.decided_at
                 FROM umkm_verifications v
                 JOIN users u ON u.id = v.admin_id
                 WHERE v.umkm_id IN ({$in})
                 ORDER BY v.decided_at DESC, v.id DESC"
            );
            $stmtV->execute($ids);
            foreach ($stmtV->fetchAll() as $v) {
                $verifMap[(int) $v['umkm_id']][] = [
                    'id'         => (int) $v['id'],
                    'admin_id'   => (int) $v['admin_id'],
                    'admin_name' => (string) $v['admin_name'],
                    'decision'   => (string) $v['decision'],
                    'note'       => $v['note'],
                    'decided_at' => (string) $v['decided_at'],
                ];
            }
        }

        $fallbackBySlug = [
            'kuliner'        => 'assets/img/card-kuliner.svg',
            'kerajinan'      => 'assets/img/card-kerajinan.svg',
            'fashion-batik'  => 'assets/img/card-batik.svg',
            'oleh-oleh'      => 'assets/img/card-oleh-oleh.svg',
            'jasa'           => 'assets/img/card-jasa.svg',
            'minuman'        => 'assets/img/card-minuman.svg',
            'produk-kreatif' => 'assets/img/card-kreatif.svg',
        ];

        $result = [];
        foreach ($rows as $r) {
            $id = (int) $r['id'];
            $hours = $hoursMap[$id] ?? [];
            $prods = $productsMap[$id] ?? [];
            $photos = $photosMap[$id] ?? [];
            $catSlug = (string) ($r['category_slug'] ?? '');
            $defaultCover = $fallbackBySlug[$catSlug] ?? 'assets/img/placeholder-umkm.svg';

            $item = [
                'id'              => $id,
                'owner_id'        => (int) $r['owner_id'],
                'category_id'     => (int) $r['category_id'],
                'category_name'   => (string) $r['category_name'],
                'category_slug'   => $catSlug,
                'area_id'         => $r['area_id'] !== null ? (int) $r['area_id'] : null,
                'area_name'       => $r['area_name'],
                'area_slug'       => $r['area_slug'],
                'name'            => (string) $r['name'],
                'slug'            => (string) $r['slug'],
                'description'     => (string) $r['description'],
                'address'         => (string) $r['address'],
                'latitude'        => (float) $r['latitude'],
                'longitude'       => (float) $r['longitude'],
                'phone'           => $r['phone'],
                'video_url'       => $r['video_url'],
                'status'          => (string) $r['status'],
                'distance_km'     => $r['distance_km'] !== null ? round((float) $r['distance_km'], 3) : null,
                'cover_photo'     => $photos[0]['file_path'] ?? $defaultCover,
                'cover_alt'       => $photos[0]['alt_text'] ?? ('Ilustrasi kategori — foto usaha belum tersedia untuk ' . (string) $r['name']),
                'min_price'       => $prods !== [] ? min(array_column($prods, 'price')) : null,
                'created_at'      => (string) $r['created_at'],
                'updated_at'      => (string) $r['updated_at'],
                'operating_hours' => $hours,
                'products'        => $prods,
                'photos'          => $photos,
            ];

            if (isset($r['owner_name'])) {
                $item['owner_name'] = (string) $r['owner_name'];
            }
            if (isset($r['owner_email'])) {
                $item['owner_email'] = (string) $r['owner_email'];
            }
            if ($includeVerifications) {
                $verifs = $verifMap[$id] ?? [];
                $item['verifications'] = $verifs;
                $item['latest_verification'] = $verifs[0] ?? null;
            }

            $result[] = $item;
        }

        return $result;
    }
}
