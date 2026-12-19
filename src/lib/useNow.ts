"use client";

import { useSyncExternalStore } from "react";

/**
 * useNow — ساعت زندهٔ هر ثانیه به‌عنوان «سیستم خارجی» مشترک.
 * الگوی رسمی React برای مقادیر زمانی بدون setState در effect؛
 * در سرور ۰ برمی‌گرداند (هیدریشن امن).
 */
let subscribers = 0;
let intervalId: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<() => void>();

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  subscribers++;
  if (intervalId === null) {
    intervalId = setInterval(() => listeners.forEach((l) => l()), 1000);
  }
  return () => {
    listeners.delete(callback);
    subscribers--;
    if (subscribers === 0 && intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  };
}

const getSnapshot = () => Date.now();
const getServerSnapshot = () => 0;

export function useNow(): number {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
