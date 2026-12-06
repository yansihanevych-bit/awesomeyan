import type { Lang } from "@/content/types";
import type { QA } from "@/content/faq";
import { Eyebrow, Lines } from "./ui";
import { Faq } from "./Cards";

/** FAQ block + FAQPage JSON-LD (helps search engines and AI assistants quote the answers) */
export default function FaqSection({ lang, items, title }: { lang: Lang; items: QA[]; title?: string }) {
  if (!items.length) return null;
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: lang === "uk" ? "uk-UA" : "en",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <section className="section" aria-labelledby="faq-title">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="wrap split">
        <div>
          <Eyebrow>FAQ</Eyebrow>
          <div id="faq-title">
            <Lines lines={[title || (lang === "uk" ? "Часті запитання" : "Frequently asked questions")]} />
          </div>
        </div>
        <Faq items={items} />
      </div>
    </section>
  );
}
