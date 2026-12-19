import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getDoc, DOCS } from "@/lib/content";
import { parseMarkdown } from "@/lib/markdown";
import { Markdown } from "@/components/Markdown";

export function generateStaticParams() {
  return DOCS.map((d) => ({ section: d.section, id: d.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string; id: string }>;
}): Promise<Metadata> {
  const { section, id } = await params;
  const doc = getDoc(section, id);
  return { title: doc ? doc.title : "سند" };
}

export default async function DocPage({
  params,
}: {
  params: Promise<{ section: string; id: string }>;
}) {
  const { section, id } = await params;
  const doc = getDoc(section, id);
  if (!doc) notFound();

  let src: string;
  try {
    src = readFileSync(join(process.cwd(), doc.path), "utf8");
  } catch {
    notFound();
  }
  const blocks = parseMarkdown(src);

  return (
    <article className="ds-card">
      <Markdown blocks={blocks} />
    </article>
  );
}
