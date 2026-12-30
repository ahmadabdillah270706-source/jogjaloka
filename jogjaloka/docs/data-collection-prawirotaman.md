# Dokumentasi Sumber Data & Kebutuhan Konfirmasi — UMKM Prawirotaman

Dokumen ini mencatat sumber publik untuk **9 usaha nyata** di kawasan Prawirotaman, Yogyakarta yang dimuat pada `database/seed.sql`, beserta daftar data yang masih memerlukan konfirmasi langsung dari pemilik usaha atau pengelola sebelum diberi status **`verified`**.

> **Catatan status:** Seluruh 9 entri berstatus **`pending`**. Pencarian sumber publik **bukan** verifikasi resmi Dinas. Status `verified` hanya diberikan setelah Admin memeriksa dan menyetujui pengajuan di `/dashboard/admin.html`.

---

## 1. Daftar 9 Usaha Aktif (Sumber Publik)

| ID | Nama Usaha | Kategori | Alamat | Koordinat | Telepon | Jam Buka | Sumber Utama |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | ViaVia Jogja (Restaurant) | Kuliner | Jl. Prawirotaman No. 30, Brontokusuman, Mergangsan 55153 | `-7.819350, 110.371530` | `+62 274 386557` | Setiap hari 08.00–23.00 WIB | `viaviajogja.com`, GoFood, Maptons |
| 2 | ViaVia Artisan Bakery | Oleh-oleh | Jl. Prawirotaman No. 30, Brontokusuman, Mergangsan 55153 | `-7.819350, 110.371530` | `+62 274 386557` | Setiap hari 07.00–22.00 WIB | `viaviajogja.com`, GoFood, Kompasiana |
| 3 | Tempo Gelato Prawirotaman | Minuman | Jl. Prawirotaman No. 38B, Brontokusuman, Mergangsan 55153 | `-7.819670, 110.372544` | *Tidak dipublikasikan* (`NULL`) | Setiap hari 10.00–22.00 WIB | `tempogelato.com`, Maptons, direktori lokal |
| 4 | Lokabana Prawirotaman | Minuman | Jl. Prawirotaman No. 6-8, Brontokusuman, Mergangsan 55153 | `-7.819047, 110.369176` | `+62 819-0388-6999` | Sel–Min 08.00–22.00 WIB (Sen tutup) | GoFood, `ngopi-ngopi.com`, Maptons |
| 5 | Warung Lawas (Lawas 613) | Kuliner | Jl. Prawirotaman II No. 613, Brontokusuman, Mergangsan 55153 | `-7.820142, 110.372064` | `(0274) 370777` | Setiap hari 07.00–22.00 WIB | `adhisthanahotel.com`, GoFood, Disway |
| 6 | Warung Heru | Kuliner | Jl. Prawirotaman No. 27, Brontokusuman, Mergangsan 55153 | `-7.819144, 110.371007` | `+62 811-257-1719` | Sen/Kam/Min 10.00–23.00, Sel 17.00–23.00, Rab/Jum/Sab 10.00–23.59 WIB | GoFood, Linktree resmi, Toponavi |
| 7 | PALKA Art Craft | Produk Kreatif | Jl. Prawirotaman No. 39, Brontokusuman, Mergangsan 55153 | `-7.819331, 110.372326` | `+62 895-3231-04557` | Setiap hari 10.00–20.00 WIB | Shopee/Tokopedia `palkaartcraft`, Maptons, Jawa Pos |
| 8 | Studio 103 (Pasar Prawirotaman) | Jasa | Jl. Parangtritis No. 103 (Lt. Atas Pasar Prawirotaman) 55153 | `-7.820015, 110.368340` | *Belum dikonfirmasi* (`NULL`) | *Belum dikonfirmasi* (kosong) | ANTARA News, Cikba, Maptons (Pasar Prawirotaman) |
| 9 | Sellie Coffee | Minuman | Jl. Gerilya No. 822 (Jl. Prawirotaman II), Brontokusuman 55153 | `-7.820000, 110.370500` | `+62 858-7828-5872` | Sel–Min 09.00–23.30 WIB (Sen tutup) | `ngopi-ngopi.com`, Gotravelly, Geoview |

---

## 2. Daftar Data yang Masih Perlu Konfirmasi Langsung

1. **Foto resmi usaha (seluruh 9 usaha):** Tabel `umkm_photos` sengaja dikosongkan. Minta foto asli dan izin publikasi dari masing-masing pemilik, lalu unggah melalui dashboard pelaku agar ilustrasi kategori netral diganti foto nyata.
2. **Harga langsung di tempat (*dine-in*):** Harga dari platform pesan-antar (GoFood) bisa berbeda dengan harga langsung di gerai. Perlu konfirmasi saat survei lapangan.
3. **Tempo Gelato Prawirotaman:** Nomor kontak resmi layanan pelanggan dan jam tutup pasti (`22:00` atau `22:30` WIB).
4. **ViaVia Artisan Bakery:** Koordinat titik pintu tersendiri (saat ini berbagi titik dengan kompleks ViaVia Jogja No. 30) dan konfirmasi jam tutup resmi bakery.
5. **Studio 103 (Pasar Prawirotaman):** Nomor kontak pengelola, jam operasional resmi harian, serta daftar layanan/tarif penggunaan studio bila ada.
6. **Sellie Coffee:** Perbedaan jam buka antar sumber (`09:00` vs `13:00` WIB), titik koordinat gerbang depan, serta daftar menu dan harga terbaru.
7. **Akun pemilik usaha:** Saat ini seluruh entri masih dipegang akun pengelola data awal (`sari@`, `budi@`, `dewi@jogjaloka.local`). Saat onboarding nyata, alihkan kepemilikan ke akun resmi masing-masing pelaku usaha.
8. **Verifikasi resmi Dinas / Admin:** Setelah konfirmasi lapangan selesai, lakukan persetujuan atau penolakan melalui `/dashboard/admin.html` sehingga riwayat tercatat di `umkm_verifications`.

---

## 3. Usaha Nyata yang Sengaja Belum Dimasukkan / Dikecualikan

- **Lemari Lila (Batik & Fashion):** Sebelumnya berlokasi di Jl. Prawirotaman No. 30, namun **telah pindah** ke Jl. Kasongan Raya No. 71, Bantul — berada di luar cakupan Prawirotaman.
- **ViaVia Travel (`+62 274 3900228`):** Usaha nyata dan aktif di sekitar Jl. Prawirotaman II / Jl. Gerilya No. 829A, namun belum memiliki titik koordinat terverifikasi terpisah dari restoran.
- **Kategori Kerajinan & Fashion/Batik di Prawirotaman:** Belum ada data usaha aktif dengan sumber publik dan koordinat pasti di koridor Prawirotaman; sebaiknya dilengkapi melalui survei lapangan atau pendaftaran mandiri pelaku.
