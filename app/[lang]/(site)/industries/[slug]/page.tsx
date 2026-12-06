import { notFound } from "next/navigation";
import type { Lang } from "@/content/types";
import { LANGS } from "@/content/types";
import { allEntries, getEntry } from "@/lib/content";
import DetailPage, { detailMeta } from "@/components/DetailPage";

type P = { params: Promise<{ lang: Lang; slug: string }> };
export function generateStaticParams() {
  return LANGS.flatMap((lang) => allEntries.filter((e) => e.path.startsWith("industries/")).map((e) => ({ lang, slug: e.path.split("/")[1] })));
}
export async function generateMetadata({ params }: P) {
  const { lang, slug } = await params;
  const e = getEntry(`industries/${slug}`);
  return e ? detailMeta(e, lang) : {};
}
export default async function Page({ params }: P) {
  const { lang, slug } = await params;
  const e = getEntry(`industries/${slug}`);
  if (!e) notFound();
  return <DetailPage entry={e} lang={lang} />;
}
