/**
 * Modul Halaman Detail UMKM — F-03 (profil, galeri, jam WIB, produk/harga, kontak)
 * dan F-04 (mini-peta Leaflet + tombol Rute Google Maps tanpa API key).
 */
import { clearElement, el, initSiteChrome, qs } from '../core/dom.js';
import { t, translateCategory } from '../core/i18n.js';
import { umkmService } from '../services/umkm.js';
import { createMapView } from '../components/mapView.js';
import { createHoursTable } from '../components/hoursTable.js';
import { createProductList } from '../components/productList.js';
import {
  buildPhoneHref,
  buildRouteUrl,
  getOpenStatus,
  resolveAssetUrl,
  sanitizeHttpUrl,
} from '../utils/format.js';

initSiteChrome();

const root = qs('#detail-root');

function renderState(title, message, isError = false) {
  if (!root) return;
  clearElement(root);
  root.appendChild(el('div', {
    className: isError ? 'state-box state-box--error' : 'state-box state-box--center',
    role: isError ? 'alert' : 'status',
  }, [
    el('p', { className: 'eyebrow eyebrow--accent', text: 'Detail UMKM' }),
    el('h1', { style: 'font-size:var(--text-2xl);', text: title }),
    el('p', { className: 'state-box__text', text: message }),
    el('a', { className: 'btn btn--primary', href: './index.html', text: 'Kembali ke Beranda' }),
  ]));
}

function buildGallery(umkm) {
  const hasRealPhotos = Array.isArray(umkm.photos) && umkm.photos.length > 0;
  const photos = hasRealPhotos
    ? umkm.photos
    : [{ file_path: umkm.cover_photo, alt_text: umkm.cover_alt || `Ilustrasi kategori — foto usaha belum tersedia untuk ${umkm.name}` }];

  const mainImg = el('img', {
    src: resolveAssetUrl(photos[0].file_path),
    alt: photos[0].alt_text || umkm.name,
    width: 800,
    height: 500,
  });

  const gallery = el('div', { className: 'gallery' }, [
    el('div', { className: 'gallery__main' }, [mainImg]),
  ]);

  if (!hasRealPhotos) {
    gallery.appendChild(el('p', {
      className: 'text-small text-muted',
      style: 'margin-top:var(--space-2);',
      text: t('detail.neutralCaption'),
    }));
  }

  if (photos.length > 1) {
    const thumbs = el('div', { className: 'gallery__thumbs', role: 'group', 'aria-label': 'Pilih foto galeri' });
    photos.forEach((photo, idx) => {
      const btn = el('button', {
        type: 'button',
        className: 'gallery__thumb',
        'aria-pressed': String(idx === 0),
        'aria-label': `Tampilkan foto ${idx + 1}: ${photo.alt_text || umkm.name}`,
      }, [
        el('img', {
          src: resolveAssetUrl(photo.file_path),
          alt: '',
          width: 92,
          height: 68,
          loading: 'lazy',
        }),
      ]);

      btn.addEventListener('click', () => {
        mainImg.src = resolveAssetUrl(photo.file_path);
        mainImg.alt = photo.alt_text || umkm.name;
        thumbs.querySelectorAll('.gallery__thumb').forEach((t) => t.setAttribute('aria-pressed', 'false'));
        btn.setAttribute('aria-pressed', 'true');
      });

      thumbs.appendChild(btn);
    });
    gallery.appendChild(thumbs);
  }

  return gallery;
}

