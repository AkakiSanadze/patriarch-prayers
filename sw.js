/**
 * Service worker — offline support with fresh-first strategy.
 *
 * ისტორია: v3-მდე ქეშს ყოველთვის პირველად აბრუნებდა, ამიტომ ახალი დეპლოის
 * შემდეგ მომხმარებელს ძველი CSS/JS რჩებოდა. ახლა: ჯერ ქსელი, ქსელის
 * არარსებობისას — ქეში (offline მუშაობს, ონლაინში კი ყოველთვის ახალი ვერსია).
 */
const VERSION = 'v4';
const CACHE = `prayers-${VERSION}`;

// ჩვენი ფაილები — თუ ერთი მაინც არ ჩამოიტვირთა, ინსტალაცია უნდა ჩავარდეს
const CORE = [
  '/',
  '/index.html',
  '/css/variables.css',
  '/css/themes.css',
  '/css/layout.css',
  '/css/components.css',
  '/css/typography.css',
  '/css/a11y.css',
  '/js/app.js',
  '/js/pwa.js',
  '/js/services/storage.js',
  '/js/components/sidebar.js',
  '/js/components/prayer-card.js',
  '/js/components/navigation.js',
  '/js/data/prayers.json',
  '/manifest.json',
  '/assets/icons/icon-192.png',
  '/assets/icons/icon-512.png',
  '/assets/icons/icon-maskable-512.png'
];

// მესამე მხარის ფონტები — მათი ჩავარდნა ინსტალაციას არ აფუჭებს
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Noto+Serif+Georgian:wght@300;400;500;600;700&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&display=swap';

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE);
    try {
      await cache.add(new Request(FONT_CSS, { mode: 'cors' }));
    } catch {
      /* ოფლაინ ფონტები მეორეხარისხოვანია */
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function networkFirst(request, fallbackUrl) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (fallbackUrl) {
      const fallback = await cache.match(fallbackUrl);
      if (fallback) return fallback;
    }
    return new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) {
    // ფონში განახლება (stale-while-revalidate)
    fetch(request).then((response) => {
      if (response && response.ok) cache.put(request, response.clone()).catch(() => {});
    }).catch(() => {});
    return cached;
  }
  try {
    const response = await fetch(request);
    if (response && response.ok) cache.put(request, response.clone()).catch(() => {});
    return response;
  } catch {
    return new Response('Offline', { status: 503 });
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (!request.url.startsWith('http')) return;

  const url = new URL(request.url);

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, '/index.html'));
    return;
  }

  if (url.origin === self.location.origin) {
    // HTML/მონაცემები — ყოველთვის ახალი; დანარჩენი — ქეშიდან, ფონური განახლებით
    if (/\.(?:html|json)$/.test(url.pathname)) {
      event.respondWith(networkFirst(request));
    } else {
      event.respondWith(cacheFirst(request));
    }
    return;
  }

  // სხვა დომენები (ფონტები)
  event.respondWith(cacheFirst(request));
});
