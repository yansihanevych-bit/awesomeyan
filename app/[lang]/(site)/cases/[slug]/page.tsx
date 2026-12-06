import Link from "next/link";
import { notFound } from "next/navigation";
import type { Lang } from "@/content/types";
import { LANGS } from "@/content/types";
import { caseCategories, cases } from "@/content/cases";
import { ui } from "@/content/site";
import { href } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { Eyebrow, PageHero } from "@/components/ui";
import { CaseCard } from "@/components/Cards";
import { LeadButton } from "@/components/Lead";
import { Arrow } from "@/components/icons";
import FaqSection from "@/components/FaqSection";
import { caseFaq } from "@/content/faq";

type P = { params: Promise<{ lang: Lang; slug: string }> };
export function generateStaticParams() {
  return LANGS.flatMap((lang) => cases.map((c) => ({ lang, slug: c.slug })));
}
export async function generateMetadata({ params }: P) {
  const { lang, slug } = await params;
  const c = cases.find((x) => x.slug === slug);
  return c ? meta(lang, `cases/${slug}`, c.title[lang], c.body[lang]) : {};
}

export default async function CasePage({ params }: P) {
  const { lang, slug } = await params;
  const c = cases.find((x) => x.slug === slug);
  if (!c) notFound();
  const u = ui[lang];
  const more = cases.filter((x) => x.slug !== slug);
  return (
    <div data-accent={c.accent}>
      <PageHero lang={lang} crumbs={[{ label: u.nav.portfolio, path: "cases" }, { label: c.title[lang] }]} eyebrow={`CASE /${c.num}`} title={[c.short[lang]]} lede={c.body[lang]} accent={c.accent}>
        <div className="chips" data-reveal="">
          {c.tags[lang].map((t) => (
            <span className="chip" key={t}>
              {t}
            </span>
          ))}
          {c.categories.map((k) => (
            <span className="chip chip--solid" key={k}>
              {caseCategories[lang][k]}
            </span>
          ))}
        </div>
      </PageHero>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="case case--wide" style={{ pointerEvents: "none" }} data-reveal="">
            <div className="case__media">
              <div className="case__cover">{c.video ? <video src={c.video} muted loop playsInline autoPlay /> : c.cover ? <img src={c.cover} alt={c.title[lang]} /> : null}</div>
              <div className="case__metric">
                <small>{c.metrics[lang][0].l}</small>
                {c.metrics[lang][0].v}
              </div>
            </div>
          </div>
          <div className="stats" style={{ marginTop: 50 }} data-stagger="">
            {c.metrics[lang].map((m) => (
              <div className="stat" key={m.l}>
                <b style={{ fontSize: "clamp(34px,4vw,64px)" }}>{m.v}</b>
                <span>{m.l}</span>
              </div>
            ))}
          </div>
          <div className="split" style={{ marginTop: "clamp(60px,7vw,110px)" }}>
            <div>
              <Eyebrow>{lang === "uk" ? "Проєкт" : "Project"}</Eyebrow>
              <p className="h3" style={{ textTransform: "none", fontWeight: 400, lineHeight: 1.4 }} data-reveal="">
                {c.title[lang]}
              </p>
            </div>
            <div style={{ display: "grid", gap: 24, alignContent: "start" }}>
              <p className="lede" data-reveal="">
                {c.body[lang]}
              </p>
              {c.site && (
                <p className="mono muted" data-reveal="">
                  {c.site.href ? (
                    <a className="link-u" href={c.site.href} target="_blank" rel="noreferrer">
                      {c.site.label} <Arrow className="" />
                    </a>
                  ) : (
                    c.site.label
                  )}
                </p>
              )}
              <div data-reveal="">
                <LeadButton mode="touch" service={`Case: ${c.title.en}`}>
                  {lang === "uk" ? "Хочу такий самий результат" : "I want results like this"}
                </LeadButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="sgroup__head" style={{ marginBottom: 30 }}>
            <span className="h3">{lang === "uk" ? "Інші кейси" : "More cases"}</span>
            <Link href={href(lang, "cases")} className="link-u">
              {u.allCases}
            </Link>
          </div>
          <div className="cases" data-stagger="">
            {more.map((m) => (
              <CaseCard key={m.slug} lang={lang} c={m} />
            ))}
          </div>
        </div>
      </section>
      <FaqSection lang={lang} items={caseFaq(c.title[lang], c.metrics[lang], c.body[lang], lang)} />
    </div>
  );
}
