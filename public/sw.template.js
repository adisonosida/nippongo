/* Nippongo service worker.  Template: `npm run build` (prebuild) mengisi __BUILD_ID__ → public/sw.js.
 *
 * Kebijakan cache (sengaja konservatif):
 *  - /_next/static/*  : cache-first (berkas ber-hash, aman disimpan lama)
 *  - ikon, manifest, offline.html : cache-first / stale-while-revalidate
 *  - navigasi halaman  : jaringan dulu → salinan cache → /offline.html
 *  - TIDAK PERNAH di-cache: permintaan lintas-origin (Supabase/Auth/API), non-GET, RSC, /admin,
 *    /reset-password, /forgot-password, URL yang memuat token (code=, access_token, token_hash, #)
 *  - Cangkang halaman (HTML) tidak berisi data pengguna; data diambil dari Supabase oleh klien.
 */
const BUILD_ID = "__BUILD_ID__";
const PREFIX = "nippongo-";
const STATIC = `${PREFIX}static-${BUILD_ID}`;
const PAGES = `${PREFIX}pages-${BUILD_ID}`;
const RUNTIME = `${PREFIX}runtime-${BUILD_ID}`;

// Cangkang halaman yang diprecache saat instalasi (hanya halaman non-sensitif)
const SHELL_PAGES = [
  "/", "/login", "/register", "/about",
  "/dashboard", "/path", "/lesson", "/review", "/practice",
  "/hiragana", "/katakana", "/vocabulary", "/grammar", "/kanji", "/jlpt",
  "/progress", "/achievements", "/leaderboard", "/profile", "/settings",
];
const PRECACHE_FILES = ["/offline.html", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png", "/icons/icon.svg", "/icons/apple-touch-icon.png"];
const NEVER_CACHE_PATHS = [/^\/admin(\/|$)/, /^\/reset-password/, /^\/forgot-password/, /^\/api\//, /^\/auth\//];
const SENSITIVE_QUERY = /(^|[?&])(code|access_token|refresh_token|token|token_hash|type)=/i;

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const statics = await caches.open(STATIC);
    await Promise.all(PRECACHE_FILES.map((u) => statics.add(new Request(u, { cache: "reload" })).catch(() => undefined)));

    const pages = await caches.open(PAGES);
    const assetUrls = new Set();
    await Promise.all(SHELL_PAGES.map(async (u) => {
      try {
        const res = await fetch(new Request(u, { cache: "reload", credentials: "omit" }));
        if (!res.ok || res.redirected) return;
        const html = await res.clone().text();
        for (const m of html.matchAll(/\/_next\/static\/[^"'\\\s)<>]+/g)) assetUrls.add(m[0]);
        await pages.put(u, res);
      } catch { /* halaman gagal diambil: dilewati, tidak membatalkan instalasi */ }
    }));
    // simpan aset JS/CSS/font yang dirujuk cangkang agar halaman bisa dibuka offline
    await Promise.all([...assetUrls].map((u) => statics.add(new Request(u, { credentials: "omit" })).catch(() => undefined)));
  })());
  // aktif hanya setelah pengguna menekan "Muat ulang" (SKIP_WAITING), kecuali belum ada SW sebelumnya
  if (!self.registration.active) self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keep = new Set([STATIC, PAGES, RUNTIME]);
    for (const k of await caches.keys()) if (k.startsWith(PREFIX) && !keep.has(k)) await caches.delete(k);
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable().catch(() => undefined);
    await self.clients.claim();
  })());
});

self.addEventListener("message", (event) => {
  const type = event.data && event.data.type;
  if (type === "SKIP_WAITING") self.skipWaiting();
  if (type === "CLEAR_CACHES") {
    event.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX)).map((k) => caches.delete(k)))));
  }
  if (type === "GET_VERSION" && event.ports[0]) event.ports[0].postMessage({ version: BUILD_ID });
});

const isNever = (url) => NEVER_CACHE_PATHS.some((re) => re.test(url.pathname)) || SENSITIVE_QUERY.test(url.search) || url.hash.length > 1;

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;            // Supabase & CDN lain: tidak disentuh
  if (url.searchParams.has("_rsc") || req.headers.get("RSC")) return; // payload RSC Next.js
  if (url.pathname === "/sw.js") return;

  if (req.mode === "navigate") return void event.respondWith(handleNavigation(event, req, url));

  if (url.pathname.startsWith("/_next/static/")) return void event.respondWith(cacheFirst(req, STATIC));
  if (url.pathname.startsWith("/icons/") || url.pathname === "/manifest.webmanifest") return void event.respondWith(staleWhileRevalidate(req, STATIC));
  if (["style", "script", "font", "image"].includes(req.destination)) return void event.respondWith(staleWhileRevalidate(req, RUNTIME));
});

async function handleNavigation(event, req, url) {
  const never = isNever(url);
  try {
    const preload = event.preloadResponse ? await event.preloadResponse : null;
    const res = preload || (await fetch(req));
    if (!never && res.ok && !res.redirected && res.type === "basic") {
      const copy = res.clone();
      event.waitUntil(caches.open(PAGES).then((c) => c.put(url.pathname, copy)));
    }
    return res;
  } catch {
    if (!never) {
      const cache = await caches.open(PAGES);
      const hit = (await cache.match(url.pathname)) || (await cache.match(url.pathname.replace(/\/$/, "") || "/"));
      if (hit) return hit;
    }
    return (await caches.match("/offline.html")) || new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
}

async function cacheFirst(req, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) cache.put(req, res.clone());
  return res;
}

async function staleWhileRevalidate(req, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(req);
  const net = fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; }).catch(() => undefined);
  return hit || (await net) || new Response("", { status: 504 });
}
