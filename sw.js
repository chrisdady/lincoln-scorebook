/* Lincoln Live Scorebook service worker: offline copy of every file.
 * To release an update: change VERSION (and the label in tools/build_index.py),
 * then publish. The new version downloads in the background and only takes over
 * after the app is fully closed and opened again (no skipWaiting), so the code
 * never changes in the middle of a game.
 */
const VERSION = 'v108-standalone-7-locked-1';
const CACHE = 'lsb-' + VERSION;
const FILES = [
  './',
  './index.html',
  './forget.html',
  './lock.json',
  './app.enc',
  './manifest.webmanifest',
  './apple-touch-icon.png',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './fonts/7cHpv4kjgoGqM7E_A8s5ynghnQci.woff2',
  './fonts/7cHpv4kjgoGqM7E_Ass5ynghnQci.woff2',
  './fonts/7cHpv4kjgoGqM7E_DMs5ynghnQ.woff2',
  './fonts/7cHqv4kjgoGqM7E30-8s51ostz0rdg.woff2',
  './fonts/7cHqv4kjgoGqM7E30-8s6Fostz0rdom9.woff2',
  './fonts/7cHqv4kjgoGqM7E30-8s6Vostz0rdom9.woff2',
  './fonts/7cHqv4kjgoGqM7E3_-gs51ostz0rdg.woff2',
  './fonts/7cHqv4kjgoGqM7E3_-gs6Fostz0rdom9.woff2',
  './fonts/7cHqv4kjgoGqM7E3_-gs6Vostz0rdom9.woff2',
  './fonts/HTxwL3I-JCGChYJ8VI-L6OO_au7B4-Lwz3bWuYMBYro.woff2',
  './fonts/HTxwL3I-JCGChYJ8VI-L6OO_au7B4-Lwz3jWuYMBYrp0xg.woff2',
  './fonts/HTxwL3I-JCGChYJ8VI-L6OO_au7B4-Lwz3nWuYMBYrp0xg.woff2',
  './fonts/HTxwL3I-JCGChYJ8VI-L6OO_au7B46r2z3bWuYMBYro.woff2',
  './fonts/HTxwL3I-JCGChYJ8VI-L6OO_au7B46r2z3jWuYMBYrp0xg.woff2',
  './fonts/HTxwL3I-JCGChYJ8VI-L6OO_au7B46r2z3nWuYMBYrp0xg.woff2',
  './fonts/HTxwL3I-JCGChYJ8VI-L6OO_au7B4873z3bWuYMBYro.woff2',
  './fonts/HTxwL3I-JCGChYJ8VI-L6OO_au7B4873z3jWuYMBYrp0xg.woff2',
  './fonts/HTxwL3I-JCGChYJ8VI-L6OO_au7B4873z3nWuYMBYrp0xg.woff2',
  './fonts/fonts.css',
  './seed/db.json.enc',
  './blobs/0d20f4c58f443fb40c8311d7fdbb9901.pdf.enc',
  './blobs/67268ae23c052cbcdf67e7459d5d5a4c.pdf.enc',
  './blobs/86762acc0a156ae05c683d4af183e77f.pdf.enc',
  './blobs/bbef15ee999338819c82d9fc87feccc4.pdf.enc',
  './blobs/c815da3b3fcc7ec894a663cbe5811245.pdf.enc',
  './blobs/e430ff4e3a94089c91c20356376453ff.pdf.enc'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('lsb-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // ?fresh=: the scorebook asks the site itself (approved finals); network first, the saved copy only when offline.
  if (url.searchParams.has('fresh')) {
    e.respondWith(fetch(req, { cache: 'no-store' }).catch(() => caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true })).then(r => r || Response.error())));
    return;
  }
  if (req.mode === 'navigate') {
    // Any page open (with or without ?query) gets this version's index.html.
    e.respondWith(caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true }).then(r => r || c.match('./index.html')))
      .then(r => r || fetch(req)));
    return;
  }
  e.respondWith(caches.open(CACHE).then(c => c.match(req, { ignoreSearch: true }))
    .then(r => r || fetch(req)));
});
