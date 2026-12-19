#!/usr/bin/env node
/**
 * verify-upgrade.mjs — اثبات حفاظت از محتوای فاز ۱۲ (فصل ۲۵ مستر پرامپت)
 * برای هر برگهٔ ارتقایافته چک می‌کند:
 *  ۱) تک‌تک خط‌های نسخهٔ قبل (git HEAD~N یا نسخهٔ قبل از ارتقا) در نسخهٔ جدید عیناً و به‌ترتیب موجودند
 *  ۲) ساختار ۱۷ بخشی درست است
 *  ۳) هیچ توکن/نشانهٔ ناتمامی اضافه نشده
 *
 * استفاده: node scripts/verify-upgrade.mjs day-01
 * مقایسه با: git show <before-hash>:steps/... (اگر hash ندادیم از HEAD~1 می‌خوانیم)
 */

import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const dayArg = process.argv[2] || "day-01";
const REF = process.argv[3] || "HEAD~1"; // کامیت قبل از واحد ارتقا

const SECTIONS = ["۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹", "۱۰", "۱۱", "۱۲", "۱۳", "۱۴", "۱۵", "۱۶", "۱۷"];

let failures = 0;
function check(name, cond, detail = "") {
  if (cond) console.log(`  ✓ ${name}`);
  else {
    failures++;
    console.error(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

function oldLines(path, ref) {
  const buf = execSync(`git show "${ref}:${path}"`, { cwd: ROOT, encoding: "utf8" });
  return buf.replace(/\r\n?/g, "\n").split("\n");
}

// نقشهٔ شماره‌گذاری مجاز ارتقای فاز ۱۲: فقط پیشوند شمارهٔ «## N.» تغییر می‌کند (محتوای خط حفظ می‌شود)
const RENUM = { "۳": "۴", "۴": "۵", "۵": "۶", "۶": "۷", "۷": "۹", "۸": "۱۰", "۹": "۱۱", "۱۰": "۱۵", "۱۱": "۱۷" };
function normalizeRenumber(line) {
  const m = line.match(/^(##\s+)([۱-۹۱۰]+)(\.)(.*)$/);
  if (!m) return line;
  const oldNum = m[2];
  const newNum = RENUM[oldNum];
  if (!newNum) return line;
  return `${m[1]}${newNum}${m[3]}${m[4]}`;
}

// یافتن زیردنباله به‌ترتیب (هر خط قدیمی باید در جدید، به ترتیب نسبی حفظ شده باشد)
function isSubsequence(oldArr, newArr) {
  // خط‌های نسخهٔ قدیم را با نگاشت شماره‌های مجاز نرمال می‌کنیم؛ نسخهٔ جدید دست‌نخورده می‌ماند
  const oldNorm = oldArr.map(normalizeRenumber);
  const norm = newArr;
  let j = 0;
  const missing = [];
  for (let i = 0; i < oldNorm.length; i++) {
    const line = oldNorm[i];
    if (line.trim() === "") continue; // خط‌های خالی اهمیت ساختاری ندارند
    let found = false;
    while (j < norm.length) {
      if (norm[j] === line) {
        found = true;
        j++;
        break;
      }
      j++;
    }
    if (!found) missing.push(i + 1);
  }
  return { ok: missing.length === 0, missing };
}

const sectionRe = new RegExp(`^## (${SECTIONS.join("|")})\\.`);
for (let n = 1; n <= 10; n++) {
  const nn = String(n).padStart(2, "0");
  const rel = `steps/${dayArg}/step-${nn}.md`;
  console.log(`${rel}:`);
  const oldText = oldLines(rel, REF);
  const newText = readFileSync(join(ROOT, rel), "utf8").replace(/\r\n?/g, "\n").split("\n");

  const sub = isSubsequence(oldText, newText);
  check("حفظ کامل خط‌های نسخهٔ قبل (به ترتیب)", sub.ok, sub.ok ? "" : `خط‌های یافت‌نشده: ${sub.missing.slice(0, 5).join(",")}`);

  const headings = newText.filter((l) => /^##\s/.test(l)).map((l) => l.match(sectionRe)?.[1]).filter(Boolean);
  const ordered = headings.length === 17 && headings.every((h, i) => h === SECTIONS[i]);
  check("ساختار ۱۷ بخشی به‌ترتیب", ordered, ordered ? "" : `عنوان‌ها: ${headings.join(",")}`);

  const joined = newText.join("\n");
  check("بدون توکن یا نشانهٔ ناتمام", !/ghp_[A-Za-z0-9]{20,}|TODO|XXX|undefined|NaN\b/.test(joined));
}

console.log(failures === 0 ? "\nنتیجه: PASS — هیچ خطی از نسخهٔ قبل حذف یا جابه‌جا نشده است" : `\nنتیجه: FAIL — ${failures} چک`);
process.exit(failures === 0 ? 0 : 1);
