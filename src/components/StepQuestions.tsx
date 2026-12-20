"use client";

import Link from "next/link";
import { useState } from "react";
import { useProgress } from "@/lib/useProgress";
import { setStepAnswer } from "@/lib/progress";
import { toFa } from "@/lib/fa";

type Props = {
  stepId: string;
  /** ردیف‌های جدول «سؤال‌هایی که همین الان باید حل شود» برگه — عین متن برگه */
  rows: string[][];
  /** آیا برگه بخش «پاسخ تشریحی سؤال‌های اجباری» دارد (برگه‌های ارتقایافتهٔ فاز ۱۲) */
  hasAnswers: boolean;
};

/**
 * StepQuestions — فرم تعاملی سؤال اجباری برگه (فاز ۱۳ / واحد 13-4؛ فصل ۲۶ بند ۶)
 *
 * پنج عنصر الزام فصل ۲۶ برای «سؤال اجباری»:
 *  توضیح و دلیل و روش در مقدمهٔ همین کارت؛ نمونهٔ ثبت در متن؛ ابزار = همین فرم با ذخیرهٔ روی دستگاه.
 * پاسخ‌ها فقط روی دستگاه ذخیره می‌شوند (localStorage نسخه‌دار gu:progress:v1) و بعد از Refresh می‌مانند.
 */
export function StepQuestions({ stepId, rows, hasAnswers }: Props) {
  const p = useProgress();
  const [flash, setFlash] = useState<number | null>(null);

  const key = (i: number) => `${stepId}#q${i}`;

  const jumpToAnswers = () => {
    const el = document.getElementById("sec-16");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      el.style.scrollMarginTop = "64px";
    }
  };

  const save = (i: number, text: string) => {
    setStepAnswer(key(i), text);
    setFlash(i);
    setTimeout(() => setFlash((f) => (f === i ? null : f)), 2000);
  };

  /** مسیر «بعد از اشتباه چه کنم» فصل ۲۶ — پرش به فرم دفتر غلط پایین همان برگه با پیش‌پرکردن (واحد 13-6) */
  const reportMistake = (i: number) => {
    const r = rows[i] ?? [];
    const where = `سؤال اجباری ${toFa(i + 1)} — ${r[1] ?? ""}${r[2] ? ` (${r[2]})` : ""}: `;
    window.dispatchEvent(new CustomEvent("gu:prefill-error", { detail: { desc: where } }));
  };

  if (rows.length === 0) return null;

  return (
    <div className="ds-card">
      <h2 style={{ fontSize: 16, marginTop: 0 }}>ثبت پاسخ سؤال‌های اجباری این استپ</h2>
      <p style={{ fontSize: 13, lineHeight: 1.9, color: "var(--ink-2)", margin: "0 0 var(--space-2)" }}>
        <strong>چیست؟</strong> همین‌جا پاسخ سؤال‌های اجباری برگه را می‌نویسی و روی دستگاه خودت ذخیره
        می‌شود — بدون دفتر جداگانه.
      </p>
      <p style={{ fontSize: 13, lineHeight: 1.9, color: "var(--ink-2)", margin: "0 0 var(--space-2)" }}>
        <strong>چرا اجباری؟</strong> چون این سؤال‌ها از نهایی‌های واقعی همان مبحث انتخاب شده‌اند و
        الگوی سؤال امتحان تو هستند؛ بدون حل‌کردنشان استپ کامل نمی‌شود.
      </p>
      <p style={{ fontSize: 13, lineHeight: 1.9, color: "var(--ink-2)", margin: "0 0 var(--space-3)" }}>
        <strong>روش:</strong> اول روی کاغذ کامل حل کن (زمان پیشنهادی هر ردیف را رعایت کن)، بعد خلاصهٔ
        پاسخ و راه را همین‌جا بنویس. نمونهٔ ثبت: «س ۸ پ — شعاع Cl− برابر ۱۸۱ pm از جدول ص ۸۱؛ چون
        بار منفی بیشتر، شعاع از اتم بزرگ‌تر است». اگر سؤال به شکل یا صفحهٔ کتاب وابسته بود، دکمهٔ
        «کتاب» بالای برگه همان صفحه را باز می‌کند. روش کامل در{" "}
        <Link href="/guide/" className="ds-link">راهنمای استفاده</Link>.
      </p>

      <div style={{ display: "grid", gap: 14 }}>
        {rows.map((r, i) => {
          const source = r[1] ?? "";
          const ref = r[2] ?? "";
          const time = r[3] ?? "";
          const where = r[4] ?? "";
          const saved = p.answers[key(i)] ?? "";
          return (
            <div key={i} style={{ borderTop: "1px solid var(--border)", paddingTop: "var(--space-3)" }}>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 6 }}>
                <span className="ds-badge ds-badge--drill">سؤال {toFa(i + 1)}</span>
                <strong style={{ fontSize: 13.5 }}>{source}</strong>
                {ref && <span style={{ fontSize: 13, color: "var(--ink-2)" }}>{ref}</span>}
              </div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 6 }}>
                {time && <span className="ds-badge">زمان پیشنهادی: {time}</span>}
                {where && <span className="ds-badge">پاسخ کامل در: {where}</span>}
                {saved && <span className="ds-badge ds-badge--done">پاسخ ثبت‌شده دارد</span>}
              </div>
              <textarea
                value={saved}
                onChange={(e) => setStepAnswer(key(i), e.target.value)}
                placeholder="خلاصهٔ پاسخ و راهِ حل خودت را بنویس…"
                aria-label={`پاسخ سؤال ${toFa(i + 1)}`}
                rows={3}
              />
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 6, alignItems: "center" }}>
                <button type="button" className="ds-btn ds-btn--primary" style={{ padding: "6px 14px", fontSize: 13 }} onClick={() => save(i, saved)}>
                  ذخیرهٔ پاسخ
                </button>
                {hasAnswers && (
                  <button type="button" className="ds-btn" style={{ padding: "6px 14px", fontSize: 13 }} onClick={jumpToAnswers}>
                    مقایسه با پاسخ تشریحی ↓
                  </button>
                )}
                <button type="button" className="ds-btn ds-btn--ghost" style={{ padding: "6px 14px", fontSize: 13 }} onClick={() => reportMistake(i)}>
                  اشتباه بود → ثبت در دفتر غلط
                </button>
                {flash === i && (
                  <span className="ds-badge ds-badge--done">ذخیره شد — بعد از Refresh هم می‌ماند</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {hasAnswers ? (
        <p style={{ fontSize: 12.5, color: "var(--ink-3)", lineHeight: 1.9, margin: "var(--space-3) 0 0" }}>
          پاسخ‌های تشریحی در بخش ۱۶ پایین همین برگه است — اول حل کن، بعد مقایسه کن.
        </p>
      ) : (
        <p style={{ fontSize: 12.5, color: "var(--ink-3)", lineHeight: 1.9, margin: "var(--space-3) 0 0" }}>
          این برگه هنوز بخش «پاسخ تشریحی» ندارد (برگه‌های روزهای ۲۹ تا ۴۰ در ادامهٔ فاز ۱۲ ارتقا
          می‌یابند)؛ پاسخ‌های کتاب را با بخش «معیار بلدم» و کلیدهای همان مبحث چک کن.
        </p>
      )}
    </div>
  );
}
