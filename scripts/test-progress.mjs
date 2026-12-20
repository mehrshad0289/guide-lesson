#!/usr/bin/env node
/**
 * test-progress.mjs — تست لایهٔ پیشرفت با حافظهٔ mock (فاز ۱۰ / واحد ۱)
 * tsc → CJS → اجرای سناریوها: start/complete/checklist/error/bookmark/
 * index-check/timer/import-export/reset + مقاومت در برابر دادهٔ خراب.
 */

import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import { mkdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CACHE = join(ROOT, "scripts", ".md-cache");

rmSync(CACHE, { recursive: true, force: true });
mkdirSync(CACHE, { recursive: true });
execSync(
  `npx tsc ${join(ROOT, "src/lib/progress.ts")} --outDir ${CACHE} --module commonjs --target es2022 --skipLibCheck --strict`,
  { stdio: "pipe" },
);
const req = createRequire(import.meta.url);
const P = req(join(CACHE, "progress.js"));

let failures = 0;
function check(name, cond, detail = "") {
  if (cond) console.log(`  ✓ ${name}`);
  else {
    failures++;
    console.error(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

// حافظهٔ mock
const mem = new Map();
const mockStorage = {
  getItem: (k) => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, v),
  removeItem: (k) => mem.delete(k),
};
P.bindStorage(mockStorage);

/* ۱) وضعیت اولیه */
let st = P.getProgressSnapshot();
check("وضعیت اولیه خالی", st.version === 1 && st.startedAtDay === null && Object.keys(st.completedSteps).length === 0);

/* ۲) شروع برنامه و تکمیل استپ */
P.startProgram(3);
P.completeStep("D03-S04");
P.setChecklist("D03-S04", [true, true, true, false, false]);
st = P.getProgressSnapshot();
check("شروع از روز ۳", st.startedAtDay === 3);
check("استپ انجام شد + lastStep", Boolean(st.completedSteps["D03-S04"]?.at) && st.lastStepId === "D03-S04");
check("چک‌لیست زنده در checklists ذخیره شد", JSON.stringify(st.checklists["D03-S04"]) === JSON.stringify([true, true, true, false, false]));
check("isStepDone", P.isStepDone("D03-S04") && !P.isStepDone("D03-S05"));
check("درون حافظهٔ mock هم هست", mem.has("gu:progress:v1"));

/* ۲-ب) چک‌لیست آیتم‌به‌آیتم، مستقل از انجام شدن */
P.setChecklistItem("D03-S05", 0, 5, true);
P.setChecklistItem("D03-S05", 4, 5, true);
st = P.getProgressSnapshot();
check("setChecklistItem بدون انجام شدن", !("D03-S05" in st.completedSteps) && st.checklists["D03-S05"][0] === true && st.checklists["D03-S05"][4] === true);

/* ۳) لغو تکمیل */
P.uncompleteStep("D03-S04");
st = P.getProgressSnapshot();
check("لغو تکمیل lastStep را پاک می‌کند", !("D03-S04" in st.completedSteps) && st.lastStepId === null);

/* ۴) دفتر غلط */
P.addError({ book: "zist-3", chapter: "ch-01", pages: "۴–۵", desc: "قند ATP را رنا فرض کردم", fix: "رونویسی جدول قندها", round2Note: "بازگویی دوخطی" });
st = P.getProgressSnapshot();
check("ثبت غلط", st.errorLog.length === 1 && st.errorLog[0].resolved === false && st.errorLog[0].id.startsWith("E"));
P.setErrorResolved(st.errorLog[0].id, true);
check("تیک حل‌شده", P.getProgressSnapshot().errorLog[0].resolved === true);
P.deleteError(st.errorLog[0].id);
check("حذف غلط", P.getProgressSnapshot().errorLog.length === 0);

/* ۵) نشان‌گذاری و نمایهٔ سه‌ستونه */
P.toggleBookmark("D01-S01");
P.toggleBookmark("D01-S02");
P.toggleBookmark("D01-S01");
check("نشان‌گذاری toggle", JSON.stringify(P.getProgressSnapshot().bookmarks) === JSON.stringify(["D01-S02"]));
P.setIndexCheck("D01-S01", 0, true);
P.setIndexCheck("D01-S01", 2, true);
check("نمایهٔ سه‌ستونه", JSON.stringify(P.getProgressSnapshot().indexChecks["D01-S01"]) === JSON.stringify([true, false, true]));

/* ۵-ب) پاسخ سؤال‌های اجباری و خروجی مکتوب (فاز ۱۳ / واحدهای 13-4 و 13-5) */
P.setStepAnswer("D03-S04#q0", "شعاع Cl− برابر ۱۸۱ pm از جدول ص ۸۱");
P.setStepAnswer("D03-S04#q1", "س ۸ الف: شعاع S2− از نسبت بار به شعاع");
P.setStepAnswer("D03-S04#q2", ""); // پاسخ خالی یعنی حذف ردیف
P.addWritten("D03-S04", "سه نکتهٔ اصلی: دنا دورشته است؛ پیوند فسفودی‌استر؛ چارگاف");
P.addWritten("D03-S04", "خروجی دوم برای مرور");
st = P.getProgressSnapshot();
check("ثبت پاسخ سؤال اجباری", st.answers["D03-S04#q0"].includes("۱۸۱ pm") && st.answers["D03-S04#q1"].length > 0 && !("D03-S04#q2" in st.answers));
check("ثبت خروجی مکتوب با تاریخچه", Array.isArray(st.written["D03-S04"]) && st.written["D03-S04"].length === 2 && st.written["D03-S04"][0].text.includes("خروجی دوم") && st.written["D03-S04"][1].text.includes("فسفودی‌استر"));
P.deleteWritten("D03-S04", 1);
check("حذف خروجی مکتوب", P.getProgressSnapshot().written["D03-S04"].length === 1 && P.getProgressSnapshot().written["D03-S04"][0].text.includes("خروجی دوم"));

/* ۶) تایمر */
P.setTimer({ stepId: "D03-S04", phase: "work", endsAt: Date.now() + 50 * 60 * 1000 });
check("تایمر ثبت", P.getProgressSnapshot().timer?.phase === "work");
P.completeStep("D03-S04");
check("تایمر با تکمیل استپ پاک می‌شود", P.getProgressSnapshot().timer === null);

/* ۷) پشتیبان‌گیری/بازیابی */
const dump = P.exportProgress();
P.resetAllProgress();
check("ریست کامل", P.getProgressSnapshot().startedAtDay === null);
const r = P.importProgress(dump);
st = P.getProgressSnapshot();
check("بازیابی موفق", r.ok === true && st.startedAtDay === 3 && JSON.stringify(st.indexChecks["D01-S01"]) === JSON.stringify([true, false, true]));
check("پاسخ سؤال و خروجی مکتوب بعد از پشتیبان/بازیابی می‌مانند", st.answers["D03-S04#q0"]?.includes("۱۸۱ pm") === true && st.written["D03-S04"]?.length === 1);

/* ۸) دادهٔ خراب */
check("JSON نامعتبر رد می‌شود", P.importProgress("{{{").ok === false);
check("نسخهٔ ناشناس رد می‌شود", P.importProgress('{"version":99}').ok === false);
mem.set("gu:progress:v1", "not-json-at-all!!");
P.bindStorage(mockStorage); // کش را خالی کن تا از حافظهٔ mock دوباره خوانده شود
st = P.getProgressSnapshot();
check("حافظهٔ خراب → پیش‌فرض خالی بدون crash", st.version === 1 && Object.keys(st.completedSteps).length === 0);
mem.set("gu:progress:v1", JSON.stringify({ version: 1, completedSteps: { bad: { noat: 1 } }, errorLog: [42], bookmarks: [1, "D02-S01"], startedAtDay: 99, answers: { "D01-S01#q0": 42, "D01-S01#q1": "ok" }, written: { "D01-S01": [{ text: 5, at: 7 }, { text: "معتبر", at: "2026-12-21" }] } }));
P.bindStorage(mockStorage);
st = P.getProgressSnapshot();
check("sanitize فیلدها: رکورد خراب حذف، ردیف معتبر می‌ماند", st.startedAtDay === null && !("bad" in st.completedSteps) && st.errorLog.length === 0 && JSON.stringify(st.bookmarks) === JSON.stringify(["D02-S01"]));
check("sanitize پاسخ‌ها و خروجی‌های خراب", st.answers["D01-S01#q0"] === undefined && st.answers["D01-S01#q1"] === "ok" && st.written["D01-S01"]?.length === 1 && st.written["D01-S01"][0].text === "معتبر");

/* ۹) پارس null */
check("پارس null → خالی", P.parseProgress(null).startedAtDay === null);

rmSync(CACHE, { recursive: true, force: true });
if (failures > 0) {
  console.error(`\nنتیجه: FAIL — ${failures} چک`);
  process.exit(1);
}
console.log("\nنتیجه: PASS — همهٔ چک‌های لایهٔ پیشرفت سبز است");
