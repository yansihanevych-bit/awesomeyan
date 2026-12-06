import Link from "next/link";
import type { Metadata } from "next";
import type { Entry, Lang } from "@/content/types";
import { contacts, shared, ui } from "@/content/site";
import { siblings } from "@/lib/content";
import { href } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { Eyebrow, Lines, PageHero, abbr } from "./ui";
import { Faq } from "./Cards";
import { LeadButton } from "./Lead";
import { Arrow } from "./icons";

export function detailMeta(e: Entry, lang: Lang): Metadata {
  const d = e.data[lang];
  return meta(lang, e.path, d.seoTitle || d.t, d.seoDescription || d.lede);
}

/** Template for every service and industry landing page */
export default function DetailPage({ entry, lang }: { entry: Entry; lang: Lang }) {
  const d = entry.data[lang];
  const u = ui[lang];
  const s = shared[lang];
  const isInd = entry.group === "industry";
  const parent = isInd ? { label: u.nav.industries, path: "industries" } : { label: u.nav.services, path: "services" };
  const crumbs = entry.group === "websites" ? [parent, { label: lang === "uk" ? "Веброзробка" : "Web Development", path: "web-development-services" }, { label: d.t }] : [parent, { label: d.t }];
  const jsonld = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: d.t,
    description: d.lede,
    provider: { "@type": "Organization", name: "yan-si.io", url: "https://yan-si.io" },
    areaServed: "Worldwide",
  };

  return (
    <div data-accent={entry.accent}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonld) }} />
      <PageHero
        lang={lang}
        crumbs={crumbs}
        eyebrow={isInd ? u.groups.industry : u.groups[entry.group as "marketing"]}
        title={d.h1}
        lede={d.lede}
        accent={entry.accent}
        h1Class="h1"
        aside={
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }} data-reveal="">
            <LeadButton mode="touch" service={d.t}>
              {u.getQuote}
            </LeadButton>
            <Link className="btn btn--ghost" href={href(lang, isInd ? "industries" : "services")} data-magnetic="">
              <span className="btn__label">{isInd ? u.allIndustries : u.allServices}</span>
            </Link>
          </div>
        }
      />

      {/* tools marquee-like row */}
      <section className="section--tight" style={{ borderTop: "1px solid var(--line)" }}>
        <div className="wrap" style={{ display: "grid", gridTemplateColumns: "minmax(0,1fr) minmax(0,2fr)", gap: 30, alignItems: "center" }}>
          <span className="mono muted">{u.detail.tools}</span>
          <div className="tools" data-stagger="">
            {d.tools.map((t) => (
              <span className="tool" key={t}>
                <i>{abbr(t)}</i>
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* What you get + included */}
      <section className="section">
        <div className="wrap split">
          <div>
            <Eyebrow>{u.detail.get}</Eyebrow>
            <p className="h3" style={{ fontWeight: 400, textTransform: "none", fontFamily: "var(--font-display)", lineHeight: 1.4 }} data-reveal="">
              {d.get}
            </p>
            <div className="card" style={{ padding: 28, marginTop: 40 }} data-reveal="">
              <span className="mono muted">{u.detail.fit}</span>
              <p className="p" style={{ marginTop: 12 }}>
                {s.fit}
              </p>
            </div>
          </div>
          <div>
            <Eyebrow>{u.detail.inc}</Eyebrow>
            <ul className="incl" data-stagger="">
              {d.inc.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Facts + price */}
      <section className="section">
        <div className="wrap split">
          <div>
            <Eyebrow>{u.detail.facts}</Eyebrow>
            <dl className="facts" data-stagger="" style={{ margin: 0 }}>
              {d.facts.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <div style={{ marginTop: 28 }} data-reveal="">
              <LeadButton mode="call" variant="ghost" service={d.t}>
                {u.detail.talkBudget}
              </LeadButton>
            </div>
          </div>
          <div>
            <Eyebrow>{u.detail.price}</Eyebrow>
            <ul className="incl" data-stagger="">
              {s.price.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Decide + quick start plan */}
      <section className="section">
        <div className="wrap">
          <div className="plan" data-reveal="">
            <Eyebrow>{u.detail.decide}</Eyebrow>
            <div className="split">
              <h2 className="h2" style={{ fontSize: "clamp(26px,3.2vw,50px)" }}>
                {d.chT}
              </h2>
              <div style={{ display: "grid", gap: 24, alignContent: "start" }}>
                <p className="lede">{d.chP}</p>
                <ul className="ticks">
                  {d.chB.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                  <LeadButton mode="touch" service={d.t}>
                    {u.detail.plan}
                  </LeadButton>
                  <a className="btn btn--ghost" href={contacts.telegram.href} target="_blank" rel="noreferrer" data-magnetic="">
                    <span className="btn__label">{u.detail.tg}</span>
                  </a>
                </div>
              </div>
            </div>
            <div className="boxes" style={{ marginTop: "clamp(40px,5vw,70px)" }} data-stagger="">
              {d.chk.map((c, i) => (
                <div className="card spot box" key={i}>
                  <span className="mono">0{i + 1}</span>
                  <h3 className="h4">{u.detail.chk[i]}</h3>
                  <p>{c}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* budgets */}
      {!isInd && (
        <section className="section">
          <div className="wrap">
            <div className="shead">
              <Lines lines={[u.detail.budgets]} className="h2" />
            </div>
            <div className="boxes" data-stagger="">
              {s.budgets.map((b, i) => (
                <div className="card spot box budget" key={b.t} data-accent={["mint", "volt", "violet"][i]}>
                  <span className="mono">{b.t}</span>
                  <b className="grad">{b.v}</b>
                  <p>{b.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* process */}
      <section className="section">
        <div className="wrap">
          <div className="shead">
            <div>
              <Eyebrow>{u.detail.process}</Eyebrow>
              <Lines lines={[s.processTitle]} />
            </div>
          </div>
          <ol className="steps" style={{ listStyle: "none", padding: 0, margin: 0, gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))" }} data-stagger="">
            {s.process.map((p, i) => (
              <li className="card step" key={p.t}>
                <span className="step__n">0{i + 1}</span>
                <span className="step__bar" aria-hidden="true">
                  <i />
                </span>
                <h3 className="h4">{p.t}</h3>
                <p>{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section className="section">
        <div className="wrap split">
          <div>
            <Eyebrow>{u.detail.faq}</Eyebrow>
            <Lines lines={[s.faqTitle]} />
          </div>
          <Faq items={s.faq} />
        </div>
      </section>

      {/* others */}
      <section className="section--tight" style={{ borderTop: "1px solid var(--line)" }}>
        <div className="wrap">
          <div className="mono muted" style={{ marginBottom: 22 }}>
            {isInd ? u.detail.otherInd : u.detail.other}
          </div>
          <div className="others" data-stagger="">
            {siblings(entry).map((o) => (
              <Link key={o.path} href={href(lang, o.path)} className="card spot other" data-accent={o.accent}>
                {o.data[lang].t}
                <Arrow className="" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
