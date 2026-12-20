"use client";

/**
 * bookFiles.ts — ذخیرهٔ PDF کتاب روی دستگاه دانش‌آموز (فاز ۱۳ / واحد 13-1)
 * IndexedDB نسخه‌دار `gu:books:v1`؛ فقط روی دستگاه ذخیره می‌شود و هیچ داده‌ای ارسال نمی‌شود.
 * PDF کتاب داخل مخزن عمومی نمی‌رود (قانون فصل ۸ مستر پرامپت)؛ این لایه فقط فایلِ خودِ دانش‌آموز را نگه می‌دارد.
 */

const DB_NAME = "gu:books:v1";
const STORE = "pdfs";

export type LocalBook = {
  name: string;
  size: number;
  addedAt: string;
  blob: Blob;
};

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("indexedDB open failed"));
  });
}

function tx<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const t = db.transaction(STORE, mode);
        const store = t.objectStore(STORE);
        const req = run(store);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error ?? new Error("indexedDB request failed"));
        t.oncomplete = () => db.close();
      }),
  );
}

export async function getLocalBook(bookId: string): Promise<LocalBook | null> {
  try {
    const rec = (await tx("readonly", (s) => s.get(bookId) as IDBRequest<LocalBook | undefined>)) as
      | LocalBook
      | undefined;
    return rec ?? null;
  } catch {
    return null;
  }
}

export async function putLocalBook(bookId: string, file: File): Promise<void> {
  const rec: LocalBook = {
    name: file.name,
    size: file.size,
    addedAt: new Date().toISOString(),
    blob: file,
  };
  await tx("readwrite", (s) => s.put(rec, bookId) as IDBRequest<IDBValidKey>);
}

export async function deleteLocalBook(bookId: string): Promise<void> {
  await tx("readwrite", (s) => s.delete(bookId) as unknown as IDBRequest<undefined>);
}
