<?php
declare(strict_types=1);

namespace App\Core;

use PDO;
use PDOException;
use RuntimeException;

final class Database
{
    private static ?PDO $instance = null;

    /**
     * @param array<string, mixed> $dbConfig
     */
    public static function connect(array $dbConfig): PDO
    {
        if (self::$instance instanceof PDO) {
            return self::$instance;
        }

        $host    = (string) ($dbConfig['host'] ?? '127.0.0.1');
        $port    = (int) ($dbConfig['port'] ?? 3306);
        $name    = (string) ($dbConfig['name'] ?? 'jogjaloka');
        $user    = (string) ($dbConfig['user'] ?? 'jogjaloka_app');
        $pass    = (string) ($dbConfig['pass'] ?? '');
        $charset = (string) ($dbConfig['charset'] ?? 'utf8mb4');

        $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=%s', $host, $port, $name, $charset);

        try {
            self::$instance = new PDO($dsn, $user, $pass, [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]);
            self::$instance->exec("SET time_zone = '+07:00'");
        } catch (PDOException $e) {
            throw new RuntimeException('Koneksi database gagal. Periksa layanan MySQL di XAMPP dan app/config/config.php.', 500, $e);
        }

        return self::$instance;
    }
}
