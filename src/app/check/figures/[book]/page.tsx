import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BOOKS } from "@/lib/content";
import { buildFigureBook } from "@/lib/figures";
import { toFa } from "@/lib/fa";

export function generateStaticParams() {
  return BOOKS.filter((b) => b.id !== "salamat" && b.id !== "hoviat").map((b) => ({ book: b.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ book: string }>;
}): Promise<Metadata> {
  const { book } = await params;
  const g = buildFigureBook(book);
  return { title: `بانک شکل‌ها — ${g ? g.bookName : "کتاب"}` };
}

/**
 * /check/figures/[book] — جدول شکل‌ها و جدول‌های یک کتاب (فاز ۱۳ / واحد 13-3)
 * هر ردیف = ردیف پوشش صفحه‌به‌صفحهٔ ch-XX-structure با صفحهٔ صریح؛ دکمهٔ «دیدن در کتاب»
 * نمایشگر را روی همان صفحه باز می‌کند (با PDF محلی، آفلاین) و پیوند بازگشت دارد.
 */
export default async function BookFiguresPage({
  params,
}: {
  params: Promise<{ book: string }>;
}) {
  const { book } = await params;
  const g = buildFigureBook(book);
  if (!g) notFound();

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: "var(--space-3)" }}>
        <Link href="/check/figures/" className="ds-btn ds-btn--ghost" style={{ padding: "6px 12px", fontSize: 13 }}>
          ← بانک شکل‌ها
        </Link>
        <Link href={`/book/${g.bookId}/`} className="ds-btn ds-btn--ghost" style={{ padding: "6px 12px", fontSize: 13 }}>
          نمایشگر کتاب
        </Link>
        <span className="ds-badge">
          {g.bookName} · کد {toFa(g.code)} · {toFa(g.count)} رکورد
        </span>
      </div>

      {g.chapters.map((ch) => (
        <div key={ch.chapter} className="ds-card" style={{ marginBottom: 12 }}>
          <h2 style={{ margin: "0 0 var(--space-3)", fontSize: 15.5 }}>
            {ch.title} ({ch.chapter}) — صفحات {toFa(ch.range)}
          </h2>
          <div className="md">
            <div className="md-tablewrap">
              <table className="md-table">
                <thead>
                  <tr>
                    <th style={{ width: 70 }}>صفحه</th>
                    <th>شکل / جدول</th>
                    <th>موضوع همان صفحه</th>
                    <th style={{ width: 140 }}>دیدن شکل</th>
                  </tr>
                </thead>
                <tbody>
                  {ch.rows.map((r) => (
                    <tr key={`${r.page}-${r.labels}`}>
                      <td>{toFa(r.page)}</td>
                      <td>{r.labels}</td>
                      <td style={{ fontSize: 12.5, color: "var(--ink-2)" }}>{r.context}</td>
                      <td>
                        <Link
                          href={`/book/${g.bookId}/?p=${toFa(r.page)}&back=/check/figures/${g.bookId}/&title=${encodeURIComponent("بانک شکل‌ها")}`}
                          className="ds-btn ds-btn--ghost"
                          style={{ padding: "4px 10px", fontSize: 12.5, whiteSpace: "nowrap" }}
                        >
                          کتاب ص {toFa(r.page)}
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ))}

      <p style={{ fontSize: 12.5, color: "var(--ink-3)", lineHeight: 1.9, margin: 0 }}>
        منبع رکوردها: پوشش صفحه‌به‌صفحهٔ فایل‌های ch-XX-structure فاز ۱ — ممیزی‌شده با خود PDF؛
        هیچ شمارهٔ صفحه‌ای حدس زده نشده است. ردیف‌ها تجمیع تکه‌های شکل/جدول همان صفحه هستند؛
        برای تمرین بازکشی، فهرست دفتری همان رکوردها در اسناد «آماده‌سازی نهایی» ({`/check`}) هم هست.
      </p>
    </>
  );
}
