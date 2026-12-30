# JogjaLoka

Sistem Pemetaan dan Direktori UMKM berbasis web yang berfokus pada **kawasan Prawirotaman, Yogyakarta**.
Dikembangkan sebagai proyek mata kuliah **Pengembangan Aplikasi Berbasis Web (SIF302)** — Kelompok 9.

> **Aturan Visibilitas Publik:** Direktori menyimpan **9 usaha nyata aktif** di kawasan Prawirotaman berdasarkan sumber publik terbuka (lihat [docs/data-collection-prawirotaman.md](docs/data-collection-prawirotaman.md)). Seluruh entri awal berstatus **`pending`**. Sesuai aturan visibilitas, **hanya UMKM berstatus `verified`** yang dikirimkan backend dan tampil pada beranda, direktori, pencarian, serta peta publik. UMKM `pending` dan `rejected` hanya terlihat di dashboard Admin Dinas dan dashboard pribadi Pelaku UMKM pemiliknya.

---

## Ringkasan Peran & Fitur

- **Wisatawan (tanpa login):** mencari UMKM Prawirotaman berdasarkan nama, kategori, kata kunci produk, dan jarak terdekat (*Geolocation* + Haversine), melihat peta interaktif, halaman detail, serta tautan navigasi rute eksternal.
- **Pelaku UMKM (login):** mendaftarkan usaha dengan pin lokasi di peta, mengatur jam operasional, dan mengelola produk miliknya sendiri.
- **Admin Dinas (login):** memantau antrian verifikasi, menyaring status/kategori, serta menyetujui atau menolak pendaftaran (catatan wajib saat menolak).
- **Catatan cakupan aktor:** sistem autentikasi aktif yang sudah berjalan memakai 2 peran database (`pelaku_umkm` dan `admin_dinas`) serta akses publik bagi Wisatawan. Penambahan peran khusus `staf_dinas` / `kepala_dinas` dapat dilakukan lewat migrasi terpisah tanpa mengganggu mekanisme login saat ini.

**Sengaja tidak dibuat:** pembayaran online, pemesanan, chat, rekomendasi AI, dan unggah video (opsional hanya kolom `video_url` berisi tautan).

---

## Stack Teknologi

- **Front-end:** HTML5 semantik, CSS murni (tanpa Bootstrap/Tailwind), Vanilla JavaScript ES Modules (`<script type="module">`).
- **Back-end:** PHP 8.x + PDO tipis (tanpa Composer/framework). Ekstensi yang dipakai: `pdo_mysql`, `mbstring`, `fileinfo`.
- **Database:** MySQL / MariaDB XAMPP (`ENGINE=InnoDB`, `utf8mb4_unicode_ci`, tanpa `JSON`, tanpa `ST_Distance_Sphere`).
- **Peta:** Leaflet (disimpan lokal di `public/assets/vendor/leaflet/` tanpa CDN) dengan tile layer Esri World Topo Map (`https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}`, `maxNativeZoom: 18`, `maxZoom: 19`, atribusi `Tiles © Esri`), pusat awal **Prawirotaman, Yogyakarta** (`-7.8192, 110.3714`), zoom awal `16`, ikon marker kustom lokal, *Geolocation* + Haversine untuk tombol "Dekat saya", marker geser di form pelaku, tautan rute Google Maps tanpa API key, serta pesan ramah & daftar teks cadangan bila offline.

---

## Struktur Folder

```text
jogjaloka/
├── .htaccess                  # Mengarahkan root ke public/
├── .gitignore                 # Mengabaikan config.php & unggahan lokal
├── README.md
├── public/
│   ├── index.html             # Beranda (eksplorasi & peta)
│   ├── umkm.html              # Detail UMKM
│   ├── masuk.html             # Login pelaku & admin
│   ├── daftar.html            # Registrasi pelaku UMKM
│   ├── 404.html               # Halaman galat 404
│   ├── .htaccess              # RewriteBase /jogjaloka/public/, api/* -> api/index.php
│   ├── dashboard/
│   │   ├── umkm.html          # Dashboard pelaku UMKM
│   │   └── admin.html         # Dashboard admin dinas
│   ├── api/index.php          # Front controller API JSON
│   ├── data/                  # Data mock JSON (Tahap 3)
│   ├── uploads/               # Unggahan foto (eksekusi PHP dimatikan via .htaccess)
│   └── assets/
│       ├── css/               # main.css (@import saja), base/, layout/, components/, pages/
│       ├── js/                # config.js, core/, datasource/, services/, components/, utils/, pages/
│       ├── img/               # Ilustrasi & aset SVG lokal
│       └── vendor/leaflet/    # Library Leaflet lokal (Tahap 3)
├── app/                       # Ditutup dari akses browser (.htaccess: Require all denied)
│   ├── config/                # config.example.php (salin ke config.php)
│   ├── Core/
│   ├── Controllers/
│   └── Repositories/
├── database/                  # Ditutup dari akses browser (.htaccess)
│   └── migrations/
├── docs/                      # Ditutup dari akses browser (.htaccess)
└── tests/                     # Ditutup dari akses browser (.htaccess)
```

