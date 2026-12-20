import type { Metadata } from "next";
import Link from "next/link";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseMarkdown } from "@/lib/markdown";
import { Markdown } from "@/components/Markdown";

export const metadata: Metadata = { title: "راهنمای استفاده و یادگیری" };

/**
 * /guide — راهنمای جامع استفاده و یادگیری (فاز ۱۳ / واحد 13-2)
 * محتوا تک‌منبع: handbook/app-guide.md (همان منبع در /docs/handbook/app-guide و جستجو ایندکس می‌شود).
 * فهرست بخش‌ها بالا می‌آید تا دانش‌آموز همان‌جا که نیاز دارد پرش کند.
 */
export default function GuidePage() {
  let src = "";
  try {
    src = readFileSync(join(process.cwd(), "handbook/app-guide.md"), "utf8");
  } catch {
    src = "";
  }
  const blocks = parseMarkdown(src);
  const sections: string[] = [];
  for (const b of blocks) {
    if (b.kind === "heading" && b.level === 2) {
      sections.push(b.inline.map((p) => p.text).join(""));
    }
  }

  return (
    <>
      <div className="ds-card">
        <h1 style={{ marginTop: 0 }}>راهنمای استفاده و یادگیری</h1>
        <p style={{ fontSize: 14, lineHeight: 2, marginBottom: 8 }}>
          هر موضوعی که داخل برگه‌ها با تو نشده، این‌جا با توضیح ساده، دلیل، روش، نمونه و جای ابزارش آمده است.
        </p>
        {sections.length > 0 && (
          <nav aria-label="فهرست راهنما" style={{ display: "grid", gap: 6 }}>
            {sections.map((t) => (
              <a key={t} href={`#${encodeURIComponent(t)}`} className="ds-steprow" style={{ padding: "8px 12px" }}>
                <span className="ds-steprow__body">
                  <span className="ds-steprow__title">{t}</span>
                </span>
                <span className="ds-steprow__arrow" aria-hidden="true">‹</span>
              </a>
            ))}
          </nav>
        )}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
          <Link href="/book/" className="ds-btn ds-btn--ghost">کتابخانهٔ کتاب</Link>
          <Link href="/errors/" className="ds-btn ds-btn--ghost">دفتر غلط</Link>
        </div>
      </div>

      <article className="ds-card">
        <Markdown blocks={blocks} />
      </article>
    </>
  );
}
