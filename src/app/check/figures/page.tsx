import type { Metadata } from "next";
import Link from "next/link";
import { buildFigureBooks } from "@/lib/figures";
import { toFa } from "@/lib/fa";

export const metadata: Metadata = { title: "بانک شکل‌های متصل به کتاب" };

/**
 * /check/figures — ایندکس بانک شکل‌ها (فاز ۱۳ / واحد 13-3)
 * جدول کامل هر کتاب در /check/figures/[book] رندر می‌شود تا صفحه‌ها سبک بمانند.
 * منبع رکوردها: پوشش صفحه‌به‌صفحهٔ ch-XX-structure فاز ۱ (ممیزی‌شده با خود PDF)؛ حدس ممنوع.
 */
export default function FiguresPage() {
  const groups = buildFigureBooks();
  const total = groups.reduce((s, g) => s + g.count, 0);

  return (
    <>
      <div className="ds-card">
        <h1 style={{ marginTop: 0 }}>بانک شکل‌های متصل به کتاب</h1>
        <p style={{ fontSize: 14, lineHeight: 2 }}>
          <strong>چیست؟</strong> فهرست شکل‌ها و جدول‌های هر ۹ کتاب، به تفکیک فصل و صفحه — جمعاً{" "}
          {toFa(total)} رکورد از منبع اولیهٔ مخزن.
        </p>
        <p style={{ fontSize: 13.5, lineHeight: 2, color: "var(--ink-2)", margin: 0 }}>
          <strong>چرا؟</strong> در امتحان نهایی تشریحی، «شکل کتاب» تیپ سؤال مستقل است؛ باید شکل را
          بدون نگاه به کتاب بازکشی و بازگویی کنی.
        </p>
        <p style={{ fontSize: 13.5, lineHeight: 2, color: "var(--ink-2)" }}>
          <strong>چطور؟</strong> کتاب را باز کن، ردیف شکل را بپوشان، شکل را روی کاغذ از حفظ بازکشی
          کن، بعد دکمهٔ «دیدن در کتاب» را بزن و با شکل واقعی همان صفحه چک کن. اگر PDF کتاب را هنوز
          در <Link href="/book/" className="ds-link">کتابخانه</Link> وارد نکرده‌ای، اول همان‌جا واردش
          کن تا آفلاین هم باز شود. روش کامل در{" "}
          <Link href="/guide/" className="ds-link">راهنمای استفاده</Link> آمده است.
        </p>
        <p style={{ fontSize: 12.5, lineHeight: 1.9, color: "var(--ink-3)", margin: 0 }}>
          منبع رکوردها: ستون «نوع محتوا» در پوشش صفحه‌به‌صفحهٔ فایل‌های ch-XX-structure فاز ۱ — همان
          شمارشی که با خود PDF ممیزی شد. هیچ شمارهٔ صفحه‌ای حدس زده نشده است.
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: "var(--space-3)" }}>
          <Link href="/book/" className="ds-btn ds-btn--ghost">
            کتابخانهٔ کتاب‌ها
          </Link>
          <Link href="/check/" className="ds-btn ds-btn--ghost">
            آماده‌سازی نهایی
          </Link>
          <Link href="/guide/" className="ds-btn ds-btn--ghost">
            راهنمای استفاده و یادگیری
          </Link>
        </div>
      </div>

      <div style={{ display: "grid", gap: 12 }}>
        {groups.map((g) => (
          <div key={g.bookId} className="ds-card" style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 220 }}>
              <h2 style={{ margin: 0, fontSize: 16 }}>{g.bookName}</h2>
              <p style={{ margin: "6px 0 0", fontSize: 13, color: "var(--ink-2)" }}>
                کد {toFa(g.code)} · {toFa(g.chapters.length)} فصل · {toFa(g.count)} رکورد شکل و جدول
              </p>
            </div>
            <Link href={`/check/figures/${g.bookId}/`} className="ds-btn ds-btn--primary">
              جدول شکل‌ها
            </Link>
          </div>
        ))}
      </div>
    </>
  );
}
