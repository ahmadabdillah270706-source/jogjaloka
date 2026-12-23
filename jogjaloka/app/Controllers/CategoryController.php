<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use PDO;

final class CategoryController
{
    public function __construct(private PDO $pdo) {}

    public function listCategories(Request $request, array $params): void
    {
        $stmt = $this->pdo->query('SELECT id, name, slug FROM categories ORDER BY id ASC');
        $rows = array_map(static fn(array $r): array => [
            'id'   => (int) $r['id'],
            'name' => (string) $r['name'],
            'slug' => (string) $r['slug'],
        ], $stmt->fetchAll());

        Response::ok($rows);
    }

    public function listAreas(Request $request, array $params): void
    {
        $stmt = $this->pdo->query('SELECT id, name, slug, latitude, longitude FROM areas ORDER BY id ASC');
        $rows = array_map(static fn(array $r): array => [
            'id'        => (int) $r['id'],
            'name'      => (string) $r['name'],
            'slug'      => (string) $r['slug'],
            'latitude'  => (float) $r['latitude'],
            'longitude' => (float) $r['longitude'],
        ], $stmt->fetchAll());

        Response::ok($rows);
    }
}
