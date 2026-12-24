/**
 * Utilitas DOM aman (utamakan textContent untuk mencegah XSS)
 * dan perilaku navigasi bersama di seluruh halaman.
 */

export function qs(selector, root = document) {
  return root.querySelector(selector);
}

export function qsa(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'className') {
      node.className = value;
    } else if (key === 'text') {
      node.textContent = String(value);
    } else if (key === 'dataset' && typeof value === 'object') {
      Object.assign(node.dataset, value);
    } else if (key === 'htmlFor') {
      node.setAttribute('for', String(value));
    } else if (key === 'colSpan') {
      node.setAttribute('colspan', String(value));
    } else if (key === 'tabIndex') {
      node.setAttribute('tabindex', String(value));
    } else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else {
      node.setAttribute(key, value === true ? '' : String(value));
    }
  }
  const items = Array.isArray(children) ? children : [children];
  for (const child of items) {
    if (child === null || child === undefined || child === false) continue;
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
    } else {
      node.appendChild(child);
    }
  }
  return node;
}

export function clearElement(node) {
  if (!node) return;
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

export function initSiteChrome() {
  const toggle = qs('[data-nav-toggle]');
  const nav = qs('[data-site-nav]');

  if (toggle && nav) {
    const closeNav = () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', () => {
      const willOpen = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', willOpen);
      toggle.setAttribute('aria-expanded', String(willOpen));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        closeNav();
        toggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (!nav.classList.contains('is-open')) return;
      if (!nav.contains(event.target) && !toggle.contains(event.target)) {
        closeNav();
      }
    });
  }

  const yearNode = qs('[data-current-year]');
  if (yearNode) {
    yearNode.textContent = String(new Date().getFullYear());
  }

  initScrollReveal(document);
}

let revealObserver = null;

function ensureRevealObserver() {
  if (revealObserver) return revealObserver;
  if (!('IntersectionObserver' in window)) return null;

  revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -36px 0px',
  });

  return revealObserver;
}

export function initScrollReveal(root = document) {
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = Array.from(root.querySelectorAll('[data-reveal]:not(.is-visible)'));
  if (targets.length === 0) return;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    targets.forEach((node) => node.classList.add('is-visible'));
    return;
  }

  document.documentElement.classList.add('js-reveal');
  const observer = ensureRevealObserver();
  const viewH = window.innerHeight || document.documentElement.clientHeight;

  targets.forEach((node) => {
    // Jika elemen sudah masuk di area layar awal, langsung tampilkan dengan halus
    const rect = node.getBoundingClientRect();
    if (rect.top < viewH * 0.96 && rect.bottom > 0) {
      window.requestAnimationFrame(() => node.classList.add('is-visible'));
      return;
    }
    observer.observe(node);
  });
}