function renderDetail(umkm) {
  if (!root) return;
  document.title = `${umkm.name} — JogjaLoka`;
  clearElement(root);

  const openStatus = getOpenStatus(umkm.operating_hours);
  const routeUrl = buildRouteUrl(umkm.latitude, umkm.longitude);
  const phoneHref = buildPhoneHref(umkm.phone);
  const safeVideoUrl = sanitizeHttpUrl(umkm.video_url);

  // Breadcrumb
  const breadcrumb = el('nav', { className: 'breadcrumb', 'aria-label': 'Breadcrumb' }, [
    el('a', { href: './index.html', text: t('nav.home') }),
    el('span', { 'aria-hidden': 'true', text: '/' }),
    umkm.area_slug
      ? el('a', { href: `./index.html?area=${encodeURIComponent(umkm.area_slug)}`, text: umkm.area_name })
      : el('span', { text: 'Prawirotaman' }),
    el('span', { 'aria-hidden': 'true', text: '/' }),
    el('span', { 'aria-current': 'page', text: umkm.name }),
  ]);

  // Header detail
  const isVerified = umkm.status === 'verified';
  const header = el('header', { className: 'detail-header' }, [
    el('div', { className: 'detail-header__badges' }, [
      el('span', { className: 'badge badge--category', text: translateCategory(umkm.category_name, umkm.category_slug) || 'UMKM' }),
      el('span', {
        className: isVerified ? 'badge badge--verified' : 'badge badge--pending',
        text: isVerified ? `✓ ${t('card.verified')}` : t('card.pending'),
      }),
      el('span', {
        className: openStatus.todayRange
          ? (openStatus.isOpen ? 'badge badge--success' : 'badge badge--warning')
          : 'badge badge--neutral',
        text: openStatus.label,
      }),
    ]),
    el('h1', { className: 'detail-title', text: umkm.name }),
    el('p', { className: 'lead', text: umkm.address }),
    el('div', { className: 'detail-actions' }, [
      el('a', {
        className: 'btn btn--primary',
        href: routeUrl,
        target: '_blank',
        rel: 'noopener noreferrer',
        text: t('detail.routeBtn'),
      }),
      phoneHref
        ? el('a', { className: 'btn btn--secondary', href: phoneHref, text: t('detail.callBtn', { phone: umkm.phone }) })
        : null,
      el('a', { className: 'btn btn--ghost', href: './index.html', text: t('common.backMap') }),
    ]),
  ]);

  // Kolom utama: galeri, deskripsi, produk
  const mainCol = el('div', { className: 'detail-main' }, [
    el('section', { className: 'detail-section', 'aria-labelledby': 'judul-galeri' }, [
      el('h2', { id: 'judul-galeri', className: 'detail-section__title', text: t('detail.galleryHeading') }),
      buildGallery(umkm),
      el('p', {
        style: 'margin-top:var(--space-4);line-height:1.72;',
        text: umkm.description,
      }),
      !isVerified
        ? el('p', {
          className: 'text-small text-muted',
          style: 'margin-top:var(--space-3);padding:0.75rem 1rem;border-left:3px solid var(--color-warning);background:var(--color-bg-alt);border-radius:var(--radius-sm);',
          text: t('detail.pendingBanner'),
        })
        : null,
      safeVideoUrl
        ? el('p', { style: 'margin-top:var(--space-3);' }, [
          el('a', {
            href: safeVideoUrl,
            target: '_blank',
            rel: 'noopener noreferrer',
            className: 'btn btn--outline-primary btn--sm',
            text: t('detail.videoLink'),
          }),
        ])
        : null,
    ]),
    el('section', { className: 'detail-section', 'aria-labelledby': 'judul-produk' }, [
      el('h2', { id: 'judul-produk', className: 'detail-section__title', text: t('detail.productsHeading') }),
      createProductList(umkm.products),
    ]),
  ]);

  // Kolom samping: jam buka, kontak, mini-peta
  const miniMapStatus = el('div', { id: 'detail-map-status' });
  const miniMapBox = el('div', { className: 'map-figure__canvas map-figure__canvas--mini' });

  const contactItems = [
    el('div', {}, [
      el('dt', { text: t('detail.addrLabel') }),
      el('dd', { text: umkm.address }),
    ]),
  ];
  if (umkm.area_name) {
    contactItems.push(el('div', {}, [
      el('dt', { text: t('detail.areaLabel') }),
      el('dd', { text: umkm.area_name }),
    ]));
  }
  if (umkm.phone) {
    contactItems.push(el('div', {}, [
      el('dt', { text: t('detail.phoneLabel') }),
      el('dd', {}, [
        phoneHref
          ? el('a', { href: phoneHref, text: umkm.phone })
          : el('span', { text: umkm.phone }),
      ]),
    ]));
  }
  contactItems.push(el('div', {}, [
    el('dt', { text: t('detail.coordLabel') }),
    el('dd', {
      className: 'num-tabular',
      text: `${Number(umkm.latitude).toFixed(6)}, ${Number(umkm.longitude).toFixed(6)}`,
    }),
  ]));

  const asideCol = el('aside', { className: 'detail-aside', 'aria-label': t('detail.contactHeading') }, [
    el('section', { className: 'detail-section', 'aria-labelledby': 'judul-jam' }, [
      el('h2', { id: 'judul-jam', className: 'detail-section__title', text: `${t('detail.hoursHeading')} (WIB)` }),
      createHoursTable(umkm.operating_hours),
    ]),
    el('section', { className: 'detail-section', 'aria-labelledby': 'judul-kontak' }, [
      el('h2', { id: 'judul-kontak', className: 'detail-section__title', text: t('detail.contactHeading') }),
      el('dl', { className: 'contact-list' }, contactItems),
    ]),
    el('figure', { className: 'map-figure', 'aria-labelledby': 'caption-mini-peta' }, [
      miniMapStatus,
      miniMapBox,
      el('figcaption', { className: 'map-figure__caption', id: 'caption-mini-peta' }, [
        el('span', { className: 'map-figure__fig-label', text: t('detail.mapFigLabel') }),
        el('a', {
          href: routeUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
          text: t('detail.routeBtn'),
        }),
      ]),
    ]),
  ]);

  root.appendChild(breadcrumb);
  root.appendChild(header);
  root.appendChild(el('div', { className: 'detail-grid' }, [mainCol, asideCol]));

  // Inisialisasi mini-peta Leaflet nyata
  const miniMap = createMapView(miniMapBox, {
    center: [Number(umkm.latitude), Number(umkm.longitude)],
    zoom: 16,
    ariaLabel: `Lokasi ${umkm.name} pada peta kawasan Prawirotaman`,
    statusContainer: miniMapStatus,
    scrollWheelZoom: false,
  });

  if (miniMap) {
    miniMap.setMarkers([umkm], { fitBounds: false });
    miniMap.focusCenter(umkm.latitude, umkm.longitude, 16);
  }
}

async function bootstrap() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  if (!id || !/^\d+$/.test(id)) {
    renderState(
      'UMKM tidak ditemukan',
      'Tautan detail yang Anda buka tidak menyertakan ID UMKM yang valid.'
    );
    return;
  }

  try {
    const umkm = await umkmService.getById(Number(id));
    if (!umkm) {
      renderState(
        'UMKM tidak tersedia',
        'Data UMKM yang Anda cari tidak ditemukan atau belum berstatus terverifikasi oleh Dinas Perindagkop UKM.'
      );
      return;
    }
    renderDetail(umkm);
    window.addEventListener('jogjaloka:langchange', () => renderDetail(umkm));
  } catch (err) {
    console.error(err);
    renderState(
      'Gagal memuat detail UMKM',
      err.message || 'Terjadi kendala saat mengambil data. Silakan coba kembali.',
      true
    );
  }
}

bootstrap();
