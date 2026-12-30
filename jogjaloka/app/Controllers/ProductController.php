<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\Auth;
use App\Core\Request;
use App\Core\Response;
use App\Core\Validator;
use App\Repositories\ProductRepository;
use App\Repositories\UmkmRepository;

final class ProductController
{
    public function __construct(
        private ProductRepository $products,
        private UmkmRepository $umkm
    ) {}

    public function index(Request $request, array $params): void
    {
        $umkmId = $this->parseId($params['id'] ?? '', 'ID UMKM');
        $raw = $this->umkm->findRaw($umkmId);
        if ($raw === null) {
            Response::error('NOT_FOUND', 'UMKM tidak ditemukan.', 404);
        }

        if (!in_array($raw['status'], ['verified', 'pending'], true)) {
            $user = Auth::user();
            if ($user === null || ($user['role'] !== 'admin_dinas' && (int) $raw['owner_id'] !== (int) $user['id'])) {
                Response::error('NOT_FOUND', 'UMKM tidak ditemukan.', 404);
            }
        }

        Response::ok($this->products->listByUmkm($umkmId));
    }

    public function store(Request $request, array $params): void
    {
        $umkmId = $this->parseId($params['id'] ?? '', 'ID UMKM');
        $this->assertOwnership($umkmId);

        $data = $this->validatePayload($request);
        $productId = $this->products->create($umkmId, $data);
        $created = $this->products->findById($productId, $umkmId);

        Response::ok([
            'product' => $created,
            'message' => 'Produk berhasil ditambahkan.',
        ], 201);
    }

    public function update(Request $request, array $params): void
    {
        $umkmId = $this->parseId($params['id'] ?? '', 'ID UMKM');
        $productId = $this->parseId($params['productId'] ?? '', 'ID Produk');
        $this->assertOwnership($umkmId);

        $existing = $this->products->findById($productId, $umkmId);
        if ($existing === null) {
            Response::error('NOT_FOUND', 'Produk tidak ditemukan.', 404);
        }

        $data = $this->validatePayload($request);
        $data['image_path'] = $existing['image_path'];
        $this->products->update($productId, $umkmId, $data);

        Response::ok([
            'product' => $this->products->findById($productId, $umkmId),
            'message' => 'Perubahan produk berhasil disimpan.',
        ]);
    }

    public function destroy(Request $request, array $params): void
    {
        $umkmId = $this->parseId($params['id'] ?? '', 'ID UMKM');
        $productId = $this->parseId($params['productId'] ?? '', 'ID Produk');
        $this->assertOwnership($umkmId);

        if (!$this->products->delete($productId, $umkmId)) {
            Response::error('NOT_FOUND', 'Produk tidak ditemukan.', 404);
        }

        Response::ok(['message' => 'Produk berhasil dihapus.']);
    }

    private function parseId(string $raw, string $label): int
    {
        if (!ctype_digit($raw)) {
            Response::error('INVALID_ID', "{$label} tidak valid.", 400);
        }
        return (int) $raw;
    }

    private function assertOwnership(int $umkmId): void
    {
        $user = Auth::requireRole(['pelaku_umkm', 'admin_dinas']);
        $raw = $this->umkm->findRaw($umkmId);
        if ($raw === null) {
            Response::error('NOT_FOUND', 'UMKM tidak ditemukan.', 404);
        }
        if ($user['role'] !== 'admin_dinas' && (int) $raw['owner_id'] !== (int) $user['id']) {
            Response::error('FORBIDDEN', 'Anda hanya dapat mengelola produk usaha milik sendiri.', 403);
        }
    }

    /**
     * @return array{name: string, description: ?string, price: float, image_path: ?string, is_available: bool}
     */
    private function validatePayload(Request $request): array
    {
        $name = trim((string) $request->input('name', ''));
        $description = trim((string) $request->input('description', ''));
        $price = $request->input('price');
        $available = $request->input('is_available', true);

        $v = (new Validator())
            ->required('name', $name, 'Nama produk')
            ->maxLen('name', $name, 140, 'Nama produk')
            ->price('price', $price, 'Harga produk');

        if ($v->fails()) {
            Response::error('VALIDATION_ERROR', 'Mohon periksa kembali data produk.', 422, $v->errors());
        }

        return [
            'name'         => $name,
            'description'  => $description !== '' ? $description : null,
            'price'        => round((float) $price, 2),
            'image_path'   => null,
            'is_available' => filter_var($available, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE) ?? true,
        ];
    }
}
