import "./radar.css";
import type { Metadata } from "next";
import type { Lang } from "@/content/types";
import { SITE_URL } from "@/content/site";
import { href } from "@/lib/i18n";
import NicheRadar from "@/components/radar/NicheRadar";

/**
 * Hidden prototype: reachable only by direct link.
 * Not in navigation, footer, sitemap or robots.txt; noindex via meta and X-Robots-Tag (next.config.ts).
 */
type P = { params: Promise<{ lang: Lang }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  const title = lang === "uk" ? "Радар ніш — прототип" : "Niche Radar — prototype";
  return {
    title: { absolute: title + " | MAKEITPRO" },
    robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
    alternates: {
      canonical: SITE_URL + href(lang, "niche-radar"),
      languages: { en: SITE_URL + href("en", "niche-radar"), uk: SITE_URL + href("uk", "niche-radar") },
    },
  };
}

export default async function Page({ params }: P) {
  const { lang } = await params;
  return <NicheRadar lang={lang} />;
}
