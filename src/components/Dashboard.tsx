"use client";

import Link from "next/link";
import { useProgress } from "@/lib/useProgress";
import { useNow } from "@/lib/useNow";
import { startProgram } from "@/lib/progress";
import { STEPS, getDay, bookName, sheetShortTitle, TOTAL_STEPS } from "@/lib/content";
import { toFa, pad2 } from "@/lib/fa";
import { ProgressRing, ProgressBar, Stat, TypeBadge, Card } from "@/components/ui";

/**
 * Dashboard — قلب اپ: امروز کجای برنامه‌ای؟ بعدش چیست؟
 * بدون سرزنش: اگر عقب افتاد، فقط نقطهٔ فعلی را نشان می‌دهد و راه ادامه را.
 */
export function Dashboard() {
  const p = useProgress();
  const now = useNow(); // ۰ در سرور؛ در کلاینت هر ثانیه تازه می‌شود

  /* ---------- حالت شروع نشده ---------- */
  if (p.startedAtDay === null) {
    return (
      <>
        <Card>
          <h1 style={{ fontSize: 21 }}>سلام! هر وقت آماده بودی، مسیر همین‌جاست.</h1>
          <p style={{ color: "var(--ink-2)" }}>
            کتابچهٔ کامل ۴۰روزهٔ تو داخل همین اپ است: {toFa(TOTAL_STEPS)} استپ
            ۵۰دقیقه‌ای در ۴۰ روز متوالی، با تایمر، چک‌لیست و دفتر غلط. همهٔ
            پیشرفتت فقط روی همین دستگاه ذخیره می‌شود و بدون اینترنت هم کار می‌کند.
          </p>
          <button className="ds-btn ds-btn--primary ds-btn--lg ds-btn--block" onClick={() => startProgram(1)}>
            شروع برنامه از روز ۰۱
          </button>
          <p style={{ fontSize: 12.5, color: "var(--ink-3)", marginTop: "var(--space-2)" }}>
            طبق تیک کارفرما: شروع مطالعه بعد از اتمام کتابچه. عجله‌ای نیست.
          </p>
        </Card>
        <QuickLinks openErrors={0} />
      </>
    );
  }

  /* ---------- محاسبهٔ موقعیت ---------- */
  const doneIds = Object.keys(p.completedSteps);
  const doneCount = doneIds.length;
  const nextRow = STEPS.find((r) => !(r.id in p.completedSteps)) ?? null;

  // روز جاری = روزِ اولین استپِ ناتمام (بدون قضاوت دربارهٔ تاریخ)
  const currentDay = nextRow ? nextRow.day : 40;
  const dayRows = getDay(currentDay);
  const dayDone = dayRows.filter((r) => r.id in p.completedSteps).length;

  const overallPct = (doneCount / TOTAL_STEPS) * 100;
  const allDone = doneCount >= TOTAL_STEPS;

  const timerActive = p.timer !== null && now > 0 && p.timer.endsAt > now;
  const timerRow = timerActive ? STEPS.find((r) => r.id === p.timer?.stepId) : null;

  const openErrors = p.errorLog.filter((e) => !e.resolved).length;

  /* ---------- حالت تمام‌شده ---------- */
  if (allDone) {
    return (
      <>
        <Card>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "var(--space-3)" }}>
            <ProgressRing percent={100} label="۴۰۰/۴۰۰" sub="روز ۴۰" />
          </div>
          <h1 style={{ textAlign: "center" }}>دورهٔ ۴۰روزه کامل شد!</h1>
          <p style={{ color: "var(--ink-2)", textAlign: "center" }}>
            حالا نوبت سه دور مرور فاصله‌دار است: مسیر فصل‌به‌فصل، دفتر غلط، و
            شبیه‌سازهای کامل. همه‌چیز از قبل آماده است.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: "var(--space-3)" }}>
            <Link href="/review/" className="ds-btn ds-btn--primary">شروع مرور فاصله‌دار</Link>
            <Link href="/mock/" className="ds-btn">شبیه‌سازها</Link>
          </div>
        </Card>
        <QuickLinks openErrors={openErrors} />
      </>
    );
  }

  /* ---------- حالت در حال اجرا ---------- */
  return (
    <>
      <Card>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-4)", flexWrap: "wrap" }}>
          <ProgressRing percent={overallPct} size={96} stroke={9} label={`${toFa(doneCount)}`} sub={`از ${toFa(TOTAL_STEPS)}`} />
          <div style={{ flex: 1, minWidth: 200 }}>
            <h1 style={{ fontSize: 19, marginBottom: 2 }}>
              روز {toFa(pad2(currentDay))} — استپ {toFa(pad2(nextRow!.n))} از ۱۰
            </h1>
            <p style={{ margin: "0 0 var(--space-2)", fontSize: 14, color: "var(--ink-2)" }}>
              {sheetShortTitle(nextRow!)}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              <TypeBadge type={nextRow!.type} />
              <span className="ds-badge">{bookName(nextRow!.book)} · ص {nextRow!.pages}</span>
            </div>
          </div>
        </div>

        <div style={{ marginTop: "var(--space-3)" }}>
          <ProgressBar value={dayDone} max={10} caption={`پیشرفت روز ${toFa(pad2(currentDay))} — ${toFa(dayDone)} از ۱۰ استپ`} />
        </div>

        {timerActive && timerRow && (
          <Link
            href={`/step/${pad2(timerRow.day)}/${pad2(timerRow.n)}/`}
            className="ds-badge ds-badge--learn"
            style={{ marginTop: "var(--space-3)", fontSize: 13 }}
          >
            تایمر فعال روی استپ {toFa(pad2(timerRow.n))} — ادامه بده
          </Link>
        )}

        <div style={{ display: "flex", gap: 10, marginTop: "var(--space-4)" }}>
          <Link href={`/step/${pad2(nextRow!.day)}/${pad2(nextRow!.n)}/`} className="ds-btn ds-btn--primary ds-btn--lg" style={{ flex: 1 }}>
            {doneCount === 0 ? "شروع اولین استپ" : "ادامه از همین‌جا"}
          </Link>
          <Link href={`/day/${pad2(currentDay)}/`} className="ds-btn ds-btn--lg">کل روز</Link>
        </div>

        <p style={{ fontSize: 12.5, color: "var(--ink-3)", margin: "var(--space-3) 0 0" }}>
          بعد از این استپ: ۱۰ دقیقه استراحت، بعد استپ بعدی همین روز.
          {dayDone === 10 && " این روز کامل شد — روز بعد از همین‌جا ادامه پیدا می‌کند."}
        </p>
      </Card>

      <div className="ds-grid-stats" style={{ marginBottom: "var(--space-4)" }}>
        <Stat value={toFa(doneCount)} label="استپ انجام‌شده" />
        <Stat value={toFa(TOTAL_STEPS - doneCount)} label="استپ باقی‌مانده" />
        <Stat value={`${toFa(Math.round(overallPct))}٪`} label="کل دوره" />
      </div>

      <QuickLinks openErrors={openErrors} />
    </>
  );
}

