/**
 * Layanan geolokasi browser & perhitungan jarak Haversine (km).
 */

export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function requestCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('Peramban Anda belum mendukung fitur lokasi otomatis. Anda tetap dapat menelusuri direktori UMKM Prawirotaman secara manual.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        });
      },
      (err) => {
        let message = 'Lokasi belum dapat diakses saat ini. Anda tetap dapat menelusuri direktori UMKM Prawirotaman berdasarkan kategori.';
        if (err && err.code === 1) {
          message = 'Izin lokasi ditolak. Tidak masalah — Anda tetap dapat menelusuri UMKM Prawirotaman berdasarkan kategori.';
        } else if (err && err.code === 2) {
          message = 'Posisi Anda belum dapat ditentukan oleh perangkat. Coba gunakan filter kategori di atas.';
        } else if (err && err.code === 3) {
          message = 'Permintaan lokasi melebihi batas waktu. Silakan coba lagi atau gunakan filter kategori.';
        }
        reject(new Error(message));
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  });
}
