<?php
declare(strict_types=1);

namespace App\Repositories;

use PDO;

final class VerificationRepository
{
    public function __construct(private PDO $pdo) {}

    public function record(int $umkmId, int $adminId, string $decision, ?string $note): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO umkm_verifications (umkm_id, admin_id, decision, note)
             VALUES (:umkm_id, :admin_id, :decision, :note)'
        );
        $stmt->execute([
            'umkm_id'  => $umkmId,
            'admin_id' => $adminId,
            'decision' => $decision,
            'note'     => $note !== '' ? $note : null,
        ]);
        return (int) $this->pdo->lastInsertId();
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function listByUmkm(int $umkmId): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT v.id, v.umkm_id, v.admin_id, u.name AS admin_name, v.decision, v.note, v.decided_at
             FROM umkm_verifications v
             JOIN users u ON u.id = v.admin_id
             WHERE v.umkm_id = :umkm_id
             ORDER BY v.decided_at DESC, v.id DESC'
        );
        $stmt->execute(['umkm_id' => $umkmId]);
        return $stmt->fetchAll();
    }
}
