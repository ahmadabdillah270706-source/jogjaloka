/**
 * Layanan data publik UMKM — memilih sumber JSON mock atau API PHP sesuai CONFIG.useMock.
 */
import { CONFIG } from '../config.js';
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
};
