const CACHE = 'kalasa-v7';

const FICHIERS = [
  './', 'demarrage', 'login', 'etablissement', 'annee', 'classe', 'eleve',
  'parent', 'personnel', 'presence', 'note', 'horaire', 'finance', 'message',
  'audit', 'droits', 'utilisateurs', 'activation', 'activation-parent',
  'espace-eleve', 'espace-parent', 'secretariat'
].map(p => p === './' ? p : p + '.html').concat([
  'kalasa-db.js', 'kalasa-ui.js', 'kalasa-doc.js', 'kalasa-verif.js',
  'bulletin-modele.js', 'kalasa.css', 'manifest.json'
]);

// Même clé pour /note.html, /note et /note?x=1
function cle(adresse) {
  const u = new URL(adresse, self.registration.scope);
  if (u.origin !== self.location.origin) return u.href;
  return u.origin + u.pathname.replace(/\.html$/, '').replace(/\/index$/, '/');
}

async function garder(adresse, reponse) {
  if (!reponse.ok) return;
  // Une réponse redirigée doit être reconstruite avant la mise en cache
  const copie = reponse.redirected
    ? new Response(await reponse.blob(), { status: 200, headers: reponse.headers })
    : reponse;
  const cache = await caches.open(CACHE);
  await cache.put(cle(adresse), copie);
}

self.addEventListener('install', e => {
  e.waitUntil(
    Promise.allSettled(FICHIERS.map(async f =>
      garder(f, await fetch(f, { cache: 'reload' }))
    )).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(noms => Promise.all(noms
        .filter(n => n.startsWith('kalasa') && n !== CACHE)
        .map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || !url.protocol.startsWith('http')) return;
  // Les données Supabase ne passent jamais par le cache
  if (url.hostname.endsWith('.supabase.co')) return;

  e.respondWith((async () => {
    try {
      const rep = await fetch(req);
      if (!rep.redirected) e.waitUntil(garder(req.url, rep.clone()));
      return rep;
    } catch (err) {
      const cache = await caches.open(CACHE);
      return (await cache.match(cle(req.url))) || Response.error();
    }
  })());
});