---

## Pemasangan di XAMPP (Windows)

1. Salin atau buat *directory junction* folder `jogjaloka/` ke:
   ```text
   C:\xampp\htdocs\jogjaloka\
   ```
   Contoh perintah PowerShell (*junction* agar perubahan di repo langsung terlihat di XAMPP):
   ```powershell
   New-Item -ItemType Junction -Path "C:\xampp\htdocs\jogjaloka" -Target "PATH\KE\PABW-JOGJALOKA\jogjaloka"
   ```
2. Buka **XAMPP Control Panel**, lalu klik **Start** pada **Apache** dan **MySQL**.
3. Pastikan modul `mod_rewrite` aktif dan `AllowOverride All` berlaku untuk `htdocs` di `C:\xampp\apache\conf\httpd.conf` (umumnya sudah aktif bawaan XAMPP).
4. Buka browser dan akses:
   ```text
   http://localhost/jogjaloka/public/
   ```
5. (Tahap 4+) Salin `app/config/config.example.php` menjadi `app/config/config.php`, lalu isi kata sandi database. File `config.php` diabaikan Git.

---

## Impor Database via phpMyAdmin (Tahap 2)

1. Buka `http://localhost/phpmyadmin/`.
2. Buat database baru bernama `jogjaloka` dengan *collation* `utf8mb4_unicode_ci`.
3. Pilih database `jogjaloka` → tab **Import** → impor file berikut secara berurutan:
   - `database/schema.sql`
   - `database/seed.sql`
   - `database/create_user.sql` *(opsional/direkomendasikan untuk membuat user `jogjaloka_app` dengan hak terbatas)*
4. Setiap perubahan skema selanjutnya disimpan sebagai file bernomor di `database/migrations/` (mis. `002_nama_perubahan.sql`), **bukan** dari ekspor penuh phpMyAdmin.

---

## Pemeriksaan Sebelum Selesai

1. Apache dan MySQL di XAMPP Control Panel berstatus **Running**.
2. `mod_rewrite` aktif dan `AllowOverride All` untuk `htdocs`.
3. Uji keamanan folder terproteksi:
   - `http://localhost/jogjaloka/app/` harus menghasilkan **403 Forbidden**.
   - `http://localhost/jogjaloka/database/schema.sql` harus menghasilkan **403 Forbidden**.
4. **Akun pengelola awal — WAJIB ganti kata sandi sebelum dipublikasikan:**

   | Peran | Email | Kata Sandi Awal |
   | --- | --- | --- |
   | Admin Verifikasi | `admin@jogjaloka.local` | `AdminJogja#2026` |
   | Pengelola Data 1 | `sari@jogjaloka.local` | `PelakuJogja#2026` |
   | Pengelola Data 2 | `budi@jogjaloka.local` | `PelakuJogja#2026` |
   | Pengelola Data 3 | `dewi@jogjaloka.local` | `PelakuJogja#2026` |

   *(Seluruh kata sandi disimpan dalam bentuk hash bcrypt via `password_hash` di `database/seed.sql`.)*
5. **Jika port 80 atau 3306 bentrok:**
   - Port Apache (mis. `8080`): ubah `Listen 8080` di `httpd.conf`, sesuaikan `BASE_PATH` di `public/assets/js/config.js` bila path folder ikut berubah, lalu akses `http://localhost:8080/jogjaloka/public/`.
   - Port MySQL (mis. `3307`): ubah `port=3307` di `C:\xampp\mysql\bin\my.ini`, lalu sesuaikan `'port' => 3307` di `app/config/config.php`.

