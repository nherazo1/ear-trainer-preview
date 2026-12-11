/* Ear Trainer service worker (generated at build time from scripts/sw-template.js by scripts/sw-plugin.mjs).
 *
 * - Precaches every file of this build, so the app works offline once it has loaded once.
 * - Serves this build's files from its own cache, so the page, script and samples always belong to one version.
 * - A new build installs in the background and waits. The app shows "A new version is ready"; the learner
 *   chooses when to switch (the page then reloads), so a session is never swapped mid-answer.
 * - Activating a version deletes the caches of other versions (this is also how a rollback takes effect).
 */
const VERSION = '0.6.1-bd56304c7b73';
const FILES = [
 "assets/debug-D7deqLPc.js",
 "assets/index-B2kdXbow.css",
 "assets/index-DZ_D4fEX.js",
 "guide.html",
 "icons/apple-touch-icon.png",
 "icons/icon-192.png",
 "icons/icon-512.png",
 "icons/maskable-512.png",
 "index.html",
 "licenses.txt",
 "manifest.webmanifest",
 "samples/CREDITS.txt",
 "samples/bass/As1.mp3",
 "samples/bass/As2.mp3",
 "samples/bass/Cs2.mp3",
 "samples/bass/Cs3.mp3",
 "samples/bass/E1.mp3",
 "samples/bass/E2.mp3",
 "samples/bass/E3.mp3",
 "samples/bass/G1.mp3",
 "samples/bass/G2.mp3",
 "samples/bass/G3.mp3",
 "samples/guitar/As2.mp3",
 "samples/guitar/As3.mp3",
 "samples/guitar/As4.mp3",
 "samples/guitar/Cs3.mp3",
 "samples/guitar/Cs4.mp3",
 "samples/guitar/D5.mp3",
 "samples/guitar/E2.mp3",
 "samples/guitar/E3.mp3",
 "samples/guitar/E4.mp3",
 "samples/guitar/G2.mp3",
 "samples/guitar/G3.mp3",
 "samples/guitar/G4.mp3",
 "samples/piano/A1.mp3",
 "samples/piano/A2.mp3",
 "samples/piano/A3.mp3",
 "samples/piano/A4.mp3",
 "samples/piano/A5.mp3",
 "samples/piano/C2.mp3",
 "samples/piano/C3.mp3",
 "samples/piano/C4.mp3",
 "samples/piano/C5.mp3",
 "samples/piano/C6.mp3",
 "samples/piano/Ds2.mp3",
 "samples/piano/Ds3.mp3",
 "samples/piano/Ds4.mp3",
 "samples/piano/Ds5.mp3",
 "samples/piano/Fs2.mp3",
 "samples/piano/Fs3.mp3",
 "samples/piano/Fs4.mp3",
 "samples/piano/Fs5.mp3"
];
const CACHE = `ear-trainer-${VERSION}`;
const SCOPE = new URL(self.registration.scope);
const INDEX = new URL('index.html', SCOPE).href;
/** The app's own entry URLs: the folder itself or its index.html. Routes live in the #hash, so no other path is the app. */
const isAppEntry = url => url.pathname === SCOPE.pathname || url.pathname === new URL(INDEX).pathname;

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(FILES.map(f => new Request(new URL(f, SCOPE).href, { cache: 'reload' })))),
  );
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('ear-trainer-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'skip-waiting') self.skipWaiting();
  if (event.data === 'version' && event.source) event.source.postMessage({ type: 'version', version: VERSION, files: FILES.length });
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;
  if (req.mode === 'navigate' && isAppEntry(url)) {
    // The app itself (the folder or index.html, with ?debug or a #route) is this build's index.html.
    event.respondWith(caches.open(CACHE).then(c => c.match(INDEX, { ignoreVary: true })).then(hit => hit || fetch(req)));
    return;
  }
  // Everything else, including pages opened from the app (guide.html, licenses.txt), is the packaged file at that
  // URL; a path the build does not have goes to the server (Phase 6 review F1).
  event.respondWith(
    caches.open(CACHE)
      // ignoreVary: module scripts and styles are requested with an Origin header, and a host that answers
      // "Vary: Origin" (Vite's preview server does) would otherwise never match the stored copy. Each cache holds
      // exactly one build, so the stored copy is always the right one (Phase 6).
      .then(c => c.match(req, { ignoreSearch: true, ignoreVary: true }))
      .then(hit => hit || fetch(req)),
  );
});
