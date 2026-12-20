/**
 * figures.ts — پارس بانک شکل‌ها از منبع اولیهٔ مخزن (فاز ۱۳ / واحد 13-3)
 *
 * منبع داده: books/<id>/chapters/ch-XX-structure.md — همان پوشش صفحه‌به‌صفحهٔ فاز ۱
 * که با خود PDF کتاب ممیزی شده است (وضعیت ممیزی PASS در هر فایل).
 * در ستون «نوع محتوا» هر ردیف، شکل‌ها و جدول‌های همان صفحه با شمارهٔ صریح ثبت شده‌اند؛
 * اینجا فقط همان رکوردها استخراج می‌شود و صفحهٔ هر رکورد = صفحهٔ ردیف خودش.
 * هیچ شمارهٔ صفحه یا عنوانی از بیرون مخزن نوشته نمی‌شود (قانون حدس ممنوع).
 *
 * فقط در server component استفاده می‌شود (fs در build-time)؛ import در کلاینت ممنوع.
 */

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { BOOKS } from "@/lib/content";

export type FigureRow = {
  /** صفحهٔ چاپی کتاب — عین ردیف پوشش صفحه‌به‌صفحه */
  page: number;
  /** برچسب شکل/جدول — عین تکهٔ ستون «نوع محتوا» */
  labels: string;
  /** موضوع همان صفحه — عین ستون «عنوان/موضوع اصلی صفحه» */
  context: string;
};

export type FigureChapter = {
  chapter: string;
  title: string;
  range: string;
  rows: FigureRow[];
  count: number;
};

export type FigureBook = {
  bookId: string;
  bookName: string;
  code: string;
  chapters: FigureChapter[];
  count: number;
};

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

function faToEn(s: string): string {
  return String(s).replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)));
}

function parseFaNumber(s: string): number | null {
  const en = faToEn(s).replace(/[^0-9]/g, "");
  if (en === "") return null;
  const n = Number(en);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function truncate(s: string, max = 110): string {
  const t = s.replace(/\s+/g, " ").trim();
  return t.length <= max ? t : `${t.slice(0, max - 1)}…`;
}

function parseChapterFile(abs: string, chapter: string): FigureChapter | null {
  let src: string;
  try {
    src = readFileSync(abs, "utf8");
  } catch {
    return null;
  }

  // عنوان فصل: بعد از آخرین «:» در h1؛ مثال «زیست‌شناسی (۳) — فصل ۱: مولکول‌های اطلاعاتی»
  const h1 = src.match(/^#\s+(.+)$/m);
  const h1Text = h1 ? h1[1].trim() : chapter;
  const colon = h1Text.lastIndexOf(":");
  const title = colon >= 0 ? h1Text.slice(colon + 1).trim() : h1Text;

  // بازهٔ صفحهٔ فصل از شناسنامهٔ استخراج
  const rangeM = src.match(/^- بازه صفحه[^:]*:\s*(.+)$/m);
  const range = rangeM ? rangeM[1].trim() : "—";

  // بخش پوشش صفحه‌به‌صفحه
  const covM = src.match(/^## پوشش صفحه‌به‌صفحه\s*$/m);
  if (!covM || covM.index === undefined) return null;
  let sec = src.slice(covM.index + covM[0].length);
  const nextH2 = sec.search(/^## /m);
  if (nextH2 >= 0) sec = sec.slice(0, nextH2);

  // جای ستون‌ها از سرستون جدول (دفاعی در برابر تغییر ترتیب ستون‌ها)
  let idxTitle = 1;
  let idxType = 2;
  const rows: FigureRow[] = [];
  let count = 0;

  for (const line of sec.split("\n")) {
    if (!line.startsWith("|")) continue;
    const cells = line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
    if (cells.length < 3) continue;
    if (cells.every((c) => /^[-\s]*$/.test(c))) continue; // ردیف جداکننده
    if (cells[0] === "صفحه") {
      const t = cells.findIndex((c) => c.includes("عنوان"));
      const ty = cells.findIndex((c) => c.includes("نوع"));
      if (t >= 0) idxTitle = t;
      if (ty >= 0) idxType = ty;
      continue;
    }
    const page = parseFaNumber(cells[0]);
    if (page === null) continue;
    const typeCell = cells[idxType] ?? "";
    const titleCell = cells[idxTitle] ?? "";
    const chunks = typeCell
      .split(/[؛;]/)
      .map((c) => c.trim())
      .filter((c) => c.startsWith("شکل") || c.startsWith("جدول") || c.startsWith("تصویر"));
    if (chunks.length === 0) continue;
    count += chunks.length;
    rows.push({ page, labels: chunks.join("؛ "), context: truncate(titleCell) });
  }

  if (rows.length === 0) return null;
  return { chapter, title, range, rows, count };
}

/** بانک کامل شکل‌ها به تفکیک کتاب → فصل → صفحه؛ فقط از دادهٔ قفل مخزن */
export function buildFigureBooks(): FigureBook[] {
  const out: FigureBook[] = [];
  for (const b of BOOKS) {
    const g = buildFigureBook(b.id);
    if (g) out.push(g);
  }
  return out;
}

/** بانک شکل‌های یک کتاب؛ برای صفحهٔ /check/figures/[book] */
export function buildFigureBook(bookId: string): FigureBook | null {
  const b = BOOKS.find((x) => x.id === bookId);
  if (!b || b.id === "salamat" || b.id === "hoviat") return null;
  const dir = join(process.cwd(), "books", b.id, "chapters");
  let files: string[] = [];
  try {
    files = readdirSync(dir)
      .filter((f) => /^ch-\d+-structure\.md$/.test(f))
      .sort();
  } catch {
    return null;
  }
  const chapters: FigureChapter[] = [];
  let count = 0;
  for (const f of files) {
    const ch = parseChapterFile(join(dir, f), f.replace(/-structure\.md$/, ""));
    if (ch) {
      chapters.push(ch);
      count += ch.count;
    }
  }
  if (chapters.length === 0) return null;
  return { bookId: b.id, bookName: b.name, code: b.code, chapters, count };
}
