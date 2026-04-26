/**
 * Navigation component — prev/next buttons, keyboard arrows, swipe
 */
import { renderNav } from './sidebar.js';
import { renderPrayer } from './prayer-card.js';

let prayers = [];
let current = 0;
let onPrayerChange = null;

export function initNavigation(prayersData, { onPrayerChanged }) {
  prayers = prayersData;
  onPrayerChange = onPrayerChanged;
}

export function getCurrentIndex() {
  return current;
}

export function goTo(index) {
  if (index < 0 || index >= prayers.length) return;
  current = index;
  renderCurrentPrayer();
  if (onPrayerChange) onPrayerChange(current);
}

export function navigate(direction) {
  goTo(Math.max(0, Math.min(prayers.length - 1, current + direction)));
}

export function renderCurrentPrayer() {
  const p = prayers[current];
  const cardEl = document.getElementById('prayer-card');
  const titleEl = document.getElementById('header-title');
  const counterEl = document.getElementById('counter');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const liveRegion = document.getElementById('a11y-live');

  titleEl.textContent = p.title;
  counterEl.textContent = `${current + 1} / ${prayers.length}`;
  prevBtn.disabled = current === 0;
  nextBtn.disabled = current === prayers.length - 1;

  cardEl.innerHTML = renderPrayer(p);
  renderNav(prayers, current);

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Announce for screen readers
  if (liveRegion) {
    liveRegion.textContent = `${p.title} — ${current + 1} / ${prayers.length}`;
  }

  // Update page title for SEO
  document.title = `${p.title} — პატრიარქის ლოცვანი`;
}

export function goToPrayer(index) {
  goTo(index);
}

// Keyboard arrow navigation
document.addEventListener('keydown', (e) => {
  // Don't navigate if we're typing in an input or sidebar is open
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  if (document.getElementById('sidebar')?.classList.contains('open')) return;

  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    navigate(-1);
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    navigate(1);
  }
});

// Touch swipe
let touchStartX = 0;
let touchStartY = 0;
document.addEventListener('touchstart', (e) => {
  if (e.touches.length === 1) {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }
}, { passive: true });

document.addEventListener('touchend', (e) => {
  if (e.changedTouches.length !== 1) return;
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  // Only horizontal swipes (ignore vertical scrolling)
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    if (dx < 0) navigate(1);  // swipe left → next
    else navigate(-1);        // swipe right → prev
  }
});