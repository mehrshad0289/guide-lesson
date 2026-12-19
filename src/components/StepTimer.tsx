"use client";

import { useEffect } from "react";
import { useProgress } from "@/lib/useProgress";
import { useNow } from "@/lib/useNow";
import { setTimer } from "@/lib/progress";
import { toFa } from "@/lib/fa";

const WORK_MIN = 50;
const BREAK_MIN = 10;

/** زمزمهٔ کوتاه پایان فاز با WebAudio — بدون فایل صوتی؛ در دسترس‌ترین حالت */
function chime(kind: "work-end" | "break-end"): void {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const notes = kind === "work-end" ? [523, 659] : [659, 523];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      o.type = "sine";
      g.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.28);
      g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + i * 0.28 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.28 + 0.24);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.28);
      o.stop(ctx.currentTime + i * 0.28 + 0.26);
    });
    navigator.vibrate?.(kind === "work-end" ? [120, 80, 120] : 120);
    setTimeout(() => void ctx.close(), 1200);
  } catch {
    /* بی‌صدا هم اشکالی ندارد */
  }
}

function fmt(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return toFa(`${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`);
}

/**
 * StepTimer — تایمر ۵۰ دقیقه مطالعه + ۱۰ دقیقه استراحت، روی خود برگه.
 * وضعیت در store ذخیره می‌شود؛ با رفرش یا رفت‌وبرگشت از دست نمی‌رود.
 * رسیدن کار به صفر → خودکار استراحت؛ رسیدن استراحت به صفر → توقف + ثبت انجام.
 */
export function StepTimer({ stepId }: { stepId: string }) {
  const p = useProgress();
  const now = useNow();

  const timer = p.timer && p.timer.stepId === stepId ? p.timer : null;
  const remaining = timer ? Math.max(0, timer.endsAt - (now || 0)) : 0;
  const running = timer !== null && now > 0;

  // گذار خودکار فازها — فقط در کلاینت با now واقعی
  useEffect(() => {
    if (!timer || now === 0) return;
    if (timer.endsAt - now > 0) return;
    if (timer.phase === "work") {
      chime("work-end");
      setTimer({ stepId, phase: "break", endsAt: Date.now() + BREAK_MIN * 60_000 });
    } else {
      chime("break-end");
      setTimer(null);
    }
  }, [timer, now, stepId]);

  const totalMs = (timer?.phase === "break" ? BREAK_MIN : WORK_MIN) * 60_000;
  const pct = timer ? ((totalMs - remaining) / totalMs) * 100 : 0;

  const startWork = () => {
    setTimer({ stepId, phase: "work", endsAt: Date.now() + WORK_MIN * 60_000 });
  };
  const stop = () => setTimer(null);

  return (
    <div className="ds-card" style={{ marginBottom: "var(--space-4)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "var(--space-4)", flexWrap: "wrap" }}>
        <div
          className="ds-ring"
          style={{ width: 92, height: 92 }}
        >
          <svg width="92" height="92" viewBox="0 0 92 92">
            <circle className="ds-ring__circle" cx="46" cy="46" r="41" strokeWidth="8" />
            <circle
              className={`ds-ring__value${timer?.phase === "break" ? " ds-ring__value--break" : ""}`}
              cx="46"
              cy="46"
              r="41"
              strokeWidth="8"
              strokeDasharray={2 * Math.PI * 41}
              strokeDashoffset={2 * Math.PI * 41 * (1 - (running ? pct : 0) / 100)}
            />
          </svg>
          <div className="ds-ring__label" style={{ fontSize: 17 }}>
            {running ? fmt(remaining) : toFa("۵۰:۰۰")}
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 180 }}>
          {!running && (
            <>
              <strong style={{ fontSize: 15 }}>
                {p.completedSteps[stepId] ? "این استپ انجام شده — می‌خواهی دوباره کار کنی؟" : "۵۰ دقیقه مطالعه، بعد ۱۰ دقیقه استراحت"}
              </strong>
              <p style={{ fontSize: 12.5, color: "var(--ink-3)", margin: "4px 0 var(--space-3)" }}>
                کتاب را ببند نگاه ندار؛ فقط در همین برگه باش. اگر تایمر روز دیگری
                فعال بود، شروع این استپ همان را برمی‌دارد.
              </p>
              <button className="ds-btn ds-btn--primary" onClick={startWork}>
                شروع ۵۰ دقیقه
              </button>
            </>
          )}
          {running && (
            <>
              <strong style={{ fontSize: 15 }}>
                {timer!.phase === "work" ? "در حال مطالعه — متمرکز بمان" : "وقت استراحت است — از میز فاصله بگیر"}
              </strong>
              <p style={{ fontSize: 12.5, color: "var(--ink-3)", margin: "4px 0 var(--space-3)" }}>
                {timer!.phase === "work"
                  ? `پس از پایان، خودکار ${toFa(10)} دقیقه استراحت شروع می‌شود.`
                  : "بعد از استراحت، «استپ انجام شد» را بزن."}
              </p>
              <button className="ds-btn ds-btn--danger" onClick={stop}>
                توقف تایمر
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
