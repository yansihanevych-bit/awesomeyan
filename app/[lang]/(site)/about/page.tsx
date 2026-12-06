import type { Lang } from "@/content/types";
import { brand } from "@/content/brand";
import { home } from "@/content/home";
import { ui, SITE_URL } from "@/content/site";
import { pageFaq } from "@/content/faq";
import { meta } from "@/lib/seo";
import { PageHero } from "@/components/ui";
import { LeadButton } from "@/components/Lead";
import { Marquee } from "@/components/Cards";
import FaqSection from "@/components/FaqSection";
import { Capabilities, Founder, Mission, Philosophy, Process, Vision } from "@/components/Brand";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  const a = brand[lang].aboutPage;
  return { ...meta(lang, "about", a.seoTitle, a.seoDescription), title: { absolute: a.seoTitle } };
}

export default async function About({ params }: P) {
  const { lang } = await params;
  const b = brand[lang];
  const u = ui[lang];
  const ld = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: b.aboutPage.seoTitle,
    mainEntity: {
      "@type": "Person",
      name: "Yan",
      image: `${SITE_URL}/media/founder.jpg`,
      jobTitle: lang === "uk" ? "Стратег із digital-маркетингу та зростання" : "Digital marketing and growth strategist",
      worksFor: { "@type": "Organization", name: "MAKEITPRO", slogan: "Made by Pro Humans. Performed by AI." },
      sameAs: ["https://www.linkedin.com/in/yansicmo/"],
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <PageHero lang={lang} crumbs={[{ label: u.nav.about }]} eyebrow={b.aboutPage.eyebrow} title={b.aboutPage.title} lede={b.aboutPage.lede}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }} data-reveal="">
          <LeadButton mode="call">{u.bookCall}</LeadButton>
          <a href="#founder" className="btn btn--ghost" data-magnetic="">
            <span className="btn__label">{b.hero.secondary}</span>
          </a>
        </div>
      </PageHero>
      <Founder lang={lang} full />
      <Philosophy lang={lang} />
      <Mission lang={lang} />
      <Marquee items={home[lang].marquee} />
      <Capabilities lang={lang} />
      <Process lang={lang} />
      <Vision
        lang={lang}
        withCta={
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }} data-reveal="">
            <LeadButton mode="touch">{b.contact.cta}</LeadButton>
          </div>
        }
      />
      <FaqSection lang={lang} items={pageFaq.about[lang]} />
    </>
  );
}
