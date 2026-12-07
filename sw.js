const CACHE = "dekhotv-v2";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // শুধু নিজের সাইটের ফাইল ক্যাশ হবে; ভিডিও/স্ট্রিম কখনো ক্যাশ হবে না
  if (url.origin !== location.origin) return;
  e.respondWith(
    // cache:"no-store" — অ্যাপ/ব্রাউজারের নিজের জমানো পুরোনো কপি এড়িয়ে সবসময় সার্ভার থেকে নতুনটা আনবে
    fetch(new Request(req, { cache: "no-store" }))
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match("./index.html")))
  );
});
