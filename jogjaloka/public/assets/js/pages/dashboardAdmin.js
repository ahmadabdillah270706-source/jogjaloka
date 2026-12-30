/**
 * Modul Dashboard Admin Dinas Perindagkop UKM:
 * - Dilindungi guard.js (klien) & requireRole(['admin_dinas']) (server)
 * - Tabel antrian + filter status/kategori/cari
 * - Panel tinjauan detail + mini-peta + jejak verifikasi
 * - Setujui / Tolak (catatan wajib saat menolak)
 * - Tambah kategori & kawasan baru
 */
import { BASE_PATH } from '../config.js';
import { clearElement, el, initSiteChrome, qs } from '../core/dom.js';
import { t, translateCategory } from '../core/i18n.js';
import { requireRole } from '../core/guard.js';
import { authService } from '../services/auth.js';
import { adminService } from '../services/admin.js';
import { umkmService } from '../services/umkm.js';
import { createMapView } from '../components/mapView.js';
import { showToast } from '../components/toast.js';
import { debounce } from '../utils/debounce.js';
import { formatRupiah } from '../utils/format.js';

initSiteChrome();

const guardState = qs('#admin-guard-state');
const contentWrap = qs('#admin-content');
const welcomeNode = qs('#admin-welcome');
const logoutBtn = qs('#btn-logout');

const statPending = qs('#stat-pending');
const statVerified = qs('#stat-verified');
const statRejected = qs('#stat-rejected');
const statTotal = qs('#stat-total');

const statusFilter = qs('#admin-filter-status');
const catFilter = qs('#admin-filter-category');
const qFilter = qs('#admin-filter-q');
const queueBody = qs('#admin-queue-body');
const detailPanel = qs('#admin-detail-panel');

let queueItems = [];
let selectedId = null;

function statusBadge(status) {
  if (status === 'verified') return el('span', { className: 'badge badge--verified', text: `✓ ${t('card.verified')}` });
  if (status === 'rejected') return el('span', { className: 'badge badge--rejected', text: `✕ ${t('card.rejected')}` });
  return el('span', { className: 'badge badge--pending', text: t('card.pending') });
}

function renderQueue() {
  clearElement(queueBody);
  if (queueItems.length === 0) {
    queueBody.appendChild(el('tr', {}, [
      el('td', { colSpan: 5, className: 'text-small text-muted', text: t('adminDash.emptyQueue') }),
    ]));
    return;
  }

  for (const item of queueItems) {
    const tr = el('tr', { className: Number(item.id) === Number(selectedId) ? 'is-selected' : '' }, [
      el('td', {}, [
        el('strong', { text: item.name }),
        el('div', { className: 'text-small text-muted', text: item.area_name || '—' }),
      ]),
      el('td', { text: translateCategory(item.category_name, item.category_slug) }),
      el('td', { text: item.owner_name || '—' }),
      el('td', {}, [statusBadge(item.status)]),
      el('td', {}, [
        el('button', {
          type: 'button',
          className: 'btn btn--secondary btn--sm',
          text: t('adminDash.reviewBtn'),
          onClick: () => openDetail(item.id),
        }),
      ]),
    ]);
    queueBody.appendChild(tr);
  }
}

