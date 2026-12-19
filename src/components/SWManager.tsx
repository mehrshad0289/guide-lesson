"use client";

import { useEffect, useState } from "react";

type BannerState = "hidden" | "ready" | "updating";

/**
 * SWManager — ثبت Service Worker + بنر به‌روزرسانی امن.
 * SW جدید هرگز خودش فعال نمی‌شود؛ فقط با کلیک کاربر SKIP_WAITING می‌شود
 * و بلافاصله پس از controllerchange یک‌بار reload می‌کنیم (بدون حلقه).
 */
export function SWManager() {
  const [banner, setBanner] = useState<BannerState>("hidden");
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    let reloading = false;

    const onControllerChange = () => {
      if (reloading) return;
      reloading = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    const register = () => {
      navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .then((reg) => {
          // SW منتظرِ موجود از قبل
          if (reg.waiting && navigator.serviceWorker.controller) {
            setBanner("ready");
          }
          reg.addEventListener("updatefound", () => {
            const nw = reg.installing;
            if (!nw) return;
            nw.addEventListener("statechange", () => {
              if (nw.state === "installed" && navigator.serviceWorker.controller) {
                setBanner("ready");
              }
            });
          });
        })
        .catch(() => undefined);
    };

    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });

    return () => {
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
      window.removeEventListener("load", register);
    };
  }, []);

  const applyUpdate = () => {
    setBanner("updating");
    navigator.serviceWorker.getRegistration().then((reg) => {
      reg?.waiting?.postMessage({ type: "SKIP_WAITING" });
    });
  };

  if (banner === "hidden" || dismissed) return null;

  return (
    <div
      role="status"
      style={{
        position: "fixed",
        insetInline: "12px",
        bottom: "calc(var(--nav-h) + 10px)",
        zIndex: 40,
        background: "var(--ink)",
        color: "#fff",
        borderRadius: "var(--radius)",
        padding: "12px 16px",
        display: "flex",
        alignItems: "center",
        gap: 10,
        boxShadow: "var(--shadow-2)",
        fontSize: 13.5,
      }}
    >
      <span style={{ flex: 1 }}>
        {banner === "updating" ? "در حال به‌روزرسانی…" : "نسخهٔ جدید برنامه آماده است — همهٔ پیشرفتت محفوظ می‌ماند."}
      </span>
      {banner === "ready" && (
        <>
          <button className="ds-btn ds-btn--primary" style={{ padding: "6px 14px", fontSize: 13 }} onClick={applyUpdate}>
            به‌روزرسانی
          </button>
          <button className="ds-btn ds-btn--ghost" style={{ padding: "6px 10px", fontSize: 12.5, color: "#cbd5d3" }} onClick={() => setDismissed(true)}>
            بعداً
          </button>
        </>
      )}
    </div>
  );
}
