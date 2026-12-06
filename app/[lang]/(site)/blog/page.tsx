import type { Lang } from "@/content/types";
import { listings } from "@/content/home";
import { posts } from "@/content/blog";
import { ui } from "@/content/site";
import { meta } from "@/lib/seo";
import { PageHero } from "@/components/ui";
import { PostCard } from "@/components/Cards";
import BlogFilter from "@/components/BlogFilter";
import FaqSection from "@/components/FaqSection";
import { pageFaq } from "@/content/faq";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  const l = listings[lang].blog;
  return meta(lang, "blog", l.seoTitle, l.d);
}

export default async function Blog({ params }: P) {
  const { lang } = await params;
  const l = listings[lang].blog;
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHero lang={lang} crumbs={[{ label: ui[lang].nav.blog }]} eyebrow={ui[lang].nav.blog} title={l.title} lede={l.d} />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <BlogFilter lang={lang} allLabel={l.all} categories={[...new Set(sorted.map((p) => p.category[lang]))]}>
            {sorted.map((p, i) => (
              <div key={p.slug} data-cat={p.category[lang]} style={i === 0 ? { gridColumn: "1 / -1" } : undefined}>
                <PostCard lang={lang} p={p} feature={i === 0} />
              </div>
            ))}
          </BlogFilter>
        </div>
      </section>
      <FaqSection lang={lang} items={pageFaq.blog[lang]} />
    </>
  );
}
