/**
 * Modul Beranda JogjaLoka — F-01 (pencarian & filter), F-02 (peta interaktif OSM),
 * sinkronisasi daftar <-> marker, serta Geolocation "Dekat saya" (Haversine).
 */
import { clearElement, el, initSiteChrome, qs } from '../core/dom.js';
import { umkmService } from '../services/umkm.js';
import { requestCurrentLocation } from '../services/geo.js';
import { createMapView } from '../components/mapView.js';
import { createUmkmCard } from '../components/umkmCard.js';
import { initFilterBar } from '../components/filterBar.js';
import { showToast } from '../components/toast.js';

initSiteChrome();

function initHomeNavHighlight() {
  const nav = qs('[data-site-nav]');
  const toggle = qs('[data-nav-toggle]');
  if (!nav) return;

  const links = Array.from(nav.querySelectorAll('.site-nav__link'));
  if (links.length === 0) return;

  const homeLink = links.find((a) => {
    const href = a.getAttribute('href') || '';
    return href === './index.html' || href === 'index.html' || href === '#';
  });

  const sectionEntries = links
    .map((link) => {
      const href = link.getAttribute('href') || '';
      if (!href.startsWith('#') || href.length < 2) return null;
      const section = qs(href);
      if (!section) return null;
      return { link, section, hash: href };
    })
    .filter(Boolean);

  function setActive(targetLink, isSection = false) {
    links.forEach((link) => {
      if (link === targetLink) {
        link.setAttribute('aria-current', isSection ? 'location' : 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function closeMobileNav() {
    if (nav.classList.contains('is-open')) {
      nav.classList.remove('is-open');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }
  }

  let clickLockUntil = 0;

  links.forEach((link) => {
    link.addEventListener('click', () => {
      const href = link.getAttribute('href') || '';
      const isSection = href.startsWith('#') && href.length > 1;
      setActive(link, isSection);
      clickLockUntil = Date.now() + 750;
      closeMobileNav();
    });
  });

  function syncByHash() {
    const hash = window.location.hash;
    const match = sectionEntries.find((e) => e.hash === hash);
    if (match) {
      setActive(match.link, true);
      return true;
    }
    if (homeLink) setActive(homeLink, false);
    return false;
  }

  function syncByScroll() {
    if (Date.now() < clickLockUntil) return;

    const scrollY = window.scrollY;
    const headerOffset = 140;
    const atBottom = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 60;

    if (atBottom && sectionEntries.length > 0) {
      setActive(sectionEntries[sectionEntries.length - 1].link, true);
      return;
    }

    let current = null;
    for (const entry of sectionEntries) {
      const top = entry.section.getBoundingClientRect().top + scrollY - headerOffset;
      if (scrollY >= top) {
        current = entry;
      }
    }

    if (current) {
      setActive(current.link, true);
    } else if (homeLink) {
      setActive(homeLink, false);
    }
  }

  window.addEventListener('hashchange', syncByHash);
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      syncByScroll();
      ticking = false;
    });
  }, { passive: true });

  if (!syncByHash()) {
    syncByScroll();
  }
}

initHomeNavHighlight();

function initHeroSlideshow() {
  const slides = Array.from(document.querySelectorAll('.hero__slide'));
  const dots = Array.from(document.querySelectorAll('.hero-dot'));
  const labelNode = qs('#hero-slide-label');
  const toggleBtn = qs('#hero-slide-toggle');
  const toggleText = qs('#hero-slide-toggle-text');

  if (slides.length <= 1) return;

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;
  let isPaused = prefersReduced;
  let timerId = null;

  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((img, idx) => {
      img.classList.toggle('is-active', idx === current);
    });
    dots.forEach((dot, idx) => {
      dot.setAttribute('aria-pressed', String(idx === current));
    });
    if (labelNode) {
      labelNode.textContent = slides[current].getAttribute('data-label') || '';
    }
  }

  function updateToggleUi() {
    if (!toggleBtn || !toggleText) return;
    toggleBtn.setAttribute('aria-pressed', String(isPaused));
    toggleBtn.setAttribute('aria-label', isPaused ? 'Putar pergantian foto latar' : 'Jeda pergantian foto latar');
    toggleText.textContent = isPaused ? 'Putar' : 'Jeda';
  }

  function stopTimer() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimer() {
    stopTimer();
    if (isPaused || document.hidden) return;
    timerId = window.setInterval(() => showSlide(current + 1), 6000);
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.getAttribute('data-slide-index'));
      if (Number.isFinite(idx)) {
        showSlide(idx);
        startTimer();
      }
    });
  });

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      isPaused = !isPaused;
      updateToggleUi();
      if (isPaused) stopTimer();
      else startTimer();
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopTimer();
    else startTimer();
  });

  updateToggleUi();
  showSlide(0);
  startTimer();
}

