import type { Lang } from "@/content/types";
import { calc } from "@/content/tools";
import { pageFaq } from "@/content/faq";
import { meta } from "@/lib/seo";
import ToolPage from "@/components/ToolPage";
import { CostWizard } from "@/components/Tools";

/** Same URL and flow as the current /calculator (project cost wizard) */
type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return meta(lang, "calculator", calc.seoTitle[lang], calc.seoDescription[lang]);
}
export default async function Page({ params }: P) {
  const { lang } = await params;
  const title = lang === "uk" ? ["Калькулятор", "вартості проєкту"] : ["Project", "cost calculator"];
  return (
    <ToolPage lang={lang} eyebrow={calc.eyebrow[lang]} crumb={calc.eyebrow[lang]} title={title} lede={calc.seoDescription[lang]} faq={pageFaq.calc[lang]}>
      <CostWizard lang={lang} />
    </ToolPage>
  );
}
