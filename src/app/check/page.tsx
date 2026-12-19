import type { Metadata } from "next";
import { DocIndex } from "@/components/DocIndex";

export const metadata: Metadata = { title: "آماده‌سازی نهایی" };

export default function CheckPage() {
  return (
    <DocIndex
      section="check"
      intro="کتابچهٔ آماده‌سازی نهایی: نمایهٔ چاپی ۴۰۰ استپ با چک‌باکس، بانک ۴۲۰ شکل، راهنمای دفتر غلط و پروتکل هفتهٔ پایانی و روز امتحان."
    />
  );
}
