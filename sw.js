const CACHE_NAME = 'dof3etna-v7';

const APP_FILES = [
  './',
  './index.html',
  './icon-192.png',
  './icon-512.png'
];

// تثبيت النسخة الجديدة
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

// تفعيل النسخة الجديدة وحذف الكاش القديم
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key !== CACHE_NAME)
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

// تحميل أحدث نسخة من الإنترنت
self.addEventListener('fetch', event => {
  const request = event.request;

  const url = new URL(request.url);

  if (
    request.method !== 'GET' ||
    url.origin !== location.origin ||
    url.searchParams.has('_') // فحص التحديث: بيروح للنت مباشرة ومبيتخزنش (كان بيملأ الكاش)
  ) {
    return;
  }

  event.respondWith(
    fetch(request, { cache: 'no-store' })
      .then(response => {
        if (response.ok) {
          const copy = response.clone();

          caches.open(CACHE_NAME)
            .then(cache => cache.put(request, copy));
        }

        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);

        if (cached) return cached;

        if (request.mode === 'navigate') {
          return caches.match('./index.html');
        }

        return Response.error();
      })
  );
});

// الضغط على الإشعارات
self.addEventListener('notificationclick', event => {
  event.notification.close();

  event.waitUntil(
    clients.matchAll({ type: 'window' })
      .then(clientList => {
        if (clientList.length > 0) {
          return clientList[0].focus();
        }

        return clients.openWindow('./index.html');
      })
  );
});

// استقبال الإشعارات
self.addEventListener('push', event => {
  const data = event.data ? event.data.json() : {};

  event.waitUntil(
    self.registration.showNotification(
      data.title || 'دفعتنا',
      {
        body: data.body || '',
        icon: './icon-192.png',
        dir: 'rtl',
        lang: 'ar'
      }
    )
  );
});
