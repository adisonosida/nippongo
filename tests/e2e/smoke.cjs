/**
 * Uji asap PWA & halaman publik (tanpa Supabase sungguhan).
 * Prasyarat: `npm run build` lalu `npm start` (port 3000), atau set BASE_URL.
 * Playwright tidak menjadi dependensi proyek; pakai instalasi global:
 *   NODE_PATH=$(npm root -g) node tests/e2e/smoke.cjs
 * Browser Chromium harus sudah terpasang.
 */
const { chromium } = require("playwright");

const BASE = process.env.BASE_URL || "http://127.0.0.1:3000";
let failed = 0;
const ok = (name) => console.log(`  ✔ ${name}`);
const bad = (name, e) => { failed++; console.log(`  ✘ ${name}\n      ${e && e.message ? e.message : e}`); };
async function t(name, fn) { try { await fn(); ok(name); } catch (e) { bad(name, e); } }
const assert = (c, m) => { if (!c) throw new Error(m || "assertion failed"); };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const page = await ctx.newPage();
  const consoleErrors = [];
  page.on("pageerror", (e) => consoleErrors.push(String(e)));

  console.log("Manifest & ikon");
  await t("manifest.webmanifest valid dengan field wajib", async () => {
    const r = await page.request.get(`${BASE}/manifest.webmanifest`);
    assert(r.ok(), "status " + r.status());
    const m = await r.json();
    for (const k of ["name", "short_name", "start_url", "display", "icons", "theme_color", "background_color", "scope"]) assert(m[k], `field ${k} hilang`);
    assert(m.display === "standalone", "display bukan standalone");
    const sizes = m.icons.map((i) => `${i.sizes}:${i.purpose}`);
    for (const need of ["192x192:any", "512x512:any", "192x192:maskable", "512x512:maskable"]) assert(sizes.includes(need), `ikon ${need} hilang`);
  });
  await t("semua ikon di manifest dapat diunduh (PNG/SVG)", async () => {
    const m = await (await page.request.get(`${BASE}/manifest.webmanifest`)).json();
    for (const i of m.icons) {
      const r = await page.request.get(BASE + i.src);
      assert(r.ok(), `${i.src} → ${r.status()}`);
      assert(/image\//.test(r.headers()["content-type"] || ""), `${i.src} bukan gambar`);
    }
  });
  await t("halaman memuat <link rel=manifest> dan theme-color", async () => {
    await page.goto(`${BASE}/`);
    assert(await page.locator('link[rel="manifest"]').count() === 1, "link manifest tidak ada");
    assert(await page.locator('meta[name="theme-color"]').count() >= 1, "theme-color tidak ada");
  });

  console.log("Service worker");
  await t("service worker terdaftar & aktif, mengontrol halaman", async () => {
    await page.goto(`${BASE}/login`);
    const info = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      for (let i = 0; i < 50 && reg.active && reg.active.state !== "activated"; i++) await new Promise((r) => setTimeout(r, 100));
      return { scope: reg.scope, state: reg.active && reg.active.state, script: reg.active && reg.active.scriptURL };
    });
    assert(info.state === "activated", "SW belum activated: " + info.state);
    assert(info.script.endsWith("/sw.js"), info.script);
    await page.reload(); // setelah reload, SW mengontrol halaman
    assert(await page.evaluate(() => !!navigator.serviceWorker.controller), "halaman tidak dikontrol SW");
  });
  await t("sw.js tidak di-cache HTTP", async () => {
    const r = await page.request.get(`${BASE}/sw.js`);
    assert(/no-cache|no-store/.test(r.headers()["cache-control"] || ""), "Cache-Control: " + r.headers()["cache-control"]);
  });
  await t("cangkang halaman & aset diprecache", async () => {
    await page.waitForTimeout(1500);
    const keys = await page.evaluate(async () => {
      const out = [];
      for (const n of await caches.keys()) { const c = await caches.open(n); for (const r of await c.keys()) out.push(new URL(r.url).pathname); }
      return out;
    });
    for (const p of ["/offline.html", "/dashboard", "/path", "/login", "/manifest.webmanifest"]) assert(keys.includes(p), `${p} tidak di cache`);
    assert(keys.some((k) => k.startsWith("/_next/static/")), "aset /_next/static tidak di cache");
  });
  await t("TIDAK men-cache admin, reset-password, atau URL lintas-origin (Supabase)", async () => {
    await page.goto(`${BASE}/admin`).catch(() => undefined);
    await page.goto(`${BASE}/reset-password`).catch(() => undefined);
    await page.waitForTimeout(500);
    const urls = await page.evaluate(async () => {
      const out = [];
      for (const n of await caches.keys()) { const c = await caches.open(n); for (const r of await c.keys()) out.push(r.url); }
      return out;
    });
    assert(!urls.some((u) => /\/admin(\/|$)|reset-password|forgot-password/.test(new URL(u).pathname)), "halaman sensitif ada di cache");
    assert(urls.every((u) => new URL(u).origin === new URL(BASE).origin), "ada URL lintas-origin di cache");
    assert(!urls.some((u) => /access_token|refresh_token|token=|code=/.test(u)), "ada token di URL cache");
  });

  console.log("Offline");
  await t("halaman yang sudah dikunjungi tetap terbuka saat offline", async () => {
    await page.goto(`${BASE}/login`);
    await ctx.setOffline(true);
    const res = await page.goto(`${BASE}/login`);
    assert(res && res.ok(), "navigasi offline gagal");
    assert(await page.getByText("Selamat datang kembali").count() > 0, "konten login tidak tampil offline");
  });
  await t("halaman tak dikenal offline → offline.html", async () => {
    await page.goto(`${BASE}/halaman-yang-tidak-pernah-dibuka-xyz`, { waitUntil: "domcontentloaded" });
    await page.getByText("Anda sedang offline").waitFor({ timeout: 5000 });
    assert(await page.getByRole("button", { name: "Coba lagi" }).count() === 1, "tombol coba lagi tidak ada");
  });
  await t("cangkang /lesson?id=... (query berbeda) tetap terbuka offline", async () => {
    // Halaman baru (konteks tetap offline) agar tidak terpengaruh state halaman offline.html sebelumnya.
    const p2 = await ctx.newPage();
    try {
      // Belum login → klien mengalihkan ke /login (dari cache). Yang diuji: bukan offline.html.
      await p2.goto(`${BASE}/lesson?id=00000000-0000-0000-0000-000000000000`, { waitUntil: "domcontentloaded" });
      await p2.waitForFunction(() => location.pathname === "/login", null, { timeout: 10000 });
      await p2.getByText("Selamat datang kembali").waitFor({ timeout: 5000 });
      assert(await p2.getByText("Anda sedang offline").count() === 0, "tampil offline.html padahal cangkang tersedia");
    } finally { await p2.close(); }
  });
  await ctx.setOffline(false);

  console.log("Halaman publik & UI");
  await t("landing: tombol Daftar mengarah ke /register dan tidak ada overflow horizontal", async () => {
    await page.goto(`${BASE}/`);
    const over = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    assert(!over, "ada overflow horizontal di 390px");
    await page.getByRole("link", { name: "Daftar sekarang" }).click();
    await page.waitForURL("**/register");
  });
  await t("register: validasi form menampilkan pesan Indonesia", async () => {
    await page.goto(`${BASE}/register`);
    await page.getByRole("button", { name: "Buat akun" }).click();
    await page.getByText("Nama minimal 2 karakter.").waitFor({ timeout: 3000 });
    await page.fill("#password", "abc");
    await page.fill("#confirm", "xyz");
    await page.getByRole("button", { name: "Buat akun" }).click();
    await page.getByText("Kata sandi minimal 8 karakter.").waitFor({ timeout: 3000 });
  });
  await t("login: validasi email", async () => {
    await page.goto(`${BASE}/login`);
    await page.fill("#email", "bukan-email");
    await page.fill("#password", "x");
    await page.getByRole("button", { name: "Masuk" }).click();
    await page.getByText("Format email tidak valid.").waitFor({ timeout: 3000 });
  });
  await t("halaman terlindungi mengarahkan ke /login saat belum masuk", async () => {
    await page.goto(`${BASE}/dashboard`);
    await page.waitForURL(/\/login\?next=%2Fdashboard/, { timeout: 8000 });
  });
  await t("tombol Pasang Aplikasi menampilkan panduan manual bila tidak ada prompt native", async () => {
    await page.goto(`${BASE}/`);
    await page.getByRole("button", { name: "Pasang Aplikasi" }).first().click();
    await page.getByRole("dialog").waitFor({ timeout: 3000 });
  });
  await t("about & 404 tampil", async () => {
    await page.goto(`${BASE}/about`);
    assert(await page.getByText("Catatan kejujuran").count() === 1, "about tidak tampil");
    const r = await page.goto(`${BASE}/tidak-ada-halaman`);
    assert(r.status() === 404, "status " + r.status());
  });
  await t("tidak ada error JavaScript tak tertangani", async () => { assert(consoleErrors.length === 0, consoleErrors.join(" | ")); });

  await browser.close();
  console.log(failed ? `\n${failed} pengujian GAGAL` : "\nSemua pengujian smoke lulus");
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
