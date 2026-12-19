import Link from "next/link";
import { docsOf, type DocData } from "@/lib/content";
import { toFa } from "@/lib/fa";
import { Card, EmptyState } from "@/components/ui";

/**
 * DocIndex — نمایهٔ اسناد یک بخش (مرور/شبیه‌ساز/آماده‌سازی/برنامه)
 */
export function DocIndex({
  section,
  intro,
}: {
  section: string;
  intro: string;
}) {
  const docs = docsOf(section);
  if (docs.length === 0) {
    return (
      <EmptyState
        icon="◦"
        title="سندی برای این بخش پیدا نشد"
        desc="این پیام یعنی دادهٔ تولیدشده ناقص است؛ build باید متوقف می‌شد. لطفاً HANDOFF را ببین."
      />
    );
  }
  return (
    <>
      {intro && (
        <Card flat>
          <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-2)" }}>{intro}</p>
        </Card>
      )}
      <div style={{ display: "grid", gap: 10 }}>
        {docs.map((d: DocData) => (
          <Link key={`${d.section}/${d.id}`} href={`/docs/${d.section}/${d.id}/`} className="ds-steprow">
            <span className="ds-steprow__num" aria-hidden="true">≡</span>
            <span className="ds-steprow__body">
              <span className="ds-steprow__title">{d.title}</span>
              <span className="ds-steprow__meta">
                <span>{`${toFa(Math.round(d.size / 1024))} کیلوبایت متن مرجع`}</span>
              </span>
            </span>
            <span className="ds-steprow__arrow" aria-hidden="true">‹</span>
          </Link>
        ))}
      </div>
    </>
  );
}
