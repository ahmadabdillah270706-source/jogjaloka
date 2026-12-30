/**
 * Komponen daftar produk & harga rupiah untuk halaman detail UMKM.
 */
import { el } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { formatRupiah } from '../utils/format.js';

export function createProductList(products = []) {
  if (!Array.isArray(products) || products.length === 0) {
    return el('div', { className: 'state-box' }, [
      el('p', { className: 'state-box__text', text: t('detail.productsEmpty') }),
    ]);
  }

  const list = el('ul', { className: 'product-list', 'aria-label': t('detail.productsHeading') });

  for (const prod of products) {
    const unavailable = prod.is_available === false;
    const item = el('li', { className: 'product-item' }, [
      el('div', { className: 'product-item__info' }, [
        el('h3', { className: 'product-item__name', text: prod.name }),
        prod.description
          ? el('p', { className: 'product-item__desc', text: prod.description })
          : null,
        unavailable
          ? el('span', { className: 'badge badge--neutral', text: t('detail.outOfStock') })
          : null,
      ]),
      el('div', { className: 'product-item__price num-tabular', text: formatRupiah(prod.price) }),
    ]);
    list.appendChild(item);
  }

  return list;
}
