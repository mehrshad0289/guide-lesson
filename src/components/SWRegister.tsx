"use client";

import { useEffect } from "react";

/**
 * SWRegister — ثبت Service Worker در اولین لود کلاینت.
 * updateViaCache:'none' تا به‌روزرسانی SW همیشه از شبکه چک شود.
 */
export function SWRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const register = () => {
      navigator.serviceWorker
        .register("/sw.js", { updateViaCache: "none" })
        .catch(() => undefined);
    };
    if (document.readyState === "complete") register();
    else {
      window.addEventListener("load", register, { once: true });
      return () => window.removeEventListener("load", register);
    }
  }, []);
  return null;
}
