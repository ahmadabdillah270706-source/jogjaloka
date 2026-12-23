<?php
declare(strict_types=1);

namespace App\Repositories;

use PDO;

final class ProductRepository
{
    public function __construct(private PDO $pdo) {}

    /**
     * @return list<array<string, mixed>>
     */
    public function listByUmkm(int $umkmId): array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, umkm_id, name, description, price, image_path, is_available
             FROM products WHERE umkm_id = :umkm_id ORDER BY id ASC'
        );
        $stmt->execute(['umkm_id' => $umkmId]);
        return array_map(static fn(array $r): array => [
            'id'           => (int) $r['id'],
            'umkm_id'      => (int) $r['umkm_id'],
            'name'         => (string) $r['name'],
            'description'  => $r['description'],
            'price'        => (float) $r['price'],
            'image_path'   => $r['image_path'],
            'is_available' => (bool) $r['is_available'],
        ], $stmt->fetchAll());
    }

    /**
     * @return array<string, mixed>|null
     */
    public function findById(int $productId, int $umkmId): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT id, umkm_id, name, description, price, image_path, is_available
             FROM products WHERE id = :id AND umkm_id = :umkm_id LIMIT 1'
        );
        $stmt->execute(['id' => $productId, 'umkm_id' => $umkmId]);
        $row = $stmt->fetch();
        if (!$row) {
            return null;
        }
        return [
            'id'           => (int) $row['id'],
            'umkm_id'      => (int) $row['umkm_id'],
            'name'         => (string) $row['name'],
            'description'  => $row['description'],
            'price'        => (float) $row['price'],
            'image_path'   => $row['image_path'],
            'is_available' => (bool) $row['is_available'],
        ];
    }

    /**
     * @param array{name: string, description: ?string, price: float, image_path: ?string, is_available: bool} $data
     */
    public function create(int $umkmId, array $data): int
    {
        $stmt = $this->pdo->prepare(
            'INSERT INTO products (umkm_id, name, description, price, image_path, is_available)
             VALUES (:umkm_id, :name, :description, :price, :image_path, :is_available)'
        );
        $stmt->execute([
            'umkm_id'      => $umkmId,
            'name'         => $data['name'],
            'description'  => $data['description'],
            'price'        => $data['price'],
            'image_path'   => $data['image_path'],
            'is_available' => $data['is_available'] ? 1 : 0,
        ]);
        return (int) $this->pdo->lastInsertId();
    }

    /**
     * @param array{name: string, description: ?string, price: float, image_path: ?string, is_available: bool} $data
     */
    public function update(int $productId, int $umkmId, array $data): bool
    {
        $stmt = $this->pdo->prepare(
            'UPDATE products
             SET name = :name,
                 description = :description,
                 price = :price,
                 image_path = :image_path,
                 is_available = :is_available
             WHERE id = :id AND umkm_id = :umkm_id'
        );
        $stmt->execute([
            'name'         => $data['name'],
            'description'  => $data['description'],
            'price'        => $data['price'],
            'image_path'   => $data['image_path'],
            'is_available' => $data['is_available'] ? 1 : 0,
            'id'           => $productId,
            'umkm_id'      => $umkmId,
        ]);
        return $stmt->rowCount() >= 0;
    }

    public function delete(int $productId, int $umkmId): bool
    {
        $stmt = $this->pdo->prepare('DELETE FROM products WHERE id = :id AND umkm_id = :umkm_id');
        $stmt->execute(['id' => $productId, 'umkm_id' => $umkmId]);
        return $stmt->rowCount() > 0;
    }
}
