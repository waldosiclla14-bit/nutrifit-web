const CACHE = 'nutrifit-v8';
const PRECACHE = [
  '/',
  '/login',
  '/reparto',
  '/reparto.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/manifest.webmanifest',
];

const PRECACHE_URLS = new Set(PRECACHE);

// El service worker NO se autoactiva: si lo hiciera, la pestaña abierta seguiría
// con el HTML viejo y podría pedir chunks que el nuevo despliegue ya borró.
// Se activa solo cuando el usuario cierra la pestaña o en la visita siguiente.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// ── Web Push ──────────────────────────────────────────────────────────
// El backend envía { title, body, url }. Al tocar, abre/enfoca la URL.
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {};
  }
  const title = data.title || 'NutriFit';
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || '',
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      data: { url: data.url || '/admin' },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const rawUrl = (event.notification.data && event.notification.data.url) || '/admin';
  let path = '/admin';
  try {
    path = new URL(rawUrl, self.location.origin).pathname;
  } catch {
    path = '/admin';
  }
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        try {
          if (new URL(c.url).pathname === path && 'focus' in c) return c.focus();
        } catch {
          // ignorar URLs raras
        }
      }
      return clients.openWindow(path);
    }),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  // El frontend llama a la API por el proxy mismo-origen `/erp`. Cachear esas
  // respuestas sirve datos stale entre sesiones y, sin conexión, devuelve HTML
  // donde el cliente espera JSON. Nunca las intercepta el SW.
  if (url.pathname.startsWith('/api') || url.pathname.startsWith('/erp')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || caches.match('/')),
        ),
    );
    return;
  }

  if (url.pathname.startsWith('/_next/static') || PRECACHE_URLS.has(url.pathname)) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
            return response;
          }),
      ),
    );
    return;
  }

  // Recursos no navegacionales (imágenes, fuentes, etc.): si no hay copia,
  // responder con error en vez de devolver el HTML de `/` con otro MIME.
  event.respondWith(
    fetch(request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy));
      }
      return response;
    }).catch(async () => {
      const cached = await caches.match(request);
      return cached || new Response('', { status: 503, statusText: 'Sin conexión' });
    }),
  );
});
