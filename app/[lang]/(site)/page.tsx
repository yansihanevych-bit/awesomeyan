import Link from "next/link";
import type { Lang } from "@/content/types";
import { home } from "@/content/home";
import { brand } from "@/content/brand";
import { cases } from "@/content/cases";
import { posts } from "@/content/blog";
import { ui } from "@/content/site";
import { byGroup } from "@/lib/content";
import { href } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import HeroCanvas from "@/components/HeroCanvas";
import { Eyebrow, Lines } from "@/components/ui";
import { CaseCard, Marquee, PostCard } from "@/components/Cards";
import { IndustriesAccordion, Roi } from "@/components/Widgets";
import { LeadButton } from "@/components/Lead";
import LeadForm from "@/components/LeadForm";
import { Arrow, Stars } from "@/components/icons";
import FaqSection from "@/components/FaqSection";
import { pageFaq } from "@/content/faq";
import { Capabilities, Founder, Philosophy, Process, Vision } from "@/components/Brand";

type P = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  const h = home[lang];
  return { ...meta(lang, "", h.seoTitle, h.seoDescription), title: { absolute: h.seoTitle } };
}

export default async function Home({ params }: P) {
  const { lang } = await params;
  const h = home[lang];
  const b = brand[lang];
  const u = ui[lang];
  const accents = ["volt", "violet", "mint", "ember"];

  return (
    <>
      {/* 1 — HERO */}
      <section className="hero">
        <HeroCanvas />
        <div className="hero__grid" aria-hidden="true" />
        <div className="wrap" style={{ width: "100%" }}>
          <Eyebrow>{b.hero.eyebrow}</Eyebrow>
          <Lines as="h1" className="h1 hero__title" lines={b.hero.title} gradLast />
          <div className="hero__row">
            <div>
              <p className="lede" data-reveal="" style={{ ["--d" as string]: ".25s" }}>
                {b.hero.lede}
              </p>
              <div className="hero__ctas" data-reveal="" style={{ ["--d" as string]: ".35s" }}>
                <a href="#capabilities" className="btn btn--primary" data-magnetic="">
                  <span className="btn__label">{b.hero.primary}</span>
                  <Arrow />
                </a>
                <a href="#founder" className="btn btn--ghost" data-magnetic="">
                  <span className="btn__label">{b.hero.secondary}</span>
                </a>
              </div>
            </div>
            <a href="#philosophy" className="scroll-ind" aria-label={u.scroll}>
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
        </div>
      </section>

      <Marquee items={h.marquee} />

      {/* 2 — PHILOSOPHY */}
      <Philosophy lang={lang} />

      {/* 3 — FOUNDER */}
      <Founder lang={lang} />

      {/* 4 — CAPABILITIES */}
      <Capabilities lang={lang} />

      {/* entry points into the service catalogue */}
      <section className="section--tight" style={{ borderTop: "1px solid var(--line)" }}>
        <div className="wrap">
          <div className="dirs" data-stagger="">
            {(
              [
                ["marketing", u.groups.marketing, "services", byGroup("marketing")],
                ["development", u.groups.development, "web-development-services", [...byGroup("development"), ...byGroup("websites")]],
                ["industries", u.nav.industries, "industries", byGroup("industry")],
              ] as const
            ).map(([k, t, p, items], i) => (
              <article key={k} className="card spot dir" data-accent={accents[i]} style={{ minHeight: 0 }}>
                <span className="dir__num">0{i + 1}</span>
                <Link href={href(lang, p)} className="dir__go" aria-label={t}>
                  <Arrow className="" />
                </Link>
                <h3 className="h3" style={{ fontWeight: 800, marginTop: 40 }}>
                  {t}
                </h3>
                <div className="dir__links" style={{ marginTop: 18 }}>
                  {items.map((e) => (
                    <Link key={e.path} href={href(lang, e.path)} className="chip">
                      {e.data[lang].t}
                    </Link>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5 — PROCESS */}
      <Process lang={lang} />

      {/* industries */}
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

      {/* 6 — SELECTED WORK */}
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
          <div className="quotes" style={{ marginTop: 14 }} data-stagger="">
            {h.testimonials.items.map((q, i) => (
              <figure className="card spot quote" key={q.a} data-accent={accents[i]} style={{ margin: 0 }}>
                <Stars />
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

      <Marquee items={["Made by Pro Humans", "Performed by AI", "Made by Pro Humans", "Performed by AI"]} big speed={60} />

      {/* 7 — VISION (+ short CTA) */}
      <Vision
        lang={lang}
        withCta={
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }} data-reveal="">
            <LeadButton mode="touch">{u.getInTouch}</LeadButton>
            <LeadButton mode="call" variant="ghost" arrow={false}>
              {u.bookCall}
            </LeadButton>
          </div>
        }
      />

      {/* free tools */}
      <section className="section" id="roi">
        <div className="wrap">
          <div className="shead">
            <div>
              <Eyebrow>{h.tools.eyebrow}</Eyebrow>
              <Lines lines={h.tools.title} />
            </div>
            <p className="lede" data-reveal="">
              {h.tools.lede}
            </p>
          </div>
          <div className="toolcards" data-stagger="">
            {h.tools.items
              .filter((t) => !t.href.startsWith("#"))
              .map((t, i) => (
                <Link key={t.t} href={href(lang, t.href)} className="card spot toolcard" data-accent={accents[i % 4]}>
                  <span className="mono muted">0{i + 1}</span>
                  <h3 className="h4">{t.t}</h3>
                  <p>{t.d}</p>
                  <span className="link-u small" style={{ width: "fit-content" }}>
                    {h.tools.open} <Arrow className="" />
                  </span>
                </Link>
              ))}
            <div className="card toolcard" style={{ justifyContent: "center" }}>
              <span className="mono muted">04</span>
              <h3 className="h4">{h.roi.title}</h3>
              <p>{h.roi.lede}</p>
            </div>
          </div>
          <div style={{ marginTop: 14 }}>
            <Roi lang={lang} />
          </div>
        </div>
      </section>

      {/* blog */}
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

      <FaqSection lang={lang} items={[pageFaq.about[lang][0], ...h.faq.items]} title={h.faq.title} />

      {/* 8 — CONTACT */}
      <section className="section" id="contact">
        <div className="wrap lead">
          <div className="lead__aside">
            <Eyebrow>{b.contact.eyebrow}</Eyebrow>
            <Lines lines={b.contact.title} />
            <p className="lede" style={{ marginTop: 26 }} data-reveal="">
              {b.contact.lede}
            </p>
            <div style={{ marginTop: 30 }} data-reveal="">
              <LeadButton mode="call" variant="ghost" arrow={false}>
                {u.bookCall}
              </LeadButton>
            </div>
          </div>
          <div className="card" style={{ padding: "clamp(22px,3vw,44px)" }} data-reveal="">
            <h3 className="h4" style={{ marginBottom: 22 }}>
              {b.contact.cta}
            </h3>
            <LeadForm lang={lang} mode="touch" idPrefix="home" />
          </div>
        </div>
      </section>
    </>
  );
}
