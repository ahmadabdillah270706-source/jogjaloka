/**
 * Layanan khusus Admin Dinas Perindagkop UKM.
 */
import { apiRequest } from '../core/api.js';

export const adminService = {
  async listUmkm(params = {}) {
    const query = new URLSearchParams();
    if (params.status) query.set('status', params.status);
    if (params.category) query.set('category', params.category);
    if (params.q) query.set('q', params.q);
    const qs = query.toString();
    return apiRequest(qs ? `admin/umkm?${qs}` : 'admin/umkm');
  },

  async getUmkm(id) {
    return apiRequest(`admin/umkm/${encodeURIComponent(id)}`);
  },

  async verify(id, { decision, note }) {
    return apiRequest(`admin/umkm/${encodeURIComponent(id)}/verify`, {
      method: 'PATCH',
      body: { decision, note },
    });
  },

  async createCategory(name) {
    return apiRequest('admin/categories', { method: 'POST', body: { name } });
  },

  async createArea(payload) {
    return apiRequest('admin/areas', { method: 'POST', body: payload });
  },
};
