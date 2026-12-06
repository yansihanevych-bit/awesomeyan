import type { Lang } from "@/content/types";
import { LANGS } from "@/content/types";
import { ui } from "@/content/site";

export function isLang(x: string): x is Lang {
  return (LANGS as string[]).includes(x);
}

/** Public URL for a path in a language. EN lives at the root, UA under /uk — same as the current site. */
export function href(lang: Lang, path = ""): string {
  const clean = path.replace(/^\/+/, "").replace(/\/+$/, "");
  if (lang === "en") return "/" + clean;
  return "/uk" + (clean ? "/" + clean : "");
}

/** Path without language prefix from a public pathname */
export function stripLang(pathname: string): string {
  // note: usePathname() may return the internal "/en/..." path that EN URLs are rewritten to
  const p = pathname.split(/[?#]/)[0];
  const m = p.match(/^\/(uk|en)(\/|$)(.*)$/);
  return (m ? m[3] : p.replace(/^\/+/, "")).replace(/\/+$/, "");
}

export function t(lang: Lang) {
  return ui[lang];
}

export function fmtDate(iso: string, lang: Lang) {
  return new Date(iso + "T12:00:00Z").toLocaleDateString(lang === "uk" ? "uk-UA" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
