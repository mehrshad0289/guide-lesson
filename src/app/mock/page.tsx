import type { Metadata } from "next";
import { DocIndex } from "@/components/DocIndex";

export const metadata: Metadata = { title: "شبیه‌ساز کامل نهایی" };

export default function MockPage() {
  return (
    <DocIndex
      section="mock"
      intro="برگهٔ آزمون کامل هر نُه درس بر پایهٔ نوبت دیده‌شدهٔ خرداد ۱۴۰۴: نقشهٔ سؤال‌ها با موضوع و صفحهٔ کتاب، مدت رسمی، و جدول نمرهٔ ستون‌بندی برای تصحیح."
    />
  );
}
