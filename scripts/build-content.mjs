#!/usr/bin/env node
/**
 * build-content.mjs — مولد دادهٔ اپ از محتوای مرجع مخزن (فاز ۹ / واحد ۳)
 *
 * تک‌منبع حقیقت همان فایل‌های markdown فازهای ۰ تا ۸ است؛ این اسکریپت فقط
 * «نمایهٔ» آن‌ها را برای اپ تولید می‌کند. محتوا هر برگه در build-time مستقیم
 * از فایل خوانده می‌شود (server component + fs) و داخل JSON کپی نمی‌شود تا
 * هیچ انحراف محتوایی ممکن شود.
 *
 * اعتبارسنجی‌های دروازه‌ای (اگر شکست بخورد، build متوقف می‌شود):
 *  1) step-index دقیقاً ۴۰۰ ردیف یکتا دارد؛ روزهای ۱ تا ۴۰، هرکدام دقیقاً ۱۰ استپ
 *  2) فایل برگهٔ هر استپ (steps/day-XX/step-NN.md) موجود و غیرخالی است
 *  3) فایل روز کتابچه (handbook/day-XX.md) برای هر ۴۰ روز موجود است
 *  4) شناسهٔ درس هر ردیف در books-registry وجود دارد
 *
 * خروجی‌ها در src/data/generated/ (gitignored):
 *   steps.json | books.json | docs.json | meta.json
 */

import { readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "src", "data", "generated");

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
function faToEn(s) {
  return String(s).replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)));
}

function fail(msg) {
  console.error(`✗ اعتبارسنجی محتوا شکست خورد: ${msg}`);
  process.exit(1);
}

function readRepo(rel) {
  try {
    return readFileSync(join(ROOT, rel), "utf8");
  } catch {
    return null;
  }
}

/* ---------- ۱) پارس books-registry ---------- */

function parseBooks() {
  const md = readRepo("config/books-registry.md");
  if (!md) fail("config/books-registry.md پیدا نشد");

  const books = [];
  const tableStart = md.indexOf("| شناسه پوشه |");
  if (tableStart === -1) fail("جدول کتاب‌ها در books-registry پیدا نشد");

  for (const line of md.slice(tableStart).split("\n")) {
    const m = line.match(/^\|\s*`([\w-]+)`\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*(\d{6})\s*\|/);
    if (!m) continue;
    books.push({
      id: m[1],
      name: m[2].trim(),
      base: m[3].trim(),
      code: m[4],
    });
  }

  const active = books.filter((b) => b.id !== "salamat" && b.id !== "hoviat");
  if (active.length !== 9) {
    fail(`انتظار ۹ کتاب فعال، پیدا شد ${active.length}`);
  }
  return { books, activeIds: active.map((b) => b.id) };
}

/* ---------- ۲) پارس step-index ---------- */

