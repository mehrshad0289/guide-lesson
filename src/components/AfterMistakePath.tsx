"use client";

import Link from "next/link";
import { toFa } from "@/lib/fa";

type Props = {
  /** شناسهٔ استپ (مثل D32-S03) — روی برگهٔ استپ پر می‌شود؛ در دفتر غلط خالی است */
  stepId?: string;
  /** لینک ازپیش‌ساختهٔ صفحهٔ کتاب همان استپ (مثل «کتاب ص ۱۲۲–۱۲۵») */
  bookHref?: string;
  /** برچسب دکمهٔ کتاب؛ مثلاً «ص ۱۰۱–۱۲۰» */
  bookLabel?: string;
  /** برگهٔ استپ پاسخ تشریحی دارد؟ (دکمهٔ پرش به بخش ۱۶) */
  hasAnswers?: boolean;
  /** نمایش فشرده داخل کارت دیگر */
  compact?: boolean;
};

/**
 * AfterMistakePath — «مسیر بعد از اشتباه» فصل ۲۶ مستر پرامپت (فاز ۱۳ / واحد 13-7)
 *
 * پنج عنصر الزام فصل ۲۶: توضیح (چیست؟) + دلیل (چرا؟) + روش (چهارگامی) + نمونه + ابزار (دکمه‌های واقعی همین صفحه).
 * بعد از هر ثبت غلط در برگهٔ استپ و در خود دفتر غلط نشان داده می‌شود؛ جزئیات کامل در /guide (موضوع «بعد از اشتباه چه کنم؟»).
 */
export function AfterMistakePath({ stepId, bookHref, bookLabel, hasAnswers, compact }: Props) {
  const jumpToAnswers = () => {
    const el = document.getElementById("sec-16");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      el.style.scrollMarginTop = "64px";
    }
  };

  const steps: { t: string; d: string }[] = [
    { t: "ثبت کن، پنهان نکن", d: "ردیف غلط با پاسخ خودت، پاسخ درست و علت از هفت دسته — ابزار: فرم سریع پایین همین برگه یا دفتر غلط کامل." },
    { t: "پاسخ تشریحی را مقایسه کن", d: "بخش ۱۶ همان برگه را باز کن و ببین کجای راه با پاسخ فرق داشت؛ «راه درست» را در ردیف دفتر غلط کامل کن." },
    { t: "صفحهٔ کتاب را دوباره ببین", d: "همان صفحاتی که غلط از آن‌ها درآمد را با دکمهٔ «کتاب» باز کن؛ شکل و جدول مربوط را با چشم خودت چک کن." },
    { t: "مرور تا حل‌شدن", d: "ردیفِ باز دفتر غلط در دور مرور دوباره جلوی تو می‌آید؛ فقط بعد از یک حل درستِ بدون نگاه، تیک «حل شد» را بزن." },
  ];

  return (
    <div
      style={{
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-sm)",
        padding: "12px 14px",
        background: "var(--surface-2)",
        marginTop: compact ? "var(--space-3)" : 0,
      }}
    >
      <h3 style={{ fontSize: 14.5, margin: "0 0 var(--space-2)" }}>
        مسیر بعد از اشتباه — چهار گام
      </h3>
      <p style={{ fontSize: 13, lineHeight: 1.9, color: "var(--ink-2)", margin: "0 0 var(--space-2)" }}>
        <strong>چیست؟</strong> دستورکار مشخصِ بعد از هر غلط؛ تا اشتباه از یک رویداد به یک اصلاح واقعی تبدیل شود.
      </p>
      <p style={{ fontSize: 13, lineHeight: 1.9, color: "var(--ink-2)", margin: "0 0 var(--space-3)" }}>
        <strong>چرا؟</strong> غلطِ ثبت‌نشده تکرار می‌شود و غلطِ ثبت‌شده ولی بی‌مرور، فقط یک یادداشت بی‌اثر است؛ همین چهار گام این حلقه را می‌بندد.
      </p>
      <ol style={{ margin: "0 0 var(--space-3)", paddingRight: 20, display: "grid", gap: 6 }}>
        {steps.map((s, i) => (
          <li key={i} style={{ fontSize: 13.5, lineHeight: 1.9 }}>
            <strong>گام {toFa(i + 1)} — {s.t}:</strong> {s.d}
          </li>
        ))}
      </ol>
      <p style={{ fontSize: 12.5, lineHeight: 1.9, color: "var(--ink-3)", margin: "0 0 var(--space-3)" }}>
        <strong>نمونه:</strong> در شبیه‌ساز شیمی، شعاع یون را با اتم اشتباه گرفتی → گام ۱ ثبت با علت «بلد نبودن مفهوم» → گام ۲ مقایسه با بخش ۱۶ و نوشتن «شعاع یون منفی بزرگ‌تر از اتم خودش است» → گام ۳ بازکردن جدول شعاع‌ها در کتاب → گام ۴ مرور همان ردیف در دور بعد و تیک «حل شد».
      </p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        {hasAnswers && stepId && (
          <button type="button" className="ds-btn" style={{ padding: "6px 14px", fontSize: 13 }} onClick={jumpToAnswers}>
            پاسخ تشریحی همین برگه ↓
          </button>
        )}
        {bookHref && (
          <Link href={bookHref} className="ds-btn ds-btn--ghost" style={{ padding: "6px 12px", fontSize: 13 }}>
            صفحهٔ کتاب {bookLabel ?? ""}
          </Link>
        )}
        <Link href="/errors/" className="ds-btn ds-btn--ghost" style={{ padding: "6px 12px", fontSize: 13 }}>
          دفتر غلط کامل
        </Link>
        <Link href="/guide/" className="ds-btn ds-btn--ghost" style={{ padding: "6px 12px", fontSize: 13 }}>
          راهنمای این مسیر
        </Link>
      </div>
    </div>
  );
}
