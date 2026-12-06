import type { Lang } from "@/content/types";
import { ads } from "@/content/tools";
import { pageFaq } from "@/content/faq";
import { meta } from "@/lib/seo";
import ToolPage from "@/components/ToolPage";
import { AdsGenerator } from "@/components/Tools";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return meta(lang, "google-ads-generator", ads.seoTitle[lang], ads.lede[lang]);
}
export default async function Page({ params }: P) {
  const { lang } = await params;
  return (
    <ToolPage lang={lang} eyebrow={ads.eyebrow[lang]} crumb={ads.eyebrow[lang]} title={ads.title[lang]} lede={ads.lede[lang]} faq={pageFaq.ads[lang]}>
      <AdsGenerator lang={lang} />
    </ToolPage>
  );
}
