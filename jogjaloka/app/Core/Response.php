<?php
declare(strict_types=1);

namespace App\Core;

final class Response
{
    /**
     * Mengirim respons JSON seragam: { "success": bool, "data": ..., "error": ... }
     */
    public static function json(bool $success, mixed $data = null, ?array $error = null, int $status = 200): never
    {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');

        echo json_encode([
            'success' => $success,
            'data'    => $data,
            'error'   => $error,
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    public static function ok(mixed $data = null, int $status = 200): never
    {
        self::json(true, $data, null, $status);
    }

    /**
     * @param array<string, string>|null $fields
     */
    public static function error(string $code, string $message, int $status = 400, ?array $fields = null): never
    {
        $error = [
            'code'    => $code,
            'message' => $message,
        ];
        if ($fields !== null && $fields !== []) {
            $error['fields'] = $fields;
        }
        self::json(false, null, $error, $status);
    }
}
