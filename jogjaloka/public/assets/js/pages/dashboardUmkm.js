/**
 * Modul Dashboard Pelaku UMKM:
 * - Dilindungi guard.js (sisi klien) dan sesi PHP + kepemilikan (sisi server)
 * - Form tambah/ubah UMKM dengan marker geser di peta Leaflet
 * - Jam operasional 7 hari, unggah foto (maks. 2 MB), CRUD produk
 * - Lencana status verifikasi + catatan penolakan dinas
 */
import { BASE_PATH, CONFIG } from '../config.js';
import { clearElement, el, initSiteChrome, qs } from '../core/dom.js';
import { requireRole } from '../core/guard.js';
import { authService } from '../services/auth.js';
import { umkmService } from '../services/umkm.js';
import { productService } from '../services/product.js';
import { createMapView } from '../components/mapView.js';
import { showToast } from '../components/toast.js';
import { DAY_NAMES, formatRupiah } from '../utils/format.js';
import { isMinLength, isRequired, isValidCoord, isValidOptionalUrl } from '../utils/validate.js';

initSiteChrome();

const guardState = qs('#dashboard-guard-state');
const contentWrap = qs('#dashboard-content');
const welcomeNode = qs('#pelaku-welcome');
const logoutBtn = qs('#btn-logout');
const newBtn = qs('#btn-new-umkm');
const listWrap = qs('#owner-umkm-list');
const statusBanner = qs('#umkm-status-banner');
const formError = qs('#umkm-form-error');
const umkmForm = qs('#umkm-form');
const umkmSubmit = qs('#umkm-submit');

const photoPanel = qs('#photo-panel');
const photoForm = qs('#photo-form');
const productPanel = qs('#product-panel');
const productForm = qs('#product-form');
const productListWrap = qs('#owner-product-list');

const nameInput = qs('#umkm-name');
const catSelect = qs('#umkm-category');
const areaSelect = qs('#umkm-area');
const descInput = qs('#umkm-desc');
const addrInput = qs('#umkm-address');
const phoneInput = qs('#umkm-phone');
const videoInput = qs('#umkm-video');
const latInput = qs('#umkm-lat');
const lngInput = qs('#umkm-lng');
const hoursEditor = qs('#hours-editor');

const prodIdInput = qs('#prod-id');
const prodNameInput = qs('#prod-name');
const prodPriceInput = qs('#prod-price');
const prodDescInput = qs('#prod-desc');
const prodAvailInput = qs('#prod-available');
const prodSubmitBtn = qs('#prod-submit');
const prodCancelBtn = qs('#prod-cancel');

let pickerMap = null;
let myUmkm = [];
let selectedUmkmId = null;

function statusBadge(status) {
  if (status === 'verified') return el('span', { className: 'badge badge--verified', text: '✓ Terverifikasi' });
  if (status === 'rejected') return el('span', { className: 'badge badge--rejected', text: '✕ Ditolak' });
  return el('span', { className: 'badge badge--pending', text: 'Menunggu Verifikasi' });
}

function renderHoursEditor(hours = []) {
  clearElement(hoursEditor);
  const byDay = new Map((hours || []).map((h) => [Number(h.day_of_week), h]));

  for (let d = 1; d <= 7; d += 1) {
    const existing = byDay.get(d) || { day_of_week: d, open_time: '09:00', close_time: '17:00', is_closed: false };
    const openInput = el('input', {
      type: 'time',
      id: `hour-open-${d}`,
      value: existing.open_time || '09:00',
      'aria-label': `Jam buka hari ${DAY_NAMES[d]}`,
      disabled: Boolean(existing.is_closed),
    });
    const closeInput = el('input', {
      type: 'time',
      id: `hour-close-${d}`,
      value: existing.close_time || '17:00',
      'aria-label': `Jam tutup hari ${DAY_NAMES[d]}`,
      disabled: Boolean(existing.is_closed),
    });
    const closedInput = el('input', {
      type: 'checkbox',
      id: `hour-closed-${d}`,
      checked: Boolean(existing.is_closed),
    });
    closedInput.addEventListener('change', () => {
      openInput.disabled = closedInput.checked;
      closeInput.disabled = closedInput.checked;
    });

    hoursEditor.appendChild(el('div', { className: 'hours-editor__row', dataset: { day: String(d) } }, [
      el('span', { className: 'hours-editor__day', text: DAY_NAMES[d] }),
      el('div', { className: 'hours-editor__times' }, [
        openInput,
        el('span', { text: 's.d.' }),
        closeInput,
        el('span', { className: 'text-small text-muted', text: 'WIB' }),
      ]),
      el('label', { className: 'checkbox-inline' }, [
        closedInput,
        el('span', { text: 'Libur' }),
      ]),
    ]));
  }
}

