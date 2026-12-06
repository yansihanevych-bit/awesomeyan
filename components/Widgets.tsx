"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Entry, Lang } from "@/content/types";
import type { CaseCategory, CaseItem } from "@/content/cases";
import { caseCategories } from "@/content/cases";
import { home } from "@/content/home";
import { ui } from "@/content/site";
import { href } from "@/lib/i18n";
import { Arrow, Close, Play, Plus } from "./icons";
import { CaseCard } from "./Cards";
import { LeadButton } from "./Lead";
import type { Reel } from "@/content/video";

/* ---------------- Industries accordion with crossfading visual ---------------- */
export function IndustriesAccordion({ lang, items }: { lang: Lang; items: Entry[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="ind">
      <ul className="ind__list">
        {items.map((e, i) => {
          const d = e.data[lang];
          const on = i === active;
          return (
            <li key={e.path} className={"ind__item" + (on ? " is-active" : "")} onMouseEnter={() => setActive(i)} data-reveal="" style={{ ["--d" as string]: `${i * 0.05}s` }}>
              <button className="ind__btn" aria-expanded={on} onClick={() => setActive(i)} onFocus={() => setActive(i)}>
                <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                <span className="h3">{d.t}</span>
                <Plus />
              </button>
              <div className="ind__body">
                <div>
                  <div className="inner">
                    <p className="p">{d.card || d.lede}</p>
                    <div className="chips">
                      {d.tools.slice(0, 4).map((t) => (
                        <span className="chip" key={t}>
                          {t}
                        </span>
                      ))}
                    </div>
                    <Link href={href(lang, e.path)} className="link-u" style={{ width: "fit-content" }} tabIndex={on ? 0 : -1}>
                      {ui[lang].learnMore} <Arrow className="" />
                    </Link>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="ind__vis" aria-hidden="true">
        {items.map((e, i) => (
          <div key={e.path} className={"ind__scene" + (i === active ? " is-active" : "")} data-accent={e.accent}>
            <div className="lbl mono">
              <span>{e.data[lang].t}</span>
              <span>0{i + 1} / 0{items.length}</span>
            </div>
            <div className="glyph">
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className="big">0{i + 1}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Portfolio grid with category filter ---------------- */
export function CasesGrid({ lang, items }: { lang: Lang; items: CaseItem[] }) {
  const cats = Object.keys(caseCategories[lang]) as CaseCategory[];
  const [cat, setCat] = useState<CaseCategory | "all">("all");
  const list = useMemo(() => (cat === "all" ? items : items.filter((c) => c.categories.includes(cat))), [cat, items]);
  return (
    <>
      <div className="filters" role="toolbar" aria-label="Filter" data-reveal="">
        <button className="filter" aria-pressed={cat === "all"} onClick={() => setCat("all")}>
          {lang === "uk" ? "Усі" : "All"}
          <sup>{items.length}</sup>
        </button>
        {cats.map((c) => {
          const n = items.filter((i) => i.categories.includes(c)).length;
          return (
            <button key={c} className="filter" aria-pressed={cat === c} onClick={() => setCat(c)} disabled={!n} style={!n ? { opacity: 0.4 } : undefined}>
              {caseCategories[lang][c]}
              <sup>{n}</sup>
            </button>
          );
        })}
      </div>
      <div className="cases" key={cat} data-stagger="">
        {list.map((c, i) => (
          <CaseCard key={c.slug} lang={lang} c={c} wide={i === 0 && list.length % 2 === 1} />
        ))}
      </div>
    </>
  );
}

/* ---------------- ROMI calculator ---------------- */
export function Roi({ lang }: { lang: Lang }) {
  const r = home[lang].roi;
  const [budget, setBudget] = useState(3000);
  const [conv, setConv] = useState(50);
  const [aov, setAov] = useState(500);
  const [imp, setImp] = useState(20);
  const cur = conv * aov;
  const add = cur * (imp / 100);
  const proj = cur + add;
  const roas = budget ? proj / budget : 0;
  const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
  const fields: [string, number, (n: number) => void, number, number, number, (n: number) => string][] = [
    [r.f[0], budget, setBudget, 500, 50000, 500, fmt],
    [r.f[1], conv, setConv, 5, 1000, 5, (n) => String(n)],
    [r.f[2], aov, setAov, 10, 5000, 10, fmt],
    [r.f[3], imp, setImp, 5, 100, 5, (n) => n + "%"],
  ];
  return (
    <div className="roi">
      <div className="card roi__in" data-reveal="">
        {fields.map(([label, val, set, min, max, step, f], i) => (
          <div className="roi__field" key={i}>
            <label htmlFor={`roi-${i}`}>
              <span>{label}</span>
              <output htmlFor={`roi-${i}`}>{f(val)}</output>
            </label>
            <input id={`roi-${i}`} type="range" min={min} max={max} step={step} value={val} onChange={(e) => set(+e.target.value)} style={{ ["--fill" as string]: `${((val - min) / (max - min)) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="card roi__out" data-reveal="" style={{ ["--d" as string]: ".1s" }}>
        <div>
          <div className="roi__row">
            <span>{r.r[0]}</span>
            <b>{fmt(cur)}</b>
          </div>
          <div className="roi__row">
            <span>{r.r[1]}</span>
            <b className="grad">+{fmt(add)}</b>
          </div>
          <div className="roi__row roi__row--big">
            <span>{r.r[2]}</span>
            <b>{fmt(proj)}</b>
          </div>
          <div className="roi__row" style={{ borderBottom: 0 }}>
            <span>{r.r[3]}</span>
            <b>{roas.toFixed(1)}×</b>
          </div>
        </div>
        <div style={{ display: "grid", gap: 18, marginTop: 20 }}>
          <p className="small muted" style={{ margin: 0 }}>
            {r.note}
          </p>
          <LeadButton mode="touch" service="ROMI calculator">
            {r.cta}
          </LeadButton>
        </div>
      </div>
    </div>
  );
}

/* ---------------- AI VIDEO reels + fullscreen player ---------------- */
export function Reels({ lang, items, soon }: { lang: Lang; items: Reel[]; soon: string }) {
  const [open, setOpen] = useState<Reel | null>(null);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);
  return (
    <>
      <div className="reels" data-stagger="">
        {items.map((r, i) => (
          <button key={r.t} className="reel" data-accent={r.accent} data-cursor={ui[lang].playReel} onClick={() => setOpen(r)} aria-label={`${ui[lang].playReel}: ${r.t}`}>
            <div className="reel__bg">
              {r.src ? <video src={r.src} poster={r.poster} muted loop playsInline autoPlay preload="none" /> : null}
            </div>
            <span className="reel__play" aria-hidden="true">
              <Play />
            </span>
            <div className="reel__in">
              <span className="mono" style={{ color: "rgba(255,255,255,.75)" }}>
                {String(i + 1).padStart(2, "0")} / PROJECT
              </span>
              <h3 className="h3" style={{ fontWeight: 700 }}>
                {r.t}
              </h3>
              <p>{r.d[lang]}</p>
              {r.soon && (
                <span className="chip chip--solid" style={{ marginTop: 14, width: "fit-content" }}>
                  {soon}
                </span>
              )}
            </div>
          </button>
        ))}
      </div>
      {open && (
        <div className="player" role="dialog" aria-modal="true" aria-label={open.t} onClick={() => setOpen(null)} data-lenis-prevent="">
          <button className="modal__close" style={{ position: "fixed" }} onClick={() => setOpen(null)} aria-label={ui[lang].close} autoFocus>
            <Close />
          </button>
          <div className="player__box" data-accent={open.accent} onClick={(e) => e.stopPropagation()}>
            {open.src ? (
              <video src={open.src} poster={open.poster} controls autoPlay playsInline />
            ) : (
              <div className="reel__bg" style={{ inset: 0 }}>
                <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center", padding: 24 }}>
                  <div>
                    <div className="h2" style={{ fontWeight: 700 }}>
                      {open.t}
                    </div>
                    <p className="lede" style={{ margin: "16px auto 0" }}>
                      {soon}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
