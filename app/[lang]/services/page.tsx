import Link from "next/link";
import type { Lang } from "@/content/types";
import { listings } from "@/content/home";
import { ui } from "@/content/site";
import { video } from "@/content/video";
import { byGroup } from "@/lib/content";
import { href } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { PageHero } from "@/components/ui";
import { LeadButton } from "@/components/Lead";
import { Arrow } from "@/components/icons";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  const l = listings[lang].services;
  return meta(lang, "services", l.seoTitle, l.d);
}

export default async function Services({ params }: P) {
  const { lang } = await params;
  const u = ui[lang];
  const l = listings[lang].services;
  const groups = [
    { key: "marketing" as const, items: byGroup("marketing") },
    { key: "development" as const, items: byGroup("development") },
    { key: "websites" as const, items: byGroup("websites") },
  ];
  let n = 0;
  return (
    <>
      <PageHero lang={lang} crumbs={[{ label: u.nav.services }]} eyebrow={u.allServices} title={l.title} lede={l.d}>
        <div data-reveal="" style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <LeadButton mode="touch">{u.getInTouch}</LeadButton>
        </div>
      </PageHero>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          {groups.map((g, gi) => (
            <div className="sgroup" key={g.key} id={g.key}>
              <div className="sgroup__head" data-reveal="">
                <h2 className="h2" style={{ fontWeight: 700 }}>
                  {u.groups[g.key]}
                </h2>
                <span className="mono muted">
                  /0{gi + 1} · {g.items.length}
                </span>
              </div>
              <div data-stagger="">
                {g.items.map((e) => {
                  n++;
                  const d = e.data[lang];
                  return (
                    <Link key={e.path} href={href(lang, e.path)} className="srow" data-accent={e.accent}>
                      <span className="mono muted">{String(n).padStart(2, "0")}</span>
                      <span className="h3">{d.t}</span>
                      <p>{d.card || d.lede}</p>
                      <span className="go">
                        <Arrow className="" />
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
          <div className="sgroup">
            <Link href={href(lang, "videoproduction")} className="plan" style={{ display: "grid", gap: 20 }} data-reveal="" data-cursor={u.view}>
              <span className="mono muted">/04 · AI VIDEO</span>
              <span className="h1 h1--md">
                <span className="grad-anim" style={{ fontWeight: 700 }}>
                  AI Video
                </span>
              </span>
              <span className="lede">{video[lang].lede}</span>
              <span className="link-u">
                {u.learnMore} <Arrow className="" />
              </span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
