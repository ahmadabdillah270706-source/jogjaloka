/**
 * Sumber data API PHP nyata — kontrak identik dengan jsonSource.js.
 */
import { apiRequest, ApiError } from '../core/api.js';

export const apiSource = {
  async getCategories() {
    return apiRequest('categories');
  },

  async getAreas() {
    return apiRequest('areas');
  },

  async listUmkm(params = {}) {
    const query = new URLSearchParams();
    if (params.q) query.set('q', params.q);
    if (params.category) query.set('category', params.category);
    if (params.area) query.set('area', params.area);
    if (Number.isFinite(Number(params.lat)) && params.lat !== null && params.lat !== undefined) {
      query.set('lat', String(params.lat));
    }
    if (Number.isFinite(Number(params.lng)) && params.lng !== null && params.lng !== undefined) {
      query.set('lng', String(params.lng));
    }
    if (Number.isFinite(Number(params.radius)) && Number(params.radius) > 0) {
      query.set('radius', String(params.radius));
    }

    const qs = query.toString();
    return apiRequest(qs ? `umkm?${qs}` : 'umkm');
  },

  async getUmkmById(id) {
    try {
      return await apiRequest(`umkm/${encodeURIComponent(id)}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        return null;
      }
      throw err;
    }
  },
};
