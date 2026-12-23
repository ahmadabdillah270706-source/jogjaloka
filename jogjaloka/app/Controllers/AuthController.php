<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\Auth;
use App\Core\Request;
use App\Core\Response;
use App\Core\Validator;
use App\Repositories\UserRepository;

final class AuthController
{
    public function __construct(private UserRepository $users) {}

    public function register(Request $request, array $params): void
    {
        $name = trim((string) $request->input('name', ''));
        $email = mb_strtolower(trim((string) $request->input('email', '')), 'UTF-8');
        $password = (string) $request->input('password', '');
        $phone = trim((string) $request->input('phone', ''));

        $v = (new Validator())
            ->required('name', $name, 'Nama lengkap')
            ->minLen('name', $name, 3, 'Nama lengkap')
            ->maxLen('name', $name, 120, 'Nama lengkap')
            ->email('email', $email, 'Email')
            ->minLen('password', $password, 8, 'Kata sandi');

        if ($phone !== '') {
            $v->maxLen('phone', $phone, 30, 'Nomor telepon');
        }

        if ($v->fails()) {
            Response::error('VALIDATION_ERROR', 'Mohon periksa kembali data pendaftaran Anda.', 422, $v->errors());
        }

        if ($this->users->findByEmail($email) !== null) {
            Response::error('EMAIL_EXISTS', 'Alamat email ini sudah terdaftar. Silakan masuk atau gunakan email lain.', 409, [
                'email' => 'Email sudah terdaftar.',
            ]);
        }

        $roleId = $this->users->getRoleIdByName('pelaku_umkm');
        if ($roleId === null) {
            Response::error('SERVER_ERROR', 'Peran pelaku UMKM belum tersedia di database.', 500);
        }

        $userId = $this->users->create([
            'role_id'       => $roleId,
            'name'          => $name,
            'email'         => $email,
            'password_hash' => password_hash($password, PASSWORD_DEFAULT),
            'phone'         => $phone !== '' ? $phone : null,
        ]);

        $created = $this->users->findById($userId);
        if ($created === null) {
            Response::error('SERVER_ERROR', 'Gagal memuat akun baru.', 500);
        }

        Auth::login($created);
        Response::ok([
            'user' => Auth::user(),
        ], 201);
    }

    public function login(Request $request, array $params): void
    {
        $email = mb_strtolower(trim((string) $request->input('email', '')), 'UTF-8');
        $password = (string) $request->input('password', '');

        $v = (new Validator())
            ->email('email', $email, 'Email')
            ->required('password', $password, 'Kata sandi');

        if ($v->fails()) {
            Response::error('VALIDATION_ERROR', 'Masukkan email dan kata sandi yang valid.', 422, $v->errors());
        }

        $user = $this->users->findByEmail($email);
        if ($user === null || !password_verify($password, (string) $user['password_hash'])) {
            Response::error('INVALID_CREDENTIALS', 'Email atau kata sandi tidak sesuai.', 401);
        }

        if (empty($user['is_active'])) {
            Response::error('ACCOUNT_DISABLED', 'Akun ini sedang dinonaktifkan. Hubungi Admin Dinas.', 403);
        }

        Auth::login($user);
        Response::ok([
            'user' => Auth::user(),
        ]);
    }

    public function logout(Request $request, array $params): void
    {
        Auth::logout();
        Response::ok(['message' => 'Berhasil keluar dari akun.']);
    }

    public function me(Request $request, array $params): void
    {
        $user = Auth::user();
        if ($user === null) {
            Response::ok(['user' => null]);
        }
        Response::ok(['user' => $user]);
    }
}
