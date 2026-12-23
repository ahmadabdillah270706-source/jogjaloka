<?php
declare(strict_types=1);

date_default_timezone_set('Asia/Jakarta');

$appRoot = dirname(__DIR__, 2) . '/app';

// Autoloader tipis PSR-4 untuk namespace App\*
spl_autoload_register(static function (string $class) use ($appRoot): void {
    $prefix = 'App\\';
    if (!str_starts_with($class, $prefix)) {
        return;
    }
    $relative = substr($class, strlen($prefix));
    $file = $appRoot . '/' . str_replace('\\', '/', $relative) . '.php';
    if (is_file($file)) {
        require_once $file;
    }
});

use App\Controllers\AdminController;
use App\Controllers\AuthController;
use App\Controllers\CategoryController;
use App\Controllers\ProductController;
use App\Controllers\UmkmController;
use App\Core\Auth;
use App\Core\Database;
use App\Core\Request;
use App\Core\Response;
use App\Core\Router;
use App\Repositories\ProductRepository;
use App\Repositories\UmkmRepository;
use App\Repositories\UserRepository;
use App\Repositories\VerificationRepository;

$configPath = $appRoot . '/config/config.php';
if (!is_file($configPath)) {
    Response::error(
        'CONFIG_MISSING',
        'Berkas app/config/config.php belum dibuat. Salin app/config/config.example.php menjadi config.php lalu sesuaikan koneksi database.',
        500
    );
}

/** @var array<string, mixed> $config */
$config = require $configPath;
$debug = !empty($config['app']['debug']);

try {
    $basePath = (string) ($config['app']['base_path'] ?? '/jogjaloka/public');
    $request = new Request($basePath);
    $pdo = Database::connect($config['db'] ?? []);

    // Mulai sesi hanya jika diperlukan, aman untuk cookie HttpOnly + SameSite=Lax
    Auth::startSession();

    $userRepo = new UserRepository($pdo);
    $umkmRepo = new UmkmRepository($pdo);
    $productRepo = new ProductRepository($pdo);
    $verifRepo = new VerificationRepository($pdo);

    $catCtrl = new CategoryController($pdo);
    $authCtrl = new AuthController($userRepo);
    $umkmCtrl = new UmkmController($umkmRepo, $pdo, $config['upload'] ?? []);
    $prodCtrl = new ProductController($productRepo, $umkmRepo);
    $adminCtrl = new AdminController($umkmRepo, $verifRepo, $pdo);

    $router = new Router();

    // Publik
    $router->get('/categories', [$catCtrl, 'listCategories']);
    $router->get('/areas', [$catCtrl, 'listAreas']);
    $router->get('/umkm', [$umkmCtrl, 'index']);
    // Penting: daftarkan /umkm/mine sebelum /umkm/{id}
    $router->get('/umkm/mine', [$umkmCtrl, 'mine']);
    $router->get('/umkm/{id}', [$umkmCtrl, 'show']);
    $router->get('/umkm/{id}/products', [$prodCtrl, 'index']);

    // Autentikasi
    $router->post('/auth/register', [$authCtrl, 'register']);
    $router->post('/auth/login', [$authCtrl, 'login']);
    $router->post('/auth/logout', [$authCtrl, 'logout']);
    $router->get('/auth/me', [$authCtrl, 'me']);

    // Pelaku UMKM (dicek login + peran + kepemilikan di controller)
    $router->post('/umkm', [$umkmCtrl, 'store']);
    $router->put('/umkm/{id}', [$umkmCtrl, 'update']);
    $router->post('/umkm/{id}/photos', [$umkmCtrl, 'uploadPhoto']);

    $router->post('/umkm/{id}/products', [$prodCtrl, 'store']);
    $router->put('/umkm/{id}/products/{productId}', [$prodCtrl, 'update']);
    $router->delete('/umkm/{id}/products/{productId}', [$prodCtrl, 'destroy']);

    // Admin Dinas
    $router->get('/admin/umkm', [$adminCtrl, 'listUmkm']);
    $router->get('/admin/umkm/{id}', [$adminCtrl, 'showUmkm']);
    $router->patch('/admin/umkm/{id}/verify', [$adminCtrl, 'verify']);
    $router->post('/admin/categories', [$adminCtrl, 'storeCategory']);
    $router->post('/admin/areas', [$adminCtrl, 'storeArea']);

    $router->dispatch($request);
} catch (\Throwable $e) {
    $message = $debug
        ? $e->getMessage()
        : 'Terjadi gangguan pada server. Silakan coba kembali beberapa saat lagi.';
    Response::error('SERVER_ERROR', $message, 500);
}
