/**
 * Utilitas pemformatan rupiah, jarak, jam operasional WIB, dan tautan eksternal aman.
 */
import { BASE_PATH } from '../config.js';
import { t } from '../core/i18n.js';

export function getDayName(dayOfWeek) {
  return t(`day.${Number(dayOfWeek)}`);
}

export const DAY_NAMES = Object.freeze({
  1: 'Senin',
  2: 'Selasa',
  3: 'Rabu',
  4: 'Kamis',
  5: 'Jumat',
  6: 'Sabtu',
  7: 'Minggu',
});

export function formatRupiah(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return 'Rp0';
  return 'Rp' + Math.round(num).toLocaleString('id-ID');
}

export function formatDistance(km) {
  const num = Number(km);
  if (!Number.isFinite(num)) return '';
  if (num < 1) {
    return `${Math.round(num * 1000)} m`;
  }
  return `${num.toFixed(1).replace('.', ',')} km`;
}

export function resolveAssetUrl(path) {
  if (!path) return `${BASE_PATH}/assets/img/placeholder-umkm.svg`;
  if (/^https?:\/\//i.test(path)) return path;
  const cleaned = String(path).replace(/^\.?\//, '');
  return `${BASE_PATH}/${cleaned}`;
}

export function buildRouteUrl(latitude, longitude) {
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return '#';
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${lat},${lng}`)}`;
}

export function buildPhoneHref(phone) {
  if (!phone) return null;
  const clean = String(phone).replace(/[^\d+]/g, '');
  return clean ? `tel:${clean}` : null;
}

/**
 * Mengembalikan hari (1=Senin..7=Minggu) dan total menit saat ini di zona waktu WIB (Asia/Jakarta).
 */
export function getNowWib() {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const weekdayMap = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
  const hour = Number(map.hour === '24' ? 0 : map.hour);
  const minute = Number(map.minute);

  return {
    dayOfWeek: weekdayMap[map.weekday] || 1,
    minutes: hour * 60 + minute,
    timeLabel: `${String(hour).padStart(2, '0')}.${String(minute).padStart(2, '0')}`,
  };
}

function parseTimeToMinutes(timeStr) {
  if (!timeStr) return null;
  const [h, m] = String(timeStr).split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
}

export function formatTimeDot(timeStr) {
  if (!timeStr) return '—';
  const [h, m] = String(timeStr).split(':');
  if (!h || !m) return String(timeStr);
  return `${h.padStart(2, '0')}.${m.padStart(2, '0')}`;
}

/**
 * Mengevaluasi status buka/tutup berdasarkan waktu setempat WIB.
 */
export function getOpenStatus(hours = []) {
  if (!Array.isArray(hours) || hours.length === 0) {
    return { isOpen: false, label: t('detail.hoursUnavailable'), todayRange: null, dayOfWeek: getNowWib().dayOfWeek };
  }

  const now = getNowWib();
  const today = hours.find((h) => Number(h.day_of_week) === now.dayOfWeek);

  if (!today || today.is_closed) {
    return { isOpen: false, label: t('card.closedToday'), todayRange: 'Tutup', dayOfWeek: now.dayOfWeek };
  }

  const openMin = parseTimeToMinutes(today.open_time);
  const closeMin = parseTimeToMinutes(today.close_time);
  const range = `${formatTimeDot(today.open_time)}–${formatTimeDot(today.close_time)} WIB`;

  if (openMin === null || closeMin === null) {
    return { isOpen: false, label: t('detail.hoursIncomplete'), todayRange: range, dayOfWeek: now.dayOfWeek };
  }

  const isOpen = now.minutes >= openMin && now.minutes < closeMin;
  return {
    isOpen,
    label: isOpen ? t('detail.openNow') : t('detail.closedNow'),
    todayRange: range,
    dayOfWeek: now.dayOfWeek,
  };
}

/**
 * Memvalidasi URL eksternal video (hanya http/https agar aman dari skema javascript:).
 */
export function sanitizeHttpUrl(raw) {
  if (!raw) return null;
  try {
    const u = new URL(String(raw));
    if (u.protocol === 'http:' || u.protocol === 'https:') return u.href;
  } catch {
    return null;
  }
  return null;
}
