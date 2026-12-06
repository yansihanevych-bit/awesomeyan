import { notFound } from "next/navigation";
import type { Lang } from "@/content/types";
import { LANGS } from "@/content/types";
import { getEntry, rootDetailPaths } from "@/lib/content";
import DetailPage, { detailMeta } from "@/components/DetailPage";

/** Development + "Websites on" pages keep their original URLs (e.g. /web-development-services/shopify). Anything else → 404. */
type P = { params: Promise<{ lang: Lang; slug: string[] }> };
export function generateStaticParams() {
  return LANGS.flatMap((lang) => rootDetailPaths.map((p) => ({ lang, slug: p.split("/") })));
}
export async function generateMetadata({ params }: P) {
  const { lang, slug } = await params;
  const e = getEntry(slug.join("/"));
  return e ? detailMeta(e, lang) : {};
}
export default async function Page({ params }: P) {
  const { lang, slug } = await params;
  const e = getEntry(slug.join("/"));
  if (!e) notFound();
  return <DetailPage entry={e} lang={lang} />;
}
