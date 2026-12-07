"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Lang } from "@/content/types";
import { NICHES, PLATFORM_NAME, PRODUCTS, productsOf, type CheckRun, type Client, type NicheKey, type Platform } from "@/content/niche-radar.demo";
import {
  CHECK_PRICE,
  LEVERS,
  MIN_BUY_RATE,
  defaultsFor,
  runPanel,
  sensitivity,
  specFrom,
  unitEconomics,
  vanWestendorp,
  verdict,
  type Behaviour,
  type CheckInput,
  type Lever,
  type PanelResult,
  type PricePoints,
  type Reason,
} from "@/content/niche-radar.check";
import { chk } from "@/content/niche-radar.check.i18n";
import { useWidth } from "./charts";
import { MINUS, Panel, nicheName, useFmt, type Fmt } from "./ui";

type Dict = (typeof chk)["en"];

const sameMonth = (iso: string, d = new Date()) => {
  const x = new Date(iso);
  return x.getFullYear() === d.getFullYear() && x.getMonth() === d.getMonth();
};
export const freeCheckAvailable = (c: Client) => !c.checks.some((r) => sameMonth(r.date) && r.paid === 0);

const seedOf = (i: CheckInput) => `${i.name.trim().toLowerCase()}|${i.market}|${i.price}`;

function inputFor(productId: string | null, lang: Lang, platform: Platform): CheckInput {
  const p = PRODUCTS.find((x) => x.id === productId);
  if (p) return { productId: p.id, name: p.name[lang], niche: p.niche, ...defaultsFor(p.price, p.price, p.platform) };
  return { productId: null, name: "", niche: null, ...defaultsFor(29, 29, platform) };
}

