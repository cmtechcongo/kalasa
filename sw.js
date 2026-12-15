// KALASA - service worker
const CACHE = 'kalasa-v3';
const BASE = [
  './', 'demarrage.html', 'login.html', 'manifest.json', 'pwa.js',
  'kalasa.css', 'kalasa-db.js', 'kalasa-ui.js',
  'icone-192.png', 'icone-512.png', 'icone-maskable-512.png', 'apple-touch-icon.png'
];
const CDN = ['cdn.jsdelivr.net', 'esm.sh', 'cdnjs.cloudflare.com'];

// Installation : un fichier absent ne bloque pas les autres
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.allSettled(BASE.map(f => c.add(f))))
      .then(() => self.skipWaiting())
  );
});

// Activation : suppression des anciens caches
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(noms => Promise.all(
        noms.filter(n => n.startsWith('kalasa-') && n !== CACHE).map(n => caches.delete(n))
      ))
      .then(() => self.clients.claim())
  );
});

// Réseau d'abord, copie locale si hors connexion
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
      if (rep.ok) e.waitUntil(cache.put(req, rep.clone()));
      return rep;
    } catch {
      const copie = await cache.match(req, { ignoreSearch: local });
      if (copie) return copie;
      if (req.mode === 'navigate') {
        const accueil = await cache.match('demarrage.html');
        if (accueil) return accueil;
      }
      return Response.error();
    }
  })());
});