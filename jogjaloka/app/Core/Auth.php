<?php
declare(strict_types=1);

namespace App\Core;

final class Auth
{
    public static function startSession(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            return;
        }

        $isHttps = (
            (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ||
            (isset($_SERVER['SERVER_PORT']) && (int) $_SERVER['SERVER_PORT'] === 443)
        );

        session_name('JOGJALOKASESSID');
        session_set_cookie_params([
            'lifetime' => 0,
            'path'     => '/',
            'domain'   => '',
            'secure'   => $isHttps,
            'httponly' => true,
            'samesite' => 'Lax',
        ]);

        ini_set('session.use_strict_mode', '1');
        ini_set('session.use_only_cookies', '1');

        session_start();
    }

    /**
     * @param array<string, mixed> $user
     */
    public static function login(array $user): void
    {
        self::startSession();
        session_regenerate_id(true);
        $_SESSION['user'] = [
            'id'    => (int) $user['id'],
            'name'  => (string) $user['name'],
            'email' => (string) $user['email'],
            'phone' => $user['phone'] ?? null,
            'role'  => (string) $user['role'],
        ];
    }

    public static function logout(): void
    {
        self::startSession();
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(
                session_name(),
                '',
                [
                    'expires'  => time() - 42000,
                    'path'     => $params['path'],
                    'domain'   => $params['domain'],
                    'secure'   => (bool) $params['secure'],
                    'httponly' => (bool) $params['httponly'],
                    'samesite' => $params['samesite'] ?: 'Lax',
                ]
            );
        }
        session_destroy();
    }

    /**
     * @return array<string, mixed>|null
     */
    public static function user(): ?array
    {
        self::startSession();
        return isset($_SESSION['user']) && is_array($_SESSION['user']) ? $_SESSION['user'] : null;
    }

    /**
     * @return array<string, mixed>
     */
    public static function requireAuth(): array
    {
        $user = self::user();
        if ($user === null) {
            Response::error('UNAUTHORIZED', 'Silakan masuk terlebih dahulu untuk mengakses fitur ini.', 401);
        }
        return $user;
    }

    /**
     * @param list<string> $allowedRoles
     * @return array<string, mixed>
     */
    public static function requireRole(array $allowedRoles): array
    {
        $user = self::requireAuth();
        if (!in_array($user['role'] ?? '', $allowedRoles, true)) {
            Response::error('FORBIDDEN', 'Anda tidak memiliki hak akses untuk melakukan tindakan ini.', 403);
        }
        return $user;
    }
}
