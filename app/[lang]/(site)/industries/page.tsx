import Link from "next/link";
import type { Lang } from "@/content/types";
import { listings } from "@/content/home";
import { ui } from "@/content/site";
import { byGroup } from "@/lib/content";
import { href } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { PageHero } from "@/components/ui";
import { IndustriesAccordion } from "@/components/Widgets";
import { Arrow } from "@/components/icons";
import FaqSection from "@/components/FaqSection";
import { pageFaq } from "@/content/faq";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  const l = listings[lang].industries;
  return meta(lang, "industries", l.seoTitle, l.d);
}

export default async function Industries({ params }: P) {
  const { lang } = await params;
  const u = ui[lang];
  const l = listings[lang].industries;
  const items = byGroup("industry");
  return (
    <>
      <PageHero lang={lang} crumbs={[{ label: u.nav.industries }]} eyebrow={u.nav.industries} title={l.title} lede={l.d} />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <IndustriesAccordion lang={lang} items={items} />
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="others" data-stagger="">
            {items.map((e, i) => (
              <Link key={e.path} href={href(lang, e.path)} className="card spot box" data-accent={e.accent} style={{ minHeight: 260 }}>
                <span className="mono">0{i + 1}</span>
                <h2 className="h4" style={{ marginTop: "auto" }}>
                  {e.data[lang].t}
                </h2>
                <p>{e.data[lang].lede}</p>
                <span className="link-u small" style={{ width: "fit-content" }}>
                  {u.learnMore} <Arrow className="" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <FaqSection lang={lang} items={pageFaq.industries[lang]} />
    </>
  );
}
