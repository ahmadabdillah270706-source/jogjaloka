/**
 * Penjaga halaman dashboard di sisi klien (pelengkap validasi peran wajib di server).
 */
import { BASE_PATH } from '../config.js';
import { fetchSession } from './session.js';

export async function requireRole(allowedRoles = []) {
  const user = await fetchSession({ force: true });
  if (!user) {
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.replace(`${BASE_PATH}/masuk.html?next=${next}`);
    return null;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const target = user.role === 'admin_dinas'
      ? `${BASE_PATH}/dashboard/admin.html`
      : `${BASE_PATH}/dashboard/umkm.html`;
    window.location.replace(target);
    return null;
  }

  return user;
}
