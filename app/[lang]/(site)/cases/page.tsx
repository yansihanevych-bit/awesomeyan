import type { Lang } from "@/content/types";
import { listings } from "@/content/home";
import { cases } from "@/content/cases";
import { ui } from "@/content/site";
import { meta } from "@/lib/seo";
import { PageHero } from "@/components/ui";
import { CasesGrid } from "@/components/Widgets";
import FaqSection from "@/components/FaqSection";
import { pageFaq } from "@/content/faq";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  const l = listings[lang].cases;
  return meta(lang, "cases", l.seoTitle, l.d);
}

export default async function Cases({ params }: P) {
  const { lang } = await params;
  const l = listings[lang].cases;
  return (
    <>
      <PageHero lang={lang} crumbs={[{ label: ui[lang].nav.portfolio }]} eyebrow={ui[lang].nav.portfolio} title={l.title} lede={l.d} />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <CasesGrid lang={lang} items={cases} />
          <p className="small muted" style={{ marginTop: 40 }} data-reveal="">
            {l.note}
          </p>
        </div>
      </section>
      <FaqSection lang={lang} items={pageFaq.cases[lang]} />
    </>
  );
}
