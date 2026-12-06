import type { Metadata } from "next";
import type { Lang } from "@/content/types";
import { SITE_URL } from "@/content/site";
import { href } from "./i18n";

export function meta(lang: Lang, path: string, title: string, description: string): Metadata {
  const url = SITE_URL + href(lang, path);
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        en: SITE_URL + href("en", path),
        uk: SITE_URL + href("uk", path),
        "x-default": SITE_URL + href("en", path),
      },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "makeitpro.io",
      locale: lang === "uk" ? "uk_UA" : "en_US",
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
