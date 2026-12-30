# Checklist Uji Penerimaan & Verifikasi Akhir — JogjaLoka

Gunakan daftar ini sebelum publikasi dan pengujian proyek **SIF302**.

---

## A. Persiapan Lingkungan XAMPP
- [ ] Apache dan MySQL berstatus **Running** di XAMPP Control Panel.
- [ ] Folder `jogjaloka` terhubung/berada di `htdocs/jogjaloka/`.
- [ ] Database `jogjaloka` telah diimpor: `schema.sql` → `seed.sql` → `create_user.sql`.
- [ ] `app/config/config.php` sudah dibuat dari `config.example.php` (dan **tidak** ikut ter-commit ke Git).
- [ ] `USE_MOCK` pada `public/assets/js/config.js` diset ke `false` (atau `true` sebagai cadangan darurat bila MySQL mati).

## B. Uji Keamanan Folder & Akses
- [ ] `http://localhost/jogjaloka/` mengarah (`302`) ke `http://localhost/jogjaloka/public/`.
- [ ] `http://localhost/jogjaloka/app/` mengembalikan **403 Forbidden**.
- [ ] `http://localhost/jogjaloka/database/schema.sql` mengembalikan **403 Forbidden**.
- [ ] `http://localhost/jogjaloka/docs/api.md` mengembalikan **403 Forbidden**.
- [ ] `http://localhost/jogjaloka/tests/checklist-expo.md` mengembalikan **403 Forbidden**.
- [ ] `http://localhost/jogjaloka/public/tidak-ada` mengembalikan **404** dengan halaman kustom `404.html`.
- [ ] Membuka `dashboard/umkm.html` atau `dashboard/admin.html` tanpa login otomatis dialihkan ke `masuk.html`.
- [ ] Pelaku UMKM tidak dapat memanggil `GET /api/admin/umkm` (harus `403 FORBIDDEN`) atau mengubah UMKM milik pengguna lain (`403 FORBIDDEN`).
- [ ] Mencoba mengunggah file non-gambar atau > 2 MB di dashboard pelaku ditolak dengan pesan ramah.

## C. Skenario Demo Pengunjung (F-01 s.d. F-04)
- [ ] Beranda, Jelajah Peta, pencarian, dan filter **hanya** menampilkan UMKM berstatus `verified` (tanpa badge status verifikasi internal pada halaman publik). UMKM `pending` dan `rejected` tidak muncul dan URL detailnya mengembalikan `404`.
- [ ] Pencarian kata kunci nama usaha (mis. `viavia`, `tempo`) dan kata kunci produk (mis. `sourdough`, `gelato`, `rawon`) menampilkan hasil akurat khusus kawasan Prawirotaman.
- [ ] Filter **Kategori**, chip cepat kategori, dan kartu kategori menyaring daftar sekaligus memperbarui marker peta.
- [ ] Filter **Kawasan** hanya menampilkan **Prawirotaman (cakupan proyek)** dan tidak ada referensi kawasan di luar Prawirotaman.
- [ ] Keadaan kosong tampil ramah saat kata kunci tidak cocok (mis. `zzzzz`) dan tombol **Reset** mengembalikan seluruh hasil.
- [ ] Peta Leaflet memuat tile Esri World Topo Map berpusat di Prawirotaman (`-7.8192, 110.3714`, zoom `16`), atribusi `Tiles © Esri`, marker kustom lokal terakota/indigo, popup (nama, kategori, tombol "Lihat detail").
- [ ] Klik **"Sorot di peta"** pada kartu menyorot marker & membuka popup; klik marker menggulir & menyorot kartu di daftar.
- [ ] Klik **"Dekat saya"**:
  - Saat izin diberikan: marker posisi pengguna muncul & daftar terurut dari jarak terdekat.
  - Saat izin ditolak: tampil pesan ramah tanpa galat konsol.
- [ ] Saat internet diputus (mode offline di DevTools): muncul peringatan **"Peta membutuhkan koneksi internet."** dan daftar teks UMKM tetap berfungsi penuh.
- [ ] Halaman detail (`umkm.html?id=1`): galeri foto dapat diganti, lencana **Buka/Tutup WIB** sesuai jam setempat, tabel jam operasional 7 hari menyorot hari ini, produk berformat `Rp`, mini-peta tampil, dan tombol **Rute via Google Maps** membuka tab baru `https://www.google.com/maps/dir/?api=1&destination=...`.

## D. Skenario Demo Pelaku UMKM (F-05 & F-06)
- [ ] Registrasi akun pelaku baru (`daftar.html`) dengan validasi klien & server (email invalid / password < 8 karakter / email duplikat).
- [ ] Login akun demo `sari@jogjaloka.local` / `PelakuJogja#2026` masuk ke `dashboard/umkm.html`.
- [ ] Tambah UMKM baru dengan **geser pin lokasi** di peta → koordinat `latitude`/`longitude` ikut berubah → tersimpan dengan status **Menunggu Verifikasi**.
- [ ] Lihat usaha berstatus `rejected`: catatan penolakan Admin Dinas terlihat jelas.
- [ ] Tambah, ubah, dan hapus **produk** → berhasil dan **tidak** mengubah status verifikasi.
- [ ] Ubah **nama** atau **lokasi** pada UMKM `verified` → status otomatis kembali ke **Menunggu Verifikasi** dengan pemberitahuan jelas.
- [ ] Unggah foto JPG/PNG/WEBP ≤ 2 MB → berhasil dan tampil pada galeri.

## E. Skenario Demo Admin Dinas (F-07)
- [ ] Login admin `admin@jogjaloka.local` / `AdminJogja#2026` masuk ke `dashboard/admin.html`.
- [ ] Filter antrian berdasarkan status (`Menunggu verifikasi`, `Terverifikasi`, `Ditolak`), kategori, dan kata kunci pencarian.
- [ ] Klik **Tinjau** → profil lengkap, produk, koordinat, mini-peta, dan jejak verifikasi tampil.
- [ ] Klik **Tolak Pendaftaran** tanpa catatan (< 5 karakter) → ditolak dengan pesan wajib isi catatan.
- [ ] Setujui salah satu UMKM `pending` → status berubah `verified`, tercatat di **Jejak Verifikasi**, dan langsung muncul di beranda, pencarian, serta peta publik.
- [ ] Tambah kategori / kawasan baru → berhasil tersimpan.

## F. Audit Aksesibilitas (WCAG 2.2 AA), Responsif & Kualitas
- [ ] Navigasi penuh dengan keyboard (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Esc` pada menu seluler).
- [ ] Tautan **"Lewati ke konten utama"** muncul saat fokus pertama (`Tab`).
- [ ] Indikator fokus terlihat jelas (`outline` ≥ 3px) pada seluruh tombol, input, tautan, dan chip.
- [ ] Seluruh gambar memiliki `alt` bermakna (`alt=""` untuk dekoratif).
- [ ] Responsif pada lebar **320px**, **375px**, **768px**, **1024px**, dan **1440px** tanpa *horizontal overflow*.
- [ ] Zoom peramban **200%** tetap terbaca dan seluruh fungsi dapat dipakai.
- [ ] Tidak ada galat di konsol peramban maupun teks *lorem ipsum*.
- [ ] Target Lighthouse pada beranda: **Accessibility ≥ 95**, **Performance ≥ 85**.
