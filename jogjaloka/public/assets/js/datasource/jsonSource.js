/**
 * Sumber data cadangan berbasis file JSON statis di public/data/.
 * Mematuhi aturan tampilan yang sama dengan API publik:
 * menampilkan 'verified' dan 'pending' (ditandai jujur di antarmuka).
 */
import { CONFIG } from '../config.js';
import { haversineKm } from '../services/geo.js';

let cachePromise = null;

async function fetchJson(fileName) {
  const url = `${CONFIG.dataBase}/${fileName}`;
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new Error(`Gagal memuat data (${fileName}). Status: ${res.status}`);
  }
  return res.json();
}

async function loadAll() {
  if (!cachePromise) {
    cachePromise = Promise.all([
      fetchJson('categories.json'),
      fetchJson('areas.json'),
      fetchJson('umkm.sample.json'),
    ])
      .then(([categories, areas, umkm]) => ({ categories, areas, umkm }))
      .catch((err) => {
        cachePromise = null;
        throw err;
      });
  }
  return cachePromise;
}

export const jsonSource = {
  async getCategories() {
    const { categories } = await loadAll();
    return categories;
  },

  async getAreas() {
    const { areas } = await loadAll();
    return areas;
  },

  async listUmkm(params = {}) {
    const { umkm } = await loadAll();
    const query = String(params.q ?? '').trim().toLowerCase();
    const category = String(params.category ?? '').trim().toLowerCase();
    const area = String(params.area ?? '').trim().toLowerCase();
    const hasCoords =
      params.lat !== undefined && params.lat !== null &&
      params.lng !== undefined && params.lng !== null &&
      Number.isFinite(Number(params.lat)) &&
      Number.isFinite(Number(params.lng));
    const userLat = hasCoords ? Number(params.lat) : null;
    const userLng = hasCoords ? Number(params.lng) : null;
    const radius = params.radius !== undefined && params.radius !== null && params.radius !== ''
      ? Number(params.radius)
      : null;

    let items = umkm
      .filter((item) => item.status === 'verified' || item.status === 'pending')
      .map((item) => {
        const clone = { ...item };
        if (hasCoords) {
          clone.distance_km = haversineKm(userLat, userLng, Number(item.latitude), Number(item.longitude));
        } else {
          clone.distance_km = null;
        }
        return clone;
      });

    if (category) {
      items = items.filter(
        (item) =>
          String(item.category_slug || '').toLowerCase() === category ||
          String(item.category_id) === category
      );
    }

    if (area) {
      items = items.filter(
        (item) =>
          String(item.area_slug || '').toLowerCase() === area ||
          String(item.area_id) === area
      );
    }

    if (query) {
      items = items.filter((item) => {
        const haystacks = [
          item.name,
          item.description,
          item.address,
          item.category_name,
          item.area_name,
          ...(Array.isArray(item.products) ? item.products.map((p) => p.name) : []),
        ];
        return haystacks.some((h) => String(h || '').toLowerCase().includes(query));
      });
    }

    if (hasCoords) {
      if (Number.isFinite(radius) && radius > 0) {
        items = items.filter((item) => item.distance_km <= radius);
      }
      items.sort((a, b) => {
        const rank = (s) => (s === 'verified' ? 0 : 1);
        return rank(a.status) - rank(b.status) || a.distance_km - b.distance_km || a.id - b.id;
      });
    } else {
      items.sort((a, b) => {
        const rank = (s) => (s === 'verified' ? 0 : 1);
        return rank(a.status) - rank(b.status) || a.id - b.id;
      });
    }

    return items;
  },

  async getUmkmById(id) {
    const { umkm } = await loadAll();
    const numericId = Number(id);
    const found = umkm.find(
      (item) => Number(item.id) === numericId && (item.status === 'verified' || item.status === 'pending')
    );
    if (!found) {
      return null;
    }
    return { ...found };
  },
};
