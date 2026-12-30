/**
 * Komponen Peta Interaktif JogjaLoka berbasis Leaflet lokal + OpenStreetMap.
 * Mendukung:
 * - Tile layer OSM nyata (pusat Yogyakarta, zoom 14, maxZoom 19, atribusi wajib)
 * - Ikon marker kustom lokal sesuai palet JogjaLoka
 * - Popup aman (DOM + textContent): nama, kategori, tombol "Lihat detail"
 * - Sinkronisasi marker <-> kartu daftar
 * - Marker lokasi pengguna ("Dekat saya")
 * - Deteksi offline / gagal memuat tile dengan pesan ramah
 * - Mode pin geser (draggable) untuk form pelaku UMKM (Tahap 5)
 */
import { BASE_PATH, CONFIG } from '../config.js';
import { el, clearElement } from '../core/dom.js';
import { t, translateCategory } from '../core/i18n.js';
import { formatDistance, buildRouteUrl } from '../utils/format.js';

function createIcons(L) {
  return {
    default: L.icon({
      iconUrl: `${BASE_PATH}/assets/img/marker-umkm.svg`,
      iconSize: [34, 44],
      iconAnchor: [17, 42],
      popupAnchor: [0, -38],
    }),
    active: L.icon({
      iconUrl: `${BASE_PATH}/assets/img/marker-umkm-active.svg`,
      iconSize: [40, 50],
      iconAnchor: [20, 48],
      popupAnchor: [0, -44],
    }),
    user: L.icon({
      iconUrl: `${BASE_PATH}/assets/img/marker-user.svg`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
      popupAnchor: [0, -14],
    }),
  };
}

function buildPopupNode(umkm, detailHref) {
  const wrap = el('div', { className: 'jl-popup' });
  wrap.appendChild(el('h3', { className: 'jl-popup__title', text: umkm.name }));
  const statusLabel = umkm.status === 'verified' ? `✓ ${t('card.verified')}` : t('card.pending');
  const sub = [translateCategory(umkm.category_name, umkm.category_slug), statusLabel].filter(Boolean).join(' · ');
  if (sub) {
    wrap.appendChild(el('p', { className: 'jl-popup__meta', text: sub }));
  }
  if (Number.isFinite(umkm.distance_km)) {
    wrap.appendChild(el('p', {
      className: 'jl-popup__meta jl-popup__dist',
      text: t('card.distance', { dist: formatDistance(umkm.distance_km) }),
    }));
  }
  const routeUrl = buildRouteUrl(umkm.latitude, umkm.longitude);
  const actions = el('div', { className: 'jl-popup__actions' }, [
    el('a', {
      className: 'btn btn--indigo btn--sm jl-popup__btn',
      href: detailHref,
      text: t('card.detail'),
    }),
    el('a', {
      className: 'btn btn--secondary btn--sm jl-popup__btn',
      href: routeUrl,
      target: '_blank',
      rel: 'noopener noreferrer',
      'aria-label': `${t('card.route')}: ${umkm.name}`,
      text: t('card.route'),
    }),
  ]);
  wrap.appendChild(actions);
  return wrap;
}