---

## Asumsi & Catatan Desain

- **Tema Editorial Elegant:** menggunakan palet krem `#FAF5EC`, terakota `#A3452A`, indigo `#1F3A5F`, sogan `#6B4226`, dan emas keraton `#B8862B` khusus untuk garis/ornamen dekoratif (bukan teks kecil). Seluruh pasangan teks/latar diverifikasi memenuhi kontras WCAG 2.2 AA (≥ 4,5:1).
- **Mode gelap:** sengaja tidak diaktifkan otomatis via `prefers-color-scheme` agar tampilan utama selalu konsisten dengan identitas visual krem editorial. Preferensi `prefers-reduced-motion` dihormati penuh.
- **Konfigurasi PHP XAMPP:** batas unggah foto 2 MB. Jika foto ditolak karena melebihi batas PHP, pastikan `upload_max_filesize` dan `post_max_size` di `C:\xampp\php\php.ini` bernilai minimal `4M` lalu mulai ulang Apache.
- **Sesi PHP lokal:** `httponly = true`, `samesite = Lax`, dan `secure` hanya diaktifkan jika koneksi HTTPS tersedia karena XAMPP lokal menggunakan HTTP.
- **Mode data:** saat ini `USE_MOCK = false` di `public/assets/js/config.js` (terhubung langsung ke API PHP + MariaDB). Ubah ke `true` bila ingin menjalankan mode demo luring dari `public/data/*.json`.
- **Dokumentasi tambahan:** referensi endpoint di `docs/api.md` dan skenario uji demo expo di `tests/checklist-expo.md`.

---

## Status Tahapan

- [x] **Tahap 1 — Fondasi:** struktur folder, token desain, reset, tipografi, header/footer, `config.js`, `.htaccess` keamanan, `README.md`, dan beranda statis bertema.
- [x] **Tahap 2 — Database & data awal Prawirotaman:** `schema.sql` (3NF, kompatibel MariaDB/MySQL), `seed.sql` (2 role, **7 kategori**, **1 kawasan** yaitu Prawirotaman, 4 akun pengelola awal, **9 usaha nyata aktif** dari sumber publik dengan status jujur `pending`, `56` jam operasional terpublikasi, `28` produk/menu dengan harga rujukan, `0` foto palsu, `0` log verifikasi palsu), dan `create_user.sql`.
- [x] **Tahap 3 — Sumber data cadangan & peta interaktif:** `categories.json`, `areas.json`, `umkm.sample.json` yang disinkronkan dari database Prawirotaman, `jsonSource.js`, `geo.js` (Haversine + Geolocation ramah), `mapView.js` (marker kustom lokal, popup aman, fallback offline), sinkronisasi kartu↔marker, dan halaman detail lengkap dengan tabel jam WIB, produk Rp, mini-peta, serta tautan rute Google Maps.
- [x] **Tahap 4 — API PHP (endpoint publik):** `Core/` (`Database`, `Request`, `Response`, `Router`, `Auth`, `Validator`), `Repositories/`, `Controllers/`, `public/api/index.php`, `api.js`, `apiSource.js`, dan beralih ke `USE_MOCK = false`.
- [x] **Tahap 5 — Auth & dashboard pelaku UMKM:** `masuk.html`, `daftar.html`, `dashboard/umkm.html`, `guard.js`, `session.js`, registrasi/login sesi PHP, pin lokasi geser di peta, jam operasional 7 hari, unggah foto (maks. 2 MB), CRUD produk, dan lencana status/catatan penolakan.
- [x] **Tahap 6 — Dashboard admin dinas:** `dashboard/admin.html`, tabel antrian dengan filter status/kategori/pencarian, panel tinjauan + mini-peta, aksi setujui/tolak (catatan wajib saat menolak), jejak verifikasi, serta tambah kategori/kawasan baru.
- [x] **Tahap 7 — Pemolesan, audit aksesibilitas & checklist uji expo:** perbaikan pemetaan `htmlFor`/`colSpan`/`tabIndex` di `dom.js`, `aria-describedby` + `aria-invalid` pada catatan penolakan admin, navigasi dashboard responsif mulai 320px tanpa inline style, `docs/api.md`, dan `tests/checklist-expo.md`.
