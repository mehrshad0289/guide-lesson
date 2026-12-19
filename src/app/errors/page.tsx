import type { Metadata } from "next";
import { ErrorLog } from "@/components/ErrorLog";

export const metadata: Metadata = { title: "دفتر غلط" };

export default function ErrorsPage() {
  return <ErrorLog />;
}
