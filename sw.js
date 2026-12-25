// Diisi saat build oleh vite.config.ts
const VERSION = '67a8c25170'
const FILES = ["./","assets/index-zQVi0ob-.js","assets/belajar-tiu-Cdfdg9wa.js","assets/belajar-tkp-1f3uU0FK.js","assets/belajar-twk-CDy--k2c.js","assets/diagnostik-icbVqHUL.js","assets/lessons-CSc5VkKz.js","assets/tryout-1-IAMvesVF.js","assets/tryout-2-GkO6sKCy.js","assets/index-BoOHUMW7.css","assets/jakarta-CR8a237g.woff2","icon-180.png","icon-192.png","icon-512.png","icon.svg","manifest.webmanifest"]
const CACHE = 'ruang-skd-' + VERSION

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))))
})
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith('ruang-skd-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})
// Versi baru menunggu sampai pengguna menekan "Muat ulang", agar ujian tidak terputus.
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting() })
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL(self.registration.scope).pathname)) return
  if (e.request.mode === 'navigate') {
    e.respondWith(caches.match('./', { cacheName: CACHE }).then(r => r || fetch(e.request)))
    return
  }
  e.respondWith(caches.match(e.request, { cacheName: CACHE, ignoreSearch: true }).then(r => r || fetch(e.request)))
})
