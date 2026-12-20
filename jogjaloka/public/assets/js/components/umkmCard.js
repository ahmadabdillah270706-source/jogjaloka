/**
 * Komponen kartu UMKM editorial — sinkron dengan marker peta dan ramah keyboard.
 */
import { BASE_PATH } from '../config.js';
import { el } from '../core/dom.js';
import {
  formatDistance,
  formatRupiah,
  getOpenStatus,
  resolveAssetUrl,
} from '../utils/format.js';

function createCheckIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '13');
  svg.setAttribute('height', '13');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2.5');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', 'M5 13l4 4L19 7');
  svg.appendChild(path);
  return svg;
}

export function createUmkmCard(umkm, { onHighlight } = {}) {
  const detailUrl = `${BASE_PATH}/umkm.html?id=${encodeURIComponent(umkm.id)}`;
  const status = getOpenStatus(umkm.operating_hours);

  const areaParts = [];
  if (umkm.area_name) areaParts.push(`Kawasan ${umkm.area_name}`);
  if (status.todayRange && status.todayRange !== 'Tutup') {
    areaParts.push(`${status.isOpen ? 'Buka' : 'Tutup'} · ${status.todayRange}`);
  } else if (status.todayRange === 'Tutup') {
    areaParts.push('Tutup hari ini');
  }

  const priceText = Number.isFinite(Number(umkm.min_price)) && Number(umkm.min_price) > 0
    ? `Mulai ${formatRupiah(umkm.min_price)}`
    : 'Lihat daftar produk';

  const card = el('article', {
    className: 'umkm-card',
    id: `umkm-card-${umkm.id}`,
    dataset: { umkmId: String(umkm.id) },
    tabIndex: '-1',
  });

  const media = el('div', { className: 'umkm-card__media' }, [
    el('img', {
      className: 'umkm-card__img',
      src: resolveAssetUrl(umkm.cover_photo),
      alt: umkm.cover_alt || `Ilustrasi ${umkm.name}`,
      width: 640,
      height: 480,
      loading: 'lazy',
    }),
  ]);

  const badges = [
    el('span', { className: 'badge badge--category', text: umkm.category_name || 'UMKM' }),
  ];

  if (Number.isFinite(umkm.distance_km)) {
    badges.push(el('span', {
      className: 'badge badge--neutral num-tabular',
      text: formatDistance(umkm.distance_km),
    }));
  }

  const verifiedBadge = el('span', { className: 'badge badge--verified' }, [
    createCheckIcon(),
    'Terverifikasi',
  ]);

  const locateBtn = el('button', {
    type: 'button',
    className: 'btn btn--ghost btn--sm',
    text: 'Sorot di peta',
    'aria-label': `Sorot lokasi ${umkm.name} di peta`,
    onClick: () => {
      if (typeof onHighlight === 'function') onHighlight(umkm.id);
    },
  });

  const body = el('div', { className: 'umkm-card__body' }, [
    el('div', { className: 'umkm-card__meta-top' }, [
      el('div', { style: 'display:flex;flex-wrap:wrap;gap:0.4rem;align-items:center;' }, badges),
      verifiedBadge,
    ]),
    el('h3', { className: 'umkm-card__title' }, [
      el('a', { href: detailUrl, text: umkm.name }),
    ]),
    el('p', { className: 'umkm-card__area', text: areaParts.join(' · ') }),
    el('p', { className: 'umkm-card__desc', text: umkm.description }),
    el('div', { className: 'umkm-card__footer' }, [
      el('span', { className: 'text-small text-muted num-tabular', text: priceText }),
      el('div', { style: 'display:flex;flex-wrap:wrap;gap:0.4rem;align-items:center;' }, [
        locateBtn,
        el('a', { className: 'btn btn--secondary btn--sm', href: detailUrl, text: 'Lihat detail' }),
      ]),
    ]),
  ]);

  card.appendChild(media);
  card.appendChild(body);

  // Klik area kartu (bukan tombol/tautan) ikut menyorot marker peta
  card.addEventListener('click', (event) => {
    if (event.target.closest('a, button')) return;
    if (typeof onHighlight === 'function') onHighlight(umkm.id);
  });

  return card;
}
