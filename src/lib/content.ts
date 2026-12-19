/**
 * content.ts — لایهٔ دسترسی به دادهٔ تولیدشده از محتوای مرجع (فاز ۹)
 * JSONها در prebuild از markdown مرجع ساخته می‌شوند؛ اینجا فقط نمایه است.
 */

import stepsJson from "@/data/generated/steps.json";
import booksJson from "@/data/generated/books.json";
import docsJson from "@/data/generated/docs.json";

export type StepRowData = {
  id: string;
  day: number;
  n: number;
  book: string;
  chapter: string;
  pages: string;
  type: string;
  evidence: string;
  sheetPath: string;
  sheetTitle: string;
};

export type BookData = {
  id: string;
  name: string;
  base: string;
  code: string;
};

export type DocData = {
  id: string;
  section: string;
  path: string;
  title: string;
  size: number;
};

export const STEPS = stepsJson as StepRowData[];
export const BOOKS = booksJson as BookData[];
export const DOCS = docsJson as DocData[];

export const TOTAL_STEPS = STEPS.length; // ۴۰۰
export const TOTAL_DAYS = 40;

const bookMap = new Map(BOOKS.map((b) => [b.id, b]));

export function bookName(id: string): string {
  return bookMap.get(id)?.name ?? id;
}

export function getDay(day: number): StepRowData[] {
  return STEPS.filter((s) => s.day === day).sort((a, b) => a.n - b.n);
}

export function getStep(day: number, n: number): StepRowData | undefined {
  return STEPS.find((s) => s.day === day && s.n === n);
}

export function docsOf(section: string): DocData[] {
  return DOCS.filter((d) => d.section === section);
}

export function getDoc(section: string, id: string): DocData | undefined {
  return DOCS.find((d) => d.section === section && d.id === id);
}

/** عنوان کوتاه برگه: بعد از «استپ ۰۱ از ۱۰ —» اگر بود */
export function sheetShortTitle(row: StepRowData): string {
  const t = row.sheetTitle;
  const m = t.match(/—\s*(.+)$/);
  return m ? m[1] : t;
}