function parseStepIndex() {
  const md = readRepo("plan/step-index.md");
  if (!md) fail("plan/step-index.md پیدا نشد");

  const rows = [];
  for (const line of md.split("\n")) {
    const m = line.match(/^\|\s*D(\d{2})-S(\d{2})\s*\|/);
    if (!m) continue;
    const cells = line.split("|").map((c) => c.trim());
    // | id | day | n | book | chapter | pages | type | evidence |
    if (cells.length < 10) fail(`ردیف ناقص در step-index: ${line}`);
    rows.push({
      id: `D${m[1]}-S${m[2]}`,
      day: Number(m[1]),
      n: Number(m[2]),
      book: cells[4],
      chapter: cells[5],
      pages: cells[6],
      type: cells[7],
      evidence: cells[8],
    });
  }

  // اعتبارسنجی دروازه‌ای
  if (rows.length !== 400) fail(`تعداد ردیف‌های استپ ${rows.length} است، باید ۴۰۰ باشد`);

  const ids = new Set(rows.map((r) => r.id));
  if (ids.size !== 400) fail("شناسهٔ استپ تکراری در step-index");

  const perDay = {};
  for (const r of rows) {
    perDay[r.day] = (perDay[r.day] || 0) + 1;
    if (r.day < 1 || r.day > 40) fail(`روز خارج از بازه: ${r.id}`);
    if (r.n < 1 || r.n > 10) fail(`شمارهٔ استپ خارج از بازه: ${r.id}`);
  }
  for (let d = 1; d <= 40; d++) {
    if (perDay[d] !== 10) fail(`روز ${d} تعداد استپ ${perDay[d] || 0} دارد، باید ۱۰ باشد`);
  }

  // فایل برگهٔ هر استپ باید موجود و غیرخالی باشد
  for (const r of rows) {
    const dd = String(r.day).padStart(2, "0");
    const nn = String(r.n).padStart(2, "0");
    const rel = `steps/day-${dd}/step-${nn}.md`;
    const p = join(ROOT, rel);
    let st = null;
    try {
      st = statSync(p);
    } catch {
      fail(`برگهٔ استپ غایب است: ${rel}`);
    }
    if (st.size < 200) fail(`برگهٔ استپ خالی/ناقص است: ${rel} (${st.size} bytes)`);
    r.sheetPath = rel;
    // عنوان برگه از سطر اول فایل
    const head = readFileSync(p, "utf8").split("\n")[0]?.trim() ?? "";
    r.sheetTitle = head.replace(/^#\s*/, "") || r.id;
  }

  // فایل‌های روز کتابچه
  for (let d = 1; d <= 40; d++) {
    const rel = `handbook/day-${String(d).padStart(2, "0")}.md`;
    if (!readRepo(rel)) fail(`فایل روز کتابچه غایب است: ${rel}`);
  }

  rows.sort((a, b) => (a.day - b.day) || (a.n - b.n));
  return rows;
}

/* ---------- ۳) نمایهٔ اسناد بخش‌ها ---------- */

const DOC_SECTIONS = [
  {
    section: "plan",
    title: "برنامهٔ ۴۰روزه",
    files: ["plan/40-day-calendar.md", "plan/time-budget.md"],
  },
  {
    section: "review",
    title: "مرور فاصله‌دار",
    files: [
      "review/00-review-plan.md",
      "review/round-1-routes-sciences.md",
      "review/round-1-routes-languages.md",
      "review/round-2-error-protocol.md",
      "review/round-3-drill-formula.md",
      "review/round-3-drill-terms.md",
    ],
  },
  {
    section: "mock",
    title: "شبیه‌ساز کامل نهایی",
    files: [
      "mock/00-mock-plan.md",
      "mock/zist-3-mock.md",
      "mock/riazi-3-mock.md",
      "mock/fizik-3-mock.md",
      "mock/shimi-3-mock.md",
      "mock/zamin-shenasi-mock.md",
      "mock/farsi-3-mock.md",
      "mock/arabi-3-mock.md",
      "mock/english-3-mock.md",
      "mock/din-3-mock.md",
    ],
  },
  {
    section: "check",
    title: "آماده‌سازی نهایی",
    files: [
      "check/00-check-plan.md",
      "check/master-index-400.md",
      "check/figure-drill-sciences.md",
      "check/figure-drill-books.md",
      "check/error-log-guide.md",
      "check/exam-day-protocol.md",
    ],
  },
  {
    section: "handbook",
    title: "کتابچه",
    files: ["handbook/00-how-to-use.md", "handbook/app-guide.md"],
  },
];

function parseDocs() {
  const docs = [];
  for (const sec of DOC_SECTIONS) {
    for (const rel of sec.files) {
      const md = readRepo(rel);
      if (!md) fail(`سند بخش ${sec.section} غایب است: ${rel}`);
      const h1 = md.match(/^#\s+(.+)$/m);
      docs.push({
        id: rel.split("/").pop().replace(/\.md$/, ""),
        section: sec.section,
        path: rel,
        title: h1 ? h1[1].trim() : rel,
        size: md.length,
      });
    }
  }
  return docs;
}

/* ---------- ۴) خروجی ---------- */

const { books, activeIds } = parseBooks();
const steps = parseStepIndex();

// هر درس ردیف‌ها باید در فهرست کتاب‌های فعال باشد
for (const r of steps) {
  if (!activeIds.includes(r.book)) fail(`درسِ خارج از فهرست فعال در ردیف ${r.id}: ${r.book}`);
}

const docs = parseDocs();

// هش محتوای مرجع برای ردیابی نسخهٔ داده
const idxSha = createHash("sha256").update(readFileSync(join(ROOT, "plan/step-index.md"))).digest("hex").slice(0, 12);


/* ---------- ۵) نمایهٔ جستجوی تمام‌متن ---------- */

function faNorm(s) {
  return String(s)
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u064B-\u0652\u0670]/g, "")
    .replace(/\u200c/g, " ")
    .replace(/\s+/g, " ")
    .toLowerCase()
    .trim();
}

function buildSearchIndex() {
  const entries = [];
  for (const r of steps) {
    const text = readRepo(r.sheetPath) ?? "";
    entries.push({
      id: r.id,
      href: `/step/${String(r.day).padStart(2, "0")}/${String(r.n).padStart(2, "0")}/`,
      title: `${r.sheetTitle} — ${r.id}`,
      section: "steps",
      text: faNorm(text),
    });
  }
  for (const d of docs) {
    const text = readRepo(d.path) ?? "";
    entries.push({ id: `${d.section}/${d.id}`, href: `/docs/${d.section}/${d.id}/`, title: d.title, section: d.section, text: faNorm(text) });
  }
  // بانک شکل‌های متصل به کتاب (فاز ۱۳ / واحد 13-3) — صفحهٔ مستقل در اپ
  const figureText = readRepo("books/zist-3/chapters/ch-01-structure.md") ?? "";
  entries.push({
    id: "check/figures",
    href: "/check/figures/",
    title: "بانک شکل‌های متصل به کتاب",
    section: "check",
    text: faNorm(
      "بانک شکل و جدول ۹ کتاب با شمارهٔ صفحهٔ صریح و دکمهٔ دیدن در کتاب؛ بازکشی شکل از حفظ و چک با صفحهٔ واقعی کتاب در نمایشگر. " +
        figureText.slice(0, 4000),
    ),
  });
  writeFileSync(join(OUT_PUBLIC, "search-index.json"), JSON.stringify(entries), "utf8");
  return entries.length;
}

const OUT_PUBLIC = join(ROOT, "public");
mkdirSync(OUT_PUBLIC, { recursive: true });
const searchCount = buildSearchIndex();

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "steps.json"), JSON.stringify(steps, null, 1), "utf8");
writeFileSync(join(OUT, "books.json"), JSON.stringify(books, null, 1), "utf8");
writeFileSync(join(OUT, "docs.json"), JSON.stringify(docs, null, 1), "utf8");
writeFileSync(
  join(OUT, "meta.json"),
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      steps: steps.length,
      days: 40,
      booksActive: activeIds.length,
      docs: docs.length,
      stepIndexSha256_12: idxSha,
      source: "plan/step-index.md + config/books-registry.md",
    },
    null,
    1,
  ),
  "utf8",
);

console.log(`✓ نمایهٔ جستجو: ${searchCount} ردیف تمام‌متن در public/search-index.json`);
console.log(`✓ محتوا تولید شد: ${steps.length} استپ، ۴۰ روز، ${activeIds.length} کتاب فعال، ${docs.length} سند (step-index sha12=${idxSha})`);
