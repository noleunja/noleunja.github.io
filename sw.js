const CALCULATOR_CACHE = 'calculator-web-v2';
const CALCULATOR_PATH = '/calculator/';
const CALCULATOR_ASSETS = [
  '/calculator/index.html',
  '/manifest.webmanifest',
  '/assets/index-BCZJyxTd.js',
  '/assets/index-RPtDcTDF.css',
  '/pwa-icon.svg',
  '/pwa-maskable.svg',
  '/vite.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CALCULATOR_CACHE);
    await cache.addAll([CALCULATOR_PATH, ...CALCULATOR_ASSETS]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    await caches.delete('calculator-web-v1');
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (event.request.mode === 'navigate' && url.pathname === CALCULATOR_PATH) {
    event.respondWith(fetch(event.request).catch(async () => {
      const cache = await caches.open(CALCULATOR_CACHE);
      return (await cache.match(CALCULATOR_PATH)) ?? Response.error();
    }));
    return;
  }

  if (CALCULATOR_ASSETS.includes(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CALCULATOR_CACHE);
      return (await cache.match(event.request)) ?? fetch(event.request);
    })());
  }
});
