import Link from "next/link";
import type { Lang } from "@/content/types";
import { legal, legalPaths, type LegalKey } from "@/content/legal";
import { ui } from "@/content/site";
import { href } from "@/lib/i18n";
import { PageHero } from "./ui";
import FaqSection from "./FaqSection";
import { pageFaq } from "@/content/faq";

export default function LegalPage({ lang, keys, title, crumb }: { lang: Lang; keys: LegalKey[]; title: string; crumb: string }) {
  return (
    <>
      <PageHero lang={lang} crumbs={[{ label: crumb }]} title={[title]} h1Class="h2" />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap article">
          <nav className="toc" aria-label="Legal">
            {(Object.keys(legalPaths) as LegalKey[]).map((k) => (
              <Link key={k} href={href(lang, legalPaths[k])} className={keys.length === 1 && keys[0] === k ? "is-active" : undefined}>
                {ui[lang].legal[k]}
              </Link>
            ))}
          </nav>
          <div className="prose">
            {keys.map((k) => {
              const d = legal[lang][k];
              return (
                <div key={k} id={k} style={{ marginBottom: 60 }}>
                  {keys.length > 1 && <h2>{d.title}</h2>}
                  <p className="muted small">{d.updated}</p>
                  {d.sections.map((s) => (
                    <div key={s.h}>
                      <h3>{s.h}</h3>
                      {s.p.length > 2 ? (
                        <ul>
                          {s.p.map((x) => (
                            <li key={x}>{x}</li>
                          ))}
                        </ul>
                      ) : (
                        s.p.map((x) => <p key={x}>{x}</p>)
                      )}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <FaqSection lang={lang} items={pageFaq.legal[lang]} />
    </>
  );
}