/* ======================= main view ======================= */
export function ProductCheck({
  lang,
  client,
  platform,
  initialProduct,
  onPay,
  onTopUp,
  onSave,
}: {
  lang: Lang;
  client: Client;
  platform: Platform;
  initialProduct: string | null;
  /** charge the check from the balance; returns the missing amount (0 = paid) */
  onPay: (amount: number, name: string) => number;
  onTopUp: (need: number) => void;
  onSave: (run: CheckRun) => void;
}) {
  const t = chk[lang];
  const f = useFmt(lang);
  const mine = client.access[platform];
  const products = productsOf(platform).filter((p) => mine.includes(p.niche));
  const [src, setSrc] = useState<"radar" | "own">(initialProduct || mine.length ? "radar" : "own");
  const [input, setInput] = useState<CheckInput>(() => inputFor(initialProduct ?? products[0]?.id ?? null, lang, platform));
  const [err, setErr] = useState("");
  const [running, setRunning] = useState(-1);
  const [run, setRun] = useState<CheckRun | null>(null);
  const resRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialProduct) {
      setSrc("radar");
      setInput(inputFor(initialProduct, lang, platform));
      setRun(null);
    }
  }, [initialProduct, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  // switching the platform in the header starts a new check for that platform
  const first = useRef(true);
  useEffect(() => {
    if (first.current) return void (first.current = false);
    setSrc(products.length ? "radar" : "own");
    setInput(inputFor(products[0]?.id ?? null, lang, platform));
    setRun(null);
  }, [platform]); // eslint-disable-line react-hooks/exhaustive-deps

  const amazon = input.platform === "amazon";
  const free = freeCheckAvailable(client);
  const cost = free ? 0 : CHECK_PRICE;
  const short = Math.max(0, cost - client.balance);

  const set = (k: keyof CheckInput, v: string) => {
    const n = Number(v.replace(",", "."));
    setInput((i) => ({ ...i, [k]: Number.isFinite(n) ? n : 0 }));
  };
  const pick = (id: string) => setInput(inputFor(id || null, lang, platform));

  const start = () => {
    if (!input.name.trim() || !(input.price > 0)) return setErr(t.invalid);
    setErr("");
    if (short > 0) return onTopUp(short);
    const missing = onPay(cost, input.name.trim());
    if (missing > 0) return onTopUp(missing);
    const r: CheckRun = { id: "chk" + Date.now(), date: new Date().toISOString(), input: { ...input, name: input.name.trim(), market: input.market || input.price }, levers: [], paid: cost };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      onSave(r);
      setRun(r);
      return;
    }
    setRunning(0);
    t.running.forEach((_, i) => window.setTimeout(() => setRunning(i), i * 420));
    window.setTimeout(() => {
      setRunning(-1);
      onSave(r);
      setRun(r);
    }, t.running.length * 420 + 150);
  };

  useEffect(() => {
    if (run) resRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }, [run?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const num = (k: keyof CheckInput, label: string, opts: { step?: string; hint?: string; prefix?: string } = {}) => (
    <label className="nr-field">
      <span>{label}</span>
      <span className="nr-inputwrap">
        {opts.prefix && <i aria-hidden="true">{opts.prefix}</i>}
        <input inputMode="decimal" value={String(input[k] ?? "")} onChange={(e) => set(k, e.target.value)} />
      </span>
      {opts.hint && <small className="nr-muted">{opts.hint}</small>}
    </label>
  );

  return (
    <div className="nr-stack">
      <section className="nr-card nr-panel nr-checkhead">
        <span className="nr-label">{t.nav}</span>
        <h1 className="nr-headline">{t.title}</h1>
        <p className="nr-muted">{t.lead}</p>
        <p className="nr-small nr-muted">{t.method}</p>
      </section>

      <div className="nr-checkgrid">
        <section className="nr-card nr-panel">
          <h2 className="nr-h3">{t.step1}</h2>
          <div className="nr-filters" role="group" aria-label={t.from}>
            <button className="nr-filter" aria-pressed={src === "radar"} onClick={() => (setSrc("radar"), pick(products[0]?.id ?? ""))} disabled={!products.length}>
              {t.fromRadar}
            </button>
            <button className="nr-filter" aria-pressed={src === "own"} onClick={() => (setSrc("own"), setInput(inputFor(null, lang, platform)))}>
              {t.own}
            </button>
          </div>
          <div className="nr-formgrid">
            {src === "radar" ? (
              <label className="nr-field nr-span2">
                <span>{t.from}</span>
                <select value={input.productId ?? ""} onChange={(e) => pick(e.target.value)}>
                  <option value="">{t.pickPh}</option>
                  {mine.map((k) => (
                    <optgroup key={k} label={nicheName(k, lang)}>
                      {products
                        .filter((p) => p.niche === k)
                        .map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name[lang]} · {f.money(p.price)}
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </select>
              </label>
            ) : (
              <>
                <label className="nr-field">
                  <span>{t.name}</span>
                  <input value={input.name} placeholder={t.namePh} onChange={(e) => setInput({ ...input, name: e.target.value })} />
                </label>
                <label className="nr-field">
                  <span>{t.niche}</span>
                  <select value={input.niche ?? ""} onChange={(e) => setInput({ ...input, niche: (e.target.value || null) as NicheKey | null })}>
                    <option value="">{t.nicheNone}</option>
                    {NICHES.map((n) => (
                      <option key={n.key} value={n.key}>
                        {n.name[lang]}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            )}
            {num("market", t.market, { prefix: "$", hint: t.marketHint })}
            {num("price", t.fields.price, { prefix: "$" })}
          </div>

          <h2 className="nr-h3 nr-mt">
            {t.step2} · {PLATFORM_NAME[input.platform ?? "shopify"]}
          </h2>
          <p className="nr-muted nr-small">{t.step2sub}</p>
          <div className="nr-formgrid nr-formgrid--3">
            {num("cogs", t.fields.cogs, { prefix: "$" })}
            {num("shipping", amazon ? t.fieldsAmazon.shipping : t.fields.shipping, { prefix: "$" })}
            {num("adPerSale", t.fields.adPerSale, { prefix: "$" })}
            {num("feePct", amazon ? t.fieldsAmazon.feePct : t.fields.feePct)}
            {num("returnsPct", t.fields.returnsPct)}
            {num("fixed", amazon ? t.fieldsAmazon.fixed : t.fields.fixed, { prefix: "$", hint: amazon ? undefined : t.fields.fixedHint })}
            {num("stock", t.fields.stock)}
            {num("content", t.fields.content, { prefix: "$" })}
            {num("planPerDay", t.fields.planPerDay, { hint: t.fields.planHint })}
          </div>

          {err && (
            <p className="nr-error" role="alert">
              {err}
            </p>
          )}
          <div className="nr-row nr-wrap nr-mt">
            <button className="nr-btn" onClick={start} disabled={running >= 0}>
              {running >= 0 ? t.running[running] : short > 0 ? t.topUp : free ? t.runFree : t.run(f.money2(CHECK_PRICE))}
            </button>
            {short > 0 && <span className="nr-down nr-small">{t.short(f.money2(short))}</span>}
          </div>
          <p className="nr-muted nr-small">{t.freeLeft}</p>
          {running >= 0 && (
            <div className="nr-progress" role="status" aria-live="polite">
              <i style={{ width: `${((running + 1) / t.running.length) * 100}%` }} />
            </div>
          )}
        </section>

        <aside className="nr-card nr-panel">
          <h2 className="nr-h3">{t.history}</h2>
          {client.checks.length === 0 ? (
            <p className="nr-muted">{t.historyEmpty}</p>
          ) : (
            <ul className="nr-checklist">
              {client.checks.map((c) => {
                const e = unitEconomics(specFrom(c.input, c.levers));
                const p = runPanel({ seed: seedOf(c.input), market: c.input.market, price: c.input.price, lang, levers: c.levers });
                const v = verdict(e, p).v;
                return (
                  <li key={c.id} className={run?.id === c.id ? "is-on" : ""}>
                    <button onClick={() => setRun(c)}>
                      <b>{c.input.name}</b>
                      <span className="nr-small nr-muted">
                        {PLATFORM_NAME[c.input.platform ?? "shopify"]} · {f.dateShort(c.date)} · {f.fm(c.input.price)} · {p.buys}/100
                      </span>
                      <span className={"nr-badge nr-badge--" + (v === "profitable" ? "low" : v === "notYet" ? "high" : "mid")}>{t.verdict[v]}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>
      </div>

      <div ref={resRef} className="nr-scrollanchor">
        {run && <Results key={run.id} lang={lang} t={t} f={f} run={run} onLevers={(levers) => (setRun({ ...run, levers }), onSave({ ...run, levers }))} />}
      </div>
    </div>
  );
}

/* ======================= results ======================= */
function Results({ lang, t, f, run, onLevers }: { lang: Lang; t: Dict; f: Fmt; run: CheckRun; onLevers: (l: Lever[]) => void }) {
  const i = run.input;
  const seed = seedOf(i);
  const base = useMemo(() => runPanel({ seed, market: i.market, price: i.price, lang }), [seed, i.market, i.price, lang]);
  const panel = useMemo(() => (run.levers.length ? runPanel({ seed, market: i.market, price: i.price, lang, levers: run.levers }) : base), [seed, i.market, i.price, lang, run.levers, base]);
  const spec = useMemo(() => specFrom(i, run.levers), [i, run.levers]);
  const e = useMemo(() => unitEconomics(spec), [spec]);
  const sens = useMemo(() => sensitivity(spec), [spec]);
  const vw = useMemo(() => vanWestendorp(base.buyers.map((b) => b.prices)), [base]);
  const { v, checks } = verdict(e, panel);
  const be = (x: number) => (Number.isFinite(x) ? f.num(Math.ceil(x)) : t.never);
  const signedMoney = (x: number) => (x < 0 ? MINUS : "") + f.money(Math.abs(x));
  const [draft, setDraft] = useState<Lever[]>(run.levers);

  return (
    <div className="nr-stack">
      <section className={"nr-card nr-panel nr-verdict nr-verdict--" + v}>
        <div className="nr-verdict__head">
          <span className="nr-label">
            {t.results} · {i.name} · {f.fm(spec.price)}
          </span>
          <b className="nr-verdict__v">{t.verdict[v]}</b>
          <p className="nr-muted">{t.verdictSub[v]}</p>
        </div>
        <ul className="nr-checks">
          {checks.map((c) => (
            <li key={c.key} className={c.ok ? "is-ok" : "is-bad"}>
              <span aria-hidden="true">{c.ok ? "✓" : "✕"}</span>
              {c.key === "unit"
                ? t.checks.unit(c.ok, f.money2(Math.abs(e.contribution)), Math.round(e.contributionPct * 100) + "%")
                : c.key === "year"
                  ? t.checks.year(c.ok, f.money(Math.abs(e.year1Profit)))
                  : t.checks.panel(panel.buys, Math.round(MIN_BUY_RATE * 100) + "%")}
            </li>
          ))}
        </ul>
      </section>

      <div className="nr-kpis nr-kpis--6">
        <Stat label={t.kpi.buyers} value={`${panel.buys}/100`} />
        <Stat label={t.kpi.contribution} value={f.money2(e.contribution)} sub={Math.round(e.contributionPct * 100) + "%"} bad={e.contribution <= 0} />
        <Stat label={t.kpi.breakeven} value={Number.isFinite(e.breakevenPerDay) ? t.perDay(be(e.breakevenPerDay)) : t.never} bad={!Number.isFinite(e.breakevenPerDay)} />
        <Stat label={t.kpi.year} value={signedMoney(e.year1Profit)} bad={e.year1Profit <= 0} />
        <Stat label={t.kpi.payback} value={e.paybackMonth ? t.month(e.paybackMonth) : t.notInYear} bad={!e.paybackMonth} />
        <Stat label={t.kpi.cash} value={f.money(e.cashNeeded)} />
      </div>

      <PanelView t={t} f={f} panel={panel} price={spec.price} />

      <div className="nr-grid2">
        <Panel id="price" title={t.price.title} sub={t.price.sub}>
          {vw ? <PriceView t={t} f={f} vw={vw} price={spec.price} /> : null}
        </Panel>
        <Panel id="offer" title={t.offer.title} sub={t.offer.sub}>
          <div className="nr-form">
            {LEVERS.map((l) => (
              <label key={l.key} className="nr-check">
                <input type="checkbox" checked={draft.includes(l.key)} onChange={(ev) => setDraft(ev.target.checked ? [...draft, l.key] : draft.filter((x) => x !== l.key))} />
                <span>
                  {t.offer.levers[l.key][0]}
                  <small className="nr-muted nr-block">{t.offer.levers[l.key][1]}</small>
                </span>
              </label>
            ))}
          </div>
          <div className="nr-row nr-wrap nr-mt">
            <button className="nr-btn" onClick={() => onLevers(draft)} disabled={draft.slice().sort().join() === run.levers.slice().sort().join()}>
              {t.offer.retest}
            </button>
            <span className="nr-small nr-muted">{t.offer.free}</span>
          </div>
          {run.levers.length > 0 && (
            <div className="nr-compare">
              <div>
                <span className="nr-label">{t.offer.before}</span>
                <b className="nr-num">{base.buys}/100</b>
              </div>
              <span aria-hidden="true">→</span>
              <div>
                <span className="nr-label">{t.offer.after}</span>
                <b className="nr-num nr-up">{panel.buys}/100</b>
              </div>
              <p className="nr-small nr-muted">{t.offer.flipped(panel.flipped)}</p>
            </div>
          )}
        </Panel>
      </div>

      <Panel id="econ" title={t.econ.title} sub={t.econ.sub}>
        <div className="nr-grid2 nr-grid2--flat">
          <div>
            <h3 className="nr-h4">{t.econ.perSale}</h3>
            <dl className="nr-bill">
              <div>
                <dt>{t.econ.lines.price}</dt>
                <dd className="nr-num">{f.money2(spec.price)}</dd>
              </div>
              {spec.variable.map((x) => (
                <div key={x.key}>
                  <dt>{(i.platform === "amazon" && t.linesAmazon[x.key]) || t.econ.lines[x.key]}</dt>
                  <dd className="nr-num nr-muted">
                    {MINUS}
                    {f.money2(x.cost)}
                  </dd>
                </div>
              ))}
              <div className="nr-bill__total">
                <dt>{t.econ.lines.contribution}</dt>
                <dd className={"nr-num " + (e.contribution > 0 ? "nr-up" : "nr-down")}>
                  <b>{f.money2(e.contribution)}</b> ({Math.round(e.contributionPct * 100)}%)
                </dd>
              </div>
            </dl>
            <p className="nr-small nr-muted">{t.econ.margin(Math.round(e.marginAtPlan * 100) + "%", f.num(e.planPerDay))}</p>
            <p className="nr-small nr-muted">{t.econ.startup(f.money(e.startup))}</p>
            <p className="nr-small nr-muted">{t.platformNote(PLATFORM_NAME[i.platform ?? "shopify"])}</p>
          </div>
          <div>
            <h3 className="nr-h4">{t.econ.year}</h3>
            <p className="nr-small nr-muted">{t.econ.yearSub}</p>
            <YearChart e={e} f={f} t={t} />
          </div>
        </div>
        <h3 className="nr-h4 nr-mt">{t.econ.whatIf}</h3>
        <div className="nr-tablewrap">
          <table className="nr-table nr-table--plain">
            <thead>
              <tr>
                <th scope="col">{t.econ.cols.scenario}</th>
                <th scope="col" className="nr-right">
                  {t.econ.cols.margin}
                </th>
                <th scope="col" className="nr-right">
                  {t.econ.cols.breakeven}
                </th>
                <th scope="col" className="nr-right">
                  {t.econ.cols.year}
                </th>
              </tr>
            </thead>
            <tbody>
              {sens.map((s) => (
                <tr key={s.key}>
                  <th scope="row">{t.econ.scen[s.key]}</th>
                  <td className="nr-num nr-right">{Math.round(s.e.marginAtPlan * 100)}%</td>
                  <td className="nr-num nr-right">{be(s.e.breakevenPerDay)}</td>
                  <td className={"nr-num nr-right " + (s.e.year1Profit > 0 ? "" : "nr-down")}>{signedMoney(s.e.year1Profit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {e.flags.length ? (
          <ul className="nr-flags">
            {e.flags.map((x) => (
              <li key={x}>{t.econ.flags[x]}</li>
            ))}
          </ul>
        ) : (
          <p className="nr-note nr-mt">{t.econ.noFlags}</p>
        )}
      </Panel>

      <section className="nr-card nr-panel nr-nextstep">
        <h2 className="nr-h3">{t.next.title}</h2>
        <p>{t.next.text}</p>
        <p className="nr-small nr-muted">{t.disclaimer}</p>
      </section>
    </div>
  );
}

function Stat({ label, value, sub, bad }: { label: string; value: string; sub?: string; bad?: boolean }) {
  return (
    <div className="nr-card nr-kpi">
      <span className="nr-label">{label}</span>
      <b className={"nr-kpi__v nr-kpi__v--sm " + (bad ? "nr-down" : "")}>{value}</b>
      {sub && <span className="nr-small nr-muted">{sub}</span>}
    </div>
  );
}

/* ---------- panel ---------- */
function PanelView({ t, f, panel, price }: { t: Dict; f: Fmt; panel: PanelResult; price: number }) {
  const maxR = Math.max(1, ...panel.reasons.map((r) => r.n));
  // pick voices: 3 buyers with different behaviours and 3 passes with the top reasons
  const voices = useMemo(() => {
    // walk the panel in a stride so voices come from different segments
    const order = panel.buyers.map((_, i) => panel.buyers[(i * 37) % panel.buyers.length]);
    const seenB = new Set<Behaviour>();
    const yes = order.filter((b) => b.buys && !seenB.has(b.behaviour) && seenB.add(b.behaviour)).slice(0, 3);
    const seenR = new Set<Reason>();
    const no = order.filter((b) => !b.buys && b.reason && !seenR.has(b.reason) && seenR.add(b.reason)).slice(0, 3);
    return [...yes, ...no];
  }, [panel]);
  const p = f.fm(price);
  return (
    <Panel id="panel" title={t.panel.title} sub={t.panel.sub} aside={<span className="nr-chip nr-num">{panel.buys}/100</span>}>
      <p className="nr-note nr-note--warn">{t.panel.upper}</p>
      <div className="nr-grid2 nr-grid2--flat nr-mt">
        <div>
          <h3 className="nr-h4">{t.panel.bySegment}</h3>
          <ol className="nr-bars nr-bars--plain">
            {panel.bySegment.map((s) => (
              <li key={s.key}>
                <span className="nr-bars__name">{t.segments[s.key]}</span>
                <span className="nr-bars__track" aria-hidden="true">
                  <i style={{ width: `${(s.buys / Math.max(1, s.n)) * 100}%` }} />
                </span>
                <span className="nr-num">{Math.round((s.buys / Math.max(1, s.n)) * 100)}%</span>
                <span className="nr-small nr-muted nr-num">
                  {s.buys}/{s.n}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h3 className="nr-h4">{t.panel.reasons}</h3>
          <ol className="nr-bars nr-bars--plain nr-bars--warn">
            {panel.reasons.map((r) => (
              <li key={r.key}>
                <span className="nr-bars__name">{t.reasons[r.key]}</span>
                <span className="nr-bars__track" aria-hidden="true">
                  <i style={{ width: `${(r.n / maxR) * 100}%` }} />
                </span>
                <span className="nr-num">{r.n}</span>
                <span />
              </li>
            ))}
          </ol>
        </div>
      </div>
      <h3 className="nr-h4 nr-mt">{t.panel.voices}</h3>
      <ul className="nr-voices">
        {voices.map((b) => (
          <li key={b.id} className={b.buys ? "is-yes" : "is-no"}>
            <span className="nr-voices__who">
              <b>
                {b.name}, {b.age}
              </b>
              <span className="nr-small nr-muted">
                {t.segments[b.segment]} · {t.behaviours[b.behaviour]}
              </span>
            </span>
            <q>{b.buys ? t.quotesBuy[b.behaviour](p) : t.quotesPass[b.reason!](p)}</q>
            <span className={"nr-badge nr-badge--" + (b.buys ? "low" : "high")}>{b.buys ? t.panel.buys : t.panel.passes}</span>
          </li>
        ))}
      </ul>
      <h3 className="nr-h4 nr-mt">{t.panel.flip}</h3>
      <ol className="nr-flips">
        {panel.reasons.slice(0, 3).map((r) => (
          <li key={r.key}>
            <b>{t.reasons[r.key]}</b> → {t.flips[r.key]}
          </li>
        ))}
      </ol>
    </Panel>
  );
}

/* ---------- Van Westendorp chart ---------- */
function PriceView({ t, f, vw, price }: { t: Dict; f: Fmt; vw: PricePoints; price: number }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const W = Math.max(width, 260);
  const H = 220;
  const pad = { l: 36, r: 12, t: 12, b: 28 };
  const lo = vw.grid[0];
  const hi = vw.grid[vw.grid.length - 1];
  const x = (p: number) => pad.l + ((p - lo) / (hi - lo)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v) * (H - pad.t - pad.b);
  const path = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${x(vw.grid[i]).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const lines = [
    { k: "tooCheap" as const, cls: "c1", dash: "4 4" },
    { k: "cheap" as const, cls: "c1", dash: "" },
    { k: "expensive" as const, cls: "c3", dash: "" },
    { k: "tooExpensive" as const, cls: "c3", dash: "4 4" },
  ];
  const where = vw.PMC !== null && vw.PME !== null ? (price < vw.PMC ? "below" : price > vw.PME ? "above" : "inside") : null;
  const ticks = 4;
  return (
    <>
      <div ref={ref} className="nr-chart">
        {width > 0 && (
          <svg width={W} height={H} role="img" aria-label={vw.PMC && vw.PME ? t.price.range(f.money2(vw.PMC), f.money2(vw.PME)) : t.price.title}>
            {vw.PMC !== null && vw.PME !== null && <rect x={x(vw.PMC)} y={pad.t} width={Math.max(0, x(vw.PME) - x(vw.PMC))} height={H - pad.t - pad.b} className="nr-vw__band" />}
            {[0, 0.5, 1].map((v) => (
              <g key={v}>
                <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} className="nr-grid" />
                <text x={pad.l - 6} y={y(v) + 4} textAnchor="end" className="nr-axis">
                  {v * 100}%
                </text>
              </g>
            ))}
            {Array.from({ length: ticks + 1 }, (_, k) => lo + ((hi - lo) * k) / ticks).map((p, k) => (
              <text key={k} x={x(p)} y={H - 8} textAnchor={k === 0 ? "start" : k === ticks ? "end" : "middle"} className="nr-axis">
                {f.money(p)}
              </text>
            ))}
            {lines.map((l) => (
              <path key={l.k} d={path(vw.curves[l.k])} className={"nr-vw__line nr-vw__line--" + l.cls} strokeDasharray={l.dash || undefined} />
            ))}
            {price >= lo && price <= hi && (
              <g>
                <line x1={x(price)} x2={x(price)} y1={pad.t} y2={H - pad.b} className="nr-vw__you" />
                <text x={Math.min(x(price) + 6, W - pad.r - 70)} y={pad.t + 12} className="nr-vw__youlabel">
                  {t.price.yourPrice}
                </text>
              </g>
            )}
          </svg>
        )}
      </div>
      <ul className="nr-legend">
        {lines.map((l) => (
          <li key={l.k}>
            <i className={"nr-legend__sw nr-legend__sw--" + l.cls + (l.dash ? " is-dash" : "")} aria-hidden="true" />
            {t.price.legend[l.k]}
          </li>
        ))}
      </ul>
      {vw.PMC !== null && vw.PME !== null && (
        <p className="nr-mt">
          <b>{t.price.range(f.money2(vw.PMC), f.money2(vw.PME))}</b>
          {where && <span className={where === "inside" ? "" : "nr-down"}> · {t.price.yours(f.money2(price), where)}</span>}
        </p>
      )}
      <dl className="nr-bill">
        {(["PMC", "OPP", "IPP", "PME"] as const).map((k) => (
          <div key={k}>
            <dt>
              <b>{k}</b> <span className="nr-small nr-muted">{t.price.points[k]}</span>
            </dt>
            <dd className="nr-num">{vw[k] !== null ? f.money2(vw[k]!) : "—"}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

/* ---------- year-1 chart ---------- */
function YearChart({ e, f, t }: { e: ReturnType<typeof unitEconomics>; f: Fmt; t: Dict }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const W = Math.max(width, 260);
  const H = 200;
  const pad = { l: 52, r: 8, t: 10, b: 24 };
  const vals = [...e.months.map((m) => m.profit), ...e.months.map((m) => m.cumulative), -e.startup, 0];
  const max = Math.max(...vals) * 1.08 || 1;
  const min = Math.min(...vals) * 1.08;
  const y = (v: number) => pad.t + ((max - v) / (max - min)) * (H - pad.t - pad.b);
  const bw = (W - pad.l - pad.r) / 12;
  const cx = (i: number) => pad.l + bw * i + bw / 2;
  const line = e.months.map((m, i) => `${i ? "L" : "M"}${cx(i).toFixed(1)},${y(m.cumulative).toFixed(1)}`).join("");
  return (
    <div ref={ref} className="nr-chart">
      {width > 0 && (
        <svg width={W} height={H} role="img" aria-label={`${t.kpi.year}: ${f.money(e.year1Profit)}`}>
          {[max, 0, min].filter((v, k) => k !== 2 || Math.abs(y(v) - y(0)) > 16).map((v, k) => (
            <g key={k}>
              <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} className={v === 0 ? "nr-grid nr-grid--zero" : "nr-grid"} />
              <text x={pad.l - 6} y={y(v) + 4} textAnchor="end" className="nr-axis">
                {f.compact(v)}
              </text>
            </g>
          ))}
          {e.months.map((m, i) => (
            <rect key={i} x={cx(i) - bw * 0.3} width={bw * 0.6} y={Math.min(y(m.profit), y(0))} height={Math.abs(y(m.profit) - y(0))} className={m.profit >= 0 ? "nr-yr__bar" : "nr-yr__bar is-neg"} rx="2" />
          ))}
          <path d={line} className="nr-yr__line" />
          {e.months.map((m, i) => (i % 2 === 0 || W > 480 ? <text key={i} x={cx(i)} y={H - 6} textAnchor="middle" className="nr-axis">
            {m.month}
          </text> : null))}
          {e.paybackMonth && <circle cx={cx(e.paybackMonth - 1)} cy={y(e.months[e.paybackMonth - 1].cumulative)} r="4" className="nr-yr__dot" />}
        </svg>
      )}
    </div>
  );
}
