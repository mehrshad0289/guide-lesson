/**
 * progress.ts — لایهٔ پیشرفت دانش‌آموز روی دستگاه (فاز ۱۰ / واحد ۱)
 *
 * ذخیره‌سازی: localStorage با کلید نسخه‌دار `gu:progress:v1`
 * هیچ داده‌ای به سرویس خارجی نمی‌رود (مستر پرامپت بند ۵ و ۱۷).
 * کد isomorphic است: در مرورگر واقعی کار می‌کند، در تست/SSR با mock.
 */

export const STORAGE_KEY = "gu:progress:v1";

export type ErrorEntry = {
  id: string;
  book: string;
  chapter: string;
  pages: string;
  desc: string;
  fix: string;
  /** یادداشت دور ۲ طبق check/error-log-guide.md — سه ستون مکمل */
  round2Note: string;
  /** علت اشتباه با هفت دستهٔ فصل ۲۶ — اختیاری برای سازگاری با دادهٔ قدیمی (فاز ۱۳) */
  reason?: string;
  resolved: boolean;
  at: string; // ISO
};

/** خروجی مکتوب ثبت‌شدهٔ یک استپ (فاز ۱۳ / واحد 13-5) */
export type WrittenEntry = {
  text: string;
  at: string; // ISO
};

export type TimerState = {
  stepId: string;
  phase: "work" | "break";
  endsAt: number; // epoch ms
};

export type ProgressState = {
  version: 1;
  /** روز شروع برنامه از دید دانش‌آموز (۱ تا ۴۰)؛ null = شروع نشده */
  startedAtDay: number | null;
  /** آخرین استپی که «انجام شد» — برای ادامه از آخرین نقطه */
  lastStepId: string | null;
  completedSteps: Record<string, { at: string; checklist: boolean[] }>;
  /** چک‌لیست زندهٔ برگه‌ها — مستقل از «انجام شدن» */
  checklists: Record<string, boolean[]>;
  errorLog: ErrorEntry[];
  bookmarks: string[];
  indexChecks: Record<string, [boolean, boolean, boolean]>;
  timer: TimerState | null;
  /** پاسخ‌های ثبت‌شدهٔ سؤال‌های اجباری — کلید `${stepId}#q${i}` (فاز ۱۳ / واحد 13-4) */
  answers: Record<string, string>;
  /** خروجی‌های مکتوب ثبت‌شدهٔ هر استپ — کلید stepId (فاز ۱۳ / واحد 13-5) */
  written: Record<string, WrittenEntry[]>;
};

export const EMPTY_PROGRESS: ProgressState = {
  version: 1,
  startedAtDay: null,
  lastStepId: null,
  completedSteps: {},
  checklists: {},
  errorLog: [],
  bookmarks: [],
  indexChecks: {},
  timer: null,
  answers: {},
  written: {},
};

/* ---------- حافظهٔ mock-پذیر ---------- */

export interface KvStorage {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

let storage: KvStorage | null = null;

/** تزریق حافظه (برای تست)؛ در مرورگر خودکار localStorage می‌شود */
export function bindStorage(s: KvStorage | null): void {
  storage = s;
  cache = null;
}

function getStorage(): KvStorage | null {
  if (storage) return storage;
  if (typeof window !== "undefined" && typeof window.localStorage !== "undefined") {
    storage = window.localStorage;
  }
  return storage;
}

/* ---------- اعتبارسنجی ---------- */

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** پارس امن؛ هر دادهٔ خراب → پیش‌فرض خالی (هرگز crash نکن) */
export function parseProgress(raw: string | null): ProgressState {
  if (!raw) return structuredCloneSafe(EMPTY_PROGRESS);
  try {
    const data = JSON.parse(raw) as unknown;
    if (!isRecord(data) || data.version !== 1) return structuredCloneSafe(EMPTY_PROGRESS);
    return {
      version: 1,
      startedAtDay:
        typeof data.startedAtDay === "number" && data.startedAtDay >= 1 && data.startedAtDay <= 40
          ? data.startedAtDay
          : null,
      lastStepId: typeof data.lastStepId === "string" ? data.lastStepId : null,
      completedSteps: isRecord(data.completedSteps) ? sanitizeCompleted(data.completedSteps) : {},
      checklists: isRecord(data.checklists) ? sanitizeBoolArrays(data.checklists) : {},
      errorLog: Array.isArray(data.errorLog) ? data.errorLog.filter(isErrorEntry) : [],
      bookmarks: Array.isArray(data.bookmarks) ? data.bookmarks.filter((b): b is string => typeof b === "string") : [],
      indexChecks: isRecord(data.indexChecks) ? sanitizeIndexChecks(data.indexChecks) : {},
      timer: isTimer(data.timer) ? data.timer : null,
      answers: isRecord(data.answers) ? sanitizeStringMap(data.answers) : {},
      written: isRecord(data.written) ? sanitizeWritten(data.written) : {},
    };
  } catch {
    return structuredCloneSafe(EMPTY_PROGRESS);
  }
}

function structuredCloneSafe(p: ProgressState): ProgressState {
  return {
    ...p,
    completedSteps: { ...p.completedSteps },
    checklists: Object.fromEntries(Object.entries(p.checklists).map(([k, v]) => [k, [...v]])),
    errorLog: p.errorLog.map((e) => ({ ...e })),
    bookmarks: [...p.bookmarks],
    indexChecks: { ...p.indexChecks },
    answers: { ...p.answers },
    written: Object.fromEntries(Object.entries(p.written).map(([k, v]) => [k, v.map((e) => ({ ...e }))])),
  };
}

function sanitizeStringMap(rec: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(rec)) {
    if (typeof v === "string") out[k] = v;
  }
  return out;
}

