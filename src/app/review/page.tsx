import type { Metadata } from "next";
import { DocIndex } from "@/components/DocIndex";

export const metadata: Metadata = { title: "مرور فاصله‌دار" };

export default function ReviewPage() {
  return (
    <DocIndex
      section="review"
      intro="سه دور مرور بعد از روز ۴۰: دور ۱ مسیر فصل‌به‌فصل با صفحه‌های همان کتاب‌ها، دور ۲ روی دفتر غلط، دور ۳ فرمول‌برگ و واژه‌برگ و آیه‌برگ."
    />
  );
}
