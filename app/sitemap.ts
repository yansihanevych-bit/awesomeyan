import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/site";
import { allEntries } from "@/lib/content";
import { cases } from "@/content/cases";
import { posts } from "@/content/blog";
import { legalPaths } from "@/content/legal";
import { href } from "@/lib/i18n";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "about",
    "services",
    "industries",
    "videoproduction",
    "cases",
    "blog",
    "contact",
    "policies",
    "calculator",
    "utm-generator",
    "google-ads-generator",
    ...Object.values(legalPaths),
    ...allEntries.map((e) => e.path),
    ...cases.map((c) => `cases/${c.slug}`),
    ...posts.map((p) => `blog/${p.slug}`),
  ];
  return paths.map((p) => ({
    url: SITE_URL + href("en", p),
    changeFrequency: "weekly",
    priority: p === "" ? 1 : p.split("/").length === 1 ? 0.8 : 0.6,
    alternates: { languages: { en: SITE_URL + href("en", p), uk: SITE_URL + href("uk", p) } },
  }));
}
