import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDay, bookName, sheetShortTitle, TOTAL_DAYS } from "@/lib/content";
import { toFa, pad2 } from "@/lib/fa";
import { Card, StepRow, SectionTitle } from "@/components/ui";

export function generateStaticParams() {
  return Array.from({ length: TOTAL_DAYS }, (_, i) => ({ d: pad2(i + 1) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ d: string }>;
}): Promise<Metadata> {
  const { d } = await params;
  return { title: `روز ${toFa(d)}` };
}

export default async function DayPage({
  params,
}: {
  params: Promise<{ d: string }>;
}) {
  const { d } = await params;
  const day = Number(d);
  if (!Number.isInteger(day) || day < 1 || day > TOTAL_DAYS) notFound();

  const rows = getDay(day);
  if (rows.length === 0) notFound();

  const prev = day > 1 ? day - 1 : null;
  const next = day < TOTAL_DAYS ? day + 1 : null;

  return (
    <>
      <Card>
        <h1 style={{ fontSize: 21, marginBottom: 4 }}>
          روز {toFa(pad2(day))}
          <span style={{ color: "var(--ink-3)", fontSize: 14, fontWeight: 600 }}>
            {" "}
            — {toFa(rows.length)} استپ
          </span>
        </h1>
        <p style={{ fontSize: 13.5, color: "var(--ink-2)", margin: 0 }}>
          ترتیب پیشنهادی: از استپ ۱ تا {toFa(rows.length)}؛ بعد از هر استپ ۱۰
          دقیقه استراحت.
        </p>
      </Card>

      <div style={{ display: "grid", gap: 10 }}>
        {rows.map((r) => (
          <StepRow
            key={r.id}
            href={`/step/${pad2(r.day)}/${pad2(r.n)}/`}
            num={toFa(pad2(r.n))}
            title={sheetShortTitle(r)}
            type={r.type}
            meta={`${bookName(r.book)} · ${r.chapter} · ص ${r.pages}`}
          />
        ))}
      </div>

      <SectionTitle>جابه‌جایی روزها</SectionTitle>
      <div style={{ display: "flex", gap: 10, marginBottom: "var(--space-4)" }}>
        {prev ? (
          <Link className="ds-btn" href={`/day/${pad2(prev)}/`}>
            روز قبل ({toFa(pad2(prev))})
          </Link>
        ) : (
          <span className="ds-btn" style={{ opacity: 0.5 }}>
            روز قبل
          </span>
        )}
        {next ? (
          <Link className="ds-btn" href={`/day/${pad2(next)}/`}>
            روز بعد ({toFa(pad2(next))})
          </Link>
        ) : (
          <span className="ds-btn" style={{ opacity: 0.5 }}>
            روز بعد
          </span>
        )}
      </div>
    </>
  );
}
