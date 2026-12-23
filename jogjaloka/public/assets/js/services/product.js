/**
 * Layanan CRUD produk milik pelaku UMKM.
 */
import { apiRequest } from '../core/api.js';

export const productService = {
  async list(umkmId) {
    return apiRequest(`umkm/${encodeURIComponent(umkmId)}/products`);
  },

  async create(umkmId, payload) {
    return apiRequest(`umkm/${encodeURIComponent(umkmId)}/products`, {
      method: 'POST',
      body: payload,
    });
  },

  async update(umkmId, productId, payload) {
    return apiRequest(`umkm/${encodeURIComponent(umkmId)}/products/${encodeURIComponent(productId)}`, {
      method: 'PUT',
      body: payload,
    });
  },

  async remove(umkmId, productId) {
    return apiRequest(`umkm/${encodeURIComponent(umkmId)}/products/${encodeURIComponent(productId)}`, {
      method: 'DELETE',
    });
  },
};