function readHoursEditor() {
  const result = [];
  for (let d = 1; d <= 7; d += 1) {
    const closed = qs(`#hour-closed-${d}`)?.checked || false;
    result.push({
      day_of_week: d,
      open_time: closed ? '' : (qs(`#hour-open-${d}`)?.value || '09:00'),
      close_time: closed ? '' : (qs(`#hour-close-${d}`)?.value || '17:00'),
      is_closed: closed,
    });
  }
  return result;
}

function renderStatusBanner(umkm) {
  clearElement(statusBanner);
  if (!umkm) {
    statusBanner.hidden = true;
    return;
  }

  statusBanner.hidden = false;
  const note = umkm.latest_verification?.note || '';

  if (umkm.status === 'rejected') {
    statusBanner.className = 'rejection-banner';
    statusBanner.appendChild(el('strong', { text: 'Pendaftaran ditolak Admin Dinas.' }));
    statusBanner.appendChild(el('p', {
      style: 'margin-top:0.35rem;',
      text: note ? `Catatan: ${note}` : 'Silakan perbaiki profil usaha lalu simpan kembali untuk mengajukan ulang.',
    }));
  } else if (umkm.status === 'pending') {
    statusBanner.className = 'pending-banner';
    statusBanner.appendChild(el('strong', { text: 'Status: Menunggu verifikasi Admin Dinas.' }));
    statusBanner.appendChild(el('p', {
      style: 'margin-top:0.35rem;',
      text: 'Usaha tampil di direktori publik dengan lencana Menunggu Verifikasi hingga diperiksa dan disetujui oleh pengelola.',
    }));
  } else if (umkm.status === 'verified') {
    statusBanner.className = 'state-box state-box--info';
    statusBanner.appendChild(el('strong', { text: '✓ Usaha telah diverifikasi dan tampil sebagai Terverifikasi di peta publik.' }));
    statusBanner.appendChild(el('a', {
      className: 'btn btn--outline-primary btn--sm',
      href: `${BASE_PATH}/umkm.html?id=${encodeURIComponent(umkm.id)}`,
      text: 'Lihat halaman publik',
    }));
  }
}

function renderOwnerList() {
  clearElement(listWrap);
  if (myUmkm.length === 0) {
    listWrap.appendChild(el('p', {
      className: 'text-small text-muted',
      text: 'Belum ada usaha terdaftar. Isi formulir di samping untuk mengajukan usaha pertama Anda.',
    }));
    return;
  }

  for (const item of myUmkm) {
    const btn = el('button', {
      type: 'button',
      className: `owner-umkm-btn ${Number(item.id) === Number(selectedUmkmId) ? 'is-active' : ''}`,
      onClick: () => selectUmkm(item),
    }, [
      el('strong', { text: item.name }),
      el('span', { className: 'text-small text-muted', text: item.category_name || '' }),
      statusBadge(item.status),
    ]);
    listWrap.appendChild(btn);
  }
}

function resetProductForm() {
  prodIdInput.value = '';
  prodNameInput.value = '';
  prodPriceInput.value = '';
  prodDescInput.value = '';
  prodAvailInput.checked = true;
  prodSubmitBtn.textContent = 'Tambah Produk';
  prodCancelBtn.hidden = true;
}

function renderProducts(products = []) {
  clearElement(productListWrap);
  if (!Array.isArray(products) || products.length === 0) {
    productListWrap.appendChild(el('p', {
      className: 'text-small text-muted',
      text: 'Belum ada produk. Tambahkan produk pertama melalui formulir di atas.',
    }));
    return;
  }

  for (const prod of products) {
    productListWrap.appendChild(el('div', { className: 'product-manage-item' }, [
      el('div', {}, [
        el('strong', { text: prod.name }),
        el('p', {
          className: 'text-small text-muted num-tabular',
          text: `${formatRupiah(prod.price)}${prod.is_available ? '' : ' · Stok kosong'}`,
        }),
        prod.description ? el('p', { className: 'text-small text-muted', text: prod.description }) : null,
      ]),
      el('div', { className: 'product-manage-item__actions' }, [
        el('button', {
          type: 'button',
          className: 'btn btn--secondary btn--sm',
          text: 'Ubah',
          onClick: () => {
            prodIdInput.value = String(prod.id);
            prodNameInput.value = prod.name;
            prodPriceInput.value = String(prod.price);
            prodDescInput.value = prod.description || '';
            prodAvailInput.checked = Boolean(prod.is_available);
            prodSubmitBtn.textContent = 'Simpan Produk';
            prodCancelBtn.hidden = false;
            prodNameInput.focus();
          },
        }),
        el('button', {
          type: 'button',
          className: 'btn btn--ghost btn--sm',
          style: 'color:var(--color-error);',
          text: 'Hapus',
          onClick: async () => {
            if (!window.confirm(`Hapus produk "${prod.name}"?`)) return;
            try {
              await productService.remove(selectedUmkmId, prod.id);
              showToast('Produk dihapus.', 'success');
              await reloadMine(selectedUmkmId);
            } catch (err) {
              showToast(err.message || 'Gagal menghapus produk.', 'error');
            }
          },
        }),
      ]),
    ]));
  }
}

