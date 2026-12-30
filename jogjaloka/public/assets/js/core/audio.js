/**
 * Pengelola musik latar terpusat (singleton) JogjaLoka.
 * Menggunakan file audio unggahan resmi di assets/audio/jogjaloka-bgm.mp3 (loop, tanpa SFX).
 * Menghormati kebijakan autoplay browser modern tanpa menimbulkan error.
 */
import { BASE_PATH } from '../config.js';

const ENABLED_KEY = 'jogjaloka_bgm_enabled';
const TIME_KEY = 'jogjaloka_bgm_time';
const AUDIO_SRC = `${BASE_PATH}/assets/audio/jogjaloka-bgm.mp3`;

let audioEl = null;
let isPlaying = false;
let lastSavedAt = 0;
let gestureBound = false;

function readEnabledPref() {
  try {
    const raw = window.localStorage.getItem(ENABLED_KEY);
    // Default ON agar percobaan autoplay dilakukan pada kunjungan pertama
    if (raw === null) return true;
    return raw === '1';
  } catch {
    return true;
  }
}

function saveEnabledPref(enabled) {
  try {
    window.localStorage.setItem(ENABLED_KEY, enabled ? '1' : '0');
  } catch {
    // Abaikan
  }
}

function readSavedTime() {
  try {
    const val = Number(window.sessionStorage.getItem(TIME_KEY));
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

function saveCurrentTime(force = false) {
  if (!audioEl) return;
  const now = Date.now();
  if (!force && now - lastSavedAt < 1000) return;
  lastSavedAt = now;
  try {
    window.sessionStorage.setItem(TIME_KEY, String(audioEl.currentTime || 0));
  } catch {
    // Abaikan
  }
}

function createMusicIcon(playing) {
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

  // Not musik dasar
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', 'M9 18V5l12-2v13');
  svg.appendChild(path);

  const c1 = document.createElementNS(ns, 'circle');
  c1.setAttribute('cx', '6');
  c1.setAttribute('cy', '18');
  c1.setAttribute('r', '3');
  svg.appendChild(c1);

  const c2 = document.createElementNS(ns, 'circle');
  c2.setAttribute('cx', '18');
  c2.setAttribute('cy', '16');
  c2.setAttribute('r', '3');
  svg.appendChild(c2);

  if (!playing) {
    // Garis silang saat musik mati/dijeda
    const slash = document.createElementNS(ns, 'path');
    slash.setAttribute('d', 'M3 3l18 18');
    svg.appendChild(slash);
  }
  return svg;
}

export function syncAudioButtons() {
  const lang = document.documentElement.lang === 'en' ? 'en' : 'id';
  const prefOn = readEnabledPref();
  const active = isPlaying;
  let label;
  if (active) {
    label = lang === 'en' ? 'Turn off background music' : 'Matikan musik latar';
  } else if (prefOn) {
    label = lang === 'en' ? 'Play background music' : 'Putar musik latar';
  } else {
    label = lang === 'en' ? 'Turn on background music' : 'Nyalakan musik latar';
  }

  document.querySelectorAll('[data-audio-toggle]').forEach((btn) => {
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
    while (btn.firstChild) btn.removeChild(btn.firstChild);
    btn.appendChild(createMusicIcon(active));
  });
}

function ensureAudio() {
  if (audioEl) return audioEl;
  audioEl = new window.Audio(AUDIO_SRC);
  audioEl.loop = true;
  audioEl.preload = 'metadata';
  audioEl.volume = 0.28;

  const savedTime = readSavedTime();
  if (savedTime > 0) {
    const restore = () => {
      try {
        if (audioEl.duration && savedTime < audioEl.duration) {
          audioEl.currentTime = savedTime;
        }
      } catch {
        // Abaikan
      }
    };
    if (audioEl.readyState >= 1) {
      restore();
    } else {
      audioEl.addEventListener('loadedmetadata', restore, { once: true });
    }
  }

  audioEl.addEventListener('play', () => {
    isPlaying = true;
    syncAudioButtons();
  });

  audioEl.addEventListener('pause', () => {
    isPlaying = false;
    saveCurrentTime(true);
    syncAudioButtons();
  });

  audioEl.addEventListener('timeupdate', () => saveCurrentTime(false));
  window.addEventListener('pagehide', () => saveCurrentTime(true));
  window.addEventListener('beforeunload', () => saveCurrentTime(true));

  return audioEl;
}

function unbindGestureFallback() {
  if (!gestureBound) return;
  gestureBound = false;
  document.removeEventListener('pointerdown', handleFirstGesture);
  document.removeEventListener('keydown', handleFirstGesture);
}

function handleFirstGesture(event) {
  // Jangan bentrok jika klik langsung pada tombol musik (ditangani toggleAudio)
  if (event.target && event.target.closest && event.target.closest('[data-audio-toggle]')) {
    unbindGestureFallback();
    return;
  }
  unbindGestureFallback();
  if (readEnabledPref() && !isPlaying) {
    tryPlay();
  }
}

function bindGestureFallback() {
  if (gestureBound) return;
  gestureBound = true;
  document.addEventListener('pointerdown', handleFirstGesture, { passive: true });
  document.addEventListener('keydown', handleFirstGesture, { passive: true });
}

function tryPlay() {
  const audio = ensureAudio();
  const result = audio.play();
  if (result && typeof result.then === 'function') {
    result
      .then(() => {
        isPlaying = true;
        unbindGestureFallback();
        syncAudioButtons();
      })
      .catch(() => {
        // Autoplay diblokir browser: tunggu interaksi pengguna tanpa error konsol
        isPlaying = false;
        syncAudioButtons();
        if (readEnabledPref()) {
          bindGestureFallback();
        }
      });
  }
}

export function toggleAudio() {
  const audio = ensureAudio();
  unbindGestureFallback();
  if (isPlaying || !audio.paused) {
    saveEnabledPref(false);
    audio.pause();
    isPlaying = false;
    syncAudioButtons();
    return false;
  }
  saveEnabledPref(true);
  tryPlay();
  return true;
}

export function initBackgroundAudio() {
  ensureAudio();
  syncAudioButtons();
  if (readEnabledPref()) {
    tryPlay();
  }
}
