/**
 * Helper validasi sisi klien (dipakai ulang di Tahap 5–6).
 */
export function isRequired(value) {
  return String(value ?? '').trim().length > 0;
}

export function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value ?? '').trim());
}

export function isMinLength(value, min) {
  return String(value ?? '').trim().length >= min;
}

export function isValidCoord(lat, lng) {
  const la = Number(lat);
  const ln = Number(lng);
  return Number.isFinite(la) && Number.isFinite(ln) && la >= -90 && la <= 90 && ln >= -180 && ln <= 180;
}

export function isValidOptionalUrl(value) {
  const s = String(value ?? '').trim();
  if (!s) return true;
  try {
    const u = new URL(s);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidPrice(value) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0;
}
