/* Keeps a full copy of the app on the device so it opens with no reception.
   build_app.py fills in the version. A new version is stored beside the old one and
   takes over only when the vet taps "Update the app", or after every window has closed. */
const CACHE = "farmvisit-test-2026-12-27-25483d";
const FILES = ["./index.html", "./manifest.webmanifest", "./icon-180.png", "./icon-512.png"];
self.addEventListener("install", e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"}))))));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("farmvisit-test-") && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
self.addEventListener("message", e => { if (e.data === "update") self.skipWaiting(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(async c =>
    (e.request.mode === "navigate" ? await c.match("./index.html") : await c.match(e.request, {ignoreSearch: true})) || fetch(e.request)));
});
