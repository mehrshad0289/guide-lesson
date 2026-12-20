"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BOOKS, bookName } from "@/lib/content";
import { deleteLocalBook, getLocalBook, putLocalBook, type LocalBook } from "@/lib/bookFiles";
import { toFa } from "@/lib/fa";
import { Card } from "@/components/ui";

/** صفحهٔ رسمی ثبت‌شدهٔ مخزن برای زمین‌شناسی — sources/VERIFIED-FACTS.md؛ برای بقیه حدس URL ممنوع است */
const VERIFIED_BOOK_PAGES: Record<string, { url: string; note: string }> = {
  "zamin-shenasi": {
    url: "https://www.chap.sch.ir/books/12967",
    note: "صفحهٔ کتاب زمین‌شناسی (ثبت‌شده در sources/VERIFIED-FACTS.md)",
  },
};

/**
 * BookLibrary — کتابخانهٔ کتاب درسی (فاز ۱۳ / واحد 13-1)
 * هر کتاب: کد و پایه + مسیر دریافت PDF رسمی + واردکردن PDF محلی روی دستگاه + باز کردن نمایشگر.
 */
export function BookLibrary() {
  const [locals, setLocals] = useState<Record<string, LocalBook | null>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    let alive = true;
    (async () => {
      const out: Record<string, LocalBook | null> = {};
      for (const b of BOOKS) out[b.id] = await getLocalBook(b.id);
      if (alive) setLocals(out);
    })();
    return () => {
      alive = false;
    };
  }, []);

  const onPick = async (bookId: string) => {
    const input = fileRefs.current[bookId];
    const file = input?.files?.[0];
    if (!file) return;
    if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") {
      setError("فقط فایل PDF قابل پذیرش است.");
      return;
    }
    setBusy(bookId);
    setError(null);
    try {
      await putLocalBook(bookId, file);
      const rec = await getLocalBook(bookId);
      setLocals((prev) => ({ ...prev, [bookId]: rec }));
    } catch {
      setError("ذخیره‌سازی روی دستگاه ناموفق بود؛ دوباره تلاش کن.");
    } finally {
      setBusy(null);
      if (input) input.value = "";
    }
  };

  const onRemove = async (bookId: string) => {
    setBusy(bookId);
    try {
      await deleteLocalBook(bookId);
      setLocals((prev) => ({ ...prev, [bookId]: null }));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {error && <div className="ds-card" style={{ borderColor: "var(--accent)" }}>{error}</div>}
      {BOOKS.map((b) => {
        const local = locals[b.id];
        const verified = VERIFIED_BOOK_PAGES[b.id];
        return (
          <Card key={b.id} title={`${bookName(b.id)} — کد ${toFa(b.code)}`}>
            <p style={{ margin: "0 0 10px", fontSize: 13.5, lineHeight: 1.9 }}>
              PDF این کتاب داخل اپلیکیشن و مخزن قرار نمی‌گیرد (حقوق مؤلفان و قانون مخزن). دو مسیر مجاز:
              {" "}۱) از سایت رسمی <strong>chap.sch.ir</strong> با جستجوی کد {toFa(b.code)} صفحهٔ کتاب را باز کن و «فایل کامل کتاب» را دانلود کن؛
              {" "}۲) همان PDF را یک‌بار اینجا وارد کن تا روی دستگاه خودت ذخیره شود و از این به بعد داخل اپ و آفلاین باز شود.
            </p>
            {verified && (
              <p style={{ margin: "0 0 10px", fontSize: 13.5 }}>
                <a href={verified.url} target="_blank" rel="noreferrer" className="ds-link">
                  {verified.note}
                </a>
              </p>
            )}
            {local ? (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                <Link href={`/book/${b.id}/`} className="ds-btn ds-btn--primary">
                  باز کردن نمایشگر
                </Link>
                <span className="ds-badge">
                  ذخیره‌شده: {local.name} · {toFa(Math.round(local.size / 1024))} کیلوبایت
                </span>
                <button
                  type="button"
                  className="ds-btn ds-btn--ghost"
                  onClick={() => onRemove(b.id)}
                  disabled={busy === b.id}
                >
                  حذف فایل محلی
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                <label className="ds-btn ds-btn--primary" style={{ cursor: "pointer" }}>
                  {busy === b.id ? "در حال ذخیره…" : "وارد کردن PDF دانلودشده"}
                  <input
                    ref={(el) => {
                      fileRefs.current[b.id] = el;
                    }}
                    type="file"
                    accept="application/pdf,.pdf"
                    style={{ display: "none" }}
                    onChange={() => onPick(b.id)}
                  />
                </label>
                <Link href={`/book/${b.id}/`} className="ds-btn">
                  نمایشگر (بدون فایل)
                </Link>
                <span className="ds-badge">هنوز PDF محلی ذخیره نشده است</span>
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
