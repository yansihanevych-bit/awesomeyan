import Link from "next/link";
import type { ReactNode } from "react";
import type { Lang } from "@/content/types";
import { href, t } from "@/lib/i18n";

/** Heading split into masked lines (animated by Motion). Second line = bold accent. */
export function Lines({
  lines,
  as: Tag = "h2",
  className = "h2",
  gradLast = false,
}: {
  lines: string[];
  as?: "h1" | "h2" | "h3" | "p" | "div";
  className?: string;
  gradLast?: boolean;
}) {
  return (
    <Tag className={className} data-lines="">
      {lines.map((l, i) => (
        <span className="line" key={i}>
          <span className={gradLast && i === lines.length - 1 ? "grad" : undefined}>{l}</span>
        </span>
      ))}
    </Tag>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="eyebrow" data-reveal="">
      {children}
    </div>
  );
}

export function Crumbs({ lang, items }: { lang: Lang; items: { label: string; path?: string }[] }) {
  const all = [{ label: t(lang).home, path: "" }, ...items];
  return (
    <nav className="crumbs" aria-label="Breadcrumbs" data-reveal="">
      {all.map((c, i) => (
        <span key={i} style={{ display: "contents" }}>
          {i > 0 && <span aria-hidden="true">/</span>}
          {c.path !== undefined && i < all.length - 1 ? <Link href={href(lang, c.path)}>{c.label}</Link> : <span>{c.label}</span>}
        </span>
      ))}
    </nav>
  );
}

export function PageHero({
  lang,
  crumbs,
  eyebrow,
  title,
  lede,
  accent,
  children,
  aside,
  h1Class = "h1 h1--md",
}: {
  lang: Lang;
  crumbs: { label: string; path?: string }[];
  eyebrow?: string;
  title: string[];
  lede?: string;
  accent?: string;
  children?: ReactNode;
  aside?: ReactNode;
  h1Class?: string;
}) {
  return (
    <section className="phero" data-accent={accent}>
      <div className="glow glow--a" aria-hidden="true" data-parallax="-0.15" />
      <div className="wrap">
        <Crumbs lang={lang} items={crumbs} />
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <Lines as="h1" className={h1Class + " phero__title"} lines={title} />
        {(lede || aside) && (
          <div className="phero__foot">
            <div style={{ display: "grid", gap: 28 }}>
              {lede && (
                <p className="lede" data-reveal="" style={{ ["--d" as string]: ".2s" }}>
                  {lede}
                </p>
              )}
              {children}
            </div>
            {aside}
          </div>
        )}
      </div>
    </section>
  );
}

/** Initials badge used for tools / avatars */
export function abbr(s: string) {
  const w = s.replace(/[^A-Za-zА-Яа-яІіЇїЄє0-9 ]/g, " ").trim().split(/\s+/);
  return (w.length > 1 ? w[0][0] + w[1][0] : s.slice(0, 2)).toUpperCase();
}
