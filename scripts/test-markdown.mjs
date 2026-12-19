#!/usr/bin/env node
/**
 * test-markdown.mjs — تست پارسر Markdown روی کل محتوای مرجع (فاز ۹ / واحد ۴)
 *
 * روال: tsc پارسر را به CJS ترجمه می‌کند، سپس همین اسکریپت:
 *   1) پارس ۴۰۰ برگهٔ استپ + ۴۰ فایل روز + ۲۵ سند را بدون خطا انجام می‌دهد
 *   2) ساختار برگهٔ D01-S01 را دقیق چک می‌کند (۱۷ بخش h2 الگوی فاز ۱۲، جدول‌ها، چک‌لیست)
 *   3) سازگاری تعداد ستون‌های همهٔ جدول‌های همهٔ فایل‌ها را سنجیده و شمارش
 *      جدول‌ها/چک‌باکس‌ها را گزارش می‌کند
 *   4) یک ماتریس سینتکس کوچک (تودرتویی/بولد/hr) را با انتظار دقیق می‌سنجد
 *
 * شکست هر چک = exit 1 = مردود شدن واحد.
 */

import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import { readFileSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CACHE = join(ROOT, "scripts", ".md-cache");

// ۱) ترجمهٔ پارسر
rmSync(CACHE, { recursive: true, force: true });
mkdirSync(CACHE, { recursive: true });
execSync(
  `npx tsc ${join(ROOT, "src/lib/markdown.ts")} --outDir ${CACHE} --module commonjs --target es2022 --skipLibCheck --strict`,
  { stdio: "pipe" },
);
const req = createRequire(import.meta.url);
const { parseMarkdown } = req(join(CACHE, "markdown.js"));

let failures = 0;
function check(name, cond, detail = "") {
  if (cond) {
    console.log(`  ✓ ${name}`);
  } else {
    failures++;
    console.error(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

function read(rel) {
  return readFileSync(join(ROOT, rel), "utf8");
}

/* ---- ۲) ماتریس سینتکس ---- */
console.log("ماتریس سینتکس:");
{
  const sample = [
    "# سرتیتر",
    "",
    "متن **بولد** و ساده.",
    "",
    "1. مورد یک",
    "2. مورد دو",
    "  - زیرمورد الف",
    "  - زیرمورد ب",
    "3. مورد سه",
    "",
    "- چک نخورده",
    "- [ ] چک خالی",
    "- [x] چک خورده",
    "",
    "| ستون الف | ستون ب |",
    "| --- | --- |",
    "| یک | دو |",
    "",
    "---",
  ].join("\n");
  const blocks = parseMarkdown(sample);
  check("تعداد بلاک", blocks.length === 6, `دریافت ${blocks.length}`);
  const h1 = blocks[0];
  check("h1 درست", h1.kind === "heading" && h1.level === 1);
  const para = blocks[1];
  check(
    "بولد درون‌خطی",
    para.kind === "paragraph" &&
      JSON.stringify(para.inline) ===
        JSON.stringify([{ bold: false, text: "متن " }, { bold: true, text: "بولد" }, { bold: false, text: " و ساده." }]),
  );
  const ol = blocks[2];
  check("لیست مرتب با تودرتو", ol.kind === "list" && ol.ordered && ol.items.length === 3 && ol.items[1].children.length === 2);
  const ul = blocks[3];
  check(
    "چک‌باکس‌ها",
    ul.kind === "list" && ul.items[0].checked === null && ul.items[1].checked === false && ul.items[2].checked === true,
  );
  const tb = blocks[4];
  check("جدول", tb.kind === "table" && tb.header.length === 2 && tb.rows.length === 1 && tb.rows[0][1][0].text === "دو");
  check("متمایزکننده", blocks[5].kind === "hr");
  check("سرتیتر h1 متن", blocks[0].inline[0].text === "سرتیتر");
}

/* ---- ۳) پارس کامل کل محتوا ---- */
console.log("پارس کامل محتوا:");
const INDEX_ROWS = read("plan/step-index.md").split("\n").filter((l) => /^\|\s*D\d{2}-S\d{2}\s*\|/.test(l)).length;
check("step-index ۴۰۰ ردیف", INDEX_ROWS === 400, `پیدا شد ${INDEX_ROWS}`);

let sheetTables = 0;
let sheetChecks = 0;
let docTables = 0;
// ردیف‌های خراب ثبت‌شده در منبع (به‌هم‌چسبیده) — هیچ‌کدام اصلاح نمی‌شوند؛
// فقط شمارش دقیقشان در همین فایل قفل می‌شود تا رگرسیون جدید آشکار شود.
const SOURCE_QUIRKS = {
  "review/round-2-error-protocol.md": 4,
  "review/round-3-drill-terms.md": 390,
  "mock/riazi-3-mock.md": 1,
};
const quirkSeen = {};
let unexpectedMismatch = 0;

function verifyColumnConsistency(blocks, rel) {
  for (const b of blocks) {
    if (b.kind !== "table") continue;
    // پارتر تعداد ردیف‌های پهن‌تر از سرتیتر را در b.wide ثبت می‌کند
    if (b.wide > 0) {
      quirkSeen[rel] = (quirkSeen[rel] || 0) + b.wide;
    }
  }
}

function reportQuirks() {
  const keys = new Set([...Object.keys(SOURCE_QUIRKS), ...Object.keys(quirkSeen)]);
  for (const k of keys) {
    const expected = SOURCE_QUIRKS[k] || 0;
    const seen = quirkSeen[k] || 0;
    if (expected === 0) {
      unexpectedMismatch++;
      console.error(`  ✗ ردیف خراب جدید (لیست‌سفید نیست): ${k} — ${seen}`);
    } else if (expected !== seen) {
      unexpectedMismatch++;
      console.error(`  ✗ تغییر در ردیف‌های خراب ${k}: انتظار ${expected}، دیده شد ${seen}`);
    } else {
      console.log(`  ✓ ردیف خراب شناخته‌شدهٔ منبع: ${k} = ${seen}`);
    }
  }
}

const docs = [
  "plan/40-day-calendar.md",
  "plan/time-budget.md",
  "handbook/00-how-to-use.md",
  "review/00-review-plan.md",
  "review/round-1-routes-sciences.md",
  "review/round-1-routes-languages.md",
  "review/round-2-error-protocol.md",
  "review/round-3-drill-formula.md",
  "review/round-3-drill-terms.md",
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
  "check/00-check-plan.md",
  "check/master-index-400.md",
  "check/figure-drill-sciences.md",
  "check/figure-drill-books.md",
  "check/error-log-guide.md",
  "check/exam-day-protocol.md",
];

for (const rel of docs) {
  const blocks = parseMarkdown(read(rel));
  verifyColumnConsistency(blocks, rel);
  docTables += blocks.filter((b) => b.kind === "table").length;
}
check("۲۵ سند پارس شد", true);
reportQuirks();

let parsedSheets = 0;
let withH2Sections = 0;
for (let d = 1; d <= 40; d++) {
  for (let n = 1; n <= 10; n++) {
    const rel = `steps/day-${String(d).padStart(2, "0")}/step-${String(n).padStart(2, "0")}.md`;
    const src = read(rel);
    const blocks = parseMarkdown(src);
    parsedSheets++;
    verifyColumnConsistency(blocks, rel);
    const tables = blocks.filter((b) => b.kind === "table").length;
    sheetTables += tables;
    const h2s = blocks.filter((b) => b.kind === "heading" && b.level === 2);
    if (h2s.length >= 9) withH2Sections++;
    for (const b of blocks) {
      if (b.kind === "list") {
        const walk = (items) => {
          for (const it of items) {
            if (it.checked !== null) sheetChecks++;
            walk(it.children);
          }
        };
        walk(b.items);
      }
    }
    // هیچ بلاک خالی متنی نباید باشد
    for (const b of blocks) {
      if (b.kind === "paragraph" && b.inline.every((p) => p.text.trim() === "")) {
        failures++;
        console.error(`  ✗ پاراگراف خالی در ${rel}`);
      }
    }
  }
  const dayRel = `handbook/day-${String(d).padStart(2, "0")}.md`;
  const dayBlocks = parseMarkdown(read(dayRel));
  verifyColumnConsistency(dayBlocks, dayRel);
  docTables += dayBlocks.filter((b) => b.kind === "table").length;
}
check("۴۰۰ برگه پارس شد", parsedSheets === 400, `${parsedSheets}`);
check("همهٔ برگه‌ها ≥۹ بخش h2 دارند", withH2Sections === 400, `${withH2Sections}/400`);
reportQuirks();
check("هیچ ردیف خراب جدید/متغیر", unexpectedMismatch === 0, `${unexpectedMismatch}`);
console.log(`  شمارش: جدول‌های برگه‌ها=${sheetTables} | چک‌باکس برگه‌ها=${sheetChecks} | جدول اسناد+روزها=${docTables}`);
check("چک‌لیست ۴۰۰×۵ = ۲۰۰۰", sheetChecks === 2000, `${sheetChecks}`);

/* ---- ۴) ساختار دقیق D01-S01 (الگوی فاز ۱۲) و محافظت نماد ریاضی D01-S03 ---- */
console.log("ساختار D01-S01:");
{
  const blocks = parseMarkdown(read("steps/day-01/step-01.md"));
  const h2Titles = blocks.filter((b) => b.kind === "heading" && b.level === 2).map((b) => b.inline.map((p) => p.text).join(""));
  check("h1 هویت", blocks[0].kind === "heading" && blocks[0].level === 1 && blocks[0].inline[0].text.includes("روز ۰۱"));
  // الگوی فاز ۱۲: ۱۷ بخش (شش بخش افزودهٔ فصل ۲۳.۲ + یازده بخش پایهٔ فاز ۴)
  const P12_SECTIONS = [
    "هویت جلسه",
    "مأموریت این ۵۰ دقیقه",
    "نقشهٔ محتوای استپ",
    "قبل از شروع",
    "روش خواندن همین مبحث",
    "زمان‌بندی داخلی",
    "نکته‌های امتحان نهایی",
    "مثال حل‌شدهٔ آموزشی",
    "سؤال‌هایی که همین الان باید حل شود",
    "خروجی مکتوب اجباری",
    "معیار بلدم",
    "خودآزمایی",
    "جمع‌بندی استپ",
    "منابع و صفحات کتاب",
    "چک‌لیست پایان استپ",
    "پاسخ تشریحی",
    "استراحت ۱۰ دقیقه",
  ];
  check(
    "۱۷ بخش h2 الگوی فاز ۱۲ به‌ترتیب",
    h2Titles.length === 17 && P12_SECTIONS.every((s, i) => h2Titles[i].includes(s)),
    h2Titles.join(" / "),
  );
  const tables = blocks.filter((b) => b.kind === "table");
  check("سه جدول (نقشهٔ محتوا، زمان‌بندی و سؤال‌ها)", tables.length === 3, `${tables.length}`);
  const headerText = (t) => t.header.map((c) => c.map((p) => p.text).join("")).join("|");
  const mapTable = tables.find((t) => headerText(t).includes("نوع بخش"));
  const timeTable = tables.find((t) => headerText(t).includes("دقیقه"));
  const qTable = tables.find((t) => headerText(t).includes("شماره"));
  check("جدول نقشهٔ محتوا ۷ ردیف", mapTable !== undefined && mapTable.rows.length === 7, mapTable ? `${mapTable.rows.length}` : "نیست");
  check("جدول زمان‌بندی ۷ ردیف", timeTable !== undefined && timeTable.rows.length === 7, timeTable ? `${timeTable.rows.length}` : "نیست");
  check("جدول سؤال ۳ ردیف", qTable !== undefined && qTable.rows.length === 3, qTable ? `${qTable.rows.length}` : "نیست");
  const checklist = blocks.filter((b) => b.kind === "list").flatMap((b) => b.items).filter((i) => i.checked !== null);
  check("چک‌لیست ۵ آیتم", checklist.length === 5, `${checklist.length}`);
}
console.log("محافظت نماد ریاضی:");
{
  const blocks = parseMarkdown(read("steps/day-01/step-03.md"));
  const tables = blocks.filter((b) => b.kind === "table");
  const headerText = (t) => t.header.map((c) => c.map((p) => p.text).join("")).join("|");
  const timeTable = tables.find((t) => headerText(t).includes("دقیقه"));
  const mapTable = tables.find((t) => headerText(t).includes("نوع بخش"));
  check("جدول زمان‌بندی D01-S03 پیدا شد", timeTable !== undefined);
  const mathRow = timeTable !== undefined && timeTable.rows.find((r) => r.some((c) => c.some((p) => p.text.includes("|x|"))));
  check("|x| در سلول حفظ شد", mathRow !== undefined);
  check("جدول زمان‌بندی D01-S03 بدون ستون اضافه", timeTable !== undefined && timeTable.header.length === 4, timeTable ? `${timeTable.header.length}` : "نیست");
  check("جدول نقشهٔ محتوا ۵ ستون", mapTable !== undefined && mapTable.header.length === 5, mapTable ? `${mapTable.header.length}` : "نیست");
}

rmSync(CACHE, { recursive: true, force: true });

if (failures > 0) {
  console.error(`\nنتیجه: FAIL — ${failures} چک شکست خورد`);
  process.exit(1);
} else {
  console.log("\nنتیجه: PASS — همهٔ چک‌های پارسر سبز است");
}
