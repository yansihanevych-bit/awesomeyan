import Link from "next/link";
import type { Lang } from "@/content/types";
import { brand, FOUNDER_PHOTO } from "@/content/brand";
import { contacts } from "@/content/site";
import { getEntry } from "@/lib/content";
import { href } from "@/lib/i18n";
import { Eyebrow, Lines } from "./ui";
import { Arrow } from "./icons";

export function Philosophy({ lang }: { lang: Lang }) {
  const p = brand[lang].philosophy;
  return (
    <section className="section" id="philosophy">
      <div className="wrap">
        <div className="shead">
          <div>
            <Eyebrow>{p.eyebrow}</Eyebrow>
            <Lines lines={p.title} />
          </div>
          <p className="lede" data-reveal="">
            {p.lede}
          </p>
        </div>
        <div className="pair" data-stagger="">
          {p.pair.map((x, i) => (
            <div key={x.k} className={"card pair__item" + (i === 1 ? " pair__item--ai" : "")}>
              <span className="mono">{x.k}</span>
              <h3 className="h3">{x.t}</h3>
              <p className="p">{x.d}</p>
            </div>
          ))}
          <span className="pair__x" aria-hidden="true">
            ×
          </span>
        </div>
        <blockquote className="manifest" data-reveal="">
          “{p.quote}”
        </blockquote>
      </div>
    </section>
  );
}

export function Founder({ lang, full = false }: { lang: Lang; full?: boolean }) {
  const f = brand[lang].founder;
  return (
    <section className="section" id="founder">
      <div className="wrap founder">
        <figure className="founder__photo" data-reveal="">
          {FOUNDER_PHOTO ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={FOUNDER_PHOTO} alt={lang === "uk" ? "Ян, засновник MAKEITPRO" : "Yan, founder of MAKEITPRO"} loading="lazy" />
          ) : (
            <div className="founder__ph" role="img" aria-label={f.photoNote}>
              <span className="founder__mono">Y</span>
              <span className="mono">{f.photoNote}</span>
            </div>
          )}
          <figcaption className="mono">Yan · MAKEITPRO</figcaption>
        </figure>
        <div className="founder__body">
          <Eyebrow>{f.eyebrow}</Eyebrow>
          <Lines lines={f.title} className="h1 h1--md" />
          <p className="h4 founder__sub" data-reveal="">
            {f.sub}
          </p>
          <div className="founder__bio" data-reveal="">
            {(full ? f.bio : f.bio.slice(0, 2)).map((b) => (
              <p key={b} className="lede">
                {b}
              </p>
            ))}
          </div>
          {full && (
            <div data-reveal="">
              <span className="mono muted">{f.factsTitle}</span>
              <ul className="ticks" style={{ marginTop: 16 }}>
                {f.facts.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          )}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }} data-reveal="">
            {!full && (
              <Link className="btn btn--primary" href={href(lang, "about")} data-magnetic="">
                <span className="btn__label">{f.more}</span>
                <Arrow />
              </Link>
            )}
            <a className="btn btn--ghost" href={contacts.linkedin.href} target="_blank" rel="noreferrer" data-magnetic="">
              <span className="btn__label">{f.linkedin}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Capabilities({ lang }: { lang: Lang }) {
  const c = brand[lang].capabilities;
  const acc = ["volt", "violet", "mint", "ember", "volt", "violet"];
  return (
    <section className="section" id="capabilities">
      <div className="wrap">
        <div className="shead">
          <div>
            <Eyebrow>{c.eyebrow}</Eyebrow>
            <Lines lines={c.title} />
          </div>
          <div className="shead__aside">
            <p className="lede" data-reveal="">
              {c.lede}
            </p>
            <Link href={href(lang, "services")} className="link-u" data-reveal="">
              {c.explore} <Arrow className="" />
            </Link>
          </div>
        </div>
        <div className="caps" data-stagger="">
          {c.items.map((it, i) => (
            <article key={it.key} className="card spot cap" data-accent={acc[i]}>
              <span className="mono muted">0{i + 1}</span>
              <h3 className="h3">{it.t}</h3>
              <dl className="cap__hx">
                <div>
                  <dt className="mono">{c.human}</dt>
                  <dd>{it.h}</dd>
                </div>
                <div>
                  <dt className="mono cap__ai">{c.ai}</dt>
                  <dd>{it.a}</dd>
                </div>
              </dl>
              <ul className="cap__list">
                {it.list.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              {it.links.length > 0 && (
                <div className="chips">
                  {it.links.map((p) => {
                    const e = getEntry(p);
                    const label = e ? e.data[lang].t : "AI Video";
                    return (
                      <Link key={p} href={href(lang, p)} className="chip">
                        {label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Process({ lang }: { lang: Lang }) {
  const p = brand[lang].process;
  return (
    <section className="section">
      <div className="wrap">
        <div className="shead">
          <div>
            <Eyebrow>{p.eyebrow}</Eyebrow>
            <Lines lines={p.title} className="h2" />
          </div>
        </div>
        <ol className="steps" style={{ listStyle: "none", padding: 0, margin: 0 }} data-stagger="">
          {p.steps.map((s, i) => (
            <li className="card step" key={s.t}>
              <span className="step__n">0{i + 1}</span>
              <span className="step__bar" aria-hidden="true">
                <i />
              </span>
              <h3 className="h3" style={{ fontWeight: 800 }}>
                {s.t}
              </h3>
              <p>{s.d}</p>
              {i > 1 && <span className="chip chip--solid step__ai">{p.ai}</span>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Vision({ lang, withCta }: { lang: Lang; withCta?: React.ReactNode }) {
  const v = brand[lang].vision;
  return (
    <section className="section vision">
      <div className="vision__glow" aria-hidden="true" data-parallax="-0.1" />
      <div className="wrap">
        <Eyebrow>{v.eyebrow}</Eyebrow>
        <Lines lines={v.title} className="h1 h1--md" gradLast />
        <div className="phero__foot">
          <p className="lede" data-reveal="">
            {v.lede}
          </p>
          {withCta}
        </div>
        <p className="manifest" style={{ marginTop: 60 }} data-reveal="">
          {v.line}
        </p>
      </div>
    </section>
  );
}

export function Mission({ lang }: { lang: Lang }) {
  const m = brand[lang].mission;
  return (
    <section className="section">
      <div className="wrap split">
        <div>
          <Eyebrow>{m.eyebrow}</Eyebrow>
          <Lines lines={m.title} />
        </div>
        <div style={{ display: "grid", gap: 26, alignContent: "end" }}>
          <p className="lede" data-reveal="">
            {m.lede}
          </p>
          <div className="chips" data-reveal="">
            {m.points.map((x) => (
              <span className="chip" key={x}>
                {x}
              </span>
            ))}
          </div>
          <p className="h4" style={{ fontWeight: 600 }} data-reveal="">
            <span className="grad">{m.line}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
