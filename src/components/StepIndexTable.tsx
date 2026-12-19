"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useProgress } from "@/lib/useProgress";
import { setIndexCheck } from "@/lib/progress";
import { bookName, type StepRowData } from "@/lib/content";
import { toFa, pad2 } from "@/lib/fa";

const COLS = [
  { key: 0 as const, label: "دور ۱" },
  { key: 1 as const, label: "دور ۲/۳" },
  { key: 2 as const, label: "شبیه‌ساز/نهایی" },
];

/**
 * StepIndexTable — نمایهٔ چاپی تعاملیِ ۴۰۰ استپ (همتای check/master-index-400.md)
 * سه ستون چک‌باکس روی هر استپ، گروه‌بندی روزبه‌روز با details، فیلتر درس.
 */
export function StepIndexTable({ rows }: { rows: StepRowData[] }) {
  const p = useProgress();
  const [bookFilter, setBookFilter] = useState<string>("all");

  const books = useMemo(() => [...new Set(rows.map((r) => r.book))], [rows]);
  const filtered = bookFilter === "all" ? rows : rows.filter((r) => r.book === bookFilter);

  const days = useMemo(() => {
    const map = new Map<number, StepRowData[]>();
    for (const r of filtered) {
      if (!map.has(r.day)) map.set(r.day, []);
      map.get(r.day)!.push(r);
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [filtered]);

  const colDone = [0, 0, 0];
  for (const r of rows) {
    const c = p.indexChecks[r.id];
    if (c) COLS.forEach((col, i) => (c[col.key] ? colDone[i]++ : 0));
  }

  return (
    <>
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginBottom: "var(--space-3)" }}>
        <select
          value={bookFilter}
          onChange={(e) => setBookFilter(e.target.value)}
          style={{ font: "inherit", fontSize: 13.5, padding: "8px 12px", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", background: "var(--surface)" }}
          aria-label="فیلتر درس"
        >
          <option value="all">همهٔ درس‌ها</option>
          {books.map((b) => (
            <option key={b} value={b}>{bookName(b)}</option>
          ))}
        </select>
        <span style={{ fontSize: 12.5, color: "var(--ink-3)" }}>
          {COLS.map((c, i) => `دور ${i === 0 ? "۱" : i === 1 ? "۲/۳" : "نهایی"}: ${toFa(colDone[i])}`).join(" · ")}
        </span>
      </div>

      <div style={{ display: "grid", gap: 8 }}>
        {days.map(([day, dayRows]) => {
          const dayCol0 = dayRows.filter((r) => p.indexChecks[r.id]?.[0]).length;
          return (
            <details key={day} className="ds-card ds-card--flat" style={{ margin: 0, padding: 0 }}>
              <summary style={{ cursor: "pointer", padding: "12px 14px", fontWeight: 700, fontSize: 14.5, display: "flex", gap: 8, alignItems: "center" }}>
                روز {toFa(pad2(day))}
                <span className="ds-badge">{toFa(dayCol0)}/{toFa(dayRows.length)} دور ۱</span>
                <span style={{ color: "var(--ink-3)", fontSize: 12, fontWeight: 400 }}>
                  {dayRows.slice(0, 3).map((r) => bookName(r.book).split(" ")[0]).join(" · ")}…
                </span>
              </summary>
              <div style={{ padding: "0 14px 12px", display: "grid", gap: 6 }}>
                {dayRows.map((r) => {
                  const c = p.indexChecks[r.id] ?? [false, false, false];
                  return (
                    <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                      <Link href={`/step/${pad2(r.day)}/${pad2(r.n)}/`} style={{ fontWeight: 700, minWidth: 44 }}>
                        {toFa(pad2(r.n))}
                      </Link>
                      <span style={{ flex: 1, minWidth: 0, color: "var(--ink-2)" }}>
                        {bookName(r.book)} · ص {r.pages}
                      </span>
                      {COLS.map((col) => (
                        <label key={col.key} style={{ display: "flex", alignItems: "center", gap: 3, cursor: "pointer" }} title={col.label}>
                          <input
                            type="checkbox"
                            checked={c[col.key]}
                            onChange={(e) => setIndexCheck(r.id, col.key, e.target.checked)}
                            style={{ accentColor: "var(--primary)", width: 16, height: 16 }}
                          />
                          <span style={{ fontSize: 10.5, color: "var(--ink-3)" }}>{col.label}</span>
                        </label>
                      ))}
                    </div>
                  );
                })}
              </div>
            </details>
          );
        })}
      </div>
    </>
  );
}
