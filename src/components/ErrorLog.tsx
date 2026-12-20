"use client";

import { useState } from "react";
import Link from "next/link";
import { useProgress } from "@/lib/useProgress";
import { addError, setErrorResolved, deleteError } from "@/lib/progress";
import { BOOKS, bookName } from "@/lib/content";
import { toFa } from "@/lib/fa";
import { Card, EmptyState } from "@/components/ui";
import { AfterMistakePath } from "@/components/AfterMistakePath";

type Filter = "open" | "resolved" | "all";

/** هفت علت رایج اشتباه — فصل ۲۶ مستر پرامپت (واحد 13-2) */
const REASONS = [
  "بلد نبودن مفهوم",
  "فراموش کردن نکته",
  "اشتباه محاسباتی",
  "بی‌دقتی",
  "اشتباه در خواندن صورت سؤال",
  "کمبود زمان",
  "اشتباه در روش حل",
] as const;

/**
 * ErrorLogPage — دفتر غلط کامل (مطابق check/error-log-guide.md):
 * ثبت با سه ستون دور ۲، فهرست با فیلتر، تیک حل‌شده، حذف.
 * ردیف‌های باز در دور ۲ مرور (فاز ۶) باید دوباره دیده شوند.
 */
export function ErrorLog() {
  const p = useProgress();
  const [filter, setFilter] = useState<Filter>("open");

  const [book, setBook] = useState(BOOKS[0]?.id ?? "zist-3");
  const [chapter, setChapter] = useState("ch-01");
  const [pages, setPages] = useState("");
  const [desc, setDesc] = useState("");
  const [fix, setFix] = useState("");
  const [round2Note, setRound2Note] = useState("");
  const [reason, setReason] = useState<string>(REASONS[0]);

  const canSave = desc.trim() !== "";

  const save = () => {
    addError({
      book,
      chapter: chapter.trim() || "—",
      pages: pages.trim() || "—",
      desc: desc.trim(),
      fix: fix.trim(),
      round2Note: round2Note.trim(),
      reason,
    });
    setDesc("");
    setFix("");
    setPages("");
    setRound2Note("");
  };

  const entries =
    filter === "open"
      ? p.errorLog.filter((e) => !e.resolved)
      : filter === "resolved"
        ? p.errorLog.filter((e) => e.resolved)
        : p.errorLog;

  const openCount = p.errorLog.filter((e) => !e.resolved).length;

  return (
    <>
      <Card title="دفتر اشتباهات چیست و چطور کار می‌کند؟">
        <div style={{ fontSize: 13.5, lineHeight: 2 }}>
          <p style={{ margin: "0 0 8px" }}>
            دفتر غلط جایی است که هر اشتباهت را با پاسخ خودت، پاسخ درست، <strong>علت</strong> و درس‌گرفتنت ثبت می‌کنی؛
            دور ۲ مرور فاصله‌دار از همین ردیف‌ها تغذیه می‌شود. توضیح کامل در <Link href="/guide/">راهنمای استفاده و یادگیری</Link>.
          </p>
          <p style={{ margin: "0 0 8px" }}>
            <strong>نمونهٔ تکمیل‌شده:</strong> درس شیمی ۳ · فصل ۳ · ص ۸۰–۸۱ — «در س ۸ ب نوشتم K+O2− دمای ذوب بالاتری دارد» —
            راه درست: پایین‌تر، چون بار کمتر جاذبهٔ کمتر — علت: بلد نبودن مفهوم چگالی بار — درس: «قبل از مقایسهٔ دمای ذوب، بار و شعاع را بنویس».
          </p>
        </div>
      </Card>

      {/* مسیر بعد از اشتباه — فصل ۲۶ (واحد 13-7): چهار گام + پنج عنصر، بدون تغییر کارت‌های موجود */}
      <Card title="بعد از ثبت غلط، چه کنم؟ — مسیر چهارگامی">
        <AfterMistakePath />
      </Card>

      <Card title="ثبت غلط جدید">
        <div className="ds-row-2">
          <div className="ds-field">
            <label htmlFor="el-book">درس</label>
            <select id="el-book" value={book} onChange={(e) => setBook(e.target.value)}>
              {BOOKS.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
          <div className="ds-field">
            <label htmlFor="el-chapter">فصل/درس</label>
            <input id="el-chapter" value={chapter} onChange={(e) => setChapter(e.target.value)} placeholder="ch-01" />
          </div>
        </div>
        <div className="ds-field">
          <label htmlFor="el-pages">صفحه‌ها</label>
          <input id="el-pages" value={pages} onChange={(e) => setPages(e.target.value)} placeholder="مثلاً ۱۴–۱۶" />
        </div>
        <div className="ds-field">
          <label htmlFor="el-desc">غلط چه بود؟ (صریح و کوتاه)</label>
          <textarea id="el-desc" value={desc} onChange={(e) => setDesc(e.target.value)} />
        </div>
        <div className="ds-field">
          <label htmlFor="el-reason">علت اشتباه (از هفت دسته انتخاب کن)</label>
          <select id="el-reason" value={reason} onChange={(e) => setReason(e.target.value)}>
            {REASONS.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
        <div className="ds-field">
          <label htmlFor="el-fix">راه درست / ترمیم</label>
          <textarea id="el-fix" value={fix} onChange={(e) => setFix(e.target.value)} />
        </div>
        <div className="ds-field">
          <label htmlFor="el-r2">یادداشت دور ۲ (سه ستون مکمل راهنما)</label>
          <input id="el-r2" value={round2Note} onChange={(e) => setRound2Note(e.target.value)} placeholder="مثلاً: بازگویی دوخطی + یک سؤال مشابه" />
        </div>
        <button className="ds-btn ds-btn--primary" onClick={save} disabled={!canSave}>
          ثبت در دفتر
        </button>
      </Card>

      <Card
        title={`فهرست غلط‌ها — ${toFa(openCount)} مورد باز`}
        headExtra={
          <div style={{ display: "flex", gap: 6 }}>
            {(["open", "resolved", "all"] as const).map((f) => (
              <button
                key={f}
                className={`ds-badge${filter === f ? " ds-badge--primary" : ""}`}
                style={{ cursor: "pointer", font: "inherit" }}
                onClick={() => setFilter(f)}
              >
                {f === "open" ? "باز" : f === "resolved" ? "حل‌شده" : "همه"}
              </button>
            ))}
          </div>
        }
      >
        {entries.length === 0 ? (
          <EmptyState
            icon="✎"
            title={filter === "open" ? "دفتر غلط خالی است" : "رکوردی در این فیلتر نیست"}
            desc={
              filter === "open"
                ? "دقیقاً همین‌طور که باید باشد. هر وقت در تمرین یا شبیه‌ساز غلطی داشتی، همین‌جا ثبتش کن تا در دور مرور دوباره ببینی."
                : "با تغییر فیلتر، بقیهٔ رکوردها را ببین."
            }
            action={
              <Link href="/docs/check/error-log-guide/" className="ds-btn">
                راهنمای دفتر غلط
              </Link>
            }
          />
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {entries.map((e) => (
              <div
                key={e.id}
                className="ds-card ds-card--flat"
                style={{
                  margin: 0,
                  opacity: e.resolved ? 0.72 : 1,
                  borderInlineStart: `3px solid ${e.resolved ? "var(--ok)" : "var(--accent)"}`,
                }}
              >
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 6 }}>
                  <span className="ds-badge ds-badge--drill">{bookName(e.book)}</span>
                  <span className="ds-badge">{e.chapter}</span>
                  {e.pages !== "—" && <span className="ds-badge">ص {e.pages}</span>}
                  {e.resolved && <span className="ds-badge ds-badge--done">حل شد</span>}
                </div>
                <div style={{ fontSize: 14.5, fontWeight: 700 }}>{e.desc}</div>
                {e.reason && <div style={{ fontSize: 13.5, color: "var(--ink-2)" }}>علت: {e.reason}</div>}
                {e.fix && <div style={{ fontSize: 13.5, color: "var(--ink-2)" }}>راه درست: {e.fix}</div>}
                {e.round2Note && <div style={{ fontSize: 12.5, color: "var(--ink-3)" }}>دور ۲: {e.round2Note}</div>}
                <div style={{ display: "flex", gap: 8, marginTop: "var(--space-3)" }}>
                  <button className="ds-btn" style={{ padding: "5px 12px", fontSize: 12.5 }} onClick={() => setErrorResolved(e.id, !e.resolved)}>
                    {e.resolved ? "بازکردن دوباره" : "حل شد"}
                  </button>
                  <button className="ds-btn ds-btn--danger" style={{ padding: "5px 12px", fontSize: 12.5 }} onClick={() => deleteError(e.id)}>
                    حذف
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
