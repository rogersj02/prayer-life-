/**
 * sw.js — service worker for offline use.
 *
 * - On install, saves the whole app ("app shell") to a cache.
 * - Serves app files from the cache straight away, then quietly refreshes
 *   them from the network for next time (stale-while-revalidate).
 * - Caches Google Fonts the first time they load, so type stays right offline.
 *
 * When you change any app file, bump VERSION so phones pick up the update.
 */

const VERSION = 'v54';
const SHELL_CACHE = `safe-and-seen-shell-${VERSION}`;
const FONT_CACHE = 'safe-and-seen-fonts';

const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/app.js',
  './js/content.js',
  './js/dates.js',
  './js/dom.js',
  './js/export.js',
  './js/reminders.js',
  './js/store.js',
  './js/crypto.js',
  './js/sync.js',
  './js/verses.js',
  './js/entry-verses.js',
  './js/moment-kinds.js',
  './js/threads.js',
  './js/photos.js',
  './js/ink.js',
  './js/views/ink.js',
  './js/counsel.js',
  './js/views/morning.js',
  './js/views/today.js',
  './js/views/evening.js',
  './js/views/work.js',
  './js/views/writer.js',
  './js/views/journey.js',
  './js/views/journal.js',
  './js/views/settings.js',
  './js/views/cloud.js',
  './js/views/pages.js',
  './js/views/counsel.js',
  './js/views/repair.js',
  './js/views/edit.js',
  './js/views/entry.js',
  './js/views/flow.js',
  './js/views/home.js',
  './js/views/dwell.js',
  './js/dwell-content.js',
  './js/views/share.js',
  './js/views/timeline.js',
  './js/views/where.js',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  // Remove caches from older versions.
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith('safe-and-seen-shell-') && k !== SHELL_CACHE).map((k) => caches.delete(k)),
      ))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Fonts: cache first, they never change.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(cacheFirst(request, FONT_CACHE));
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Cloud sync talks to the server directly; never cache it.
  if (url.pathname.startsWith('/api/')) return;

  // Page loads (any URL in scope) get the cached app page.
  if (request.mode === 'navigate') {
    event.respondWith(staleWhileRevalidate(new Request('./index.html'), SHELL_CACHE));
    return;
  }

  event.respondWith(staleWhileRevalidate(request, SHELL_CACHE));
});

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;
  try {
    const response = await fetch(request);
    if (response.ok || response.type === 'opaque') cache.put(request, response.clone());
    return response;
  } catch {
    return new Response('', { status: 504 });
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request, { ignoreSearch: true });
  const network = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => null);
  return hit || (await network) || new Response('Offline', { status: 503 });
}

// Tapping a reminder opens (or focuses) the app on the Morning screen.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || './#pray', self.registration.scope).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      const open = clients.find((c) => c.url.startsWith(self.registration.scope));
      if (open) {
        open.navigate(target);
        return open.focus();
      }
      return self.clients.openWindow(target);
    }),
  );
});
