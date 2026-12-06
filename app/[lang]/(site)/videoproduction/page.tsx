import type { Lang } from "@/content/types";
import { reels, video } from "@/content/video";
import { ui } from "@/content/site";
import { meta } from "@/lib/seo";
import { Eyebrow, Lines, PageHero } from "@/components/ui";
import { LeadButton } from "@/components/Lead";
import { Marquee } from "@/components/Cards";
import { Reels } from "@/components/Widgets";
import FaqSection from "@/components/FaqSection";
import { pageFaq } from "@/content/faq";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return { ...meta(lang, "videoproduction", video[lang].seoTitle, video[lang].seoDescription), title: { absolute: video[lang].seoTitle + " | makeitpro.io" } };
}

export default async function AIVideo({ params }: P) {
  const { lang } = await params;
  const v = video[lang];
  const u = ui[lang];
  const acc = ["volt", "violet", "mint", "ember"];
  return (
    <>
      <PageHero lang={lang} crumbs={[{ label: "AI Video" }]} eyebrow={v.eyebrow} title={v.title} lede={v.lede} h1Class="h1" accent="violet">
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }} data-reveal="">
          <LeadButton mode="touch" service="AI Video">
            {v.cta}
          </LeadButton>
          <a href="#work" className="btn btn--ghost" data-magnetic="">
            <span className="btn__label">{v.reel}</span>
          </a>
        </div>
      </PageHero>

      <section className="section" id="work" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="shead">
            <div>
              <Eyebrow>{v.work.eyebrow}</Eyebrow>
              <Lines lines={[v.work.title]} />
            </div>
          </div>
          <Reels lang={lang} items={reels} soon={v.soon} />
          <div style={{ height: 60 }} />
        </div>
      </section>

      <Marquee items={v.positioning.chain} big speed={50} />

      <section className="section">
        <div className="wrap split">
          <div>
            <Eyebrow>{v.positioning.eyebrow}</Eyebrow>
            <Lines lines={v.positioning.title} />
          </div>
          <div style={{ display: "grid", gap: 28, alignContent: "end" }}>
            <p className="lede" data-reveal="">
              {v.positioning.lede}
            </p>
            <p className="h3" style={{ textTransform: "none", fontWeight: 400 }} data-reveal="">
              <span className="grad">“{v.positioning.quote}”</span>
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="shead">
            <div>
              <Eyebrow>{v.formats.eyebrow}</Eyebrow>
              <Lines lines={[v.formats.title]} />
            </div>
          </div>
          <div className="formats" data-stagger="">
            {v.formats.items.map((f, i) => (
              <div className="card spot format" key={f.t} data-accent={acc[i % 4]}>
                <span className="mono muted">0{i + 1}</span>
                <h3 className="h4">{f.t}</h3>
                <p>{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="shead">
            <div>
              <Eyebrow>{v.process.eyebrow}</Eyebrow>
              <Lines lines={[v.process.title]} />
            </div>
          </div>
          <ol className="steps" style={{ listStyle: "none", padding: 0, margin: 0, gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))" }} data-stagger="">
            {v.process.items.map((s, i) => (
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
        </div>
      </section>

      <section className="section">
        <div className="wrap split">
          <div>
            <Eyebrow>{v.scaling.eyebrow}</Eyebrow>
            <Lines lines={[v.scaling.title]} />
            <p className="lede" style={{ marginTop: 24 }} data-reveal="">
              {v.scaling.lede}
            </p>
          </div>
          <ol className="incl" data-stagger="">
            {v.scaling.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="shead">
            <div>
              <Eyebrow>{v.human.eyebrow}</Eyebrow>
              <Lines lines={[v.human.title]} />
            </div>
          </div>
          <div className="boxes" data-stagger="">
            <div className="card spot box" data-accent="volt">
              <span className="mono">{v.human.ai.t}</span>
              <div className="chips" style={{ marginTop: "auto" }}>
                {v.human.ai.items.map((x) => (
                  <span className="chip" key={x}>
                    {x}
                  </span>
                ))}
              </div>
            </div>
            <div className="card spot box" data-accent="violet">
              <span className="mono">{v.human.us.t}</span>
              <div className="chips" style={{ marginTop: "auto" }}>
                {v.human.us.items.map((x) => (
                  <span className="chip" key={x}>
                    {x}
                  </span>
                ))}
              </div>
            </div>
            <div className="card box" style={{ background: "var(--g-ignite)", border: 0 }}>
              <span className="mono" style={{ color: "rgba(255,255,255,.8)" }}>
                =
              </span>
              <h3 className="h3" style={{ fontWeight: 700, color: "#fff" }}>
                {v.human.result}
              </h3>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap split">
          <div>
            <Lines lines={[v.loop.title]} />
            <p className="lede" style={{ marginTop: 24 }} data-reveal="">
              {v.loop.note}
            </p>
          </div>
          <div className="chain" data-reveal="" style={{ alignContent: "end", fontFamily: "var(--font-display)", textTransform: "uppercase", fontSize: "clamp(16px,1.6vw,24px)" }}>
            {v.loop.steps.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="shead">
            <div>
              <Eyebrow>{v.why.eyebrow}</Eyebrow>
              <Lines lines={[v.why.title]} />
            </div>
          </div>
          <div className="why" data-stagger="">
            {v.why.items.map((w, i) => (
              <div className="card spot why__item" key={w.t} data-accent={acc[i % 4]}>
                <span className="mono muted">0{i + 1}</span>
                <h3 className="h4">{w.t}</h3>
                <p>{w.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap split">
          <div>
            <Eyebrow>{v.compare.eyebrow}</Eyebrow>
            <Lines lines={[v.compare.title]} />
          </div>
          <table className="cmp" data-reveal="">
            <thead>
              <tr>
                <th>{v.compare.cols[0]}</th>
                <th>{v.compare.cols[1]}</th>
              </tr>
            </thead>
            <tbody>
              {v.compare.rows.map(([a, b]) => (
                <tr key={a}>
                  <td>{a}</td>
                  <td>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section">
        <div className="wrap" style={{ textAlign: "center", display: "grid", justifyItems: "center", gap: 28 }}>
          <Eyebrow>AI VIDEO</Eyebrow>
          <Lines lines={[v.final.title]} className="h1 h1--md" />
          <p className="lede" data-reveal="">
            {v.final.lede}
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }} data-reveal="">
            <LeadButton mode="touch" service="AI Video">
              {v.cta}
            </LeadButton>
            <LeadButton mode="call" variant="ghost" arrow={false} service="AI Video">
              {u.bookCall}
            </LeadButton>
          </div>
        </div>
      </section>
      <FaqSection lang={lang} items={pageFaq.video[lang]} />
    </>
  );
}
