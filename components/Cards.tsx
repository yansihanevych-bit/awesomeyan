import Link from "next/link";
import type { Lang } from "@/content/types";
import type { CaseItem } from "@/content/cases";
import type { Post } from "@/content/blog";
import { ui } from "@/content/site";
import { fmtDate, href } from "@/lib/i18n";
import { Arrow } from "./icons";

export function CaseCard({ lang, c, wide }: { lang: Lang; c: CaseItem; wide?: boolean }) {
  const m = c.metrics[lang];
  return (
    <Link href={href(lang, `cases/${c.slug}`)} className={"case" + (wide ? " case--wide" : "")} data-accent={c.accent} data-cursor={ui[lang].viewCase}>
      <div className="case__media">
        <div className="case__cover">
          {c.video ? <video src={c.video} muted loop playsInline autoPlay preload="none" /> : c.cover ? <img src={c.cover} alt="" loading="lazy" /> : null}
        </div>
        <span className="case__num mono">CASE /{c.num}</span>
        <div className="case__tags">
          {c.tags[lang].map((t) => (
            <span className="chip" key={t}>
              {t}
            </span>
          ))}
        </div>
        <div className="case__metric">
          <small>{m[0].l}</small>
          {m[0].v}
        </div>
        <span className="case__frame" aria-hidden="true" />
      </div>
      <div className="case__info">
        <h3 className="h4">{c.title[lang]}</h3>
        <span className="case__kpi">
          {m
            .slice(1, 3)
            .map((x) => `${x.v} ${x.l}`)
            .join(" · ")}
        </span>
        <p>{c.body[lang]}</p>
      </div>
    </Link>
  );
}

export function PostCard({ lang, p, feature }: { lang: Lang; p: Post; feature?: boolean }) {
  return (
    <Link href={href(lang, `blog/${p.slug}`)} className={"post" + (feature ? " post--feature" : "")} data-accent={p.accent} data-cursor={ui[lang].readArticle}>
      <div className="post__media">
        <div className="case__cover">{p.cover ? <img src={p.cover} alt="" loading="lazy" /> : null}</div>
        <span className="case__num mono">{p.category[lang]}</span>
        <span className="ttl" aria-hidden="true">
          {p.category[lang]}
        </span>
      </div>
      <div style={{ display: "grid", gap: 14 }}>
        <div className="post__meta">
          <b>{p.category[lang]}</b>
          <span>{fmtDate(p.date, lang)}</span>
          <span>
            {p.minutes} {ui[lang].minRead}
          </span>
        </div>
        <h3>{p.title[lang]}</h3>
        <p>{p.lede[lang]}</p>
        <span className="link-u small" style={{ width: "fit-content" }}>
          {ui[lang].readArticle} <Arrow className="" />
        </span>
      </div>
    </Link>
  );
}

export function Marquee({ items, big = false, speed = 40 }: { items: string[]; big?: boolean; speed?: number }) {
  const track = (hidden: boolean) => (
    <div className="marquee__track" aria-hidden={hidden || undefined}>
      {items.map((t, i) => (
        <span className="marquee__item" key={i}>
          {t}
        </span>
      ))}
    </div>
  );
  return (
    <div className={"marquee" + (big ? " marquee--big" : "")} style={{ ["--dur" as string]: `${speed}s` }}>
      {track(false)}
      {track(true)}
    </div>
  );
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="faq" data-stagger="">
      {items.map((f, i) => (
        <details key={i} name="faq">
          <summary>
            {f.q}
            <i aria-hidden="true" />
          </summary>
          <div>{f.a}</div>
        </details>
      ))}
    </div>
  );
}

/** Markdown-lite renderer for blog posts */
export function Prose({ md }: { md: string }) {
  const blocks = md.trim().split(/\n\s*\n/);
  const out: React.ReactNode[] = [];
  blocks.forEach((b, bi) => {
    const lines = b.split("\n");
    let buf: string[] = [];
    let list: { type: "ul" | "ol"; items: string[] } | null = null;
    const flushP = () => {
      if (buf.length) out.push(<p key={`${bi}-p-${out.length}`}>{buf.join(" ")}</p>);
      buf = [];
    };
    const flushL = () => {
      if (list) {
        const L = list.type;
        out.push(
          <L key={`${bi}-l-${out.length}`}>
            {list.items.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </L>
        );
      }
      list = null;
    };
    for (const l of lines) {
      if (l.startsWith("## ")) {
        flushP();
        flushL();
        const text = l.slice(3);
        out.push(
          <h2 key={`${bi}-h-${out.length}`} id={slugify(text)}>
            {text}
          </h2>
        );
      } else if (l.startsWith("### ")) {
        flushP();
        flushL();
        out.push(<h3 key={`${bi}-h3-${out.length}`}>{l.slice(4)}</h3>);
      } else if (/^- /.test(l)) {
        flushP();
        if (!list || list.type !== "ul") (flushL(), (list = { type: "ul", items: [] }));
        list.items.push(l.slice(2));
      } else if (/^\d+\. /.test(l)) {
        flushP();
        if (!list || list.type !== "ol") (flushL(), (list = { type: "ol", items: [] }));
        list.items.push(l.replace(/^\d+\. /, ""));
      } else {
        flushL();
        buf.push(l);
      }
    }
    flushP();
    flushL();
  });
  return <div className="prose">{out}</div>;
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}

export function headings(md: string) {
  return md
    .split("\n")
    .filter((l) => l.startsWith("## "))
    .map((l) => ({ t: l.slice(3), id: slugify(l.slice(3)) }));
}
