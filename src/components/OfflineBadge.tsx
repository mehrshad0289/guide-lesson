"use client";

import { useSyncExternalStore } from "react";

/** وضعیت اتصال مرورگر به‌عنوان سیستم خارجی (الگوی رسمی React) */
function subscribe(callback: () => void): () => void {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

const getSnapshot = () => navigator.onLine;
const getServerSnapshot = () => true;

/**
 * OfflineBadge — وضعیت اتصال در هدر؛ در سرور آنلاین فرض می‌شود
 * (بدون hydration mismatch). در آفلاین، محتوا از precache در دسترس است.
 */
export function OfflineBadge() {
  const online = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (online) return null;
  return (
    <span
      className="ds-badge"
      style={{ background: "var(--accent-soft)", color: "var(--accent)", borderColor: "transparent" }}
    >
      آفلاین — از حافظهٔ دستگاه
    </span>
  );
}
