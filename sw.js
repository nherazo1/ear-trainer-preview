/* Ear Trainer clean-up service worker. Published only by scripts/rollback-pages.sh when the restored version has no
 * offline support: it deletes the app's offline caches, unregisters itself and reloads open windows, which then load
 * the restored version from the server. Progress (stored separately, in localStorage) is not touched.
 * Before reloading, it downloads the restored page again past the HTTP cache (cache: 'reload'). Otherwise a host that
 * lets browsers keep pages for a while (GitHub Pages: 10 minutes) could answer the reload with the newer page, which
 * would register this worker again and reload again, in a loop, until that copy expired. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('ear-trainer-')) await caches.delete(key);
    await self.registration.unregister();
    const windows = await self.clients.matchAll({ type: 'window' });
    const pages = new Set([self.registration.scope, ...windows.map(c => c.url.split('#')[0])]);
    await Promise.all([...pages].map(url => fetch(url, { cache: 'reload', credentials: 'same-origin' }).catch(() => null)));
    for (const client of windows) client.navigate(client.url);
  })());
});
