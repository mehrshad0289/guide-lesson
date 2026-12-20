import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { BOOKS, bookName } from "@/lib/content";
import { BookViewer } from "@/components/BookViewer";

export function generateStaticParams() {
  return BOOKS.map((b) => ({ id: b.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  return { title: `نمایشگر کتاب — ${bookName(id)}` };
}

/**
 * /book/[id] — نمایشگر یک کتاب (فاز ۱۳ / واحد 13-1)
 * پارامترهای ورودی از استپ: ?p=صفحهٔ شروع&back=/step/D/N/&title=برچسب برگشت
 * در خروجی استاتیک، query در کلاینت خوانده می‌شود (useSearchParams داخل Suspense).
 */
export default async function BookViewerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const book = BOOKS.find((b) => b.id === id);
  if (!book) notFound();

  return (
    <Suspense fallback={<div className="ds-card">در حال بارگیری نمایشگر…</div>}>
      <BookViewer
        bookId={book.id}
        bookName={book.name}
        bookCode={book.code}
      />
    </Suspense>
  );
}
