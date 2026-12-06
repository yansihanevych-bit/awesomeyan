import type { Lang } from "@/content/types";
import { legal } from "@/content/legal";
import { meta } from "@/lib/seo";
import LegalPage from "@/components/LegalPage";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return meta(lang, "terms-and-conditions", legal[lang].terms.title, legal[lang].terms.title + " — makeitpro.io");
}
export default async function Page({ params }: P) {
  const { lang } = await params;
  return <LegalPage lang={lang} keys={["terms"]} title={legal[lang].terms.title} crumb={legal[lang].terms.title} />;
}
