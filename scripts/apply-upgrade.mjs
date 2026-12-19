#!/usr/bin/env node
/**
 * apply-upgrade.mjs — اجرای ارتقای additive فاز ۱۲ روی یک روز کامل (۱۰ برگه)
 *
 * مأموریت (فصل ۲۳.۲ و ۲۵ مستر پرامپت):
 *  - هیچ خط محتوای موجود حذف یا کوتاه نمی‌شود؛ فقط شمارهٔ بخش‌های موجود طبق نقشهٔ مجاز RENUM عوض می‌شود
 *    (همان نگامبی که scripts/verify-upgrade.mjs به‌عنوان «نرمال مجاز» می‌پذیرد).
 *  - شش بخش جاافتادهٔ فصل ۲۳.۲ درج می‌شود:
 *      ۳ = نقشهٔ محتوای استپ، ۸ = مثال حل‌شدهٔ آموزشی، ۱۲ = خودآزمایی با پاسخ کوتاه،
 *      ۱۳ = جمع‌بندی استپ، ۱۴ = منابع و صفحات کتاب، ۱۶ = پاسخ تشریحی سؤال‌های اجباری.
 *  - محتوای بخش‌های جدید از ماژول دادهٔ جداگانه می‌آید (دادهٔ قفل مخزن، بدون صفحهٔ بیرونی).
 *
 * استفاده: node scripts/apply-upgrade.mjs day-03 ./upgrade-content-day03.mjs
 */

import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const [, , dayArg, modArg] = process.argv;
if (!dayArg || !modArg) {
  console.error("استفاده: node scripts/apply-upgrade.mjs <day-NN> <module-path>");
  process.exit(1);
}

// نقشهٔ شماره‌گذاری مجاز فاز ۱۲ — دقیقاً همان که verify-upgrade.mjs می‌پذیرد
const RENUM = { "۳": "۴", "۴": "۵", "۵": "۶", "۶": "۷", "۷": "۹", "۸": "۱۰", "۹": "۱۱", "۱۰": "۱۵", "۱۱": "۱۷" };
const headRe = /^(##\s+)([۰-۹]+)(\.)(.*)$/;

const mod = await import(pathToFileURL(join(ROOT, modArg)));
const content = mod.default ?? mod.content ?? mod;

const toLines = (t) => String(t).replace(/\n+$/, "").split("\n");

let failures = 0;
for (let n = 1; n <= 10; n++) {
  const nn = String(n).padStart(2, "0");
  const rel = `steps/${dayArg}/step-${nn}.md`;
  const abs = join(ROOT, rel);
  const raw = readFileSync(abs, "utf8").replace(/\r\n?/g, "\n");
  const lines = raw.split("\n");

  const before = lines.filter((l) => /^##\s/.test(l)).map((l) => l.replace(/^##\s+[۰-۹]+\./, "").trim());
  const renum = lines.map((l) => {
    const m = l.match(headRe);
    if (!m) return l;
    const mapped = RENUM[m[2]];
    return mapped ? `${m[1]}${mapped}${m[3]}${m[4]}` : l;
  });

  const idxOf = (prefix) => renum.findIndex((l) => l.startsWith(prefix));
  const i4 = idxOf("## ۴.");
  const i9 = idxOf("## ۹.");
  const i15 = idxOf("## ۱۵.");
  const i17 = idxOf("## ۱۷.");
  if (i4 < 0 || i9 < 0 || i15 < 0 || i17 < 0) {
    console.error(`✗ ${rel}: لنگر ۴/۹/۱۵/۱۷ پیدا نشد`);
    failures++;
    continue;
  }

  const c = content[`step-${nn}`] ?? content[`step${nn}`];
  if (!c || !c.s3 || !c.s8 || !c.s12 || !c.s13 || !c.s14 || !c.s16) {
    console.error(`✗ ${rel}: محتوای شش‌بخشی در ماژول نیست`);
    failures++;
    continue;
  }

  // درج از پایین به بالا تا اندیس‌ها معتبر بمانند؛ بعد از هر بلوک یک خط خالی برای جداکنندهٔ استاندارد
  renum.splice(i17, 0, ...toLines(c.s16), "");
  renum.splice(i15, 0, ...toLines(c.s12), "", ...toLines(c.s13), "", ...toLines(c.s14), "");
  renum.splice(i9, 0, ...toLines(c.s8), "");
  renum.splice(i4, 0, ...toLines(c.s3), "");

  writeFileSync(abs, renum.join("\n"));

  // چک خودی: تعداد h2 باید ۱۷ شود و ترتیب ۱ تا ۱۷ درست باشد
  const secs = ["۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹", "۱۰", "۱۱", "۱۲", "۱۳", "۱۴", "۱۵", "۱۶", "۱۷"];
  const heads = renum.filter((l) => /^##\s/.test(l)).map((l) => l.match(/^##\s+([۰-۹]+)\./)?.[1]);
  const ok = heads.length === 17 && heads.every((h, i) => h === secs[i]);
  if (!ok) {
    console.error(`✗ ${rel}: ساختار نهایی ۱۷ بخشی نیست → ${heads.join(",")}`);
    failures++;
    continue;
  }
  console.log(`✓ ${rel} — ${renum.length} خط، ۱۷ بخش`);
}

console.log(failures === 0 ? "\nاعمال ارتقا: PASS" : `\nاعمال ارتقا: FAIL — ${failures} برگه`);
process.exit(failures === 0 ? 0 : 1);
