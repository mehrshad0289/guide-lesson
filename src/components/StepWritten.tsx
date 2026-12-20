"use client";

import Link from "next/link";
import { useState } from "react";
import { useProgress } from "@/lib/useProgress";
import { addWritten, deleteWritten } from "@/lib/progress";
import { toFa } from "@/lib/fa";

type Props = {
  stepId: string;
  /** درخواست خروجی مکتوب از متن خود برگه (بخش «خروجی مکتوب اجباری») */
  promptLines: string[];
};

/** نمونهٔ تکمیل‌شده از راهنمای اپ (handbook/app-guide.md — موضوع «خروجی مکتوب») */
const SAMPLE =
  "درخواست: «بعد از مطالعهٔ این مبحث، بدون نگاه کردن به کتاب، سه نکتهٔ اصلی را با زبان خودت بنویس.» — پاسخ مناسب: «E° نسبی است؛ سلول سوختی انرژی ذخیره نمی‌کند؛ Al2O3 روی آلومینیم لایهٔ خودمحافظ می‌سازد.»";

function faDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return toFa(`${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} — ${p(d.getHours())}:${p(d.getMinutes())}`);
}

/**
 * StepWritten — فرم خروجی مکتوب درون‌اپی (فاز ۱۳ / واحد 13-5؛ فصل ۲۶ بند ۶)
 *
 * پنج عنصر الزام فصل ۲۶ برای «خروجی مکتوب»: توضیح/دلیل/روش در مقدمهٔ کارت،
 * نمونهٔ تکمیل‌شدهٔ واقعی، و ابزار = همین فرم با ذخیره و تاریخچه روی دستگاه.
 * درخواستِ کار از خود برگه استپ می‌آید (بخش «خروجی مکتوب اجباری») — بدون بازنویسی محتوا.
 */
