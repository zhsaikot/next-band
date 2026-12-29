// Built with a release-specific list of NextBand static resources.
// Never cache requests to other GitHub Pages projects or APIs.
const VERSION = __NB_VERSION__;
const FILES = __NB_FILES__;
const scope = new URL(self.registration.scope);
const prefix = 'nextband-pwa:' + scope.href + ':';
const cacheName = prefix + VERSION;
const urls = FILES.map(file => new URL(file, scope).href);
const known = new Set(urls);
const shell = new URL('index.html', scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    // All core assets must succeed before offline availability is advertised.
    await cache.addAll(urls.map(url => new Request(url, { cache: 'reload', credentials: 'same-origin' })));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  // HashRouter navigation uses the same entry point regardless of query/hash.
  const isEntry = request.mode === 'navigate' &&
    (url.pathname === scope.pathname || url.pathname === new URL('index.html', scope).pathname);
  if (isEntry) {
    // A coherent cached shell is kept until the next release activates.
    event.respondWith((async () => {
      const cache = await caches.open(cacheName);
      return (await cache.match(shell)) || fetch(request);
    })());
    return;
  }
  if (!known.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(request)) || fetch(request);
  })());
});