function renderDetailPanel(umkm) {
  clearElement(detailPanel);

  const noteInput = el('textarea', {
    id: 'verify-note',
    className: 'form-control',
    placeholder: t('adminDash.notePh'),
    rows: 3,
    'aria-describedby': 'verify-note-err',
  });

  const actionError = el('p', { id: 'verify-note-err', className: 'form-error', role: 'alert', hidden: true });

  const approveBtn = el('button', {
    type: 'button',
    className: 'btn btn--indigo btn--sm',
    text: t('adminDash.approveBtn'),
  });

  const rejectBtn = el('button', {
    type: 'button',
    className: 'btn btn--primary btn--sm',
    text: t('adminDash.rejectBtn'),
  });

  async function submitDecision(decision) {
    actionError.hidden = true;
    noteInput.removeAttribute('aria-invalid');
    const note = noteInput.value.trim();
    if (decision === 'rejected' && note.length < 5) {
      actionError.textContent = t('adminDash.noteErr');
      actionError.hidden = false;
      noteInput.setAttribute('aria-invalid', 'true');
      noteInput.focus();
      return;
    }

    approveBtn.disabled = true;
    rejectBtn.disabled = true;
    try {
      const res = await adminService.verify(umkm.id, { decision, note });
      showToast(res.message || 'Keputusan tersimpan.', decision === 'verified' ? 'success' : 'warning');
      await loadQueue();
      if (res.umkm) renderDetailPanel(res.umkm);
    } catch (err) {
      actionError.textContent = err.message || 'Gagal menyimpan keputusan verifikasi.';
      actionError.hidden = false;
    } finally {
      approveBtn.disabled = false;
      rejectBtn.disabled = false;
    }
  }

  approveBtn.addEventListener('click', () => submitDecision('verified'));
  rejectBtn.addEventListener('click', () => submitDecision('rejected'));

  const miniMapStatus = el('div');
  const miniMapBox = el('div', {
    className: 'map-figure__canvas map-figure__canvas--mini',
    style: 'height:220px;min-height:220px;margin-top:var(--space-2);',
  });

  const verifItems = (umkm.verifications || []).map((v) =>
    el('li', { className: 'verif-log__item' }, [
      el('div', { style: 'display:flex;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;' }, [
        el('strong', { text: v.decision === 'verified' ? t('adminDash.logApproved') : t('adminDash.logRejected') }),
        el('span', { className: 'text-small text-muted num-tabular', text: v.decided_at }),
      ]),
      el('p', { className: 'text-small text-muted', text: t('adminDash.logBy', { name: v.admin_name }) }),
      v.note ? el('p', { style: 'margin-top:0.25rem;', text: v.note }) : null,
    ])
  );

  const productsSummary = (umkm.products || []).map((p) =>
    el('li', { className: 'text-small', text: `${p.name} — ${formatRupiah(p.price)}` })
  );

  detailPanel.appendChild(el('div', { className: 'form-stack' }, [
    el('div', { style: 'display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;' }, [
      statusBadge(umkm.status),
      el('span', { className: 'badge badge--category', text: translateCategory(umkm.category_name, umkm.category_slug) }),
    ]),
    el('h3', { style: 'font-size:1.55rem;', text: umkm.name }),
    el('p', { className: 'text-small text-muted', text: umkm.address }),
    el('p', { className: 'text-small', text: umkm.description }),
    el('div', { className: 'text-small text-muted' }, [
      el('p', { text: t('adminDash.ownerLabel', { name: umkm.owner_name || '—', email: umkm.owner_email || '—' }) }),
      el('p', { text: t('adminDash.phoneLabel', { phone: umkm.phone || '—' }) }),
      el('p', { className: 'num-tabular', text: t('adminDash.coordLabel', { lat: Number(umkm.latitude).toFixed(6), lng: Number(umkm.longitude).toFixed(6) }) }),
    ]),
    el('div', {}, [miniMapStatus, miniMapBox]),
    el('div', {}, [
      el('h4', { style: 'font-size:1rem;margin-bottom:0.25rem;', text: t('adminDash.productsTitle', { count: productsSummary.length }) }),
      productsSummary.length
        ? el('ul', { style: 'padding-left:1.1rem;' }, productsSummary)
        : el('p', { className: 'text-small text-muted', text: t('adminDash.noProducts') }),
    ]),
    el('hr', { className: 'editorial-rule', style: 'margin-block:0.5rem;' }),
    el('div', { className: 'form-field' }, [
      el('label', { className: 'form-label', htmlFor: 'verify-note', text: t('adminDash.noteLabel') }),
      noteInput,
      actionError,
    ]),
    el('div', { className: 'hero__actions' }, [approveBtn, rejectBtn]),
    el('div', { style: 'margin-top:var(--space-3);' }, [
      el('h4', { style: 'font-size:1rem;margin-bottom:0.5rem;', text: t('adminDash.logTitle') }),
      verifItems.length
        ? el('ul', { className: 'verif-log' }, verifItems)
        : el('p', { className: 'text-small text-muted', text: t('adminDash.logEmpty') }),
    ]),
  ]));

  const miniMap = createMapView(miniMapBox, {
    center: [Number(umkm.latitude), Number(umkm.longitude)],
    zoom: 16,
    ariaLabel: `Lokasi ${umkm.name}`,
    statusContainer: miniMapStatus,
  });
  if (miniMap) {
    miniMap.setMarkers([umkm], { fitBounds: false });
    miniMap.focusCenter(umkm.latitude, umkm.longitude, 16);
  }
}

