/** fa.ts — کمکی‌های نمایش عددهای فارسی */

const FA = "۰۱۲۳۴۵۶۷۸۹";

export function toFa(n: number | string): string {
  return String(n).replace(/[0-9]/g, (d) => FA[Number(d)]);
}

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}
