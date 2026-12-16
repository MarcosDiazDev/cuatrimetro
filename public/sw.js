const CACHE = 'cuatrimetro-v1.0.1';
const SHELL = ['/index.html', '/manifest.webmanifest', '/favicon.svg'];

async function precachear() {
  const cache = await caches.open(CACHE);
  await Promise.all(
    SHELL.map(async (url) => {
      try {
        const respuesta = await fetch(url, { cache: 'reload' });
        if (respuesta.ok) await cache.put(url, respuesta);
      } catch {
        // Un recurso opcional que falle no impide instalar el service worker.
      }
    }),
  );
}

self.addEventListener('install', (evento) => {
  evento.waitUntil(precachear().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((claves) =>
        Promise.all(claves.filter((clave) => clave !== CACHE).map((clave) => caches.delete(clave))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    evento.respondWith(
      fetch(request)
        .then((respuesta) => {
          if (respuesta.ok) {
            evento.waitUntil(
              caches.open(CACHE).then((cache) => cache.put('/index.html', respuesta.clone())),
            );
          }
          return respuesta;
        })
        .catch(async () => (await caches.match('/index.html')) ?? Response.error()),
    );
    return;
  }

  evento.respondWith(
    caches.match(request).then(
      (guardada) =>
        guardada ??
        fetch(request).then((respuesta) => {
          if (respuesta.ok) {
            evento.waitUntil(
              caches.open(CACHE).then((cache) => cache.put(request, respuesta.clone())),
            );
          }
          return respuesta;
        }),
    ),
  );
});
