import Link from "next/link";
import type { Lang } from "@/content/types";
import { home } from "@/content/home";
import { cases } from "@/content/cases";
import { posts } from "@/content/blog";
import { ui } from "@/content/site";
import { byGroup } from "@/lib/content";
import { href } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import HeroCanvas from "@/components/HeroCanvas";
import { Eyebrow, Lines } from "@/components/ui";
import { CaseCard, Faq, Marquee, PostCard } from "@/components/Cards";
import { IndustriesAccordion, Roi } from "@/components/Widgets";
import { LeadButton } from "@/components/Lead";
import LeadForm from "@/components/LeadForm";
import { Arrow } from "@/components/icons";

type P = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  const h = home[lang];
  return { ...meta(lang, "", h.seoTitle, h.seoDescription), title: { absolute: h.seoTitle } };
}

export default async function Home({ params }: P) {
  const { lang } = await params;
  const h = home[lang];
  const u = ui[lang];
  const accents = ["volt", "violet", "mint", "ember"];
  const dirLinks: Record<string, { t: string; p: string }[]> = {
    marketing: byGroup("marketing").map((e) => ({ t: e.data[lang].t, p: e.path })),
    development: byGroup("development").map((e) => ({ t: e.data[lang].t, p: e.path })),
    websites: byGroup("websites").map((e) => ({ t: e.data[lang].t, p: e.path })),
    video: [
      { t: "AI Video Ads", p: "videoproduction" },
      { t: "AI UGC", p: "videoproduction" },
      { t: "AI Motion", p: "videoproduction" },
    ],
  };

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <HeroCanvas />
        <div className="hero__grid" aria-hidden="true" />
        <div className="wrap" style={{ width: "100%" }}>
          <Eyebrow>{h.hero.eyebrow}</Eyebrow>
          <Lines as="h1" className="h1 hero__title" lines={h.hero.title} gradLast />
          <div className="hero__row">
            <div>
              <p className="lede" data-reveal="" style={{ ["--d" as string]: ".25s" }}>
                {h.hero.lede}
              </p>
              <div className="hero__ctas" data-reveal="" style={{ ["--d" as string]: ".35s" }}>
                <LeadButton mode="touch">{h.hero.primary}</LeadButton>
                <Link href={href(lang, "services")} className="btn btn--ghost" data-magnetic="">
                  <span className="btn__label">{h.hero.secondary}</span>
                </Link>
              </div>
            </div>
            <a href="#directions" className="scroll-ind" aria-label={u.scroll}>
              <svg viewBox="0 0 118 118" aria-hidden="true">
                <defs>
                  <path id="circ" d="M59,59 m-48,0 a48,48 0 1,1 96,0 a48,48 0 1,1 -96,0" />
                </defs>
                <text>
                  <textPath href="#circ">{`${u.scroll} · ${u.scroll} · ${u.scroll} · `}</textPath>
                </text>
              </svg>
              <i />
            </a>
          </div>
          <div className="hero__proof" data-reveal="" style={{ ["--d" as string]: ".45s" }}>
            {h.hero.proof.map((p) => (
              <span key={p}>{p}</span>
            ))}
          </div>
        </div>
      </section>

      <Marquee items={h.marquee} />

      {/* DIRECTIONS */}
      <section className="section" id="directions">
        <div className="wrap">
          <div className="shead">
            <div>
              <Eyebrow>{h.directions.eyebrow}</Eyebrow>
              <Lines lines={h.directions.title} />
            </div>
            <div className="shead__aside">
              <p className="lede" data-reveal="">
                {h.directions.lede}
              </p>
              <Link href={href(lang, "services")} className="link-u" data-reveal="">
                {u.allServices} <Arrow className="" />
              </Link>
            </div>
          </div>
          <div className="dirs" data-stagger="">
            {h.directions.items.map((d, i) => (
              <article key={d.key} className="card spot dir" data-accent={accents[i]}>
                <span className="dir__num">0{i + 1}</span>
                <Link href={href(lang, d.href)} className="dir__go" aria-label={d.t}>
                  <Arrow className="" />
                </Link>
                <div className="dir__vis" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </div>
                <h3 className="h3" style={{ fontWeight: 700 }}>
                  {d.t}
                </h3>
                <p>{d.d}</p>
                <div className="dir__links">
                  {dirLinks[d.key].slice(0, 6).map((l) => (
                    <Link key={l.t} href={href(lang, l.p)} className="chip">
                      {l.t}
                    </Link>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* INDUSTRIES */}
      <section className="section">
        <div className="wrap">
          <div className="shead">
            <div>
              <Eyebrow>{h.industries.eyebrow}</Eyebrow>
              <Lines lines={h.industries.title} />
            </div>
            <div className="shead__aside">
              <p className="lede" data-reveal="">
                {h.industries.lede}
              </p>
              <Link href={href(lang, "industries")} className="link-u" data-reveal="">
                {u.allIndustries} <Arrow className="" />
              </Link>
            </div>
          </div>
          <IndustriesAccordion lang={lang} items={byGroup("industry")} />
        </div>
      </section>

      {/* CASES */}
      <section className="section">
        <div className="wrap">
          <div className="shead">
            <div>
              <Eyebrow>{h.cases.eyebrow}</Eyebrow>
              <Lines lines={h.cases.title} />
            </div>
            <div className="shead__aside">
              <p className="lede" data-reveal="">
                {h.cases.lede}
              </p>
              <Link href={href(lang, "cases")} className="btn btn--ghost" data-reveal="" data-magnetic="">
                <span className="btn__label">{u.allCases}</span>
                <Arrow />
              </Link>
            </div>
          </div>
          <div className="cases" data-stagger="">
            {cases.slice(0, 3).map((c, i) => (
              <CaseCard key={c.slug} lang={lang} c={c} wide={i === 0} />
            ))}
          </div>
        </div>
      </section>

      {/* APPROACH / NUMBERS */}
      <section className="section">
        <div className="wrap">
          <div className="shead">
            <div>
              <Eyebrow>{h.numbers.eyebrow}</Eyebrow>
              <Lines lines={h.numbers.title} />
            </div>
            <p className="lede" data-reveal="">
              {h.numbers.lede}
            </p>
          </div>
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
          <ol className="steps" style={{ listStyle: "none", padding: 0, margin: "clamp(70px,8vw,120px) 0 0" }} data-stagger="">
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
              <div className="card spot why__item" key={w.t} data-accent={accents[i % 4]}>
                <span className="mono muted">0{i + 1}</span>
                <h3 className="h4">{w.t}</h3>
                <p>{w.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Marquee items={["Close more deals", "Ignite demand", "Close more deals", "Ignite demand"]} big speed={60} />

      {/* TESTIMONIALS */}
      <section className="section">
        <div className="wrap">
          <div className="shead">
            <div>
              <Eyebrow>{h.testimonials.eyebrow}</Eyebrow>
              <Lines lines={h.testimonials.title} />
            </div>
          </div>
          <div className="quotes" data-stagger="">
            {h.testimonials.items.map((q, i) => (
              <figure className="card spot quote" key={q.a} data-accent={accents[i]} style={{ margin: 0 }}>
                <span className="stars" aria-label="5/5">
                  ★★★★★
                </span>
                <blockquote>“{q.q}”</blockquote>
                <figcaption className="quote__by">
                  <span className="quote__ava">
                    {q.a
                      .split(" ")
                      .map((x) => x[0])
                      .join("")}
                  </span>
                  <span className="mono">{q.a}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ROI */}
      <section className="section" id="roi">
        <div className="wrap">
          <div className="shead">
            <div>
              <Eyebrow>{h.roi.eyebrow}</Eyebrow>
              <Lines lines={[h.roi.title]} className="h2" />
            </div>
            <p className="lede" data-reveal="">
              {h.roi.lede}
            </p>
          </div>
          <Roi lang={lang} />
        </div>
      </section>

      {/* BLOG */}
      <section className="section">
        <div className="wrap">
          <div className="shead">
            <div>
              <Eyebrow>{h.blog.eyebrow}</Eyebrow>
              <Lines lines={h.blog.title} />
            </div>
            <div className="shead__aside">
              <Link href={href(lang, "blog")} className="btn btn--ghost" data-reveal="" data-magnetic="">
                <span className="btn__label">{u.allPosts}</span>
                <Arrow />
              </Link>
            </div>
          </div>
          <div className="posts" data-stagger="">
            {posts.slice(0, 3).map((p) => (
              <PostCard key={p.slug} lang={lang} p={p} />
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section">
        <div className="wrap split">
          <div>
            <Eyebrow>FAQ</Eyebrow>
            <Lines lines={[h.faq.title]} />
          </div>
          <Faq items={h.faq.items} />
        </div>
      </section>

      {/* LEAD */}
      <section className="section" id="contact">
        <div className="wrap lead">
          <div className="lead__aside">
            <Eyebrow>{h.lead.eyebrow}</Eyebrow>
            <Lines lines={h.lead.title} />
            <p className="lede" style={{ marginTop: 26 }} data-reveal="">
              {h.lead.lede}
            </p>
            <div style={{ marginTop: 30 }} data-reveal="">
              <LeadButton mode="call" variant="ghost" arrow={false}>
                {u.bookCall}
              </LeadButton>
            </div>
          </div>
          <div className="card" style={{ padding: "clamp(22px,3vw,44px)" }} data-reveal="">
            <LeadForm lang={lang} mode="touch" idPrefix="home" />
          </div>
        </div>
      </section>
    </>
  );
}
