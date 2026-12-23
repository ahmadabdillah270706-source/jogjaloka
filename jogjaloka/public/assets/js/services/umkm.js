/**
 * Layanan data publik UMKM — memilih sumber JSON mock atau API PHP sesuai CONFIG.useMock.
 */
import { CONFIG } from '../config.js';
import { apiRequest } from '../core/api.js';
import { jsonSource } from '../datasource/jsonSource.js';

let cachedSource = null;

async function getSource() {
  if (cachedSource) return cachedSource;
  if (CONFIG.useMock) {
    cachedSource = jsonSource;
    return cachedSource;
  }
  const { apiSource } = await import('../datasource/apiSource.js');
  cachedSource = apiSource;
  return cachedSource;
}

export const umkmService = {
  async getCategories() {
    const src = await getSource();
    return src.getCategories();
  },

  async getAreas() {
    const src = await getSource();
    return src.getAreas();
  },

  async list(params = {}) {
    const src = await getSource();
    return src.listUmkm(params);
  },

  async getById(id) {
    const src = await getSource();
    return src.getUmkmById(id);
  },

  async mine() {
    return apiRequest('umkm/mine');
  },

  async create(payload) {
    return apiRequest('umkm', { method: 'POST', body: payload });
  },

  async update(id, payload) {
    return apiRequest(`umkm/${encodeURIComponent(id)}`, { method: 'PUT', body: payload });
  },

  async uploadPhoto(id, formData) {
    return apiRequest(`umkm/${encodeURIComponent(id)}/photos`, { method: 'POST', body: formData });
  },
};
