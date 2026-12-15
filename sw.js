// KALASA - service worker
const CACHE = 'kalasa-v4';
const BASE = [
  './', 'demarrage.html', 'login.html', 'index.html', 'presence.html', 'note.html',
  'horaire.html', 'classe.html', 'eleve.html', 'espace-eleve.html', 'espace-parent.html',
  'manifest.json', 'pwa.js', 'kalasa.css', 'kalasa-db.js', 'kalasa-ui.js',
  'kalasa-doc.js', 'kalasa-verif.js', 'bulletin-modele.js',
  'icone-192.png', 'icone-512.png', 'icone-maskable-512.png', 'apple-touch-icon.png',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'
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