/* Service worker del tablero YPF × Parques Nacionales.
   Estrategia:
     - Recursos propios (HTML, íconos, manifiesto): caché primero.
       El tablero pesa ~380 KB y lleva los datos incrustados, así que una vez
       instalado funciona sin conexión, salvo la cartografía de fondo.
     - Teselas del mapa: red primero con caché de respaldo, de modo que las
       zonas ya visitadas sigan viéndose sin señal.
   Al publicar una versión nueva del tablero, subir el número de VERSION. */

const VERSION = 'v5';
const PROPIO  = `ypf-apn-propio-${VERSION}`;
const TESELAS = `ypf-apn-teselas-${VERSION}`;
const TECHO_TESELAS = 400;

const BASE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './media/portada.webp',
  './media/gondola.webp',
  './media/mostrador.webp'
];

self.addEventListener('install', ev => {
  ev.waitUntil(
    caches.open(PROPIO)
      .then(c => c.addAll(BASE))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', ev => {
  ev.waitUntil(
    caches.keys()
      .then(ks => Promise.all(
        ks.filter(k => k.endsWith(VERSION) === false && k.startsWith('ypf-apn-'))
          .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

async function podar(nombre, techo) {
  const c = await caches.open(nombre);
  const ks = await c.keys();
  if (ks.length > techo) {
    await Promise.all(ks.slice(0, ks.length - techo).map(k => c.delete(k)));
  }
}

self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  const esTesela = /arcgisonline\.com|tile\.openstreetmap\.org/.test(url.hostname);

  if (esTesela) {
    // red primero: si hay señal, la tesela más fresca; si no, la guardada
    ev.respondWith(
      fetch(req).then(res => {
        const copia = res.clone();
        caches.open(TESELAS).then(c => {
          c.put(req, copia);
          podar(TESELAS, TECHO_TESELAS);
        });
        return res;
      }).catch(() => caches.match(req))
    );
    return;
  }

  if (url.origin !== location.origin) return;

  // caché primero para lo propio, con refresco en segundo plano
  ev.respondWith(
    caches.match(req).then(hit => {
      const red = fetch(req).then(res => {
        if (res && res.ok) {
          const copia = res.clone();
          caches.open(PROPIO).then(c => c.put(req, copia));
        }
        return res;
      }).catch(() => hit);
      return hit || red;
    })
  );
});
