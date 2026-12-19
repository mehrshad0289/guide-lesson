import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getStep, bookName, TOTAL_DAYS, getDay } from "@/lib/content";
import { toFa, pad2 } from "@/lib/fa";
import { parseMarkdown } from "@/lib/markdown";
import { Markdown } from "@/components/Markdown";
import { TypeBadge } from "@/components/ui";

export function generateStaticParams() {
  const out: Array<{ d: string; n: string }> = [];
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    for (let n = 1; n <= 10; n++) out.push({ d: pad2(d), n: pad2(n) });
  }
  return out;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ d: string; n: string }>;
}): Promise<Metadata> {
  const { d, n } = await params;
  return { title: `روز ${toFa(d)} — استپ ${toFa(n)}` };
}

export default async function StepPage({
  params,
}: {
  params: Promise<{ d: string; n: string }>;
}) {
  const { d, n } = await params;
  const day = Number(d);
  const num = Number(n);
  if (!Number.isInteger(day) || !Number.isInteger(num)) notFound();
  const row = getStep(day, num);
  if (!row) notFound();

  // محتوا مستقیم از فایل مرجع در build-time خوانده می‌شود (تک‌منبع حقیقت)
  let src: string;
  try {
    src = readFileSync(join(process.cwd(), row.sheetPath), "utf8");
  } catch {
    notFound();
  }
  const blocks = parseMarkdown(src);

  const siblings = getDay(day);
  const idx = siblings.findIndex((s) => s.n === num);
  const prevStep = idx > 0 ? siblings[idx - 1] : null;
  const nextStep = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null;

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: "var(--space-3)" }}>
        <Link href={`/day/${pad2(day)}/`} className="ds-btn ds-btn--ghost" style={{ padding: "6px 12px", fontSize: 13 }}>
          ← روز {toFa(pad2(day))}
        </Link>
        <TypeBadge type={row.type} />
        <span className="ds-badge">
          {bookName(row.book)} · {row.chapter} · ص {row.pages}
        </span>
      </div>

      <article className="ds-card">
        <Markdown blocks={blocks} />
      </article>

      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBlock: "var(--space-4)" }}>
        {prevStep ? (
          <Link className="ds-btn" href={`/step/${pad2(day)}/${pad2(prevStep.n)}/`}>
            استپ {toFa(pad2(prevStep.n))}
          </Link>
        ) : <span />}
        {nextStep ? (
          <Link className="ds-btn" href={`/step/${pad2(day)}/${pad2(nextStep.n)}/`}>
            استپ {toFa(pad2(nextStep.n))}
          </Link>
        ) : <span />}
      </div>
    </>
  );
}
