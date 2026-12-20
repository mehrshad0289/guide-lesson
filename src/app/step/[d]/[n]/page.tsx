import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getStep, getDay, bookName, TOTAL_DAYS } from "@/lib/content";
import { toFa, pad2 } from "@/lib/fa";
import { parseMarkdown } from "@/lib/markdown";
import { Markdown } from "@/components/Markdown";
import { TypeBadge } from "@/components/ui";
import { StepTimer } from "@/components/StepTimer";
import { StepActions } from "@/components/StepActions";
import { StepQuestions } from "@/components/StepQuestions";
import { StepWritten } from "@/components/StepWritten";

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

/** متن آیتم‌های چک‌لیست برگه (بخش «چک‌لیست پایان استپ») برای چک‌لیست زنده */
function extractChecklistItems(src: string): string[] {
  const blocks = parseMarkdown(src);
  const items: string[] = [];
  let inChecklistSection = false;
  for (const b of blocks) {
    if (b.kind === "heading" && b.level === 2) {
      const t = b.inline.map((p) => p.text).join("");
      inChecklistSection = t.includes("چک‌لیست");
      continue;
    }
    if (inChecklistSection && b.kind === "list") {
      const walk = (list: ReturnType<typeof parseMarkdown> extends never ? never : Array<import("@/lib/markdown").ListItem>) => {
        for (const it of list) {
          if (it.checked !== null) items.push(it.inline.map((p) => p.text).join(""));
          walk(it.children);
        }
      };
      walk(b.items);
    }
  }
  return items;
}

/** تبدیل رشتهٔ صفحات فارسی مثل «۴۰–۵۷» به صفحهٔ اول عددی */
function firstBookPage(pages: string): number | null {
  const en = pages.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
  const m = en.match(/(\d+)/);
  return m ? Number(m[1]) : null;
}

/** ردیف‌های جدول «سؤال‌هایی که همین الان باید حل شود» + وجود بخش پاسخ تشریحی (فاز ۱۳ / واحد 13-4) */
function extractMandatoryQuestions(src: string): { rows: string[][]; hasAnswers: boolean } {
  const blocks = parseMarkdown(src);
  const rows: string[][] = [];
  let hasAnswers = false;
  let inQuestions = false;
  for (const b of blocks) {
    if (b.kind === "heading" && b.level === 2) {
      const t = b.inline.map((p) => p.text).join("");
      inQuestions = t.includes("سؤال‌هایی که همین الان باید حل شود");
      if (t.includes("پاسخ تشریحی سؤال‌های اجباری")) hasAnswers = true;
      continue;
    }
    if (inQuestions && b.kind === "table") {
      for (const r of b.rows) {
        const cells = r.map((c) => c.map((p) => p.text).join("").trim());
        if (cells.some((c) => c !== "")) rows.push(cells);
      }
    }
  }
  return { rows, hasAnswers };
}

/** درخواست خروجی مکتوب از متن خود برگه (فاز ۱۳ / واحد 13-5) */
function extractWrittenPrompt(src: string): string[] {
  const blocks = parseMarkdown(src);
  const items: string[] = [];
  let inWritten = false;
  for (const b of blocks) {
    if (b.kind === "heading" && b.level === 2) {
      const t = b.inline.map((p) => p.text).join("");
      inWritten = t.includes("خروجی مکتوب");
      continue;
    }
    if (inWritten && b.kind === "list") {
      const walk = (list: Array<import("@/lib/markdown").ListItem>) => {
        for (const it of list) {
          items.push(it.inline.map((p) => p.text).join("").trim());
          walk(it.children);
        }
      };
      walk(b.items);
    }
  }
  return items.filter((s) => s !== "");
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
  const checklistItems = extractChecklistItems(src);
  const { rows: questionRows, hasAnswers } = extractMandatoryQuestions(src);
  const writtenPrompt = extractWrittenPrompt(src);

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
        <Link
          href={`/book/${row.book}/?p=${toFa(firstBookPage(row.pages) ?? 1)}&back=/step/${pad2(day)}/${pad2(num)}/&title=${encodeURIComponent(`استپ ${toFa(pad2(day))}–${toFa(pad2(num))}`)}`}
          className="ds-btn ds-btn--ghost"
          style={{ padding: "6px 12px", fontSize: 13 }}
        >
          کتاب ص {row.pages}
        </Link>
      </div>

      <StepTimer stepId={row.id} />

      <article className="ds-card">
        <Markdown blocks={blocks} />
      </article>

      {questionRows.length > 0 && (
        <StepQuestions stepId={row.id} rows={questionRows} hasAnswers={hasAnswers} />
      )}

      <StepWritten stepId={row.id} promptLines={writtenPrompt} />

      <StepActions
        row={row}
        checklistItems={checklistItems}
        nextHref={nextStep ? `/step/${pad2(nextStep.day)}/${pad2(nextStep.n)}/` : null}
      />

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
