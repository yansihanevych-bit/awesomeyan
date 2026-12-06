import type { ReactNode } from "react";
import type { Lang } from "@/content/types";
import type { QA } from "@/content/faq";
import { ui } from "@/content/site";
import { PageHero } from "./ui";
import FaqSection from "./FaqSection";

export default function ToolPage({ lang, eyebrow, title, lede, faq, children, crumb }: { lang: Lang; eyebrow: string; title: string[]; lede: string; faq: QA[]; children: ReactNode; crumb: string }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: eyebrow,
    description: lede,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    provider: { "@type": "Organization", name: "makeitpro.io" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <PageHero lang={lang} crumbs={[{ label: ui[lang].nav.tools }, { label: crumb }]} eyebrow={eyebrow} title={title} lede={lede} />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">{children}</div>
      </section>
      <FaqSection lang={lang} items={faq} />
    </>
  );
}
