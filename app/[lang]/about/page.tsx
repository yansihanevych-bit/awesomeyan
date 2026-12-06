import type { Lang } from "@/content/types";
import { about, home } from "@/content/home";
import { contacts, ui } from "@/content/site";
import { meta } from "@/lib/seo";
import { Eyebrow, Lines, PageHero } from "@/components/ui";
import { LeadButton } from "@/components/Lead";
import { Marquee } from "@/components/Cards";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return meta(lang, "about", about[lang].seoTitle, about[lang].seoDescription);
}

export default async function About({ params }: P) {
  const { lang } = await params;
  const a = about[lang];
  const h = home[lang];
  const u = ui[lang];
  const acc = ["volt", "violet", "mint", "ember"];
  return (
    <>
      <PageHero lang={lang} crumbs={[{ label: u.nav.about }]} eyebrow={a.eyebrow} title={a.title} lede={a.lede}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }} data-reveal="">
          <LeadButton mode="call">{u.bookCall}</LeadButton>
          <a className="btn btn--ghost" href={contacts.linkedin.href} target="_blank" rel="noreferrer" data-magnetic="">
            <span className="btn__label">{a.linkedin}</span>
          </a>
        </div>
      </PageHero>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="stats" data-stagger="">
            {h.numbers.stats.map((s) => (
              <div className="stat" key={s.l}>
                <b>
                  <span data-count={s.v}>{s.v}</span>
                  <em>{s.s}</em>
                </b>
                <span>{s.l}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="shead">
            <Lines lines={a.intersection.title} />
          </div>
          <div className="boxes" data-stagger="">
            {a.intersection.items.map((it, i) => (
              <div className="card spot box" key={it.t} data-accent={acc[i]} style={{ minHeight: 300 }}>
                <span className="mono">0{i + 1}</span>
                <h3 className="h3" style={{ fontWeight: 700 }}>
                  {it.t}
                </h3>
                <p>{it.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Marquee items={h.marquee} />

      <section className="section">
        <div className="wrap">
          <div className="shead">
            <div>
              <Eyebrow>{u.detail.process}</Eyebrow>
              <Lines lines={lang === "uk" ? ["Від брифу", "до масштабування"] : ["From brief", "to scale"]} />
            </div>
          </div>
          <ol className="steps" style={{ listStyle: "none", padding: 0, margin: 0 }} data-stagger="">
            {h.numbers.steps.map((s, i) => (
              <li className="card step" key={s.t}>
                <span className="step__n">0{i + 1}</span>
                <span className="step__bar" aria-hidden="true">
                  <i />
                </span>
                <h3 className="h4">{s.t}</h3>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
          <div className="why" style={{ marginTop: 14 }} data-stagger="">
            {h.numbers.why.map((w, i) => (
              <div className="card spot why__item" key={w.t} data-accent={acc[i % 4]}>
                <span className="mono muted">0{i + 1}</span>
                <h3 className="h4">{w.t}</h3>
                <p>{w.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
