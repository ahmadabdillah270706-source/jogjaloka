/**
 * Komponen notifikasi ringkas (toast) yang ramah pembaca layar.
 */
import { el, qs } from '../core/dom.js';

function ensureRegion() {
  let region = qs('.toast-region');
  if (!region) {
    region = el('div', {
      className: 'toast-region',
      role: 'region',
      'aria-label': 'Notifikasi aplikasi',
      'aria-live': 'polite',
      'aria-atomic': 'false',
    });
    document.body.appendChild(region);
  }
  return region;
}

export function showToast(message, variant = 'info', durationMs = 4500) {
  const region = ensureRegion();
  const classMap = {
    info: 'toast',
    success: 'toast toast--success',
    warning: 'toast toast--warning',
    error: 'toast toast--error',
  };

  const closeBtn = el('button', {
    type: 'button',
    className: 'btn btn--ghost btn--sm',
    'aria-label': 'Tutup notifikasi',
    text: 'Tutup',
    style: 'min-height:36px;padding:0.25rem 0.6rem;font-size:0.8rem;',
  });

  const toast = el('div', {
    className: classMap[variant] || classMap.info,
    role: variant === 'error' ? 'alert' : 'status',
  }, [
    el('span', { text: message }),
    closeBtn,
  ]);

  const remove = () => {
    if (toast.parentNode) toast.parentNode.removeChild(toast);
  };

  closeBtn.addEventListener('click', remove);
  region.appendChild(toast);

  if (durationMs > 0) {
    window.setTimeout(remove, durationMs);
  }
}
