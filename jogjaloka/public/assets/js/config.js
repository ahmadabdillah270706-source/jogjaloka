/**
 * Konfigurasi terpusat front-end JogjaLoka.
 * Ubah USE_MOCK menjadi false pada Tahap 4 saat API PHP aktif.
 * Seluruh fetch, tautan dinamis, dan sumber data mengacu pada BASE_PATH.
 */
export const BASE_PATH = '/jogjaloka/public';

export const USE_MOCK = false;

export const CONFIG = Object.freeze({
  appName: 'JogjaLoka',
  basePath: BASE_PATH,
  useMock: USE_MOCK,
  apiBase: `${BASE_PATH}/api`,
  dataBase: `${BASE_PATH}/data`,
  uploadsBase: `${BASE_PATH}/uploads`,
  timezone: 'Asia/Jakarta',
  defaultMapCenter: [-7.7956, 110.3695], // Pusat Kota Yogyakarta
  defaultMapZoom: 14,
  maxMapZoom: 19,
  tileMaxNativeZoom: 18,
  tileUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
  tileAttribution: 'Tiles &copy; <a href="https://www.esri.com/" target="_blank" rel="noopener noreferrer">Esri</a>',
  nearbyRadiusKm: 3,
});