initHeroSlideshow();

const listContainer = qs('#umkm-list');
const mapContainer = qs('#umkm-map');
const mapStatusContainer = qs('#map-status');
const countNode = qs('#results-count');
const statusBanner = qs('#search-status');
const heroUmkmCount = qs('#stat-umkm-count');
const heroCatCount = qs('#stat-category-count');
const heroAreaCount = qs('#stat-area-count');

const urlParams = new URLSearchParams(window.location.search);
const state = {
  q: urlParams.get('q') || '',
  category: urlParams.get('category') || '',
  area: urlParams.get('area') || '',
  userLocation: null,
};

let mapView = null;
let filterBar = null;
let highlightedCardId = null;

function setStatus(message, variant = 'info') {
  if (!statusBanner) return;
  if (!message) {
    statusBanner.hidden = true;
    statusBanner.textContent = '';
    return;
  }
  statusBanner.className = variant === 'error'
    ? 'state-box state-box--error'
    : 'state-box state-box--info';
  statusBanner.textContent = message;
  statusBanner.hidden = false;
}

function updateUrlQuery() {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.category) params.set('category', state.category);
  if (state.area) params.set('area', state.area);
  const qsText = params.toString();
  const nextUrl = qsText ? `${window.location.pathname}?${qsText}` : window.location.pathname;
  window.history.replaceState(null, '', nextUrl);
}

function highlightCard(id, { scroll = false } = {}) {
  const numId = Number(id);
  if (highlightedCardId !== null) {
    const prev = qs(`#umkm-card-${highlightedCardId}`);
    if (prev) prev.classList.remove('is-highlighted');
  }
  highlightedCardId = numId;
  const card = qs(`#umkm-card-${numId}`);
  if (!card) return;
  card.classList.add('is-highlighted');
  if (scroll) {
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card.focus({ preventScroll: true });
  }
}

function renderLoading() {
  if (!listContainer) return;
  clearElement(listContainer);
  for (let i = 0; i < 3; i += 1) {
    listContainer.appendChild(el('div', { className: 'umkm-card', 'aria-hidden': 'true' }, [
      el('div', { className: 'skeleton', style: 'aspect-ratio:4/3;width:100%;' }),
      el('div', { className: 'umkm-card__body' }, [
        el('div', { className: 'skeleton', style: 'height:20px;width:45%;' }),
        el('div', { className: 'skeleton', style: 'height:26px;width:75%;' }),
        el('div', { className: 'skeleton', style: 'height:16px;width:90%;' }),
      ]),
    ]));
  }
  if (countNode) countNode.textContent = 'Memuat direktori UMKM…';
}

function renderError(message) {
  if (!listContainer) return;
  clearElement(listContainer);
  listContainer.appendChild(el('div', { className: 'state-box state-box--error', role: 'alert' }, [
    el('h3', { className: 'state-box__title', text: 'Data belum dapat dimuat' }),
    el('p', { className: 'state-box__text', text: message }),
    el('button', {
      type: 'button',
      className: 'btn btn--primary btn--sm',
      text: 'Coba lagi',
      onClick: () => refreshResults(),
    }),
  ]));
  if (countNode) countNode.textContent = 'Gagal memuat data';
}

function renderEmpty() {
  if (!listContainer) return;
  clearElement(listContainer);
  listContainer.appendChild(el('div', { className: 'state-box state-box--center' }, [
    el('h3', { className: 'state-box__title', text: 'Belum ada UMKM yang cocok' }),
    el('p', {
      className: 'state-box__text',
      text: 'Coba kurangi kata kunci pencarian, ganti kategori, atau tampilkan semua kawasan wisata Yogyakarta.',
    }),
    el('button', {
      type: 'button',
      className: 'btn btn--primary btn--sm',
      text: 'Reset filter',
      onClick: () => resetAll(),
    }),
  ]));
}

