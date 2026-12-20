"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { getLocalBook, putLocalBook, deleteLocalBook, type LocalBook } from "@/lib/bookFiles";
import { toFa } from "@/lib/fa";

type Props = {
  bookId: string;
  bookName: string;
  bookCode: string;
};

/** تبدیل رشتهٔ صفحات فارسی مثل «۴۰–۵۷» به صفحهٔ اول عددی */
function firstPageOf(pages: string | undefined): number | null {
  if (!pages) return null;
  const en = pages.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
  const m = en.match(/(\d+)/);
  return m ? Number(m[1]) : null;
}

function faToNumber(s: string): number {
  const en = s.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
  return Number(en);
}

/**
 * BookViewer — نمایشگر صفحهٔ کتاب داخل اپ (فاز ۱۳ / واحد 13-1)
 * فایل محلی با IndexedDB باز می‌شود؛ پرش به صفحه با #page=؛ بزرگ‌نمایی با پارامتر zoom یا کنترل مرورگر.
 * صفحهٔ فعال = دستِ دانش‌آموز، وگرنه پارامتر استپ (?p=)، وگرنه ۱ — بدون setState در effect.
 * محدودیت شفاف: iOS ممکن است iframe پی‌دی‌اف را نشان ندهد؛ در آن حالت «باز کردن در تب جدید» و «دانلود» کار می‌کند.
 */
