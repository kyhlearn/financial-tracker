// Financial Tracker service worker: keeps the app working offline.
const VERSION = "ft-1.10.0";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png",
  "logos/ambank.png", "logos/asnb.png", "logos/bank-islam.png", "logos/cash.png", "logos/cimb.png", "logos/citi.png", "logos/gold.png",
  "logos/grab.png", "logos/hong-leong.png", "logos/hsbc.png", "logos/kwsp.png", "logos/maybank.png", "logos/moomoo.png", "logos/ocbc.png",
  "logos/ptptn.png", "logos/public-bank.png", "logos/rhb.png", "logos/sspn.png", "logos/standard-chartered.png", "logos/tng.png", "logos/uob.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  const fonts = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (url.origin !== self.location.origin && !fonts) return; // Google sign-in and Drive always go straight to the network
  if (req.mode === "navigate") {
    // Newest version when online, saved copy when offline.
    // If the site can't be reached or returns an error page, keep using the saved copy.
    e.respondWith(fetch(req).then((r) => {
      if (r.ok) { const copy = r.clone(); caches.open(VERSION).then((c) => c.put("index.html", copy)); return r; }
      return caches.match("index.html", { ignoreSearch: true }).then((hit) => hit || r);
    }).catch(() => caches.match("index.html", { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => {
    const net = fetch(req).then((r) => { if (r.ok || r.type === "opaque") { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); } return r; });
    return hit || net;
  }));
});
