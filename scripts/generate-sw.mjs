#!/usr/bin/env node
/**
 * generate-sw.mjs — تولید Service Worker نسخه‌دار پس از build (فاز ۱۱ / واحد ۲)
 *
 * خواندن پوشهٔ out و ساخت out/sw.js با لیست precache:
 *   - همهٔ صفحات index.html + فایل‌های ثابت _next/static + آیکون‌ها + manifest + offline.html
 * نسخه = هش لیست فایل‌ها → هر build محتوای جدید = SW جدید = به‌روزرسانی امن.
 *
 * استراتژی fetch (مستند در ARCHITECTURE.md §۶):
 *   navigate          → cache-first، در خطا network، در خطای هر دو → offline.html
 *   /_next/static/…    → cache-first (نام فایل نسخه‌دار/غیرقابل‌تغییر)
 *   بقیهٔ same-origin  → stale-while-revalidate
 *
 * به‌روزرسانی امن: skipWaiting فقط با پیام SKIP_WAITING (بنر کاربر، واحد ۱۱-۳).
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { createHash } from "node:crypto";

const ROOT = join(import.meta.dirname, "..");
const OUT = join(ROOT, "out");
const MAX = "gu-app";

function walk(dir, base = "") {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) out.push(...walk(full, base ? `${base}/${name}` : name));
    else out.push({ url: `/${base ? `${base}/` : ""}${name}`, size: st.size });
  }
  return out;
}

const all = walk(OUT);
const urls = all.map((f) => f.url);

const pages = urls
  .filter((u) => u.endsWith("index.html"))
  .map((u) => {
    // "/x/y/index.html" → "/x/y/"  (بدون اسلش دوبل)
    const dir = u.slice(1, -("index.html".length + 1));
    return dir === "" ? "/" : `/${dir}/`;
  });
const immutable = urls.filter(
  (u) =>
    u.startsWith("/_next/static/") ||
    u.startsWith("/icons/") ||
    u === "/manifest.webmanifest" ||
    u === "/offline.html" ||
    u === "/search-index.json",
);

const precache = [...new Set(["/", "/offline.html", ...pages, ...immutable])];
const version = createHash("sha1").update(precache.join("\n")).digest("hex").slice(0, 10);
const cacheName = `${MAX}-v${version}`;
const totalKB = Math.round(all.filter((f) => precache.includes(f.url)).reduce((s, f) => s + f.size, 0) / 1024);

const sw = `/* Service Worker خودکار پروژهٔ guide-lesson — نسخهٔ ${version}
 * تولیدشده توسط scripts/generate-sw.mjs؛ دست‌کاری دستی ممنوع.
 * precache: ${precache.length} آدرس (~${totalKB}KB)
 */
const VERSION = "${version}";
const CACHE = "${cacheName}";
const PRECACHE = ${JSON.stringify(precache.sort())};

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // افزودن دسته‌ای برای جلوگیری از شکست تمام‌یاچیزیِ addAll روی مورد تکی
      for (let i = 0; i < PRECACHE.length; i += 60) {
        await cache.addAll(PRECACHE.slice(i, i + 60));
      }
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((n) => n.startsWith("${MAX}-") && n !== CACHE).map((n) => caches.delete(n)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  if (req.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        const hit = await cache.match(url.pathname === "" ? "/" : url.pathname);
        if (hit) return hit;
        try {
          const fresh = await fetch(req);
          if (fresh.ok) cache.put(url.pathname, fresh.clone());
          return fresh;
        } catch {
          const offline = await cache.match("/offline.html");
          return offline ?? new Response("offline", { status: 503 });
        }
      })(),
    );
    return;
  }

  const immutableHit = url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") ||
    url.pathname === "/manifest.webmanifest" || url.pathname === "/offline.html";

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      if (immutableHit) {
        const hit = await cache.match(url.pathname);
        if (hit) return hit;
        try {
          const fresh = await fetch(req);
          if (fresh.ok) cache.put(url.pathname, fresh.clone());
          return fresh;
        } catch {
          return new Response("", { status: 504 });
        }
      }
      // stale-while-revalidate
      const hit = await cache.match(url.pathname);
      const refresh = fetch(req)
        .then((res) => {
          if (res.ok) cache.put(url.pathname, res.clone());
          return res;
        })
        .catch(() => undefined);
      return hit ?? (await refresh) ?? new Response("", { status: 504 });
    })(),
  );
});
`;

writeFileSync(join(OUT, "sw.js"), sw, "utf8");
writeFileSync(
  join(OUT, "sw-manifest.json"),
  JSON.stringify({ version, cacheName, count: precache.length, totalKB }, null, 1),
  "utf8",
);
console.log(`✓ sw.js ساخته شد: نسخهٔ ${version} — ${precache.length} آدرس precache (~${totalKB}KB)`);
