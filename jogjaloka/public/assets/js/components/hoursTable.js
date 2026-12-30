/**
 * Komponen tabel jam operasional 7 hari (menyorot hari ini berdasarkan WIB).
 */
import { el } from '../core/dom.js';
import { DAY_NAMES, formatTimeDot, getOpenStatus } from '../utils/format.js';

export function createHoursTable(hours = []) {
  if (!Array.isArray(hours) || hours.length === 0) {
    return el('div', { className: 'state-box' }, [
      el('p', { className: 'state-box__text', text: 'Jam operasional belum dikonfirmasi oleh pengelola usaha.' }),
    ]);
  }

  const status = getOpenStatus(hours);
  const byDay = new Map((hours || []).map((h) => [Number(h.day_of_week), h]));

  const tbody = el('tbody');
  for (let d = 1; d <= 7; d += 1) {
    const row = byDay.get(d);
    const isToday = d === status.dayOfWeek;
    const hoursText = !row || row.is_closed
      ? 'Tutup'
      : `${formatTimeDot(row.open_time)}–${formatTimeDot(row.close_time)} WIB`;

    const tr = el('tr', { className: isToday ? 'hours-table__today' : '' }, [
      el('th', { scope: 'row' }, [
        DAY_NAMES[d],
        isToday ? el('span', { className: 'hours-table__tag', text: ' (Hari ini)' }) : null,
      ]),
      el('td', { className: 'num-tabular', text: hoursText }),
    ]);
    tbody.appendChild(tr);
  }

  return el('table', { className: 'hours-table', 'aria-label': 'Jam operasional mingguan' }, [
    el('thead', {}, [
      el('tr', {}, [
        el('th', { scope: 'col', text: 'Hari' }),
        el('th', { scope: 'col', text: 'Jam Buka' }),
      ]),
    ]),
    tbody,
  ]);
}
