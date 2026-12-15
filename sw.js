const CACHE = 'kalasa-v1';
const BASE = [
  './', 'demarrage.html', 'login.html', 'manifest.json', 'icone.svg',
  'kalasa.css', 'kalasa-db.js', 'kalasa-ui.js', 'pwa.js'
];
const CDN = ['cdn.jsdelivr.net', 'esm.sh', 'cdnjs.cloudflare.com'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.allSettled(BASE.map(f => c.add(f))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(k.filter(n => n.startsWith('kalasa-') && n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const local = url.origin === location.origin;
  if (!local && !CDN.includes(url.hostname)) return; // Supabase n'est jamais mis en cache

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const rep = await fetch(req);
      if (rep.ok) cache.put(req, rep.clone());
      return rep;
    } catch {
      const copie = await cache.match(req, { ignoreSearch: local });
      if (copie) return copie;
      if (req.mode === 'navigate') return (await cache.match('demarrage.html')) || Response.error();
      return Response.error();
    }
  })());
});