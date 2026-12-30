/**
 * Komponen sinkronisasi filter kategori, kawasan, kata kunci, chip cepat, & tombol "Dekat saya".
 */
import { clearElement, el, qs } from '../core/dom.js';
import { debounce } from '../utils/debounce.js';

export function initFilterBar({ categories = [], areas = [], initialState = {}, onChange, onNearby, onReset }) {
  const form = qs('#home-search-form');
  const queryInput = qs('#search-query');
  const categorySelect = qs('#filter-category');
  const areaSelect = qs('#filter-area');
  const chipRow = qs('#category-chips');
  const nearbyBtn = qs('#btn-nearby');
  const resetBtn = qs('#btn-reset-filter');

  if (categorySelect) {
    clearElement(categorySelect);
    categorySelect.appendChild(el('option', { value: '', text: 'Semua kategori' }));
    for (const cat of categories) {
      categorySelect.appendChild(el('option', { value: cat.slug, text: cat.name }));
    }
    categorySelect.value = initialState.category || '';
  }

  if (areaSelect) {
    clearElement(areaSelect);
    if (areas.length <= 1) {
      const onlyArea = areas[0] || { slug: 'prawirotaman', name: 'Prawirotaman' };
      areaSelect.appendChild(el('option', { value: onlyArea.slug, text: `${onlyArea.name} (cakupan proyek)` }));
      areaSelect.value = onlyArea.slug;
    } else {
      areaSelect.appendChild(el('option', { value: '', text: 'Semua kawasan' }));
      for (const area of areas) {
        areaSelect.appendChild(el('option', { value: area.slug, text: area.name }));
      }
      areaSelect.value = initialState.area || '';
    }
  }

  if (queryInput) {
    queryInput.value = initialState.q || '';
  }

  function syncChips(activeSlug) {
    if (!chipRow) return;
    chipRow.querySelectorAll('.chip').forEach((chip) => {
      const slug = chip.dataset.slug || '';
      chip.setAttribute('aria-pressed', String(slug === activeSlug));
    });
  }

  if (chipRow) {
    clearElement(chipRow);
    const allChip = el('button', {
      type: 'button',
      className: 'chip',
      dataset: { slug: '' },
      'aria-pressed': String(!(initialState.category)),
      text: 'Semua',
    });
    chipRow.appendChild(allChip);

    for (const cat of categories) {
      chipRow.appendChild(el('button', {
        type: 'button',
        className: 'chip',
        dataset: { slug: cat.slug },
        'aria-pressed': String(initialState.category === cat.slug),
        text: cat.name,
      }));
    }

    chipRow.addEventListener('click', (event) => {
      const btn = event.target.closest('.chip');
      if (!btn) return;
      const slug = btn.dataset.slug || '';
      if (categorySelect) categorySelect.value = slug;
      syncChips(slug);
      emit();
    });
  }

  function readState() {
    return {
      q: queryInput ? queryInput.value.trim() : '',
      category: categorySelect ? categorySelect.value : '',
      area: areaSelect ? areaSelect.value : '',
    };
  }

  function emit() {
    if (typeof onChange === 'function') {
      onChange(readState());
    }
  }

  const debouncedEmit = debounce(emit, 240);

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      emit();
    });
  }

  if (queryInput) {
    queryInput.addEventListener('input', debouncedEmit);
  }

  if (categorySelect) {
    categorySelect.addEventListener('change', () => {
      syncChips(categorySelect.value);
      emit();
    });
  }

  if (areaSelect) {
    areaSelect.addEventListener('change', emit);
  }

  if (nearbyBtn && typeof onNearby === 'function') {
    nearbyBtn.addEventListener('click', onNearby);
  }

    if (resetBtn && typeof onReset === 'function') {
    resetBtn.addEventListener('click', () => {
      if (queryInput) queryInput.value = '';
      if (categorySelect) categorySelect.value = '';
      if (areaSelect && areas.length > 1) areaSelect.value = '';
      syncChips('');
      onReset();
    });
  }

  return {
    setArea(slug) {
      if (areaSelect) areaSelect.value = slug;
      emit();
    },
    setCategory(slug) {
      if (categorySelect) categorySelect.value = slug;
      syncChips(slug);
      emit();
    },
    setNearbyActive(active) {
      if (!nearbyBtn) return;
      nearbyBtn.setAttribute('aria-pressed', String(active));
      nearbyBtn.classList.toggle('btn--indigo', active);
      nearbyBtn.classList.toggle('btn--outline-primary', !active);
    },
    setNearbyLoading(loading) {
      if (!nearbyBtn) return;
      nearbyBtn.disabled = loading;
      const label = nearbyBtn.querySelector('span');
      if (label) label.textContent = loading ? 'Mencari lokasi…' : 'Dekat saya';
    },
  };
}
