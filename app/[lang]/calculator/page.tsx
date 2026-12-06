import type { Lang } from "@/content/types";
import { home } from "@/content/home";
import { meta } from "@/lib/seo";
import { PageHero } from "@/components/ui";
import { Roi } from "@/components/Widgets";

/** Kept for the existing /calculator URL */
type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  return meta(lang, "calculator", lang === "uk" ? "Калькулятор ROMI" : "ROMI Calculator", home[lang].roi.lede);
}
export default async function Page({ params }: P) {
  const { lang } = await params;
  const r = home[lang].roi;
  return (
    <>
      <PageHero lang={lang} crumbs={[{ label: "ROMI" }]} eyebrow={r.eyebrow} title={[r.title]} lede={r.lede} h1Class="h2" />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Roi lang={lang} />
        </div>
      </section>
    </>
  );
}
