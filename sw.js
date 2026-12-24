// VFCEO — Venezuela Freestyle CEO · funciona sin conexión una vez instalado
const CACHE = 'vfceo-v2.5.6';
const FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './build/icon-192.png',
  './build/icon-512.png',
  './build/icon-192-maskable.png',
  './build/icon-512-maskable.png',
  './src/mods/vfceo/assets/vfceo-logo.png',
  './src/mods/vfceo/assets/creador-yero.jpg',
  './src/mods/vfceo/assets/lfv-logo.png',
  './src/mods/vfceo/assets/rsg-logo.png',
  './src/mods/vfceo/assets/crv-logo.png',
  './src/mods/vfceo/assets/knockout-logo.png',
  './src/mods/vfceo/assets/rdp-logo.png',
  './src/mods/vfceo/assets/apartaco-logo.png',
  './src/mods/vfceo/assets/jueces/horus_de_la_tierra.png',
  './src/mods/vfceo/data/venezuela.json',
  './src/mods/vfceo/data/competencias.json',
  './src/mods/vfceo/data/hosts_jurados.json',
  './src/mods/vfceo/data/eventos_modales.json',
  './src/mods/vfceo/data/batallas_virales.json',
  './src/mods/vfceo/data/chinazo.json',
  './src/mods/vfceo/assets/chinazo-imigrante.jpg',
  './src/mods/vfceo/data/credits.json',
  './src/mods/vfceo/data/vfceo-data-bundle.js',
  './src/mods/vfceo/logic/vfceo-engine.js',
  './src/mods/vfceo/ui/vfceo-theme.css',
  './src/mods/vfceo/ui/vfceo-ui.js'
];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // primero la red (para recibir actualizaciones); si no hay conexión, lo guardado
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
