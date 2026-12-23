/**
 * Manajemen sesi pengguna di memori tab saat ini (tanpa localStorage/sessionStorage).
 */
import { apiRequest } from './api.js';

let currentUser = undefined; // undefined = belum dicek, null = tamu

export async function fetchSession({ force = false } = {}) {
  if (!force && currentUser !== undefined) {
    return currentUser;
  }
  try {
    const data = await apiRequest('auth/me');
    currentUser = data?.user || null;
  } catch {
    currentUser = null;
  }
  return currentUser;
}

export function setSessionUser(user) {
  currentUser = user || null;
}

export function getCachedUser() {
  return currentUser === undefined ? null : currentUser;
}
