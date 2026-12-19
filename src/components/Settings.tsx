"use client";

import { useEffect, useState } from "react";
import { useProgress } from "@/lib/useProgress";
import { exportProgress, importProgress, resetAllProgress, resetStartDay } from "@/lib/progress";
import { toFa } from "@/lib/fa";
import { Card } from "@/components/ui";

function fmtBytes(n: number | undefined): string {
  if (!n) return "—";
  if (n < 1024 * 1024) return `${toFa(Math.round(n / 1024))} کیلوبایت`;
  return `${toFa((n / 1024 / 1024).toFixed(1))} مگابایت`;
}

/** Settings — تنظیمات: پشتیبان‌گیری/بازیابی پیشرفت، مصرف حافظه، ریست‌ها */
export function Settings() {
  const p = useProgress();
  const [usage, setUsage] = useState<{ used?: number; quota?: number } | null>(null);
  const [restoreMsg, setRestoreMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [resetArmed, setResetArmed] = useState(false);

  // حجم پیشرفت = خروجی خالصِ سری‌سازی وضعیت فعلی (بدون نیاز به effect)
  const progressKB = Math.max(1, Math.round(JSON.stringify(p).length / 1024));

  useEffect(() => {
    if (navigator.storage?.estimate) {
      // فراخوانی ناهمگام — setState در callback، نه بدنهٔ effect
      navigator.storage
        .estimate()
        .then((e) => setUsage({ used: e.usage, quota: e.quota }))
        .catch(() => undefined);
    }
  }, [p]);

  const download = () => {
    const blob = new Blob([exportProgress()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const d = new Date();
    const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
    a.href = url;
    a.download = `guide-lesson-progress-${stamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const restore = async (file: File) => {
    try {
      const text = await file.text();
      const r = importProgress(text);
      setRestoreMsg(
        r.ok
          ? { ok: true, text: "بازیابی شد — پیشرفت، دفتر غلط و تیک‌ها برگشت." }
          : { ok: false, text: r.reason },
      );
    } catch {
      setRestoreMsg({ ok: false, text: "خواندن فایل ممکن نشد." });
    }
  };

  const doneCount = Object.keys(p.completedSteps).length;

  return (
    <>
      <Card title="پشتیبان‌گیری پیشرفت">
        <p style={{ fontSize: 13.5, color: "var(--ink-2)", marginTop: 0 }}>
          یک فایل JSON شامل همهٔ تیک‌ها، دفتر غلط، نشان‌ها و نمایهٔ سه‌ستونه دانلود
          کن. پیشنهاد: هفته‌ای یک‌بار یا بعد از روزهای پرفشار.
        </p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <button className="ds-btn ds-btn--primary" onClick={download}>
            دانلود فایل پشتیبان
          </button>
          <span style={{ fontSize: 12.5, color: "var(--ink-3)" }}>
            {`حجم فعلی پیشرفت: ${toFa(progressKB)} کیلوبایت`}
          </span>
        </div>
      </Card>

      <Card title="بازیابی از فایل پشتیبان">
        <input
          type="file"
          accept="application/json,.json"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void restore(f);
            e.target.value = "";
          }}
          style={{ font: "inherit", fontSize: 13.5 }}
        />
        {restoreMsg && (
          <p style={{ fontSize: 13.5, marginTop: "var(--space-3)", color: restoreMsg.ok ? "var(--ok)" : "var(--danger)", fontWeight: 700 }}>
            {restoreMsg.text}
          </p>
        )}
        <p style={{ fontSize: 12.5, color: "var(--ink-3)", marginBottom: 0 }}>
          بازیابی، وضعیت فعلی را کامل جایگزین می‌کند؛ اول از همین‌جا یک پشتیبان تازه بگیر.
        </p>
      </Card>

      <Card title="فضای ذخیره‌سازی دستگاه">
        <div className="ds-grid-stats">
          <div className="ds-stat">
            <div className="ds-stat__value">{fmtBytes(usage?.used)}</div>
            <div className="ds-stat__label">مصرف کل اپ (شامل کش آفلاین)</div>
          </div>
          <div className="ds-stat">
            <div className="ds-stat__value">{fmtBytes(usage?.quota)}</div>
            <div className="ds-stat__label">سهمیهٔ مرورگر</div>
          </div>
          <div className="ds-stat">
            <div className="ds-stat__value">{toFa(doneCount)}</div>
            <div className="ds-stat__label">استپ ثبت‌شده</div>
          </div>
        </div>
        <p style={{ fontSize: 12.5, color: "var(--ink-3)", marginBottom: 0 }}>
          کل کتابچه (۴۹۸ فایل، حدود ۰٫۹ مگابایت) پس از اولین بازدید برای استفادهٔ
          آفلاین ذخیره می‌شود؛ PDF کتاب‌ها داخل اپ نیست.
        </p>
      </Card>

      <Card title="خطرناک — با احتیاط">
        <div style={{ display: "grid", gap: "var(--space-3)" }}>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <button className="ds-btn" onClick={() => resetStartDay()} disabled={p.startedAtDay === null}>
              ریست «روز شروع» (بدون پاک کردن تیک‌ها)
            </button>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            {resetArmed ? (
              <>
                <button
                  className="ds-btn ds-btn--danger"
                  onClick={() => {
                    resetAllProgress();
                    setResetArmed(false);
                  }}
                >
                  مطمئنم — همه‌چیز را پاک کن
                </button>
                <button className="ds-btn ds-btn--ghost" onClick={() => setResetArmed(false)}>
                  بی‌خیال
                </button>
              </>
            ) : (
              <button className="ds-btn ds-btn--danger" onClick={() => setResetArmed(true)}>
                پاک کردن کامل همهٔ پیشرفت‌ها
              </button>
            )}
          </div>
          <p style={{ fontSize: 12.5, color: "var(--ink-3)", margin: 0 }}>
            قبل از پاک کردن کامل، فایل پشتیبان بگیر — برگشتن بدون فایل ممکن نیست.
          </p>
        </div>
      </Card>
    </>
  );
}
