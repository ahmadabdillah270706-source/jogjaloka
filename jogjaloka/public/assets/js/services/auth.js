/**
 * Layanan autentikasi sesi PHP.
 */
import { apiRequest } from '../core/api.js';
import { setSessionUser } from '../core/session.js';

export const authService = {
  async register(payload) {
    const data = await apiRequest('auth/register', { method: 'POST', body: payload });
    setSessionUser(data?.user || null);
    return data?.user || null;
  },

  async login(payload) {
    const data = await apiRequest('auth/login', { method: 'POST', body: payload });
    setSessionUser(data?.user || null);
    return data?.user || null;
  },

  async logout() {
    await apiRequest('auth/logout', { method: 'POST' });
    setSessionUser(null);
  },

  async me() {
    const data = await apiRequest('auth/me');
    setSessionUser(data?.user || null);
    return data?.user || null;
  },
};
