// Service worker: la app abre sin conexión. Subir VERSION cada vez que cambien los archivos.
const VERSION = 'plato-v1.0.1';
const ARCHIVOS = [
  './', 'index.html', 'css/styles.css', 'manifest.webmanifest',
  'js/app.js', 'js/calculos.js', 'js/comidas.js', 'js/almacen.js', 'js/ics.js',
  'icons/icono.svg', 'icons/icono-192.png', 'icons/icono-512.png', 'fonts/inter.woff2',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(claves => Promise.all(claves.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Red primero, caché si no hay conexión.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copia = res.clone();
        caches.open(VERSION).then(c => c.put(e.request, copia));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r ?? caches.match('index.html'))),
  );
});

// Tocar la notificación abre la app en "Qué como".
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window' }).then(ventanas => {
      const abierta = ventanas.find(v => 'focus' in v);
      if (abierta) return abierta.navigate('./#comer').then(v => v?.focus());
      return self.clients.openWindow('./#comer');
    }),
  );
});