function sanitizeWritten(rec: Record<string, unknown>): Record<string, WrittenEntry[]> {
  const out: Record<string, WrittenEntry[]> = {};
  for (const [k, v] of Object.entries(rec)) {
    if (Array.isArray(v)) {
      const list = v.filter(
        (e): e is WrittenEntry => isRecord(e) && typeof e.text === "string" && typeof e.at === "string",
      );
      if (list.length > 0) out[k] = list;
    }
  }
  return out;
}

function sanitizeBoolArrays(rec: Record<string, unknown>): Record<string, boolean[]> {
  const out: Record<string, boolean[]> = {};
  for (const [k, v] of Object.entries(rec)) {
    if (Array.isArray(v) && v.every((b) => typeof b === "boolean")) {
      out[k] = v.map((b) => b);
    }
  }
  return out;
}

function sanitizeCompleted(rec: Record<string, unknown>): Record<string, { at: string; checklist: boolean[] }> {
  const out: Record<string, { at: string; checklist: boolean[] }> = {};
  for (const [k, v] of Object.entries(rec)) {
    if (!isRecord(v) || typeof v.at !== "string") continue;
    const list = Array.isArray(v.checklist) ? v.checklist.filter((b): b is boolean => typeof b === "boolean") : [];
    out[k] = { at: v.at, checklist: list };
  }
  return out;
}

function isErrorEntry(v: unknown): v is ErrorEntry {
  return (
    isRecord(v) &&
    typeof v.id === "string" &&
    typeof v.book === "string" &&
    typeof v.desc === "string" &&
    typeof v.resolved === "boolean" &&
    typeof v.at === "string"
  );
}

function sanitizeIndexChecks(rec: Record<string, unknown>): Record<string, [boolean, boolean, boolean]> {
  const out: Record<string, [boolean, boolean, boolean]> = {};
  for (const [k, v] of Object.entries(rec)) {
    if (Array.isArray(v) && v.length === 3 && v.every((b) => typeof b === "boolean")) {
      out[k] = [v[0], v[1], v[2]];
    }
  }
  return out;
}

function isTimer(v: unknown): v is TimerState {
  return (
    isRecord(v) &&
    typeof v.stepId === "string" &&
    (v.phase === "work" || v.phase === "break") &&
    typeof v.endsAt === "number"
  );
}

/* ---------- ذخیرهٔ مرکزی + اطلاع‌رسانی ---------- */

let cache: ProgressState | null = null;
const listeners = new Set<() => void>();

function read(): ProgressState {
  if (cache) return cache;
  const s = getStorage();
  cache = s ? parseProgress(s.getItem(STORAGE_KEY)) : structuredCloneSafe(EMPTY_PROGRESS);
  return cache;
}

function write(next: ProgressState): void {
  cache = next;
  const s = getStorage();
  try {
    s?.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // حافظه پر یا در دسترس نیست — بدون crash؛ وضعیت در حافظهٔ نشست می‌ماند
  }
  listeners.forEach((l) => l());
}

export function subscribeProgress(listener: () => void): () => void {
  listeners.add(listener);
  // همگامی چندزبانه‌ای: تغییر از تب دیگر را هم ببین
  let onStorage: (() => void) | null = null;
  if (typeof window !== "undefined") {
    onStorage = () => {
      cache = null;
      listeners.forEach((l) => l());
    };
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (onStorage && typeof window !== "undefined") window.removeEventListener("storage", onStorage);
  };
}

/** برای useSyncExternalStore — مرجع پایدار بین رندرها */
export function getProgressSnapshot(): ProgressState {
  return read();
}

/** اسنپ‌شات سرور/هیدریشن — همیشه خالی تا پس از mount خوانده شود */
export function getServerProgressSnapshot(): ProgressState {
  return EMPTY_PROGRESS;
}

function update(fn: (p: ProgressState) => ProgressState): void {
  const next = fn(structuredCloneSafe(read()));
  write(next);
}

/* ---------- اقدام‌ها ---------- */

export function startProgram(day = 1): void {
  update((p) => ({ ...p, startedAtDay: day }));
}

export function resetStartDay(): void {
  update((p) => ({ ...p, startedAtDay: null, lastStepId: null }));
}

