const CACHE = 'prayers-v3';
const ASSETS = [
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
  'https://fonts.googleapis.com/css2?family=Noto+Serif+Georgian:wght@300;400;500;600;700&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&display=swap'
];

// Install: cache all assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))
      );
    })
  );
  self.clients.claim();
});

// Fetch: cache-first, network fallback
self.addEventListener('fetch', (event) => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') return;

  // Skip chrome-extension, chrome-search, and other non-http(s) requests
  if (!event.request.url.startsWith('http')) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;

      return fetch(event.request).then((response) => {
        // Cache successful responses for future offline use
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE).then((cache) => {
            cache.put(event.request, clone).catch(() => {
              // Ignore cache errors (e.g., chrome-extension requests)
            });
          });
        }
        return response;
      }).catch(() => {
        // If both cache and network fail, show fallback
        if (event.request.destination === 'document') {
          return caches.match('/');
        }
        return new Response('Offline', { status: 503 });
      });
    })
  );
});