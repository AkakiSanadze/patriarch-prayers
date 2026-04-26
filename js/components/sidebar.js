/**
 * Sidebar component — navigation, toggle, focus trap, keyboard
 */
let sidebarEl, overlayEl, menuBtn, navList;
let onNavigate = null;

export function initSidebar({ onGoToPrayer }) {
  sidebarEl = document.getElementById('sidebar');
  overlayEl = document.getElementById('overlay');
  menuBtn = document.getElementById('menu-btn');
  navList = document.getElementById('nav-list');

  onNavigate = onGoToPrayer;

  // Event listeners
  menuBtn.addEventListener('click', toggleSidebar);
  overlayEl.addEventListener('click', closeSidebar);
  document.addEventListener('keydown', onKeyDown);
}

export function renderNav(prayers, currentIndex) {
  navList.innerHTML = prayers.map((p, i) => `
    <li class="nav-item">
      <button
        data-index="${i}"
        ${i === currentIndex ? 'class="active" aria-current="true"' : ''}
      >
        <span class="nav-num">${i + 1}</span>
        <span>${p.title}</span>
      </button>
    </li>
  `).join('');

  // Delegate click events
  navList.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.index, 10);
      if (onNavigate) onNavigate(idx);
      closeSidebar();
    });
  });
}

export function toggleSidebar() {
  const isOpen = sidebarEl.classList.contains('open');
  sidebarEl.classList.toggle('open');
  overlayEl.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', !isOpen);
  if (!isOpen) {
    // Focus trap: focus first nav item
    const firstBtn = navList.querySelector('button');
    if (firstBtn) firstBtn.focus();
  }
}

export function closeSidebar() {
  sidebarEl.classList.remove('open');
  overlayEl.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.focus();
}

function onKeyDown(e) {
  if (e.key === 'Escape' && sidebarEl.classList.contains('open')) {
    closeSidebar();
  }
}