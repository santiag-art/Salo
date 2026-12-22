// Primero intenta la red (para recibir actualizaciones); sin internet usa la copia guardada.
const CACHE = 'nosotros-v34'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('nosotros-v') && k !== CACHE && k !== 'nosotros-v2').map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
)
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return
  if (new URL(e.request.url).pathname.endsWith('/eterna-recordatorios.ics')) {
    // Archivo de recordatorios guardado por la app: se entrega como calendario para que Safari ofrezca agregarlo.
    e.respondWith(
      caches.open('eterna-ics').then((c) => c.match(e.request.url)).then(
        (r) => r || new Response('Vuelve a la app y toca «Agregar al calendario».', { status: 404 }),
      ),
    )
    return
  }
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
