import type { Metadata } from "next";
import { Settings } from "@/components/Settings";

export const metadata: Metadata = { title: "تنظیمات و پشتیبان‌گیری" };

export default function SettingsPage() {
  return <Settings />;
}
