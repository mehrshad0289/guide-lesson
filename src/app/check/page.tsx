import type { Metadata } from "next";
import Link from "next/link";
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

      <Card title="بانک شکل‌های متصل به کتاب" headExtra={<Link href="/check/figures/" className="ds-btn ds-btn--primary" style={{ padding: "6px 14px", fontSize: 13 }}>باز کردن بانک شکل‌ها</Link>}>
        <p style={{ margin: "0 0 var(--space-3)", fontSize: 13.5, color: "var(--ink-2)" }}>
          فهرست همهٔ شکل‌ها و جدول‌های ۹ کتاب با شمارهٔ صفحهٔ صریح؛ دکمهٔ «دیدن در کتاب» همان صفحهٔ
          واقعی کتاب را در نمایشگر باز می‌کند — حتی آفلاین. بازکشی از حفظ، بعد چک با شکل اصلی.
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