function renderList(items) {
  if (!listContainer) return;
  clearElement(listContainer);

  if (items.length === 0) {
    renderEmpty();
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const item of items) {
    const card = createUmkmCard(item, {
      onHighlight: (id) => {
        highlightCard(id, { scroll: false });
        if (mapView) {
          mapView.highlight(id, { openPopup: true, pan: true });
          mapContainer?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      },
    });
    fragment.appendChild(card);
  }
  listContainer.appendChild(fragment);
}

async function refreshResults() {
  if (!listContainer) return;
  renderLoading();
  updateUrlQuery();

  try {
    const queryParams = {
      q: state.q,
      category: state.category,
      area: state.area,
    };
    if (state.userLocation) {
      queryParams.lat = state.userLocation.lat;
      queryParams.lng = state.userLocation.lng;
    }

    const items = await umkmService.list(queryParams);
    renderList(items);

    if (mapView) {
      mapView.setMarkers(items, { fitBounds: true });
    }

    if (countNode) {
      const sortNote = state.userLocation ? ' · diurutkan dari yang terdekat' : '';
      countNode.textContent = `Menampilkan ${items.length} UMKM terverifikasi${sortNote}`;
    }
  } catch (err) {
    console.error(err);
    renderError(err.message || 'Terjadi gangguan saat memuat data UMKM.');
  }
}

function resetAll() {
  state.q = '';
  state.category = '';
  state.area = '';
  state.userLocation = null;
  if (mapView) mapView.clearUserLocation();
  if (filterBar) filterBar.setNearbyActive(false);
  setStatus('');
  refreshResults();
}

async function handleNearby() {
  if (state.userLocation) {
    state.userLocation = null;
    if (mapView) mapView.clearUserLocation();
    if (filterBar) filterBar.setNearbyActive(false);
    setStatus('Urutan berdasarkan lokasi Anda dimatikan.');
    refreshResults();
    return;
  }

  if (filterBar) filterBar.setNearbyLoading(true);
  setStatus('Meminta izin lokasi perangkat Anda…');

  try {
    const loc = await requestCurrentLocation();
    state.userLocation = loc;
    if (mapView) {
      mapView.setUserLocation(loc.lat, loc.lng, loc.accuracy);
    }
    if (filterBar) filterBar.setNearbyActive(true);
    setStatus('Menampilkan UMKM terverifikasi yang diurutkan dari lokasi terdekat Anda.');
    showToast('Lokasi ditemukan — hasil diurutkan dari jarak terdekat.', 'success');
    await refreshResults();
  } catch (err) {
    setStatus(err.message, 'error');
    showToast(err.message, 'warning', 6000);
  } finally {
    if (filterBar) filterBar.setNearbyLoading(false);
  }
}

function bindAreaCards() {
  const areaLinks = document.querySelectorAll('[data-area-slug]');
  areaLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const slug = link.getAttribute('data-area-slug') || '';
      if (filterBar) {
        filterBar.setArea(slug);
      } else {
        state.area = slug;
        refreshResults();
      }
      qs('#jelajah-umkm')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

async function bootstrap() {
  if (!listContainer) return;

  mapView = createMapView(mapContainer, {
    ariaLabel: 'Peta interaktif UMKM terverifikasi Kota Yogyakarta',
    statusContainer: mapStatusContainer,
    onSelect: (id) => {
      highlightCard(id, { scroll: true });
    },
  });

  try {
    const [categories, areas, allVerified] = await Promise.all([
      umkmService.getCategories(),
      umkmService.getAreas(),
      umkmService.list({}),
    ]);

    if (heroUmkmCount) heroUmkmCount.textContent = String(allVerified.length);
    if (heroCatCount) heroCatCount.textContent = String(categories.length);
    if (heroAreaCount) heroAreaCount.textContent = String(areas.length);

    filterBar = initFilterBar({
      categories,
      areas,
      initialState: state,
      onChange: (next) => {
        state.q = next.q;
        state.category = next.category;
        state.area = next.area;
        refreshResults();
      },
      onNearby: handleNearby,
      onReset: resetAll,
    });

    bindAreaCards();
    await refreshResults();
  } catch (err) {
    console.error(err);
    renderError(err.message || 'Gagal menginisialisasi direktori UMKM.');
  }
}

bootstrap();
