"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useProgress } from "@/lib/useProgress";
import { toggleBookmark } from "@/lib/progress";
import { STEPS, bookName, sheetShortTitle, type StepRowData } from "@/lib/content";
import { toFa, pad2 } from "@/lib/fa";
import { Card, EmptyState } from "@/components/ui";

type SearchEntry = {
  id: string;
  href: string;
  title: string;
  section: string;
  text: string;
};

/**
 * نرمال‌سازی فارسی برای جستجو: ی/ک عربی، اعراب، نیم‌فاصله و فاصله‌های اضافه
 */
function norm(s: string): string {
  return s
    .replace(/[يى]/g, "ی")
    .replace(/[ك]/g, "ک")
    .replace(/[\u064B-\u0652\u0670]/g, "")
    .replace(/\u200c/g, " ")
    .replace(/\s+/g, " ")
    .toLowerCase()
    .trim();
}

export function Search() {
  const p = useProgress();
  const [q, setQ] = useState("");
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);

  // نمایهٔ تمام‌متن فقط در همین صفحه lazy-load می‌شود؛ پس از آن SW کش می‌کند
  useEffect(() => {
    let alive = true;
    fetch("/search-index.json")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: SearchEntry[]) => {
        if (alive) setEntries(data);
      })
      .catch(() => {
        if (alive) setEntries([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  const nq = norm(q);

  const hits = useMemo(() => {
    if (nq.length < 2 || !entries) return [];
    const out: Array<{ title: string; href: string; section: string }> = [];
    for (const e of entries) {
      if (e.text.includes(nq) || norm(e.title).includes(nq)) {
        out.push({ title: e.title, href: e.href, section: e.section });
        if (out.length >= 40) break;
      }
    }
    return out;
  }, [nq, entries]);
  const bookmarks = p.bookmarks
    .map((id) => STEPS.find((r) => r.id === id))
    .filter((r): r is StepRowData => Boolean(r));

  return (
    <>
      <Card title="جستجو در کل کتابچه">
        <div className="ds-field" style={{ marginBottom: 0 }}>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="مثلاً: چارگاف، لو شاتلیه، استوکلین، کارگاه درس ۱۴…"
            aria-label="جستجو"
            autoFocus
          />
        </div>
        <p style={{ fontSize: 12.5, color: "var(--ink-3)", margin: "var(--space-2) 0 0" }}>
          جستجوی تمام‌متن در هر ۴۰۰ برگه و ۲۵ سند مرجع — نمایه در اولین بازدید بارگذاری می‌شود و بعداً آفلاین هم در دسترس است.
        </p>
      </Card>

      {entries === null && nq.length >= 2 && (
        <EmptyState icon="⌕" title="در حال آماده‌سازی نمایهٔ جستجو…" desc="فقط بار اول کمی طول می‌کشد؛ بعد از آن از حافظهٔ دستگاه می‌آید." />
      )}

      {entries !== null && nq.length >= 2 && (
        <>
          {hits.length === 0 ? (
            <EmptyState
              icon="⌕"
              title="چیزی پیدا نشد"
              desc="با واژهٔ کوتاه‌تر یا نام درس امتحان کن؛ مثلاً «چارگاف» به‌جای جملهٔ کامل."
            />
          ) : (
            <Card title={`نتیجه‌ها (${toFa(hits.length)} از حداکثر ۴۰)`}>
              <div style={{ display: "grid", gap: 8 }}>
                {hits.map((h) => (
                  <Link key={h.href + h.title} href={h.href} className="ds-steprow">
                    <span className="ds-steprow__num" aria-hidden="true">
                      {h.section === "steps" ? "»" : "≡"}
                    </span>
                    <span className="ds-steprow__body">
                      <span className="ds-steprow__title">{h.title}</span>
                      <span className="ds-steprow__meta">
                        <span>{h.section === "steps" ? "برگهٔ استپ" : `سند بخش ${h.section}`}</span>
                      </span>
                    </span>
                    <span className="ds-steprow__arrow" aria-hidden="true">‹</span>
                  </Link>
                ))}
              </div>
            </Card>
          )}
        </>
      )}

      <Card title={`نشان‌شده‌ها (${toFa(bookmarks.length)})`}>
        {bookmarks.length === 0 ? (
          <EmptyState
            icon="☆"
            title="هنوز چیزی نشان نکرده‌ای"
            desc="پایین هر برگهٔ استپ، دکمهٔ «نشان‌گذاری» هست؛ نشان‌ها اینجا جمع می‌شوند."
          />
        ) : (
          <div style={{ display: "grid", gap: 8 }}>
            {bookmarks.map((row) => (
              <div key={row.id} className="ds-steprow" style={{ cursor: "default" }}>
                <span className="ds-steprow__num">★</span>
                <span className="ds-steprow__body">
                  <Link href={`/step/${pad2(row.day)}/${pad2(row.n)}/`} className="ds-steprow__title">
                    {sheetShortTitle(row)}
                  </Link>
                  <span className="ds-steprow__meta">
                    <span>{`روز ${toFa(pad2(row.day))} · ${bookName(row.book)}`}</span>
                  </span>
                </span>
                <button
                  className="ds-btn ds-btn--ghost"
                  style={{ padding: "5px 10px", fontSize: 12 }}
                  onClick={() => toggleBookmark(row.id)}
                >
                  حذف نشان
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
