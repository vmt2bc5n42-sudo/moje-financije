/* Izvanmrežni rad. PRECACHE i BUILD upisuje vite.config.ts pri izgradnji.
   Service worker upravlja samo datotekama aplikacije – bazu s podacima ne dira. */
const BUILD = '2026-12-24-ab55430-my206ob0';
const PRECACHE = ["./apple-touch-icon.png","./assets/index-CFkwctf8.css","./assets/index-DoD-779E.js","./assets/pdf.min-f0M29wRB.js","./assets/pdf.worker.min-B5Yc7dP4.mjs","./assets/pdf.worker.min-KjUCs6t_.js","./assets/xlsx.worker-cuUkFFvD.js","./icon-192.png","./icon-512.png","./icon.svg","./index.html","./manifest.webmanifest"];
// Vlastiti prefiks po adresi instalacije: ne briše predmemoriju druge instalacije na istoj domeni.
const PREFIX = `lovro-finance:${self.registration.scope}:`;
const CACHE = PREFIX + BUILD;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => (k.startsWith(PREFIX) || /^lovro-finance-\d{4}-/.test(k)) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('message', (e) => e.data === 'activate' && self.skipWaiting());
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(async (c) => {
      const hit = await c.match(e.request.mode === 'navigate' ? './index.html' : e.request, { ignoreSearch: true, ignoreVary: true });
      return hit || fetch(e.request);
    }),
  );
});