export function setChecklist(stepId: string, checklist: boolean[]): void {
  update((p) => {
    p.checklists[stepId] = checklist;
    return p;
  });
}

export function getChecklist(stepId: string, fallbackLen = 5): boolean[] {
  const p = read();
  return p.checklists[stepId] ?? Array.from({ length: fallbackLen }, () => false);
}

export function setChecklistItem(stepId: string, idx: number, len: number, val: boolean): void {
  update((p) => {
    const cur = p.checklists[stepId] ?? Array.from({ length: len }, () => false);
    if (idx >= 0 && idx < cur.length) cur[idx] = val;
    p.checklists[stepId] = cur;
    return p;
  });
}

export function completeStep(stepId: string, checklistLen = 5): void {
  update((p) => {
    const prev = p.completedSteps[stepId];
    p.completedSteps[stepId] = {
      at: prev?.at ?? new Date().toISOString(),
      checklist: prev?.checklist ?? Array.from({ length: checklistLen }, () => false),
    };
    p.lastStepId = stepId;
    // اگر تایمر همین استپ بود، پاک شود
    if (p.timer?.stepId === stepId) p.timer = null;
    return p;
  });
}

export function uncompleteStep(stepId: string): void {
  update((p) => {
    delete p.completedSteps[stepId];
    if (p.lastStepId === stepId) p.lastStepId = null;
    return p;
  });
}

export function isStepDone(stepId: string): boolean {
  return stepId in read().completedSteps;
}

export function addError(entry: Omit<ErrorEntry, "id" | "at" | "resolved">): void {
  update((p) => {
    p.errorLog.unshift({
      ...entry,
      id: `E${Date.now()}${Math.floor(Math.random() * 1000)}`,
      resolved: false,
      at: new Date().toISOString(),
    });
    return p;
  });
}

export function setErrorResolved(id: string, resolved: boolean): void {
  update((p) => {
    const e = p.errorLog.find((x) => x.id === id);
    if (e) e.resolved = resolved;
    return p;
  });
}

export function deleteError(id: string): void {
  update((p) => {
    p.errorLog = p.errorLog.filter((x) => x.id !== id);
    return p;
  });
}

/** ثبت پاسخ دانش‌آموز به یک سؤال اجباری برگه (فاز ۱۳ / واحد 13-4) */
export function setStepAnswer(key: string, text: string): void {
  update((p) => {
    if (text.trim() === "") delete p.answers[key];
    else p.answers[key] = text;
    return p;
  });
}

/** افزودن خروجی مکتوب به تاریخچهٔ استپ (فاز ۱۳ / واحد 13-5) */
export function addWritten(stepId: string, text: string): void {
  update((p) => {
    const list = p.written[stepId] ?? [];
    list.unshift({ text, at: new Date().toISOString() });
    p.written[stepId] = list;
    return p;
  });
}

/** حذف یک خروجی مکتوب از تاریخچهٔ استپ (فاز ۱۳ / واحد 13-5) */
export function deleteWritten(stepId: string, index: number): void {
  update((p) => {
    const list = p.written[stepId];
    if (list && index >= 0 && index < list.length) list.splice(index, 1);
    if (list && list.length === 0) delete p.written[stepId];
    return p;
  });
}

export function toggleBookmark(stepId: string): void {
  update((p) => {
    const i = p.bookmarks.indexOf(stepId);
    if (i >= 0) p.bookmarks.splice(i, 1);
    else p.bookmarks.unshift(stepId);
    return p;
  });
}

export function setIndexCheck(stepId: string, col: 0 | 1 | 2, val: boolean): void {
  update((p) => {
    const row = p.indexChecks[stepId] ?? [false, false, false];
    row[col] = val;
    p.indexChecks[stepId] = row;
    return p;
  });
}

export function setTimer(t: TimerState | null): void {
  update((p) => ({ ...p, timer: t }));
}

/* ---------- پشتیبان‌گیری/بازیابی ---------- */

export function exportProgress(): string {
  return JSON.stringify(read(), null, 1);
}

export type ImportResult = { ok: true } | { ok: false; reason: string };

export function importProgress(raw: string): ImportResult {
  try {
    const data = JSON.parse(raw) as unknown;
    if (!isRecord(data) || data.version !== 1) return { ok: false, reason: "نسخهٔ فایل پشتیبان پشتیبانی نمی‌شود" };
    const parsed = parseProgress(raw);
    if (parsed.version !== 1) return { ok: false, reason: "ساختار فایل معتبر نیست" };
    write(parsed);
    return { ok: true };
  } catch {
    return { ok: false, reason: "فایل JSON معتبر نیست" };
  }
}

export function resetAllProgress(): void {
  write(structuredCloneSafe(EMPTY_PROGRESS));
  getStorage()?.removeItem(STORAGE_KEY);
  cache = structuredCloneSafe(EMPTY_PROGRESS);
  listeners.forEach((l) => l());
}