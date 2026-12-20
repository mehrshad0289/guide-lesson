"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useProgress } from "@/lib/useProgress";
import {
  completeStep,
  uncompleteStep,
  setChecklistItem,
  addError,
  toggleBookmark,
} from "@/lib/progress";
import { bookName, type StepRowData } from "@/lib/content";
import { toFa, pad2 } from "@/lib/fa";
import { AfterMistakePath } from "@/components/AfterMistakePath";

/** تبدیل رشتهٔ صفحات فارسی به صفحهٔ اول عددی (همان منطق صفحهٔ استپ) */
function firstBookPage(pages: string): number | null {
  const en = pages.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
  const m = en.match(/\d+/);
  return m ? Number(m[0]) : null;
}

/** هفت علت رایج اشتباه — فصل ۲۶ مستر پرامپت (هماهنگ با ErrorLog و واحد 13-6) */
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
 * StepActions — چک‌لیست زنده، «استپ انجام شد»، ثبت سریع غلط و نشان‌گذاری.
 */
export function StepActions({
  row,
  checklistItems,
  nextHref,
}: {
  row: StepRowData;
  checklistItems: string[];
  nextHref: string | null;
}) {
  const p = useProgress();
  const done = row.id in p.completedSteps;
  const marks = p.checklists[row.id] ?? Array.from({ length: checklistItems.length }, () => false);
  const bookmarked = p.bookmarks.includes(row.id);

  const [showErrorForm, setShowErrorForm] = useState(false);
  const [errDesc, setErrDesc] = useState("");
  const [errFix, setErrFix] = useState("");
  const [errPages, setErrPages] = useState(row.pages);
  const [errReason, setErrReason] = useState<string>(REASONS[0]);
  const [errSaved, setErrSaved] = useState(false);
  const [showPath, setShowPath] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);

  // پیش‌پرکردن از فرم سؤال اجباری (واحد 13-6): رویداد gu:prefill-error
  useEffect(() => {
    const onPrefill = (e: Event) => {
      const d = (e as CustomEvent<{ desc?: string }>).detail;
      setShowErrorForm(true);
      if (d?.desc) setErrDesc((cur) => (cur === "" ? d.desc! : `${d.desc!} ${cur}`));
      setTimeout(() => cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    };
    window.addEventListener("gu:prefill-error", onPrefill);
    return () => window.removeEventListener("gu:prefill-error", onPrefill);
  }, []);

  const allChecked = marks.length > 0 && marks.every(Boolean);

  const submitError = () => {
    if (errDesc.trim() === "") return;
    addError({
      book: row.book,
      chapter: row.chapter,
      pages: errPages.trim() || row.pages,
      desc: errDesc.trim(),
      fix: errFix.trim(),
      round2Note: "",
      reason: errReason,
    });
    setErrDesc("");
    setErrFix("");
    setErrSaved(true);
    setShowPath(true); // مسیر بعد از اشتباه (واحد 13-7): همین‌جا چهار گام بعدی را نشان بده
    setTimeout(() => setErrSaved(false), 2500);
  };

  return (
    <div className="ds-card" ref={cardRef}>
      <h2 style={{ fontSize: 16 }}>پایان استپ</h2>

      {/* چک‌لیست پنج‌بندی */}
      {checklistItems.length > 0 && (
        <div style={{ display: "grid", gap: 8, marginBottom: "var(--space-4)" }}>
          {checklistItems.map((item, i) => (
            <label key={i} className="ds-check">
              <input
                type="checkbox"
                checked={marks[i] ?? false}
                onChange={(e) => setChecklistItem(row.id, i, checklistItems.length, e.target.checked)}
              />
              <span>{item}</span>
            </label>
          ))}
          <p style={{ fontSize: 12.5, color: "var(--ink-3)", margin: 0 }}>
            {allChecked
              ? "همهٔ موارد تیک خورد — معیار «بلدم» را واقعاً پاس کرده‌ای."
              : "معیار بلد بودن: هر مورد را بدون نگاه به کتاب بتوانی انجام دهی."}
          </p>
        </div>
      )}

      {/* دکمهٔ انجام */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {done ? (
          <>
            <button className="ds-btn ds-btn--ghost" onClick={() => uncompleteStep(row.id)}>
              لغو «انجام شد»
            </button>
            {nextHref && (
              <Link href={nextHref} className="ds-btn ds-btn--primary">
                استپ بعدی
              </Link>
            )}
          </>
        ) : (
          <button className="ds-btn ds-btn--primary ds-btn--lg ds-btn--block" onClick={() => completeStep(row.id)}>
            استپ انجام شد
          </button>
        )}
        <button className="ds-btn" onClick={() => toggleBookmark(row.id)} aria-pressed={bookmarked}>
          {bookmarked ? "نشان‌دار ★" : "نشان‌گذاری ☆"}
        </button>
        <button className="ds-btn" onClick={() => setShowErrorForm((s) => !s)}>
          ثبت غلط این استپ
        </button>
      </div>

      {done && !nextHref && (
        <p style={{ fontSize: 13, color: "var(--ok)", marginTop: "var(--space-3)", fontWeight: 700 }}>
          آخرین استپ همین روز بود — آفرین!
        </p>
      )}

      {/* فرم سریع دفتر غلط */}
      {showErrorForm && (
        <div style={{ marginTop: "var(--space-4)", borderTop: "1px solid var(--border)", paddingTop: "var(--space-4)" }}>
          <h3 style={{ fontSize: 14, marginBottom: "var(--space-3)" }}>
            ردیف جدید دفتر غلط — {bookName(row.book)} · {row.chapter}
          </h3>
          <div className="ds-row-2">
            <div className="ds-field">
              <label htmlFor="err-pages">صفحه‌ها</label>
              <input id="err-pages" value={errPages} onChange={(e) => setErrPages(e.target.value)} />
            </div>
          </div>
          <div className="ds-field">
            <label htmlFor="err-reason">علت اشتباه (از هفت دستهٔ فصل ۲۶ انتخاب کن)</label>
            <select id="err-reason" value={errReason} onChange={(e) => setErrReason(e.target.value)}>
              {REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div className="ds-field">
            <label htmlFor="err-desc">غلط چه بود؟ (صریح و کوتاه)</label>
            <textarea id="err-desc" value={errDesc} onChange={(e) => setErrDesc(e.target.value)} placeholder="مثلاً: پیوند فسفودی‌استر را با هیدروژنی بین بازها اشتباه گرفتم" />
          </div>
          <div className="ds-field">
            <label htmlFor="err-fix">راه درست / ترمیم</label>
            <textarea id="err-fix" value={errFix} onChange={(e) => setErrFix(e.target.value)} />
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <button className="ds-btn ds-btn--primary" onClick={submitError} disabled={errDesc.trim() === ""}>
              ثبت در دفتر غلط
            </button>
            {errSaved && (
              <span className="ds-badge ds-badge--done">
                ثبت شد — در دور مرور دفتر غلط برمی‌گردد ({toFa(p.errorLog.length)} ردیف کل)
              </span>
            )}
          </div>
          {showPath && (
            <AfterMistakePath
              stepId={row.id}
              hasAnswers
              compact
              bookHref={`/book/${row.book}/?p=${toFa(firstBookPage(row.pages) ?? 1)}&back=/step/${pad2(row.day)}/${pad2(row.n)}/&title=${encodeURIComponent(`استپ ${toFa(pad2(row.day))}–${toFa(pad2(row.n))}`)}`}
              bookLabel={`ص ${row.pages}`}
            />
          )}
        </div>
      )}
    </div>
  );
}
