// ネット優先・だめならキャッシュ。形のデータ（mesh.js?v=N）は大きいので、一度取ったら使い回す。
// mesh.js を作り直したら index.html の ?v= と下の MESH を一緒に上げる。
const CACHE = "karada-v4", MESH = "mesh.js?v=4";
const FILES = ["./", "data.js?v=6", "touch.js?v=6", "chain.js?v=6", "book.js?v=6", "joints.js?v=6", "model.js?v=6", MESH, "manifest.json"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil((async () => {
  await Promise.all((await caches.keys()).filter(n => n.startsWith("karada-") && n !== CACHE).map(n => caches.delete(n)));
  await clients.claim();
})()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== self.location.origin) return;
  const keep = r => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; };
  e.respondWith(u.pathname.endsWith("/mesh.js")
    ? caches.match(e.request).then(hit => hit || fetch(e.request).then(keep))
    : fetch(e.request).then(keep).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