function setFormCoords(lat, lng) {
  latInput.value = Number(lat).toFixed(6);
  lngInput.value = Number(lng).toFixed(6);
}

function selectUmkm(umkm) {
  selectedUmkmId = umkm ? Number(umkm.id) : null;
  formError.hidden = true;
  renderOwnerList();
  renderStatusBanner(umkm);
  resetProductForm();

  if (!umkm) {
    nameInput.value = '';
    if (areaSelect.options.length === 1) {
      areaSelect.selectedIndex = 0;
    }
    descInput.value = '';
    addrInput.value = '';
    phoneInput.value = '';
    videoInput.value = '';
    const [defLat, defLng] = CONFIG.defaultMapCenter;
    setFormCoords(defLat, defLng);
    renderHoursEditor([]);
    umkmSubmit.textContent = 'Simpan & Ajukan Verifikasi';
    photoPanel.hidden = true;
    productPanel.hidden = true;
    if (pickerMap) pickerMap.setDraggablePin(defLat, defLng, setFormCoords);
    return;
  }

  nameInput.value = umkm.name || '';
  catSelect.value = String(umkm.category_id || '');
  areaSelect.value = umkm.area_id ? String(umkm.area_id) : '';
  descInput.value = umkm.description || '';
  addrInput.value = umkm.address || '';
  phoneInput.value = umkm.phone || '';
  videoInput.value = umkm.video_url || '';
  setFormCoords(umkm.latitude, umkm.longitude);
  renderHoursEditor(umkm.operating_hours || []);
  umkmSubmit.textContent = 'Simpan Perubahan Usaha';
  photoPanel.hidden = false;
  productPanel.hidden = false;
  renderProducts(umkm.products || []);

  if (pickerMap) {
    pickerMap.setDraggablePin(umkm.latitude, umkm.longitude, setFormCoords);
  }
}

async function reloadMine(keepId = null) {
  myUmkm = await umkmService.mine();
  const target = keepId
    ? myUmkm.find((u) => Number(u.id) === Number(keepId))
    : myUmkm[0] || null;
  selectUmkm(target || null);
}

logoutBtn?.addEventListener('click', async () => {
  try {
    await authService.logout();
  } finally {
    window.location.replace(`${BASE_PATH}/masuk.html`);
  }
});

newBtn?.addEventListener('click', () => {
  selectUmkm(null);
  nameInput.focus();
});

prodCancelBtn?.addEventListener('click', resetProductForm);

latInput?.addEventListener('change', () => {
  if (pickerMap && isValidCoord(latInput.value, lngInput.value)) {
    pickerMap.setDraggablePin(Number(latInput.value), Number(lngInput.value), setFormCoords);
  }
});

lngInput?.addEventListener('change', () => {
  if (pickerMap && isValidCoord(latInput.value, lngInput.value)) {
    pickerMap.setDraggablePin(Number(latInput.value), Number(lngInput.value), setFormCoords);
  }
});

umkmForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  formError.hidden = true;

  const payload = {
    name: nameInput.value.trim(),
    category_id: Number(catSelect.value),
    area_id: areaSelect.value ? Number(areaSelect.value) : null,
    description: descInput.value.trim(),
    address: addrInput.value.trim(),
    phone: phoneInput.value.trim(),
    video_url: videoInput.value.trim(),
    latitude: Number(latInput.value),
    longitude: Number(lngInput.value),
    operating_hours: readHoursEditor(),
  };

  if (!isRequired(payload.name) || !payload.category_id || !isMinLength(payload.description, 15) || !isRequired(payload.address)) {
    formError.textContent = 'Lengkapi nama usaha, kategori, alamat, dan deskripsi minimal 15 karakter.';
    formError.hidden = false;
    return;
  }
  if (!isValidCoord(payload.latitude, payload.longitude)) {
    formError.textContent = 'Koordinat lokasi tidak valid. Geser pin pada peta.';
    formError.hidden = false;
    return;
  }
  if (!isValidOptionalUrl(payload.video_url)) {
    formError.textContent = 'Tautan video profil harus diawali http:// atau https://.';
    formError.hidden = false;
    return;
  }

  umkmSubmit.disabled = true;
  try {
    if (selectedUmkmId) {
      const res = await umkmService.update(selectedUmkmId, payload);
      showToast(res.message || 'Perubahan disimpan.', res.reverted_to_pending ? 'warning' : 'success', 6000);
      await reloadMine(selectedUmkmId);
    } else {
      const res = await umkmService.create(payload);
      showToast(res.message || 'Pendaftaran terkirim.', 'success', 6000);
      await reloadMine(res.umkm?.id || null);
    }
  } catch (err) {
    formError.textContent = err.message || 'Gagal menyimpan data usaha.';
    formError.hidden = false;
  } finally {
    umkmSubmit.disabled = false;
  }
});

photoForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!selectedUmkmId) return;
  const fileInput = qs('#photo-file');
  const file = fileInput?.files?.[0];
  if (!file) {
    showToast('Pilih berkas foto terlebih dahulu.', 'warning');
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    showToast('Ukuran foto melebihi 2 MB.', 'error');
    return;
  }

  const fd = new FormData();
  fd.append('photo', file);
  fd.append('alt_text', qs('#photo-alt')?.value.trim() || '');
  fd.append('is_cover', qs('#photo-cover')?.checked ? '1' : '0');

  const btn = qs('#photo-submit');
  btn.disabled = true;
  try {
    await umkmService.uploadPhoto(selectedUmkmId, fd);
    showToast('Foto usaha berhasil diunggah.', 'success');
    photoForm.reset();
    await reloadMine(selectedUmkmId);
  } catch (err) {
    showToast(err.message || 'Gagal mengunggah foto.', 'error');
  } finally {
    btn.disabled = false;
  }
});

productForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!selectedUmkmId) return;

  const payload = {
    name: prodNameInput.value.trim(),
    price: Number(prodPriceInput.value),
    description: prodDescInput.value.trim(),
    is_available: prodAvailInput.checked,
  };

  if (!isRequired(payload.name) || !Number.isFinite(payload.price) || payload.price < 0) {
    showToast('Isi nama produk dan harga yang valid.', 'warning');
    return;
  }

  prodSubmitBtn.disabled = true;
  try {
    const editingId = prodIdInput.value;
    if (editingId) {
      await productService.update(selectedUmkmId, editingId, payload);
      showToast('Produk diperbarui.', 'success');
    } else {
      await productService.create(selectedUmkmId, payload);
      showToast('Produk ditambahkan.', 'success');
    }
    resetProductForm();
    await reloadMine(selectedUmkmId);
  } catch (err) {
    showToast(err.message || 'Gagal menyimpan produk.', 'error');
  } finally {
    prodSubmitBtn.disabled = false;
  }
});

async function bootstrap() {
  const user = await requireRole(['pelaku_umkm', 'admin_dinas']);
  if (!user) return;

  welcomeNode.textContent = `Masuk sebagai ${user.name} (${user.email})`;
  guardState.hidden = true;
  contentWrap.hidden = false;

  const [categories, areas] = await Promise.all([
    umkmService.getCategories(),
    umkmService.getAreas(),
  ]);

  clearElement(catSelect);
  catSelect.appendChild(el('option', { value: '', text: 'Pilih kategori' }));
  categories.forEach((c) => catSelect.appendChild(el('option', { value: String(c.id), text: c.name })));

  clearElement(areaSelect);
  if (areas.length <= 1) {
    const onlyArea = areas[0];
    if (onlyArea) {
      areaSelect.appendChild(el('option', { value: String(onlyArea.id), text: `${onlyArea.name} (cakupan proyek)` }));
      areaSelect.value = String(onlyArea.id);
    }
  } else {
    areaSelect.appendChild(el('option', { value: '', text: 'Tidak dipilih / lainnya' }));
    areas.forEach((a) => areaSelect.appendChild(el('option', { value: String(a.id), text: a.name })));
  }

  pickerMap = createMapView(qs('#picker-map'), {
    center: CONFIG.defaultMapCenter,
    zoom: CONFIG.defaultMapZoom,
    ariaLabel: 'Peta pemilih koordinat usaha kawasan Prawirotaman',
    statusContainer: qs('#picker-map-status'),
  });

  await reloadMine();
}

bootstrap().catch((err) => {
  console.error(err);
  guardState.textContent = err.message || 'Gagal memuat dashboard.';
});
