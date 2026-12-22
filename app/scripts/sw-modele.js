/** Modèle du service worker (hors connexion). */
/* Service worker de Biche InShape : toute l'app est gardée dans le téléphone et marche sans réseau.
   Une nouvelle version (mise en ligne par Mewen) s'installe toute seule ; elle sert dès la prochaine ouverture.
   Les données d'Yléna ne sont pas ici : elles restent dans IndexedDB, jamais effacées par une mise à jour. */
const CACHE = 'biche-inshape-__VERSION__';
const FICHIERS = __FICHIERS__;

self.addEventListener('install', (e) => {
  // « reload » : tout est repris du site. Sans cela, le téléphone peut ressortir un fichier de l'ancienne version
  // (l'hébergeur autorise à les garder 10 minutes) et mélanger deux versions : écran blanc.
  const frais = FICHIERS.map((f) => new Request(f, { cache: 'reload' }));
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(frais))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((cles) => Promise.all(cles.filter((k) => k.startsWith('biche-inshape-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  if (r.mode === 'navigate') {
    // Page de l'app : la version gardée, même sans réseau (l'adresse peut porter ?date=…).
    e.respondWith(caches.match('./', { ignoreSearch: true, ignoreVary: true }).then((m) => m || fetch(r)));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true, ignoreVary: true }).then((m) => m || fetch(r)));
});
