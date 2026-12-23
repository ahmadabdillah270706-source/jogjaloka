<?php
declare(strict_types=1);

namespace App\Repositories;

use PDO;

final class UserRepository
{
    public function __construct(private PDO $pdo) {}

    /**
     * @return array<string, mixed>|null
     */
    public function findByEmail(string $email): ?array
    {
        $sql = 'SELECT u.id, u.role_id, r.name AS role, u.name, u.email, u.password_hash, u.phone, u.is_active, u.created_at
                FROM users u
                JOIN roles r ON r.id = u.role_id
                WHERE u.email = :email
                LIMIT 1';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute(['email' => mb_strtolower(trim($email), 'UTF-8')]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    /**
     * @return array<string, mixed>|null
     */
    public function findById(int $id): ?array
    {
        $sql = 'SELECT u.id, u.role_id, r.name AS role, u.name, u.email, u.phone, u.is_active, u.created_at
                FROM users u
                JOIN roles r ON r.id = u.role_id
                WHERE u.id = :id
                LIMIT 1';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();
        return $row ?: null;
    }

    public function getRoleIdByName(string $roleName): ?int
    {
        $stmt = $this->pdo->prepare('SELECT id FROM roles WHERE name = :name LIMIT 1');
        $stmt->execute(['name' => $roleName]);
        $val = $stmt->fetchColumn();
        return $val !== false ? (int) $val : null;
    }

    /**
     * @param array{role_id: int, name: string, email: string, password_hash: string, phone: ?string} $data
     */
    public function create(array $data): int
    {
        $sql = 'INSERT INTO users (role_id, name, email, password_hash, phone, is_active)
                VALUES (:role_id, :name, :email, :password_hash, :phone, 1)';
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([
            'role_id'       => $data['role_id'],
            'name'          => $data['name'],
            'email'         => mb_strtolower(trim($data['email']), 'UTF-8'),
            'password_hash' => $data['password_hash'],
            'phone'         => $data['phone'],
        ]);
        return (int) $this->pdo->lastInsertId();
    }
}