async function openDetail(id) {
  selectedId = Number(id);
  renderQueue();
  try {
    const umkm = await adminService.getUmkm(id);
    renderDetailPanel(umkm);
  } catch (err) {
    showToast(err.message || 'Gagal memuat detail pengajuan.', 'error');
  }
}

async function loadQueue() {
  const data = await adminService.listUmkm({
    status: statusFilter.value,
    category: catFilter.value,
    q: qFilter.value.trim(),
  });
  queueItems = data.items || [];
  const c = data.counts || {};
  const total = (c.pending || 0) + (c.verified || 0) + (c.rejected || 0) + (c.inactive || 0);
  statPending.textContent = String(c.pending || 0);
  statVerified.textContent = String(c.verified || 0);
  statRejected.textContent = String(c.rejected || 0);
  statTotal.textContent = String(total);
  renderQueue();
}

async function refreshCategories() {
  const cats = await umkmService.getCategories();
  const prev = catFilter.value;
  clearElement(catFilter);
  catFilter.appendChild(el('option', { value: '', text: t('explorer.allCategories') }));
  cats.forEach((c) => catFilter.appendChild(el('option', { value: c.slug, text: translateCategory(c.name, c.slug) })));
  catFilter.value = prev;
}

logoutBtn?.addEventListener('click', async () => {
  try {
    await authService.logout();
  } finally {
    window.location.replace(`${BASE_PATH}/masuk.html`);
  }
});

statusFilter?.addEventListener('change', () => loadQueue().catch((e) => showToast(e.message, 'error')));
catFilter?.addEventListener('change', () => loadQueue().catch((e) => showToast(e.message, 'error')));
qFilter?.addEventListener('input', debounce(() => loadQueue().catch((e) => showToast(e.message, 'error')), 250));

qs('#add-category-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const input = qs('#new-cat-name');
  try {
    await adminService.createCategory(input.value.trim());
    input.value = '';
    showToast('Kategori baru ditambahkan.', 'success');
    await refreshCategories();
  } catch (err) {
    showToast(err.message || 'Gagal menambah kategori.', 'error');
  }
});

qs('#add-area-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const nameIn = qs('#new-area-name');
  const latIn = qs('#new-area-lat');
  const lngIn = qs('#new-area-lng');
  try {
    await adminService.createArea({
      name: nameIn.value.trim(),
      latitude: Number(latIn.value),
      longitude: Number(lngIn.value),
    });
    nameIn.value = '';
    latIn.value = '';
    lngIn.value = '';
    showToast('Kawasan baru ditambahkan.', 'success');
  } catch (err) {
    showToast(err.message || 'Gagal menambah kawasan.', 'error');
  }
});

async function bootstrap() {
  const user = await requireRole(['admin_dinas']);
  if (!user) return;

  welcomeNode.textContent = t('umkmDash.welcome', { name: user.name, email: user.email });
  guardState.hidden = true;
  contentWrap.hidden = false;

  await refreshCategories();
  await loadQueue();
  const firstPending = queueItems.find((i) => i.status === 'pending') || queueItems[0];
  if (firstPending) {
    await openDetail(firstPending.id);
  }

  window.addEventListener('jogjaloka:langchange', () => {
    welcomeNode.textContent = t('umkmDash.welcome', { name: user.name, email: user.email });
    refreshCategories().catch(() => {});
    renderQueue();
    if (selectedId) {
      openDetail(selectedId).catch(() => {});
    }
  });
}

bootstrap().catch((err) => {
  console.error(err);
  guardState.textContent = err.message || 'Gagal memuat dashboard admin.';
});
