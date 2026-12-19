"use client";

import { useSyncExternalStore } from "react";
import {
  getProgressSnapshot,
  getServerProgressSnapshot,
  subscribeProgress,
  type ProgressState,
} from "@/lib/progress";

/**
 * useProgress — هوک خواندن وضعیت پیشرفت با همگامی امن هیدریشن:
 * در رندر سرور و اولین رندر کلاینت، وضعیت خالی می‌آید و بلافاصله بعد از
 * mount با مقدار واقعی دستگاه به‌روز می‌شود (بدون hydration mismatch).
 */
export function useProgress(): ProgressState {
  return useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getServerProgressSnapshot,
  );
}
