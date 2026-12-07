"use client";

import { useMemo, type ReactNode } from "react";
import type { Lang } from "@/content/types";
import { NICHES, weekRange, type NicheKey } from "@/content/niche-radar.demo";

export const MINUS = "−";

/* ---------------- formatting by locale ---------------- */
export function useFmt(lang: Lang) {
  return useMemo(() => {
    const loc = lang === "uk" ? "uk-UA" : "en-US";
    const money = new Intl.NumberFormat(loc, { style: "currency", currency: "USD", currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 });
    const compact = new Intl.NumberFormat(loc, { style: "currency", currency: "USD", currencyDisplay: "narrowSymbol", notation: "compact", maximumFractionDigits: 1 });
    const num = new Intl.NumberFormat(loc, { maximumFractionDigits: 0 });
    const compact0 = new Intl.NumberFormat(loc, { style: "currency", currency: "USD", currencyDisplay: "narrowSymbol", notation: "compact", maximumFractionDigits: 0 });
    const compactN = new Intl.NumberFormat(loc, { notation: "compact", maximumFractionDigits: 1 });
    const day = new Intl.DateTimeFormat(loc, { day: "numeric", month: "short", timeZone: "UTC" });
    const pct = (v: number, digits = 0) => {
      const r = Number((v * 100).toFixed(digits));
      const s = Math.abs(r).toFixed(digits) + "%";
      return r > 0 ? "+" + s : r < 0 ? MINUS + s : s;
    };
    const share = (v: number) => v.toFixed(1).replace(".", lang === "uk" ? "," : ".") + "%";
    const week = (w: number) => {
      const [a, b] = weekRange(w);
      return `${day.format(a)} – ${day.format(b)}`;
    };
    const weekShort = (w: number) => day.format(weekRange(w)[0]);
    const money2 = new Intl.NumberFormat(loc, { style: "currency", currency: "USD", currencyDisplay: "narrowSymbol", minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const longDate = new Intl.DateTimeFormat(loc, { day: "numeric", month: "long", year: "numeric" });
    const shortDate = new Intl.DateTimeFormat(loc, { day: "numeric", month: "short", year: "numeric" });
    /** whole dollars without cents, otherwise two decimals */
    const fm = (n: number) => (Math.abs(n - Math.round(n)) < 0.001 ? money.format(Math.round(n)) : money2.format(n));
    const signed = (n: number) => (n > 0 ? "+" : n < 0 ? MINUS : "") + money2.format(Math.abs(n));
    return {
      money: (n: number) => money.format(n),
      money2: (n: number) => money2.format(n),
      fm,
      signed,
      date: (d: Date | string) => longDate.format(new Date(d)),
      dateShort: (d: Date | string) => shortDate.format(new Date(d)),
      compact: (n: number) => (Math.abs(n) >= 100_000 ? compact0.format(n) : compact.format(n)),
      compactNum: (n: number) => compactN.format(n),
      num: (n: number) => num.format(n),
      pct,
      share,
      week,
      weekShort,
    };
  }, [lang]);
}

export const nicheName = (k: NicheKey, lang: Lang) => NICHES.find((n) => n.key === k)!.name[lang];

export type Fmt = ReturnType<typeof useFmt>;

export function Panel({ id, title, sub, children, aside, className = "" }: { id?: string; title: string; sub?: string; children: ReactNode; aside?: ReactNode; className?: string }) {
  return (
    <section id={id ? "nr-" + id : undefined} className={"nr-card nr-panel " + className}>
      <div className="nr-panel__head">
        <div>
          <h2 className="nr-h3">{title}</h2>
          {sub && <p className="nr-muted nr-small">{sub}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

