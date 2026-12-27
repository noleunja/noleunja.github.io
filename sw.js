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

const PLAY_CACHE_PREFIX = 'noleunja-play-';
const PLAY_CACHE = PLAY_CACHE_PREFIX + 'v1';
const PLAY_LOCALES = new Set(['en', 'es', 'ja']);
const PLAY_OFFLINE = '/play-offline.html';
const PLAY_PAGES = ['/', PLAY_OFFLINE, ...Array.from(PLAY_LOCALES).flatMap((locale) => [
  `/${locale}/`,
  `/${locale}${PLAY_OFFLINE}`,
])];
const PLAY_ASSETS = [
  '/assets/play.css',
  '/assets/detail.css',
  '/assets/store.js',
  '/assets/play-pwa.js',
  '/assets/moonlit.jpg',
  '/assets/yolk-arcade.webp',
  '/assets/stamp-book.webp',
  '/assets/chicken-tank.webp',
];

async function playNetworkFirst(request, cacheKey, fallback) {
  const cache = await caches.open(PLAY_CACHE);
  let response;
  try {
    response = await fetch(request);
  } catch {
    return (await cache.match(cacheKey)) ??
      (fallback ? await cache.match(fallback) : undefined) ?? Response.error();
  }

  if (response.ok) {
    try {
      await cache.put(cacheKey, response.clone());
    } catch {
      // An unavailable cache must not block the live site.
    }
  }
  return response;
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const calculator = await caches.open(CALCULATOR_CACHE);
    const play = await caches.open(PLAY_CACHE);
    await Promise.all([
      calculator.addAll([CALCULATOR_PATH, ...CALCULATOR_ASSETS]),
      play.addAll([...PLAY_PAGES, ...PLAY_ASSETS]),
    ]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name === 'calculator-web-v1' ||
      (name.startsWith(PLAY_CACHE_PREFIX) && name !== PLAY_CACHE),
    ).map((name) => caches.delete(name)));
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

  if (event.request.mode === 'navigate') {
    const segment = url.pathname.split('/')[1];
    const prefix = PLAY_LOCALES.has(segment) ? `/${segment}` : '';
    const path = url.pathname.slice(prefix.length).replace(/\/index\.html$/, '/') || '/';
    if (path === '/' || path.startsWith('/details/')) {
      event.respondWith(playNetworkFirst(event.request, prefix + path, prefix + PLAY_OFFLINE));
      return;
    }
  }

  if (PLAY_ASSETS.includes(url.pathname)) {
    event.respondWith(playNetworkFirst(event.request, url.pathname));
    return;
  }

  if (CALCULATOR_ASSETS.includes(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CALCULATOR_CACHE);
      return (await cache.match(event.request)) ?? fetch(event.request);
    })());
  }
});
