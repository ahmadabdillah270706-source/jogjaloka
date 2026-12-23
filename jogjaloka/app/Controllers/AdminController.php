<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\Auth;
use App\Core\Request;
use App\Core\Response;
use App\Core\Validator;
use App\Repositories\UmkmRepository;
use App\Repositories\VerificationRepository;
use PDO;

final class AdminController
{
    public function __construct(
        private UmkmRepository $umkm,
        private VerificationRepository $verifications,
        private PDO $pdo
    ) {}

    public function listUmkm(Request $request, array $params): void
    {
        Auth::requireRole(['admin_dinas']);

        $status = trim((string) $request->query('status', ''));
        $category = trim((string) $request->query('category', ''));
        $q = trim((string) $request->query('q', ''));

        $items = $this->umkm->listForAdmin($status, $category, $q);

        // Sertakan ringkasan jumlah per status untuk kartu statistik admin
        $counts = ['pending' => 0, 'verified' => 0, 'rejected' => 0, 'inactive' => 0];
        $stmt = $this->pdo->query('SELECT status, COUNT(*) AS total FROM umkm GROUP BY status');
        foreach ($stmt->fetchAll() as $row) {
            $st = (string) $row['status'];
            if (array_key_exists($st, $counts)) {
                $counts[$st] = (int) $row['total'];
            }
        }

        Response::ok([
            'items'  => $items,
            'counts' => $counts,
        ]);
    }

    public function showUmkm(Request $request, array $params): void
    {
        Auth::requireRole(['admin_dinas']);
        $idStr = (string) ($params['id'] ?? '');
        if (!ctype_digit($idStr)) {
            Response::error('INVALID_ID', 'ID UMKM tidak valid.', 400);
        }

        $item = $this->umkm->findDetail((int) $idStr, false, true);
        if ($item === null) {
            Response::error('NOT_FOUND', 'UMKM tidak ditemukan.', 404);
        }

        Response::ok($item);
    }

    public function verify(Request $request, array $params): void
    {
        $admin = Auth::requireRole(['admin_dinas']);
        $idStr = (string) ($params['id'] ?? '');
        if (!ctype_digit($idStr)) {
            Response::error('INVALID_ID', 'ID UMKM tidak valid.', 400);
        }

        $id = (int) $idStr;
        $existing = $this->umkm->findRaw($id);
        if ($existing === null) {
            Response::error('NOT_FOUND', 'UMKM tidak ditemukan.', 404);
        }

        $decision = trim((string) $request->input('decision', ''));
        $note = trim((string) $request->input('note', ''));

        if (!in_array($decision, ['verified', 'rejected'], true)) {
            Response::error('VALIDATION_ERROR', 'Keputusan harus berupa verified (setujui) atau rejected (tolak).', 422, [
                'decision' => 'Pilih Setujui atau Tolak.',
            ]);
        }

        if ($decision === 'rejected' && mb_strlen($note, 'UTF-8') < 5) {
            Response::error('VALIDATION_ERROR', 'Catatan wajib diisi saat menolak pendaftaran UMKM (minimal 5 karakter).', 422, [
                'note' => 'Tuliskan alasan penolakan yang jelas bagi pelaku UMKM.',
            ]);
        }

        $this->pdo->beginTransaction();
        try {
            $this->umkm->updateStatus($id, $decision);
            $this->verifications->record($id, (int) $admin['id'], $decision, $note !== '' ? $note : null);
            $this->pdo->commit();
        } catch (\Throwable $e) {
            $this->pdo->rollBack();
            throw $e;
        }

        $updated = $this->umkm->findDetail($id, false, true);
        $message = $decision === 'verified'
            ? 'UMKM berhasil diverifikasi dan kini tampil pada pencarian publik.'
            : 'Pendaftaran UMKM ditolak dan catatan telah dikirimkan ke pelaku.';

        Response::ok([
            'umkm'    => $updated,
            'message' => $message,
        ]);
    }

    public function storeCategory(Request $request, array $params): void
    {
        Auth::requireRole(['admin_dinas']);
        $name = trim((string) $request->input('name', ''));
        $v = (new Validator())->required('name', $name, 'Nama kategori')->maxLen('name', $name, 80, 'Nama kategori');
        if ($v->fails()) {
            Response::error('VALIDATION_ERROR', 'Nama kategori tidak valid.', 422, $v->errors());
        }

        $slug = Validator::slugify($name);
        $check = $this->pdo->prepare('SELECT id FROM categories WHERE slug = :slug LIMIT 1');
        $check->execute(['slug' => $slug]);
        if ($check->fetch()) {
            Response::error('DUPLICATE', 'Kategori dengan nama serupa sudah ada.', 409);
        }

        $stmt = $this->pdo->prepare('INSERT INTO categories (name, slug) VALUES (:name, :slug)');
        $stmt->execute(['name' => $name, 'slug' => $slug]);

        Response::ok([
            'id'   => (int) $this->pdo->lastInsertId(),
            'name' => $name,
            'slug' => $slug,
        ], 201);
    }

    public function storeArea(Request $request, array $params): void
    {
        Auth::requireRole(['admin_dinas']);
        $name = trim((string) $request->input('name', ''));
        $lat = $request->input('latitude');
        $lng = $request->input('longitude');

        $v = (new Validator())
            ->required('name', $name, 'Nama kawasan')
            ->maxLen('name', $name, 100, 'Nama kawasan')
            ->coords($lat, $lng);
        if ($v->fails()) {
            Response::error('VALIDATION_ERROR', 'Data kawasan tidak valid.', 422, $v->errors());
        }

        $slug = Validator::slugify($name);
        $check = $this->pdo->prepare('SELECT id FROM areas WHERE slug = :slug LIMIT 1');
        $check->execute(['slug' => $slug]);
        if ($check->fetch()) {
            Response::error('DUPLICATE', 'Kawasan dengan nama serupa sudah ada.', 409);
        }

        $stmt = $this->pdo->prepare('INSERT INTO areas (name, slug, latitude, longitude) VALUES (:name, :slug, :lat, :lng)');
        $stmt->execute(['name' => $name, 'slug' => $slug, 'lat' => (float) $lat, 'lng' => (float) $lng]);

        Response::ok([
            'id'        => (int) $this->pdo->lastInsertId(),
            'name'      => $name,
            'slug'      => $slug,
            'latitude'  => (float) $lat,
            'longitude' => (float) $lng,
        ], 201);
    }
}
