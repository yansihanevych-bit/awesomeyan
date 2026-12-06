import type { Lang } from "@/content/types";
import { legal } from "@/content/legal";
import { meta } from "@/lib/seo";
import LegalPage from "@/components/LegalPage";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return meta(lang, "cookies-policy", legal[lang].cookies.title, legal[lang].cookies.title + " — makeitpro.io");
}
export default async function Page({ params }: P) {
  const { lang } = await params;
  return <LegalPage lang={lang} keys={["cookies"]} title={legal[lang].cookies.title} crumb={legal[lang].cookies.title} />;
}
