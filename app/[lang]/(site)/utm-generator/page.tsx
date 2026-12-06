import type { Lang } from "@/content/types";
import { utm } from "@/content/tools";
import { pageFaq } from "@/content/faq";
import { meta } from "@/lib/seo";
import ToolPage from "@/components/ToolPage";
import { UtmGenerator } from "@/components/Tools";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return meta(lang, "utm-generator", utm.seoTitle[lang], utm.lede[lang]);
}
export default async function Page({ params }: P) {
  const { lang } = await params;
  return (
    <ToolPage lang={lang} eyebrow={utm.eyebrow[lang]} crumb={utm.eyebrow[lang]} title={utm.title[lang]} lede={utm.lede[lang]} faq={pageFaq.utm[lang]}>
      <UtmGenerator lang={lang} />
    </ToolPage>
  );
}