export function BookViewer({ bookId, bookName, bookCode }: Props) {
  const search = useSearchParams();
  const backRaw = search.get("back");
  const backTitle = search.get("title");
  const backLabel = backTitle && backTitle.length <= 40 ? backTitle : null;
  const backSafe = backRaw && backRaw.startsWith("/") && !backRaw.includes("//") ? backRaw : null;

  const queryPage = useMemo(() => {
    const pRaw = search.get("p") ?? undefined;
    const fromQuery = pRaw ? faToNumber(pRaw.replace(/[^0-9۰-۹]/g, "")) : NaN;
    return Number.isFinite(fromQuery) && fromQuery > 0 ? fromQuery : firstPageOf(pRaw);
  }, [search]);

  const [local, setLocal] = useState<LocalBook | null | undefined>(undefined); // undefined = در حال بارگیری
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [manualPage, setManualPage] = useState<number | null>(null);
  const [pageInput, setPageInput] = useState<string>("");
  const [zoom, setZoom] = useState<number>(100);
  const [error, setError] = useState<string | null>(null);

  const page = manualPage ?? queryPage ?? 1;
  const pageShown = pageInput !== "" ? pageInput : String(page);

  useEffect(() => {
    let alive = true;
    let made: string | null = null;
    (async () => {
      const rec = await getLocalBook(bookId);
      if (!alive) return;
      setLocal(rec);
      if (rec) {
        made = URL.createObjectURL(rec.blob);
        setObjectUrl(made);
      }
    })();
    return () => {
      alive = false;
      if (made) URL.revokeObjectURL(made);
    };
  }, [bookId]);

  const frameSrc = objectUrl ? `${objectUrl}#page=${page}&zoom=${zoom}` : null;

  const goPage = (p: number) => {
    const safe = Math.max(1, Math.floor(p || 1));
    setManualPage(safe);
    setPageInput("");
  };

  const commitInput = () => {
    goPage(faToNumber(pageShown.replace(/[^0-9۰-۹]/g, "")) || page);
  };

  const onPick = async (file: File | undefined) => {
    if (!file) return;
    if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") {
      setError("فقط فایل PDF قابل پذیرش است.");
      return;
    }
    setError(null);
    try {
      await putLocalBook(bookId, file);
      const rec = await getLocalBook(bookId);
      setLocal(rec);
      if (rec) {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        setObjectUrl(URL.createObjectURL(rec.blob));
      }
    } catch {
      setError("ذخیره‌سازی ناموفق بود؛ دوباره تلاش کن.");
    }
  };

  const onRemove = async () => {
    await deleteLocalBook(bookId);
    setLocal(null);
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setObjectUrl(null);
  };

  return (
    <div className="ds-card">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 10 }}>
        <h1 style={{ margin: 0, fontSize: 18 }}>
          {bookName} — کد {toFa(bookCode)}
        </h1>
        {backSafe && (
          <Link href={backSafe} className="ds-btn ds-btn--ghost" style={{ padding: "6px 12px", fontSize: 13 }}>
            ← بازگشت به {backLabel ?? "استپ"}
          </Link>
        )}
        <Link href="/book/" className="ds-btn ds-btn--ghost" style={{ padding: "6px 12px", fontSize: 13 }}>
          کتابخانه
        </Link>
      </div>

      {local === undefined && <p style={{ fontSize: 13 }}>در حال بررسی فایل محلی…</p>}

      {local === null && (
        <div style={{ display: "grid", gap: 10 }}>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 2 }}>
            هنوز PDF این کتاب روی دستگاه تو ذخیره نشده است. دو قدم:
          </p>
          <ol style={{ margin: 0, paddingRight: 20, fontSize: 13.5, lineHeight: 2.1 }}>
            <li>
              در <Link href="/book/" className="ds-link">کتابخانه</Link> روی «فایل کامل کتاب (لینک ثبت‌شدهٔ فاز ۱)» بزن و دانلود کن؛
              {" "}اگر لینک باز نشد، در سایت رسمی <a href="https://chap.sch.ir/" target="_blank" rel="noreferrer" className="ds-link">chap.sch.ir</a>
              {" "}کد کتاب {toFa(bookCode)} را جستجو کن و «فایل کامل کتاب» را دانلود کن.
              (لینک‌ها از DOWNLOAD-LOG فاز ۱ با SHA256 ثبت شده‌اند و راستی‌آزمایی زندهٔ ۱۴۰۵/۰۹/۳۰ دارند؛ حدس لینک ممنوع است.)
            </li>
            <li>فایل دانلودشده را این‌جا وارد کن تا روی دستگاه خودت ذخیره شود و از این به بعد داخل اپ باز شود.</li>
          </ol>
          <label className="ds-btn ds-btn--primary" style={{ cursor: "pointer", justifySelf: "start" }}>
            وارد کردن PDF دانلودشده
            <input
              type="file"
              accept="application/pdf,.pdf"
              style={{ display: "none" }}
              onChange={(e) => onPick(e.target.files?.[0])}
            />
          </label>
          {error && <p style={{ margin: 0, fontSize: 13, color: "var(--accent)" }}>{error}</p>}
        </div>
      )}

      {local && frameSrc && (
        <div style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            <button type="button" className="ds-btn" onClick={() => goPage(page - 1)} aria-label="صفحهٔ قبل">
              صفحهٔ قبل
            </button>
            <span className="ds-badge">
              صفحهٔ{" "}
              <input
                value={pageShown}
                onChange={(e) => setPageInput(e.target.value.replace(/[^0-9۰-۹]/g, ""))}
                onBlur={commitInput}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commitInput();
                }}
                style={{ width: 56, marginInline: 6 }}
                inputMode="numeric"
                aria-label="شمارهٔ صفحه"
              />
              {" "}از PDF
            </span>
            <button type="button" className="ds-btn" onClick={() => goPage(page + 1)} aria-label="صفحهٔ بعد">
              صفحهٔ بعد
            </button>
            <button type="button" className="ds-btn ds-btn--ghost" onClick={() => setZoom((z) => Math.max(50, z - 25))}>
              کوچک‌تر
            </button>
            <span className="ds-badge">{toFa(zoom)}٪</span>
            <button type="button" className="ds-btn ds-btn--ghost" onClick={() => setZoom((z) => Math.min(300, z + 25))}>
              بزرگ‌تر
            </button>
            <a href={frameSrc} target="_blank" rel="noreferrer" className="ds-btn ds-btn--ghost">
              باز کردن در تب جدید
            </a>
            <a href={objectUrl ?? undefined} download={local.name} className="ds-btn ds-btn--ghost">
              دانلود
            </a>
            <button type="button" className="ds-btn ds-btn--ghost" onClick={onRemove}>
              حذف فایل محلی
            </button>
          </div>
          <iframe
            key={`${page}-${zoom}`}
            src={frameSrc}
            title={`نمایشگر ${bookName}`}
            style={{ width: "100%", height: "72vh", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", background: "var(--surface-2)" }}
          />
          <p style={{ margin: 0, fontSize: 12.5, color: "var(--ink-3)" }}>
            نکته: اگر قاب نمایش در مرورگر تو خالی ماند (مثل بعضی نسخه‌های iOS)، از دکمهٔ «باز کردن در تب جدید» استفاده کن —
            همان صفحهٔ همان فایل محلی باز می‌شود.
          </p>
        </div>
      )}
    </div>
  );
}
