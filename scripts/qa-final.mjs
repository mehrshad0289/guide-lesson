#!/usr/bin/env node
/**
 * qa-final.mjs — دروازهٔ کیفیت نهایی اپ (فاز ۱۱ / واحد ۶)
 * چک‌های خودکار روی خروجی build فعلی (out/):
 *   ۱) شمارش صفحات و فایل‌های حیاتی (sw.js، manifest، آیکون‌ها، offline)
 *   ۲) سالم بودن سینتکس sw.js و نسخه‌دار بودن
 *   ۳) سلامت لینک‌های داخلی در همهٔ صفحات HTML (بدون ۴۰۴ داخلی)
 *   ۴) بدون راز و بدون علامت ناتمام (TODO/XXX/placeholder) در خروجی
 *   ۵) گزارش حجم کل و حجم precache
 */

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "out");

let failures = 0;
function check(name, cond, detail = "") {
  if (cond) console.log(`  ✓ ${name}`);
  else {
    failures++;
    console.error(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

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

const files = walk(OUT);
const urls = new Set(files.map((f) => f.url));
const pageUrls = new Set(
  files
    .filter((f) => f.url.endsWith("index.html"))
    .map((f) => {
      const dir = f.url.slice(1, -("index.html".length + 1));
      return dir === "" ? "/" : `/${dir}/`;
    }),
);
const known = new Set([...urls, ...pageUrls]);
const totalKB = Math.round(files.reduce((s, f) => s + f.size, 0) / 1024);

/* ۱) فایل‌های حیاتی */
console.log("فایل‌های حیاتی:");
const htmlFiles = files.filter((f) => f.url.endsWith("index.html"));
check("صفحات استاتیک ≥ ۴۷۰", htmlFiles.length >= 470, `${htmlFiles.length}`);
check("sw.js موجود", urls.has("/sw.js"));
check("sw-manifest.json موجود", urls.has("/sw-manifest.json"));
check("manifest.webmanifest موجود", urls.has("/manifest.webmanifest"));
check("offline.html موجود", urls.has("/offline.html"));
check("آیکون‌ها (۴ فایل)", ["/icons/icon-192.png", "/icons/icon-512.png", "/icons/maskable-512.png", "/icons/apple-touch-icon.png"].every((u) => urls.has(u)));
check("نمایهٔ جستجو موجود", urls.has("/search-index.json"));

/* ۲) SW */
console.log("Service Worker:");
const sw = readFileSync(join(OUT, "sw.js"), "utf8");
check("سینتکس سالم (بدون marker خراب)", !sw.includes("<<") && !sw.includes("PRECACHE = [undefined"));
const mVersion = sw.match(/const VERSION = "([0-9a-f]+)"/);
check("نسخه هش‌دار", Boolean(mVersion));
const mPre = sw.match(/const PRECACHE = (\[.*?\]);/s);
let precache = [];
try {
  precache = JSON.parse(mPre[1]);
} catch {}
check("precache بزرگ‌تر از ۴۹۰ آدرس", precache.length >= 490, `${precache.length}`);
const precacheKB = Math.round(
  files.filter((f) => precache.includes(f.url)).reduce((s, f) => s + f.size, 0) / 1024,
);
check("همهٔ precache واقعاً در خروجی هستند", precache.every((u) => known.has(u)));

/* ۳) لینک‌های داخلی */
console.log("لینک‌های داخلی:");
const broken = [];
const hrefRe = /href="(\/[^"]*)"/g;
for (const f of htmlFiles) {
  const html = readFileSync(join(OUT, f.url), "utf8");
  let m;
  while ((m = hrefRe.exec(html)) !== null) {
    const href = m[1];
    if (href.startsWith("//")) continue; // protocol-relative خارجی
    // پارامترهای query و hash بخشی از مسیر خروجی استاتیک نیستند؛ فقط مسیر چک می‌شود (فاز ۱۳: لینک صفحهٔ کتاب با ?p=)
    const path = href.split(/[?#]/)[0].replace(/&amp;/g, "&");
    let ok;
    if (path === "/") ok = true;
    else if (path.endsWith("/")) ok = pageUrls.has(path);
    else ok = urls.has(path) || pageUrls.has(path);
    if (!ok) broken.push(`${f.url} → ${path}`);
  }
}
check("هیچ لینک داخلی شکسته‌ای نیست", broken.length === 0, `${broken.length} مورد: ${broken.slice(0, 5).join(" | ")}`);

/* ۴) راز و نشانه‌های ناتمام در خروجی */
console.log("بهداشت خروجی:");
const secretHit = files.filter((f) => f.url.endsWith(".html") || f.url.endsWith(".js")).filter((f) => {
  const t = readFileSync(join(OUT, f.url), "utf8");
  return /ghp_[A-Za-z0-9]{20,}/.test(t);
});
check("بدون راز در خروجی", secretHit.length === 0, secretHit.slice(0, 3).join(","));

const visibleText = (t) => t.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<[^>]+>/g, " ");
const todoHit = htmlFiles
  .filter((f) => {
    const t = visibleText(readFileSync(join(OUT, f.url), "utf8"));
    return /TODO|XXX|undefined|NaN\b/.test(t);
  })
  .map((f) => f.url);
check("بدون نشانهٔ ناتمام در متن قابل‌مشاهدهٔ صفحات", todoHit.length === 0, todoHit.slice(0, 3).join(","));

const rtlOk = readFileSync(join(OUT, "index.html"), "utf8").includes('dir="rtl"');
check("RTL در پوسته", rtlOk);

/* ۵) حجم */
console.log("حجم:");
check("حجم precache آفلاین زیر ۱۰MB", precacheKB < 10_000, `${precacheKB}KB`);
check("حجم کل خروجی زیر ۱۰۰MB", totalKB < 100_000, `${totalKB}KB`);
console.log(`  شمارش: ${files.length} فایل | HTML: ${htmlFiles.length} صفحه | precache: ${precache.length} آدرس (${precacheKB}KB آفلاین) | کل خروجی: ${totalKB}KB (آینهٔ کامل سایت)`);

/* نتیجه */
if (failures > 0) {
  console.error(`\nنتیجهٔ QA: FAIL — ${failures} چک`);
  process.exit(1);
}
console.log("\nنتیجهٔ QA: PASS — همهٔ چک‌ها سبز است");
