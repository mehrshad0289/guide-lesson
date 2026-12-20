// tmp-prior-steps.mjs — استخراج برگه‌های قبلی هر استپ روزهای ۲۲ تا ۲۸ از step-index (همان درس + همان فصل)
import { readFileSync } from "node:fs";

const raw = readFileSync("plan/step-index.md", "utf8").split("\n");
const rows = [];
for (const line of raw) {
  const m = line.match(/^\| (D(\d+)-S(\d+)) \|/);
  if (!m) continue;
  const cells = line.split("|").map((c) => c.trim());
  rows.push({ id: m[1], day: +m[2], n: +m[3], book: cells[4], chapter: cells[5], type: cells[7] });
}
const target = rows.filter((r) => r.day >= 22 && r.day <= 28);
const out = {};
for (const r of target) {
  const prior = rows.filter((p) => p.book === r.book && p.chapter === r.chapter && (p.day < r.day || (p.day === r.day && p.n < r.n)));
  out[r.id] = prior.map((p) => `steps/day-${String(p.day).padStart(2, "0")}/step-${String(p.n).padStart(2, "0")}.md`);
}
console.log(JSON.stringify(out, null, 1));
