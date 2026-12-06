import Link from "next/link";
import { notFound } from "next/navigation";
import type { Lang } from "@/content/types";
import { LANGS } from "@/content/types";
import { posts } from "@/content/blog";
import { SITE_URL, ui } from "@/content/site";
import { fmtDate, href } from "@/lib/i18n";
import { meta } from "@/lib/seo";
import { Crumbs, Lines } from "@/components/ui";
import { PostCard, Prose, headings } from "@/components/Cards";
import Toc from "@/components/Toc";
import { LeadButton } from "@/components/Lead";
import FaqSection from "@/components/FaqSection";
import { postFaq } from "@/content/faq";

type P = { params: Promise<{ lang: Lang; slug: string }> };
export function generateStaticParams() {
  return LANGS.flatMap((lang) => posts.map((p) => ({ lang, slug: p.slug })));
}
export async function generateMetadata({ params }: P) {
  const { lang, slug } = await params;
  const p = posts.find((x) => x.slug === slug);
  if (!p) return {};
  const m = meta(lang, `blog/${slug}`, p.title[lang], p.lede[lang]);
  return { ...m, openGraph: { ...m.openGraph, type: "article", publishedTime: p.date } };
}

export default async function PostPage({ params }: P) {
  const { lang, slug } = await params;
  const p = posts.find((x) => x.slug === slug);
  if (!p) notFound();
  const u = ui[lang];
  const hs = headings(p.body[lang]);
  const more = posts.filter((x) => x.slug !== slug).slice(0, 2);
  const ld = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: p.title[lang],
    description: p.lede[lang],
    datePublished: p.date,
    inLanguage: lang === "uk" ? "uk-UA" : "en",
    author: { "@type": "Person", name: "MAKEITPRO" },
    mainEntityOfPage: SITE_URL + href(lang, `blog/${slug}`),
  };
  return (
    <div data-accent={p.accent}>
      <div className="progress" aria-hidden="true" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <section className="phero" data-accent={p.accent}>
        <div className="glow glow--a" aria-hidden="true" />
        <div className="wrap" style={{ maxWidth: 1200 }}>
          <Crumbs lang={lang} items={[{ label: u.nav.blog, path: "blog" }, { label: p.category[lang] }]} />
          <div className="post__meta" data-reveal="" style={{ marginBottom: 28 }}>
            <b>{p.category[lang]}</b>
            <span>{fmtDate(p.date, lang)}</span>
            <span>
              {p.minutes} {u.minRead}
            </span>
          </div>
          <Lines as="h1" className="h2" lines={[p.title[lang]]} />
          <p className="lede" style={{ marginTop: 30 }} data-reveal="">
            {p.lede[lang]}
          </p>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap article">
          <Toc items={hs} title={lang === "uk" ? "У цій статті" : "In this article"} />
          <article>
            <Prose md={p.body[lang]} />
            <div className="plan" style={{ marginTop: 60 }}>
              <p className="h3" style={{ textTransform: "none", fontWeight: 500 }}>
                {lang === "uk" ? "Хочете застосувати це до свого бізнесу?" : "Want to apply this to your business?"}
              </p>
              <div style={{ marginTop: 22 }}>
                <LeadButton mode="call">{u.bookCall}</LeadButton>
              </div>
            </div>
          </article>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="sgroup__head" style={{ marginBottom: 30 }}>
            <span className="h3">{lang === "uk" ? "Читайте далі" : "Keep reading"}</span>
            <Link href={href(lang, "blog")} className="link-u">
              {u.allPosts}
            </Link>
          </div>
          <div className="posts" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))" }} data-stagger="">
            {more.map((m) => (
              <PostCard key={m.slug} lang={lang} p={m} />
            ))}
          </div>
        </div>
      </section>
      <FaqSection lang={lang} items={postFaq[slug]?.[lang] || []} />
    </div>
  );
}