export function createMapView(container, options = {}) {
  const {
    center = CONFIG.defaultMapCenter,
    zoom = CONFIG.defaultMapZoom,
    maxZoom = CONFIG.maxMapZoom,
    ariaLabel = 'Peta interaktif UMKM kawasan Prawirotaman, Yogyakarta',
    onSelect = null,
    statusContainer = null,
  } = options;

  if (!container) return null;

  container.setAttribute('role', 'region');
  container.setAttribute('aria-label', ariaLabel);
  clearElement(container);

  // Banner offline / gagal muat tile
  const offlineTitle = el('strong', { text: t('explorer.mapOfflineTitle') });
  const offlineBody = el('span', { text: t('explorer.mapOfflineBody') });
  const offlineBanner = el('div', {
    className: 'map-offline-banner',
    role: 'status',
    'aria-live': 'polite',
    hidden: true,
  }, [offlineTitle, offlineBody]);

  window.addEventListener('jogjaloka:langchange', () => {
    offlineTitle.textContent = t('explorer.mapOfflineTitle');
    offlineBody.textContent = t('explorer.mapOfflineBody');
  });

  const targetParent = statusContainer || container.parentElement;
  if (targetParent) {
    const existing = targetParent.querySelector('.map-offline-banner');
    if (existing) existing.remove();
    if (statusContainer) {
      statusContainer.appendChild(offlineBanner);
    } else {
      container.insertAdjacentElement('beforebegin', offlineBanner);
    }
  }

  if (typeof window.L === 'undefined') {
    container.appendChild(el('div', { className: 'map-figure__placeholder' }, [
      el('p', { className: 'eyebrow eyebrow--indigo', text: 'Peta Tidak Tersedia' }),
      el('h3', { text: 'Peta membutuhkan koneksi internet' }),
      el('p', {
        className: 'text-small text-muted',
        text: 'Komponen peta lokal gagal dimuat. Seluruh daftar UMKM tetap dapat diakses melalui daftar teks.',
      }),
    ]));
    return null;
  }

  const L = window.L;
  const icons = createIcons(L);

  const map = L.map(container, {
    center,
    zoom,
    maxZoom,
    scrollWheelZoom: options.scrollWheelZoom ?? false,
  });

  // Layer peta ringan & bersih (Esri World Topo Map) tanpa API key
  const tileLayer = L.tileLayer(CONFIG.tileUrl, {
    maxZoom,
    maxNativeZoom: CONFIG.tileMaxNativeZoom || 18,
    attribution: CONFIG.tileAttribution,
  });

  let tileErrorCount = 0;
  let tileLoadedCount = 0;

  const updateOfflineState = () => {
    const offline = navigator.onLine === false || (tileErrorCount > 0 && tileLoadedCount === 0);
    offlineBanner.hidden = !offline;
  };

  tileLayer.on('tileload', () => {
    tileLoadedCount += 1;
    tileErrorCount = 0;
    offlineBanner.hidden = true;
  });

  tileLayer.on('tileerror', () => {
    tileErrorCount += 1;
    updateOfflineState();
  });

  window.addEventListener('offline', updateOfflineState);
  window.addEventListener('online', () => {
    tileErrorCount = 0;
    updateOfflineState();
    tileLayer.redraw();
  });

  tileLayer.addTo(map);
  updateOfflineState();

  // Pastikan dimensi container dihitung ulang setelah layout selesai & saat ukuran layar berubah
  window.setTimeout(() => map.invalidateSize(), 120);
  let resizeRaf = null;
  const scheduleInvalidate = () => {
    if (resizeRaf !== null) return;
    resizeRaf = window.requestAnimationFrame(() => {
      map.invalidateSize({ animate: false });
      resizeRaf = null;
    });
  };
  if (typeof window.ResizeObserver === 'function') {
    const ro = new window.ResizeObserver(scheduleInvalidate);
    ro.observe(container);
  } else {
    window.addEventListener('resize', scheduleInvalidate, { passive: true });
  }

  const markersLayer = L.layerGroup().addTo(map);
  const markerMap = new Map();
  let activeId = null;
  let userMarker = null;
  let userCircle = null;
  let draggablePin = null;

  function setMarkers(items = [], { fitBounds = true, detailUrlFn = (u) => `${BASE_PATH}/umkm.html?id=${encodeURIComponent(u.id)}` } = {}) {
    markersLayer.clearLayers();
    markerMap.clear();
    activeId = null;

    const bounds = [];
    for (const umkm of items) {
      const lat = Number(umkm.latitude);
      const lng = Number(umkm.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

      const marker = L.marker([lat, lng], {
        icon: icons.default,
        title: umkm.name,
        alt: `${umkm.name} (${umkm.category_name || 'UMKM'})`,
        keyboard: true,
      });

      marker.bindPopup(buildPopupNode(umkm, detailUrlFn(umkm)), {
        maxWidth: 260,
        className: 'jl-leaflet-popup',
      });

      marker.on('click', () => {
        highlight(umkm.id, { openPopup: false, pan: false });
        if (typeof onSelect === 'function') {
          onSelect(umkm.id);
        }
      });

      marker.addTo(markersLayer);
      markerMap.set(Number(umkm.id), { marker, umkm });
      bounds.push([lat, lng]);
    }

    if (fitBounds && bounds.length > 0) {
      if (userMarker) {
        const up = userMarker.getLatLng();
        bounds.push([up.lat, up.lng]);
      }
      if (bounds.length === 1) {
        map.setView(bounds[0], Math.max(zoom, 15));
      } else {
        map.fitBounds(bounds, { padding: [36, 36], maxZoom: 16 });
      }
    } else if (fitBounds && bounds.length === 0) {
      map.setView(center, zoom);
    }
  }

  function highlight(id, { openPopup = true, pan = true } = {}) {
    const numId = Number(id);
    if (activeId !== null && markerMap.has(activeId)) {
      const prev = markerMap.get(activeId);
      prev.marker.setIcon(icons.default);
      prev.marker.setZIndexOffset(0);
    }

    activeId = numId;
    const entry = markerMap.get(numId);
    if (!entry) return;

    entry.marker.setIcon(icons.active);
    entry.marker.setZIndexOffset(600);
    if (pan) {
      map.panTo(entry.marker.getLatLng(), { animate: true });
    }
    if (openPopup) {
      entry.marker.openPopup();
    }
  }

  function setUserLocation(lat, lng, accuracyMeters = null) {
    const latLng = [Number(lat), Number(lng)];
    if (!userMarker) {
      userMarker = L.marker(latLng, {
        icon: icons.user,
        title: 'Lokasi Anda saat ini',
        alt: 'Penanda posisi pengguna',
        zIndexOffset: 500,
      }).addTo(map);
      userMarker.bindPopup(el('div', { className: 'jl-popup' }, [
        el('p', { className: 'jl-popup__cat', text: 'Posisi Anda' }),
        el('p', { className: 'jl-popup__meta', text: 'Titik acuan perhitungan jarak terdekat.' }),
      ]));
    } else {
      userMarker.setLatLng(latLng);
    }

    if (userCircle) {
      map.removeLayer(userCircle);
      userCircle = null;
    }
    if (Number.isFinite(accuracyMeters) && accuracyMeters > 0) {
      userCircle = L.circle(latLng, {
        radius: Math.min(accuracyMeters, 800),
        color: '#2F6B4F',
        weight: 1,
        fillColor: '#2F6B4F',
        fillOpacity: 0.1,
      }).addTo(map);
    }
  }

  function clearUserLocation() {
    if (userMarker) {
      map.removeLayer(userMarker);
      userMarker = null;
    }
    if (userCircle) {
      map.removeLayer(userCircle);
      userCircle = null;
    }
  }

  /**
   * Mode pin geser untuk formulir tambah/ubah lokasi UMKM (Tahap 5).
   */
  function setDraggablePin(lat, lng, onMove) {
    const pos = [Number(lat), Number(lng)];
    if (!draggablePin) {
      draggablePin = L.marker(pos, {
        icon: icons.active,
        draggable: true,
        autoPan: true,
        title: 'Geser pin untuk memilih titik lokasi usaha',
      }).addTo(map);

      draggablePin.on('dragend', () => {
        const next = draggablePin.getLatLng();
        if (typeof onMove === 'function') {
          onMove(next.lat, next.lng);
        }
      });

      map.on('click', (event) => {
        draggablePin.setLatLng(event.latlng);
        if (typeof onMove === 'function') {
          onMove(event.latlng.lat, event.latlng.lng);
        }
      });
    } else {
      draggablePin.setLatLng(pos);
    }
    map.setView(pos, Math.max(zoom, 15));
  }

  function focusCenter(lat, lng, targetZoom = 15) {
    map.setView([Number(lat), Number(lng)], targetZoom, { animate: true });
  }

  return {
    map,
    setMarkers,
    highlight,
    setUserLocation,
    clearUserLocation,
    setDraggablePin,
    focusCenter,
    invalidateSize: () => map.invalidateSize(),
  };
}
