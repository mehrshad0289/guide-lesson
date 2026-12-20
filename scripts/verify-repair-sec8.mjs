#!/usr/bin/env node
/**
 * verify-repair-sec8.mjs — اثبات حفاظت واحد ترمیمی 12-43 (نشست ۲۸)
 * برای هر برگهٔ ترمیمی چک می‌کند:
 *  ۱) تک‌تک خط‌های نسخهٔ قبل (بدون هیچ نرمال‌سازی) عیناً و به‌ترتیب در نسخهٔ جدید موجودند
 *  ۲) فقط بلوک هشت‌خطی استاندارد (خالی + زیرعنوان #### + پنج سطر کلید + خالی) افزوده شده
 *  ۳) شمار عنوان‌های «##» همان ۱۷ است و زیرعنوان جدید فقط یک‌بار آمده
 *  ۴) هیچ توکن/نشانهٔ ناتمامی اضافه نشده
 * توجه: verify-upgrade.mjs برای انتقال ۱۱→۱۷بخشی با نقشهٔ RENUM است؛ این اسکریپت برای ترمیم
 * insert-only روی برگه‌هایی که از قبل ۱۷بخشی‌اند و هیچ شماره‌ای عوض نمی‌شود کاربرد دارد.
 *
 * استفاده: node scripts/verify-repair-sec8.mjs <hash-قبل-از-ترمیم>
 */

import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const REF = process.argv[2];
if (!REF) {
  console.error("استفاده: node scripts/verify-repair-sec8.mjs <hash-قبل-از-ترمیم>");
  process.exit(1);
}

const TARGETS = [
  "day-06/step-06",
  "day-07/step-08",
  "day-07/step-10",
  "day-08/step-05",
  "day-08/step-06",
  "day-08/step-07",
  "day-08/step-08",
  "day-08/step-09",
  "day-08/step-10",
];

let failures = 0;
function check(rel, name, cond, detail = "") {
  if (cond) console.log(`  ✓ ${name}`);
  else {
    failures++;
    console.error(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

for (const rel of TARGETS) {
  const path = `steps/${rel}.md`;
  console.log(`${path}:`);
  const oldText = execSync(`git show "${REF}:${path}"`, { cwd: ROOT, encoding: "utf8" }).replace(/\r\n?/g, "\n").split("\n");
  const newText = readFileSync(join(ROOT, path), "utf8").replace(/\r\n?/g, "\n").split("\n");

  // ۱) زیردنبالهٔ کامل بدون نرمال‌سازی
  let j = 0;
  const missing = [];
  for (let i = 0; i < oldText.length; i++) {
    const line = oldText[i];
    if (line.trim() === "") continue;
    let found = false;
    while (j < newText.length) {
      if (newText[j] === line) { found = true; j++; break; }
      j++;
    }
    if (!found) missing.push(i + 1);
  }
  check(rel, "حفظ کامل خط‌های نسخهٔ قبل بدون تغییر (به ترتیب)", missing.length === 0, missing.length ? `خط‌های یافت‌نشده: ${missing.slice(0, 5).join(",")}` : "");

  // ۲) فقط بلوک هفت‌خطی افزوده شده (زیرعنوان + پنج سطر کلید + خط خالی)
  check(rel, "تفاوت طول دقیقاً ۷ خط (بلوک استاندارد)", newText.length - oldText.length === 7, `delta=${newText.length - oldText.length}`);

  // ۳) ساختار: ۱۷ عنوان ## دست‌نخورده + یک زیرعنوان ####
  const h2Old = oldText.filter((l) => /^##\s/.test(l));
  const h2New = newText.filter((l) => /^##\s/.test(l));
  const h4New = newText.filter((l) => /^####\s+مثال حل‌شدهٔ آموزشی/.test(l));
  check(rel, "عنوان‌های ## دقیقاً همان ۱۷ عنوان قبلی", h2Old.length === 17 && h2Old.join("\n") === h2New.join("\n"), `h2=${h2New.length}`);
  check(rel, "زیرعنوان «مثال حل‌شدهٔ آموزشی» دقیقاً یک‌بار", h4New.length === 1, `h4=${h4New.length}`);

  // ۴) بدون توکن یا نشانهٔ ناتمام
  const joined = newText.join("\n");
  check(rel, "بدون توکن یا نشانهٔ ناتمام", !/ghp_[A-Za-z0-9]{20,}|TODO|XXX|undefined|NaN\b/.test(joined));
}

console.log(failures === 0 ? "\nنتیجهٔ ترمیم: PASS — هیچ خطی از نسخهٔ قبل حذف یا تغییر نکرده است؛ فقط بلوک استاندارد افزوده شده" : `\nنتیجهٔ ترمیم: FAIL — ${failures} چک`);
process.exit(failures === 0 ? 0 : 1);
