import { initSiteChrome, qs } from '../core/dom.js';

initSiteChrome();

// Pada Tahap 1 (fondasi statis), formulir pencarian memberi umpan balik ramah
// bahwa filter dinamis & peta interaktif akan diaktifkan pada Tahap 3.
const searchForm = qs('#home-search-form');
const searchStatus = qs('#search-status');

if (searchForm && searchStatus) {
  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const qInput = qs('#search-query');
    const keyword = qInput ? qInput.value.trim() : '';
    searchStatus.textContent = keyword
      ? `Pratinjau fondasi: pencarian "${keyword}" siap dihubungkan ke data JSON pada Tahap 3.`
      : 'Pratinjau fondasi: fitur pencarian, filter, dan peta interaktif aktif penuh pada Tahap 3.';
    searchStatus.hidden = false;
  });
}

const nearbyBtn = qs('#btn-nearby');
if (nearbyBtn && searchStatus) {
  nearbyBtn.addEventListener('click', () => {
    searchStatus.textContent =
      'Pratinjau fondasi: fitur "Dekat saya" berbasis Geolocation akan diaktifkan pada Tahap 3.';
    searchStatus.hidden = false;
  });
}
