<?php
declare(strict_types=1);

namespace App\Core;

final class Request
{
    private string $method;
    private string $path;
    /** @var array<string, mixed> */
    private array $query;
    /** @var array<string, mixed> */
    private array $body;

    public function __construct(string $basePath = '/jogjaloka/public')
    {
        $rawMethod = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
        // Dukung override metode untuk kompatibilitas jika diperlukan
        if ($rawMethod === 'POST' && isset($_POST['_method'])) {
            $override = strtoupper((string) $_POST['_method']);
            if (in_array($override, ['PUT', 'PATCH', 'DELETE'], true)) {
                $rawMethod = $override;
            }
        }
        $this->method = $rawMethod;

        $uri = (string) ($_SERVER['REQUEST_URI'] ?? '/');
        $uriPath = (string) parse_url($uri, PHP_URL_PATH);
        $uriPath = rawurldecode($uriPath);

        $apiPrefix = rtrim($basePath, '/') . '/api';
        if (str_starts_with($uriPath, $apiPrefix . '/index.php')) {
            $route = substr($uriPath, strlen($apiPrefix . '/index.php'));
        } elseif (str_starts_with($uriPath, $apiPrefix)) {
            $route = substr($uriPath, strlen($apiPrefix));
        } else {
            $route = $uriPath;
        }

        $route = '/' . trim($route, '/');
        $this->path = $route === '/' ? '/' : rtrim($route, '/');
        $this->query = $_GET;
        $this->body = $this->parseBody();
    }

    /**
     * @return array<string, mixed>
     */
    private function parseBody(): array
    {
        if (in_array($this->method, ['GET', 'HEAD'], true)) {
            return [];
        }

        $contentType = strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? ''));
        if (str_contains($contentType, 'application/json')) {
            $raw = file_get_contents('php://input');
            if ($raw === false || trim($raw) === '') {
                return [];
            }
            $decoded = json_decode($raw, true);
            return is_array($decoded) ? $decoded : [];
        }

        if (!empty($_POST)) {
            return $_POST;
        }

        $raw = file_get_contents('php://input');
        if ($raw !== false && trim($raw) !== '') {
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                return $decoded;
            }
            $parsed = [];
            parse_str($raw, $parsed);
            return is_array($parsed) ? $parsed : [];
        }

        return [];
    }

    public function method(): string
    {
        return $this->method;
    }

    public function path(): string
    {
        return $this->path;
    }

    public function query(string $key, mixed $default = null): mixed
    {
        return $this->query[$key] ?? $default;
    }

    /**
     * @return array<string, mixed>
     */
    public function allQuery(): array
    {
        return $this->query;
    }

    public function input(string $key, mixed $default = null): mixed
    {
        return $this->body[$key] ?? $default;
    }

    /**
     * @return array<string, mixed>
     */
    public function all(): array
    {
        return $this->body;
    }

    /**
     * @return array<string, mixed>|null
     */
    public function file(string $key): ?array
    {
        return isset($_FILES[$key]) && is_array($_FILES[$key]) ? $_FILES[$key] : null;
    }
}
