// Menggantikan service worker lama: hapus cache aplikasi, lalu biarkan halaman pengalih dimuat dari jaringan.
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting() })
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ruang-skd-')).map(k => caches.delete(k)))).then(() => self.clients.claim()),
))
