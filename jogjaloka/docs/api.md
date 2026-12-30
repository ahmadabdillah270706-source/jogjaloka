# Referensi API JSON JogjaLoka

Seluruh endpoint berada di bawah `http://localhost/jogjaloka/public/api/` dan menggunakan format respons seragam:

```json
{
  "success": true,
  "data": { },
  "error": null
}
```

Saat gagal:

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Pesan ramah berbahasa Indonesia.",
    "fields": { "email": "Email tidak valid." }
  }
}
```

---

## 1. Endpoint Publik (tanpa login)

| Metode | Endpoint | Keterangan |
| --- | --- | --- |
| `GET` | `/api/categories` | Daftar kategori UMKM (`id`, `name`, `slug`). |
| `GET` | `/api/areas` | Daftar kawasan cakupan (`id`, `name`, `slug`, `latitude`, `longitude`; saat ini 1 kawasan: `Prawirotaman`). |
| `GET` | `/api/umkm` | Daftar UMKM publik (`verified` dan `pending`, diurutkan `verified` lebih dulu; `rejected`/`inactive` tetap disembunyikan). Query opsional: `q`, `category` (slug/id), `area` (slug/id), `lat`, `lng`, `radius` (km, Haversine). |
| `GET` | `/api/umkm/{id}` | Detail lengkap satu UMKM publik (`verified` atau `pending`; jam operasional, produk, galeri foto). Mengembalikan `404` untuk `rejected`/`inactive`. |
| `GET` | `/api/umkm/{id}/products` | Daftar produk untuk UMKM publik (`verified`/`pending`; pemilik/admin juga dapat melihat status lainnya). |

---

## 2. Endpoint Autentikasi (sesi PHP, cookie `HttpOnly` + `SameSite=Lax`)

| Metode | Endpoint | Keterangan |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Registrasi akun `pelaku_umkm` (`name`, `email`, `password` ≥ 8 karakter, `phone` opsional). |
| `POST` | `/api/auth/login` | Masuk pelaku UMKM / admin dinas (`email`, `password`). Melakukan `session_regenerate_id(true)`. |
| `POST` | `/api/auth/logout` | Menghapus sesi dan cookie login. |
| `GET` | `/api/auth/me` | Mengembalikan `{ "user": { id, name, email, phone, role } }` atau `{ "user": null }`. |

---

## 3. Endpoint Pelaku UMKM (wajib login, dicek kepemilikan di server)

| Metode | Endpoint | Keterangan |
| --- | --- | --- |
| `GET` | `/api/umkm/mine` | Daftar semua UMKM milik akun yang sedang login (beserta riwayat verifikasi). |
| `POST` | `/api/umkm` | Mengajukan UMKM baru. Status otomatis `pending`. |
| `PUT` | `/api/umkm/{id}` | Memperbarui profil, lokasi, dan jam operasional. **Aturan bisnis:** mengubah `name`, `address`, `latitude`, atau `longitude` pada UMKM `verified` mengembalikan status ke `pending`. Pengajuan ulang pada status `rejected` juga kembali ke `pending`. |
| `POST` | `/api/umkm/{id}/photos` | Unggah foto (`multipart/form-data`, field `photo`, `alt_text`, `is_cover`). Validasi MIME (`finfo`), ekstensi (`jpg`/`jpeg`/`png`/`webp`), ukuran maks. 2 MB, nama file diacak (`bin2hex(random_bytes(16))`). |
| `POST` | `/api/umkm/{id}/products` | Tambah produk baru (tidak mengubah status verifikasi). |
| `PUT` | `/api/umkm/{id}/products/{productId}` | Ubah produk milik sendiri (tidak mengubah status verifikasi). |
| `DELETE` | `/api/umkm/{id}/products/{productId}` | Hapus produk milik sendiri. |

---

## 4. Endpoint Admin Dinas (wajib peran `admin_dinas`)

| Metode | Endpoint | Keterangan |
| --- | --- | --- |
| `GET` | `/api/admin/umkm` | Daftar semua UMKM untuk antrian verifikasi beserta `counts` per status. Query opsional: `status`, `category`, `q`. |
| `GET` | `/api/admin/umkm/{id}` | Detail lengkap pengajuan termasuk email pemilik dan seluruh riwayat `verifications`. |
| `PATCH` | `/api/admin/umkm/{id}/verify` | Setujui atau tolak (`decision`: `verified` / `rejected`, `note`). **Wajib mengisi `note` ≥ 5 karakter saat menolak.** Setiap keputusan dicatat di tabel `umkm_verifications`. |
| `POST` | `/api/admin/categories` | Menambah kategori baru (`name`). |
| `POST` | `/api/admin/areas` | Menambah kawasan baru (`name`, `latitude`, `longitude`). |
