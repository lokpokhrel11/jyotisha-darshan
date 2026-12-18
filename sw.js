const scope = self.registration.scope;
const CACHE_PREFIX = 'jyotisha-darshan:' + scope + ':';
const CACHE = CACHE_PREFIX + 'v92';
const chapterShells = new Set([scope, new URL('index.html', scope).href, new URL('about.html', scope).href, new URL('copyright.html', scope).href]);
const offlineAssets = new Set([
  'style.css',
  'fonts/fonts.css',
  'app.js',
  'course-schedule.js',
  'district-sunrise.js',
  'nakshatra-data.js',
  'nakshatra-lab.js',
  'home-tools.js',
  'manifest.webmanifest',
  'icon.svg',
  'lok-pokhrel.jpg',
  'site-search.js',
  'search-index.ne.json',
  'search-index.en.json'
].map(path => new URL(path, scope).href));

self.addEventListener('install', event => {
  const requests = [...chapterShells, ...offlineAssets]
    .map(url => new Request(url, { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(requests)));
});

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || !url.href.startsWith(scope)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    let response;
    try {
      response = await fetch(request);
    } catch {
      const saved = await cache.match(request);
      if (saved) return saved;

      url.search = '';
      url.hash = '';
      if (request.mode === 'navigate' && chapterShells.has(url.href)) {
        return await cache.match(url.href) || Response.error();
      }
      if (offlineAssets.has(url.href)) {
        return await cache.match(url.href) || Response.error();
      }
      return Response.error();
    }

    if (response.ok) {
      try {
        await cache.put(request, response.clone());
      } catch {
        // A cache write failure should not prevent online reading.
      }
    }
    return response;
  })());
});
