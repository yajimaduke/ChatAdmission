// Only keep the public offline message. Chat, translation, credentials and
// navigation responses are never written to Cache Storage.
const offlineCache = 'admi-offline-v1';
const offlinePage = '/offline.html';
self.addEventListener('install', event => {
  event.waitUntil(caches.open(offlineCache).then(cache => cache.add(offlinePage)));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('admi-offline-') && name !== offlineCache)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || request.mode !== 'navigate' || url.origin !== self.location.origin ||
      !['/', '/index.html'].includes(url.pathname)) return;
  event.respondWith(fetch(request).catch(() => caches.match(offlinePage)));
});
