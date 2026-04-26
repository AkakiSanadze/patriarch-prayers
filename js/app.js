/**
 * App — main entry point
 */
import { initSidebar } from './components/sidebar.js';
import { initNavigation, goToPrayer, navigate } from './components/navigation.js';
import { registerSW } from './pwa.js';
import Storage from './services/storage.js';

/* ── State ── */
let prayers = [];

/* ── DOM refs ── */
const cardEl = document.getElementById('prayer-card');

/* ── Theme toggle ── */
function initTheme() {
  const saved = Storage.get('theme', 'light');
  document.documentElement.setAttribute('data-theme', saved);
  updateThemeIcon(saved);

  document.getElementById('theme-toggle').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    Storage.set('theme', next);
    updateThemeIcon(next);
  });
}

function updateThemeIcon(theme) {
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.textContent = theme === 'dark' ? '☀' : '🌙';
}

/* ── Font size toggle ── */
function initFontSize() {
  const saved = Storage.get('fontSize', 'medium');
  document.documentElement.setAttribute('data-font-size', saved);

  const sizes = ['small', 'medium', 'large'];
  let idx = sizes.indexOf(saved);
  if (idx === -1) idx = 1;

  document.getElementById('font-toggle').addEventListener('click', () => {
    idx = (idx + 1) % sizes.length;
    const size = sizes[idx];
    document.documentElement.setAttribute('data-font-size', size);
    Storage.set('fontSize', size);
  });
}

/* ── Progress saving ── */
function saveProgress(index) {
  Storage.set('lastPrayer', index);
}

function restoreProgress() {
  const saved = Storage.get('lastPrayer', 0);
  return Math.min(saved, prayers.length - 1);
}

/* ── Init ── */
async function init() {
  // Load data from JSON
  try {
    const resp = await fetch('js/data/prayers.json');
    prayers = await resp.json();
  } catch {
    cardEl.innerHTML = '<div class="card-body"><p class="prayer-text">ლოცვების ჩატვირთვა ვერ მოხერხდა.</p></div>';
    return;
  }

  // Init components
  initSidebar({ onGoToPrayer: (i) => goToPrayer(i) });

  initNavigation(prayers, {
    onPrayerChanged: saveProgress
  });

  // Wire nav buttons
  document.getElementById('prev-btn').addEventListener('click', () => navigate(-1));
  document.getElementById('next-btn').addEventListener('click', () => navigate(1));

  // Theme + font toggles
  initTheme();
  initFontSize();

  // Restore progress
  const startIdx = restoreProgress();
  goToPrayer(startIdx);

  // Register Service Worker for offline
  registerSW();
}

// Boot
init();