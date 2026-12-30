/**
 * Utilitas DOM aman (utamakan textContent untuk mencegah XSS)
 * dan perilaku navigasi bersama di seluruh halaman (i18n, tema, musik, status login).
 */
import { BASE_PATH } from '../config.js';
import { applyInitialTheme, syncThemeButtons, toggleTheme } from './theme.js';
import { applyTranslations, getLang, setLang, t } from './i18n.js';
import { initBackgroundAudio, syncAudioButtons, toggleAudio } from './audio.js';
import { fetchSession } from './session.js';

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

function buildNavUtilsNode() {
  const langIdBtn = el('button', {
    type: 'button',
    className: `nav-lang-btn ${getLang() === 'id' ? 'is-active' : ''}`,
    dataset: { langBtn: 'id' },
    'aria-pressed': String(getLang() === 'id'),
    text: 'ID',
    onClick: () => setLang('id'),
  });

  const langEnBtn = el('button', {
    type: 'button',
    className: `nav-lang-btn ${getLang() === 'en' ? 'is-active' : ''}`,
    dataset: { langBtn: 'en' },
    'aria-pressed': String(getLang() === 'en'),
    text: 'EN',
    onClick: () => setLang('en'),
  });

  const langSwitch = el('div', {
    className: 'nav-lang-switch',
    role: 'group',
    'aria-label': t('controls.langLabel'),
    dataset: { i18nAria: 'controls.langLabel' },
  }, [langIdBtn, langEnBtn]);

  const themeBtn = el('button', {
    type: 'button',
    className: 'nav-icon-btn',
    dataset: { themeToggle: '' },
    onClick: () => toggleTheme(),
  });

  const audioBtn = el('button', {
    type: 'button',
    className: 'nav-icon-btn',
    dataset: { audioToggle: '' },
    onClick: () => toggleAudio(),
  });

  return el('div', { className: 'nav-utils' }, [langSwitch, themeBtn, audioBtn]);
}

function mountHeaderUtilities() {
  const headerBar = qs('.site-header__bar');
  if (!headerBar) return;

  // Jangan ganda jika sudah dipasang
  if (qs('.nav-utils', headerBar)) return;

  const actions = qs('.site-nav__actions', headerBar);
  const inlineNav = qs('.site-nav-inline', headerBar);
  const navToggle = qs('[data-nav-toggle]', headerBar);

  if (actions) {
    // Sisipkan grup ID | EN, tema, musik di sisi kiri tombol Masuk/Profil
    actions.insertBefore(buildNavUtilsNode(), actions.firstChild);

    // Untuk layar mobile (< 900px), tampilkan kontrol utilitas ringkas di sebelah tombol hamburger
    if (navToggle) {
      const mobileWrap = el('div', { className: 'site-header__mobile-controls' }, [
        buildNavUtilsNode(),
      ]);
      navToggle.parentNode.insertBefore(mobileWrap, navToggle);
      mobileWrap.appendChild(navToggle);
    }
  } else if (inlineNav) {
    inlineNav.insertBefore(buildNavUtilsNode(), inlineNav.firstChild);
  } else {
    headerBar.appendChild(buildNavUtilsNode());
  }

  syncThemeButtons();
  syncAudioButtons();
}

export async function refreshAuthNavbar() {
  const authLinks = qsa('[data-nav-auth]');
  const registerLinks = qsa('[data-nav-register]');
  if (authLinks.length === 0 && registerLinks.length === 0) return null;

  const user = await fetchSession();
  for (const link of authLinks) {
    if (!user) {
      link.setAttribute('href', `${BASE_PATH}/masuk.html`);
      link.setAttribute('data-i18n', 'nav.login');
      link.textContent = t('nav.login');
      link.classList.remove('btn--indigo');
      link.classList.add('btn--secondary');
    } else if (user.role === 'admin_dinas') {
      link.setAttribute('href', `${BASE_PATH}/dashboard/admin.html`);
      link.setAttribute('data-i18n', 'nav.adminPanel');
      link.textContent = t('nav.adminPanel');
      link.classList.remove('btn--secondary');
      link.classList.add('btn--indigo');
    } else {
      link.setAttribute('href', `${BASE_PATH}/dashboard/umkm.html`);
      link.setAttribute('data-i18n', 'nav.profile');
      link.textContent = t('nav.profile');
      link.classList.remove('btn--indigo');
      link.classList.add('btn--secondary');
    }
  }

  // Sembunyikan tombol "Daftarkan Usaha" di navbar saat pengguna sudah login agar rapi
  for (const regLink of registerLinks) {
    regLink.hidden = Boolean(user);
  }

  return user;
}

export function initSiteChrome() {
  applyInitialTheme();
  mountHeaderUtilities();
  applyTranslations(document);

  window.addEventListener('jogjaloka:langchange', () => {
    syncThemeButtons();
    syncAudioButtons();
  });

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
  initBackgroundAudio();
  refreshAuthNavbar();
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