function QuickLinks({ openErrors }: { openErrors: number }) {
  return (
    <div style={{ display: "grid", gap: 10 }}>
      <Link href="/plan/" className="ds-steprow">
        <span className="ds-steprow__num" aria-hidden="true">▦</span>
        <span className="ds-steprow__body">
          <span className="ds-steprow__title">نقشهٔ کامل ۴۰ روز</span>
          <span className="ds-steprow__meta"><span>دیدن همهٔ روزها و استپ‌ها</span></span>
        </span>
        <span className="ds-steprow__arrow" aria-hidden="true">‹</span>
      </Link>
      <Link href="/guide/" className="ds-steprow">
        <span className="ds-steprow__num" aria-hidden="true">?</span>
        <span className="ds-steprow__body">
          <span className="ds-steprow__title">راهنمای استفاده و یادگیری</span>
          <span className="ds-steprow__meta"><span>استپ، کتاب، سؤال، دفتر غلط — با نمونهٔ تکمیل‌شده</span></span>
        </span>
        <span className="ds-steprow__arrow" aria-hidden="true">‹</span>
      </Link>
      <Link href="/book/" className="ds-steprow">
        <span className="ds-steprow__num" aria-hidden="true">▤</span>
        <span className="ds-steprow__body">
          <span className="ds-steprow__title">کتابخانهٔ کتاب درسی</span>
          <span className="ds-steprow__meta"><span>PDF رسمی روی دستگاه و نمایشگر صفحهٔ کتاب</span></span>
        </span>
        <span className="ds-steprow__arrow" aria-hidden="true">‹</span>
      </Link>
      <Link href="/errors/" className="ds-steprow">
        <span className="ds-steprow__num" aria-hidden="true">✎</span>
        <span className="ds-steprow__body">
          <span className="ds-steprow__title">دفتر غلط</span>
          <span className="ds-steprow__meta">
            <span>{openErrors > 0 ? `${toFa(openErrors)} مورد باز` : "بدون مورد باز"}</span>
          </span>
        </span>
        <span className="ds-steprow__arrow" aria-hidden="true">‹</span>
      </Link>
    </div>
  );
}
