// Primero intenta la red (para recibir actualizaciones); sin internet usa la copia guardada.
const CACHE = 'nosotros-v6'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) {
          const copia = res.clone()
          e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copia)))
        }
        return res
      })
      .catch(() => caches.match(e.request)),
  )
})
