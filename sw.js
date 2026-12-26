// Keeps the app itself (never photos) on the device, so it opens without internet.
// tools/make-site.mjs fills in the two values below.
const CACHE = "flash-5038fc1f1888";
const FILES = [].concat(["assets/autotest-DBYOMaEk.js","assets/engine-ChHbIfnY.js","assets/index-CyFaRbHP.css","assets/index-DiXSDDQN.js","assets/selftest-DAYjwyN9.js","fonts/Geist-OFL.txt","fonts/Geist-Variable.woff2","fonts/GeistMono-Variable.woff2","fonts/MrDafoe-OFL.txt","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png","index.html","manifest.webmanifest"]);

self.addEventListener("install", (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(["./", ...FILES.filter((f) => f !== "__FILES__" && f !== "index.html")].map((f) => new Request(f, { cache: "reload" })));
  await self.skipWaiting();
})()));
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith("flash-") && name !== CACHE) await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (e.request.mode === "navigate") {
      // The newest version when online. On a bad connection, don't keep anyone waiting.
      const saved = await cache.match("./");
      const fresh = fetch(e.request).then((r) => (r.ok ? r : Promise.reject(r.status)));
      if (!saved) return fresh;
      const late = new Promise((ok) => setTimeout(ok, 3000, saved));
      return Promise.race([fresh, late]).catch(() => saved);
    }
    return (await cache.match(e.request, { ignoreSearch: true })) ?? fetch(e.request);
  })());
});
