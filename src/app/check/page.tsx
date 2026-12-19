import type { Metadata } from "next";
import { STEPS } from "@/lib/content";
import { Card } from "@/components/ui";
import { DocIndex } from "@/components/DocIndex";
import { StepIndexTable } from "@/components/StepIndexTable";

export const metadata: Metadata = { title: "آماده‌سازی نهایی" };

export default function CheckPage() {
  return (
    <>
      <Card title="نمایهٔ تعاملی ۴۰۰ استپ (همتای master-index-400)">
        <p style={{ margin: "0 0 var(--space-3)", fontSize: 13.5, color: "var(--ink-2)" }}>
          سه ستون چک‌باکس: دور ۱ (یادگیری و مرورهای داخل دوره)، دور ۲/۳ (مرور
          فاصله‌دار و دفتر غلط)، و شبیه‌ساز/نهایی. تیک‌ها روی دستگاه تو ذخیره
          می‌شوند؛ نسخهٔ چاپی همان جدول در سند `master-index-400` است.
        </p>
      </Card>

      <StepIndexTable rows={STEPS} />

      <div style={{ height: "var(--space-5)" }} />
      <Card title="اسناد آماده‌سازی نهایی" flat>
        <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-2)" }}>
          بانک ۴۲۰ شکل، راهنمای دفتر غلط، پروتکل هفتهٔ پایانی و روز امتحان و
          برنامهٔ کتابچه — پایین همین صفحه.
        </p>
      </Card>
      <DocIndex
        section="check"
        intro=""
      />
    </>
  );
}
