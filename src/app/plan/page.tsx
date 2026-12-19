import type { Metadata } from "next";
import Link from "next/link";
import { getDay, bookName, TOTAL_DAYS, TOTAL_STEPS } from "@/lib/content";
import { toFa, pad2 } from "@/lib/fa";
import { Card, SectionTitle, Badge } from "@/components/ui";

export const metadata: Metadata = { title: "برنامهٔ ۴۰روزه" };

export default function PlanPage() {
  const days = Array.from({ length: TOTAL_DAYS }, (_, i) => i + 1);
  return (
    <>
      <Card title="قواعد برنامه (قفل کارفرما)">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <Badge tone="ds-badge--learn">{`${toFa(TOTAL_STEPS)} استپ`}</Badge>
          <Badge tone="ds-badge--review">۴۰ روز متوالی</Badge>
          <Badge tone="ds-badge--drill">۱۰ استپ در روز</Badge>
          <Badge tone="ds-badge--mock">۵۰ دقیقه مطالعه + ۱۰ دقیقه استراحت</Badge>
          <Badge>جمعه روز مطالعه است</Badge>
        </div>
        <p style={{ fontSize: 13.5, color: "var(--ink-2)", marginBottom: 0 }}>
          هر روز ده استپ دارد؛ برای دیدن برگهٔ هر استپ، روی روز بزن. شروع
          مطالعه بعد از اتمام کتابچه است.
        </p>
      </Card>

      <SectionTitle hint="هر روز ۱۰ استپ">روزهای برنامه</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
        {days.map((d) => {
          const rows = getDay(d);
          const booksIn = [...new Set(rows.map((r) => r.book))];
          return (
            <Link
              key={d}
              href={`/day/${pad2(d)}/`}
              className="ds-steprow"
              style={{ flexDirection: "column", alignItems: "center", padding: "12px 6px", gap: 4 }}
            >
              <span className="ds-steprow__num" style={{ width: 40, height: 40, fontSize: 16 }}>
                {toFa(pad2(d))}
              </span>
              <span style={{ fontSize: 11, color: "var(--ink-3)", textAlign: "center", lineHeight: 1.7 }}>
                {booksIn.slice(0, 2).map(bookName).join(" · ")}
                {booksIn.length > 2 ? " …" : ""}
              </span>
            </Link>
          );
        })}
      </div>
    </>
  );
}
