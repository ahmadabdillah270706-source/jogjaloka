/**
 * Komponen kartu UMKM modern — pill kategori melayang di foto, tombol panah bulat,
 * sinkron dengan marker peta dan ramah keyboard.
 */
import { BASE_PATH } from '../config.js';
import { el } from '../core/dom.js';
import { t, translateCategory } from '../core/i18n.js';
import {
  formatDistance,
  formatRupiah,
  getOpenStatus,
  resolveAssetUrl,
} from '../utils/format.js';

function createCheckIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '12');
  svg.setAttribute('height', '12');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2.6');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', 'M5 13l4 4L19 7');
  svg.appendChild(path);
  return svg;
}

function createArrowIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '18');
  svg.setAttribute('height', '18');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', 'M5 12h14M13 6l6 6-6 6');
  svg.appendChild(path);
  return svg;
}

export function createUmkmCard(umkm, { onHighlight } = {}) {
  const detailUrl = `${BASE_PATH}/umkm.html?id=${encodeURIComponent(umkm.id)}`;
  const status = getOpenStatus(umkm.operating_hours);

  const areaParts = [];
  if (umkm.area_name) areaParts.push(umkm.area_name);
  if (Number.isFinite(umkm.distance_km)) {
    areaParts.push(formatDistance(umkm.distance_km));
  }
  if (status.todayRange && status.todayRange !== 'Tutup') {
    areaParts.push(status.isOpen ? t('card.open') : t('card.closed'));
  } else if (status.todayRange === 'Tutup') {
    areaParts.push(t('card.closedToday'));
  }

  const priceText = Number.isFinite(Number(umkm.min_price)) && Number(umkm.min_price) > 0
    ? t('card.fromPrice', { price: formatRupiah(umkm.min_price) })
    : t('card.seeProducts');

  const card = el('article', {
    className: 'umkm-card',
    id: `umkm-card-${umkm.id}`,
    dataset: { umkmId: String(umkm.id) },
    tabIndex: '-1',
  });

  const isVerified = umkm.status === 'verified';
  const statusPill = isVerified
    ? el('span', { className: 'umkm-card__pill umkm-card__pill--verified' }, [
      createCheckIcon(),
      t('card.verified'),
    ])
    : el('span', { className: 'umkm-card__pill umkm-card__pill--pending', text: t('card.pending') });

  const media = el('div', { className: 'umkm-card__media' }, [
    el('img', {
      className: 'umkm-card__img',
      src: resolveAssetUrl(umkm.cover_photo),
      alt: umkm.cover_alt || umkm.name,
      width: 640,
      height: 480,
      loading: 'lazy',
    }),
    el('div', { className: 'umkm-card__media-badges' }, [
      el('span', { className: 'umkm-card__pill', text: translateCategory(umkm.category_name, umkm.category_slug) || 'UMKM' }),
      statusPill,
    ]),
  ]);

  const locateBtn = el('button', {
    type: 'button',
    className: 'umkm-card__locate-btn',
    text: t('card.locate'),
    'aria-label': `${t('card.locate')}: ${umkm.name}`,
    onClick: () => {
      if (typeof onHighlight === 'function') onHighlight(umkm.id);
    },
  });

  const arrowLink = el('a', {
    className: 'umkm-card__arrow-btn',
    href: detailUrl,
    'aria-label': `${t('card.detail')}: ${umkm.name}`,
  }, [createArrowIcon()]);

  const body = el('div', { className: 'umkm-card__body' }, [
    el('h3', { className: 'umkm-card__title' }, [
      el('a', { href: detailUrl, text: umkm.name }),
    ]),
    el('p', { className: 'umkm-card__area num-tabular', text: areaParts.join(' · ') }),
    el('p', { className: 'umkm-card__desc', text: umkm.description }),
    el('div', { className: 'umkm-card__footer' }, [
      el('div', { className: 'umkm-card__footer-left' }, [
        el('span', { className: 'umkm-card__price num-tabular', text: priceText }),
        locateBtn,
      ]),
      arrowLink,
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
