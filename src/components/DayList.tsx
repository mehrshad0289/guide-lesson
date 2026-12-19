"use client";

import Link from "next/link";
import { useProgress } from "@/lib/useProgress";
import { completeStep, uncompleteStep } from "@/lib/progress";
import { bookName, sheetShortTitle, type StepRowData } from "@/lib/content";
import { toFa, pad2 } from "@/lib/fa";
import { ProgressBar, TypeBadge } from "@/components/ui";

/**
 * DayList — لیست ده استپ روز با وضعیت زندهٔ انجام:
 * تیک سریع بدون باز کردن برگه + لینک به برگه + پرش به اولین ناتمام.
 */
export function DayList({ rows }: { day: number; rows: StepRowData[] }) {
  const p = useProgress();

  const doneCount = rows.filter((r) => r.id in p.completedSteps).length;
  const firstOpen = rows.find((r) => !(r.id in p.completedSteps)) ?? null;

  return (
    <>
      <div className="ds-card" style={{ marginBottom: "var(--space-4)" }}>
        <ProgressBar value={doneCount} max={rows.length} caption={`این روز — ${toFa(doneCount)} از ${toFa(rows.length)} استپ`} />
        {firstOpen && (
          <Link
            href={`/step/${pad2(firstOpen.day)}/${pad2(firstOpen.n)}/`}
            className="ds-btn ds-btn--primary ds-btn--block"
            style={{ marginTop: "var(--space-3)" }}
          >
            {doneCount === 0 ? "شروع اولین استپ" : `ادامه: استپ ${toFa(pad2(firstOpen.n))}`}
          </Link>
        )}
        {doneCount === rows.length && (
          <p style={{ margin: "var(--space-3) 0 0", textAlign: "center", color: "var(--ok)", fontWeight: 700, fontSize: 14 }}>
            این روز کامل شد — آفرین!
          </p>
        )}
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        {rows.map((r) => {
          const done = r.id in p.completedSteps;
          return (
            <div key={r.id} className={`ds-steprow${done ? " ds-steprow--done" : ""}`} style={{ cursor: "default" }}>
              <span className="ds-steprow__num">{toFa(pad2(r.n))}</span>
              <span className="ds-steprow__body">
                <Link href={`/step/${pad2(r.day)}/${pad2(r.n)}/`} className="ds-steprow__title">
                  {sheetShortTitle(r)}
                </Link>
                <span className="ds-steprow__meta">
                  <TypeBadge type={r.type} />
                  <span>{`${bookName(r.book)} · ${r.chapter} · ص ${r.pages}`}</span>
                </span>
              </span>
              <button
                className="ds-btn ds-btn--ghost"
                style={{ padding: "6px 10px", fontSize: 12.5, flex: "none" }}
                aria-pressed={done}
                onClick={() => (done ? uncompleteStep(r.id) : completeStep(r.id))}
              >
                {done ? "انجام شد ✓" : "ثبت انجام"}
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
