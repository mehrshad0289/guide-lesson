import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDay, TOTAL_DAYS } from "@/lib/content";
import { toFa, pad2 } from "@/lib/fa";
import { Card } from "@/components/ui";
import { DayList } from "@/components/DayList";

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
          دقیقه استراحت. با دکمهٔ «ثبت انجام»، استپ‌های تکمیل‌شده علامت می‌خورند.
        </p>
      </Card>

      <DayList day={day} rows={rows} />

      <div style={{ display: "flex", gap: 10, marginBlock: "var(--space-4)" }}>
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
