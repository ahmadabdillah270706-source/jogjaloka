<?php
declare(strict_types=1);

namespace App\Core;

final class Validator
{
    /** @var array<string, string> */
    private array $errors = [];

    public function required(string $field, mixed $value, string $label): self
    {
        if (trim((string) ($value ?? '')) === '') {
            $this->errors[$field] = "{$label} wajib diisi.";
        }
        return $this;
    }

    public function email(string $field, mixed $value, string $label = 'Email'): self
    {
        $str = trim((string) ($value ?? ''));
        if ($str === '' || filter_var($str, FILTER_VALIDATE_EMAIL) === false) {
            $this->errors[$field] = "{$label} tidak valid.";
        }
        return $this;
    }

    public function minLen(string $field, mixed $value, int $min, string $label): self
    {
        $str = trim((string) ($value ?? ''));
        if (mb_strlen($str, 'UTF-8') < $min) {
            $this->errors[$field] = "{$label} minimal {$min} karakter.";
        }
        return $this;
    }

    public function maxLen(string $field, mixed $value, int $max, string $label): self
    {
        $str = trim((string) ($value ?? ''));
        if (mb_strlen($str, 'UTF-8') > $max) {
            $this->errors[$field] = "{$label} maksimal {$max} karakter.";
        }
        return $this;
    }

    public function positiveInt(string $field, mixed $value, string $label): self
    {
        if (!is_numeric($value) || (int) $value <= 0) {
            $this->errors[$field] = "{$label} tidak valid.";
        }
        return $this;
    }

    public function coords(mixed $lat, mixed $lng): self
    {
        if (!is_numeric($lat) || (float) $lat < -90 || (float) $lat > 90) {
            $this->errors['latitude'] = 'Koordinat lintang (latitude) tidak valid.';
        }
        if (!is_numeric($lng) || (float) $lng < -180 || (float) $lng > 180) {
            $this->errors['longitude'] = 'Koordinat bujur (longitude) tidak valid.';
        }
        return $this;
    }

    public function optionalUrl(string $field, mixed $value, string $label = 'URL'): self
    {
        $str = trim((string) ($value ?? ''));
        if ($str === '') {
            return $this;
        }
        if (filter_var($str, FILTER_VALIDATE_URL) === false) {
            $this->errors[$field] = "{$label} harus berupa tautan yang valid (http/https).";
            return $this;
        }
        $scheme = strtolower((string) parse_url($str, PHP_URL_SCHEME));
        if (!in_array($scheme, ['http', 'https'], true)) {
            $this->errors[$field] = "{$label} hanya boleh menggunakan protokol http atau https.";
        }
        return $this;
    }

    public function price(string $field, mixed $value, string $label = 'Harga'): self
    {
        if (!is_numeric($value) || (float) $value < 0) {
            $this->errors[$field] = "{$label} harus berupa angka nol atau lebih.";
        }
        return $this;
    }

    public function fails(): bool
    {
        return $this->errors !== [];
    }

    /**
     * @return array<string, string>
     */
    public function errors(): array
    {
        return $this->errors;
    }

    /**
     * Memvalidasi & menyimpan unggahan foto (JPG/PNG/WEBP, maks 2 MB, nama file diacak).
     *
     * @param array<string, mixed> $file
     * @param array<string, mixed> $uploadConfig
     * @return array{ok: bool, path?: string, error?: string}
     */
    public static function storeImageUpload(array $file, array $uploadConfig): array
    {
        $errCode = (int) ($file['error'] ?? UPLOAD_ERR_NO_FILE);
        if ($errCode === UPLOAD_ERR_INI_SIZE || $errCode === UPLOAD_ERR_FORM_SIZE) {
            $iniLimit = ini_get('upload_max_filesize') ?: '2M';
            return [
                'ok'    => false,
                'error' => "Ukuran foto melebihi batas unggahan server ({$iniLimit}). Kompres foto hingga maksimal 2 MB.",
            ];
        }
        if ($errCode !== UPLOAD_ERR_OK) {
            return ['ok' => false, 'error' => 'Foto gagal diunggah. Silakan coba kembali.'];
        }

        $maxBytes = (int) ($uploadConfig['max_bytes'] ?? (2 * 1024 * 1024));
        $size = (int) ($file['size'] ?? 0);
        if ($size <= 0 || $size > $maxBytes) {
            return ['ok' => false, 'error' => 'Ukuran foto maksimal 2 MB.'];
        }

        $tmpPath = (string) ($file['tmp_name'] ?? '');
        if ($tmpPath === '' || !is_uploaded_file($tmpPath)) {
            return ['ok' => false, 'error' => 'Berkas unggahan tidak valid.'];
        }

        $finfo = new \finfo(FILEINFO_MIME_TYPE);
        $mime = (string) $finfo->file($tmpPath);
        $allowedMimes = $uploadConfig['allowed_mimes'] ?? ['image/jpeg', 'image/png', 'image/webp'];
        if (!in_array($mime, $allowedMimes, true)) {
            return ['ok' => false, 'error' => 'Format foto harus JPG, PNG, atau WEBP.'];
        }

        $origName = (string) ($file['name'] ?? '');
        $ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));
        $allowedExts = $uploadConfig['allowed_exts'] ?? ['jpg', 'jpeg', 'png', 'webp'];
        if (!in_array($ext, $allowedExts, true)) {
            $ext = match ($mime) {
                'image/png'  => 'png',
                'image/webp' => 'webp',
                default      => 'jpg',
            };
        }

        $uploadDir = rtrim((string) ($uploadConfig['dir'] ?? ''), '/\\');
        if ($uploadDir === '' || (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true))) {
            return ['ok' => false, 'error' => 'Folder unggahan belum siap di server.'];
        }

        $filename = bin2hex(random_bytes(16)) . '.' . $ext;
        $target = $uploadDir . DIRECTORY_SEPARATOR . $filename;
        if (!move_uploaded_file($tmpPath, $target)) {
            return ['ok' => false, 'error' => 'Gagal menyimpan berkas foto di server.'];
        }

        return ['ok' => true, 'path' => 'uploads/' . $filename];
    }

    public static function slugify(string $text): string
    {
        $slug = mb_strtolower(trim($text), 'UTF-8');
        $slug = preg_replace('/[^a-z0-9]+/u', '-', $slug) ?? '';
        $slug = trim($slug, '-');
        return $slug !== '' ? $slug : 'umkm';
    }
}