export function StepWritten({ stepId, promptLines }: Props) {
  const p = useProgress();
  const [draft, setDraft] = useState("");
  const [flash, setFlash] = useState(false);

  const list = p.written[stepId] ?? [];

  /** اتصال دوبطرفهٔ خروجی مکتوب↔دفتر غلط (واحد 13-7): پیش‌پرکردن فرم سریع پایین همین برگه */
  const reportGap = (text: string) => {
    const short = text.trim().replace(/\s+/g, " ").slice(0, 90);
    window.dispatchEvent(new CustomEvent("gu:prefill-error", { detail: { desc: `خروجی مکتوب استپ ${stepId} ناقص بود: «${short}»` } }));
  };

  const save = () => {
    const text = draft.trim();
    if (text === "") return;
    addWritten(stepId, text);
    setDraft("");
    setFlash(true);
    setTimeout(() => setFlash(false), 2500);
  };

  return (
    <div className="ds-card">
      <h2 style={{ fontSize: 16, marginTop: 0 }}>خروجی مکتوب این استپ — همین‌جا بنویس</h2>

      <p style={{ fontSize: 13, lineHeight: 1.9, color: "var(--ink-2)", margin: "0 0 var(--space-2)" }}>
        <strong>چیست؟</strong> بعد از مطالعهٔ مبحث همین استپ، کتاب و برگه را ببند و خروجی مکتوب را
        با زبان خودت بنویس؛ هدف این است که بررسی کنیم چه چیزی را واقعاً یاد گرفته‌ای.
      </p>
      <p style={{ fontSize: 13, lineHeight: 1.9, color: "var(--ink-2)", margin: "0 0 var(--space-2)" }}>
        <strong>چرا؟</strong> چون بازگوییِ نوشتاری بدون نگاه به منبع، تنها آزمون واقعی یادگیری است؛
        هر چیزی که نتوانی بنویسی، یاد نگرفته‌ای.
      </p>
      <p style={{ fontSize: 13, lineHeight: 1.9, color: "var(--ink-2)", margin: "0 0 var(--space-2)" }}>
        <strong>چطور؟</strong> روی کاغذ یا همین‌جا بنویس؛ بعد برگه را باز کن و چک کن و کمبودها را
        کامل کن. نوشته‌ها روی دستگاه خودت ذخیره می‌شوند و در تاریخچهٔ همین کارت می‌مانند.
      </p>

      {promptLines.length > 0 && (
        <div style={{ borderInlineStart: "3px solid var(--accent)", paddingInlineStart: 12, margin: "0 0 var(--space-3)" }}>
          <p style={{ fontSize: 13, margin: 0, color: "var(--ink-2)" }}>
            <strong>درخواست برگه:</strong>
          </p>
          <ul style={{ margin: "6px 0 0", paddingRight: 18 }}>
            {promptLines.map((l, i) => (
              <li key={i} style={{ fontSize: 13.5, lineHeight: 1.9 }}>{l}</li>
            ))}
          </ul>
        </div>
      )}

      <p style={{ fontSize: 12.5, lineHeight: 1.9, color: "var(--ink-3)", margin: "0 0 var(--space-3)" }}>
        <strong>نمونهٔ تکمیل‌شده:</strong> {SAMPLE}
      </p>

      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder="خروجی مکتوبت را با زبان خودت بنویس…"
        aria-label="متن خروجی مکتوب"
        rows={4}
      />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginTop: 8 }}>
        <button type="button" className="ds-btn ds-btn--primary" style={{ padding: "7px 16px", fontSize: 13.5 }} onClick={save} disabled={draft.trim() === ""}>
          ذخیرهٔ خروجی مکتوب
        </button>
        <Link href="/guide/" className="ds-btn ds-btn--ghost" style={{ padding: "7px 14px", fontSize: 13 }}>
          راهنمای خروجی مکتوب
        </Link>
        {flash && <span className="ds-badge ds-badge--done">ذخیره شد — در تاریخچهٔ زیر می‌ماند</span>}
      </div>
      <p style={{ fontSize: 12.5, lineHeight: 1.9, color: "var(--ink-3)", margin: "var(--space-3) 0 0" }}>
        بعد از چک کردن نوشته‌ات با برگه: اگر نقص یا خطا دیدی، همان ردیف را از تاریخچهٔ زیر با دکمهٔ «ثبت در دفتر غلط» به دفتر اشتباهات منتقل کن — خروجی مکتوب و دفتر غلط دو سرِ یک مسیر یادگیری‌اند (مسیر کامل بعد از اشتباه پایین همین برگه).
      </p>

      {list.length > 0 && (
        <div style={{ marginTop: "var(--space-4)", borderTop: "1px solid var(--border)", paddingTop: "var(--space-3)" }}>
          <h3 style={{ fontSize: 14, margin: "0 0 var(--space-2)" }}>
            تاریخچهٔ خروجی‌های مکتوب همین استپ ({toFa(list.length)} ردیف)
          </h3>
          <div style={{ display: "grid", gap: 10 }}>
            {list.map((e, i) => (
              <div key={e.at + i} style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: "10px 12px", background: "var(--surface-2)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <span style={{ fontSize: 12, color: "var(--ink-3)" }}>{faDate(e.at)}</span>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      className="ds-btn ds-btn--ghost"
                      style={{ padding: "3px 10px", fontSize: 12 }}
                      onClick={() => reportGap(e.text)}
                      aria-label="ثبت نقص این خروجی در دفتر غلط"
                    >
                      نقص داشت → ثبت در دفتر غلط
                    </button>
                    <button type="button" className="ds-btn ds-btn--ghost" style={{ padding: "3px 10px", fontSize: 12 }} onClick={() => deleteWritten(stepId, i)}>
                      حذف
                    </button>
                  </div>
                </div>
                <p style={{ fontSize: 13.5, lineHeight: 1.9, margin: "6px 0 0", whiteSpace: "pre-wrap" }}>{e.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
