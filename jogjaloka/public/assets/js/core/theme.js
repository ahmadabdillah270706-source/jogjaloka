/**
 * Pengelola tema Terang / Gelap ("Editorial Elegant") JogjaLoka.
 * Menyimpan preferensi UI (non-sensitif) di localStorage agar tetap konsisten antar halaman.
 */

const STORAGE_KEY = 'jogjaloka_theme';

export function getTheme() {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark' || attr === 'light') return attr;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Abaikan bila penyimpanan peramban dibatasi
  }
  return 'light';
}

export function setTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', next);
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Abaikan
  }
  syncThemeButtons(next);
  window.dispatchEvent(new CustomEvent('jogjaloka:themechange', { detail: { theme: next } }));
  return next;
}

export function toggleTheme() {
  return setTheme(getTheme() === 'dark' ? 'light' : 'dark');
}

export function applyInitialTheme() {
  const theme = getTheme();
  document.documentElement.setAttribute('data-theme', theme);
  return theme;
}

function createThemeIcon(isDark) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '18');
  svg.setAttribute('height', '18');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.9');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  if (isDark) {
    // Ikon matahari: klik untuk beralih ke mode terang
    const circle = document.createElementNS(ns, 'circle');
    circle.setAttribute('cx', '12');
    circle.setAttribute('cy', '12');
    circle.setAttribute('r', '4');
    svg.appendChild(circle);
    const rays = document.createElementNS(ns, 'path');
    rays.setAttribute('d', 'M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41');
    svg.appendChild(rays);
  } else {
    // Ikon bulan: klik untuk beralih ke mode gelap
    const moon = document.createElementNS(ns, 'path');
    moon.setAttribute('d', 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z');
    svg.appendChild(moon);
  }
  return svg;
}

export function syncThemeButtons(theme = getTheme()) {
  const isDark = theme === 'dark';
  const lang = document.documentElement.lang === 'en' ? 'en' : 'id';
  const label = isDark
    ? (lang === 'en' ? 'Switch to light mode' : 'Ganti ke mode terang')
    : (lang === 'en' ? 'Switch to dark mode' : 'Ganti ke mode gelap');

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(isDark));
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
    while (btn.firstChild) btn.removeChild(btn.firstChild);
    btn.appendChild(createThemeIcon(isDark));
  });
}
