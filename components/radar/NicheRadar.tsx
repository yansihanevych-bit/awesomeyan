"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Lang } from "@/content/types";
import { nr } from "@/content/niche-radar.i18n";
import {
  ADMIN,
  DEMO_CLIENTS,
  NICHES,
  PRODUCTS,
  STATES,
  WEEKS,
  competition,
  genPassword,
  nicheSeries,
  opportunities,
  price,
  rowsFor,
  stateShares,
  teaser,
  weekRange,
  type Client,
  type NicheKey,
  type Row,
} from "@/content/niche-radar.demo";
import { LineChart, Spark, type Series } from "./charts";

type Mode = "login" | "client" | "admin" | "mech";
type Auth = { role: "client"; id: string } | { role: "admin" } | null;

const MINUS = "−";

/* ---------------- formatting by locale ---------------- */
function useFmt(lang: Lang) {
  return useMemo(() => {
    const loc = lang === "uk" ? "uk-UA" : "en-US";
    const money = new Intl.NumberFormat(loc, { style: "currency", currency: "USD", currencyDisplay: "narrowSymbol", maximumFractionDigits: 0 });
    const compact = new Intl.NumberFormat(loc, { style: "currency", currency: "USD", currencyDisplay: "narrowSymbol", notation: "compact", maximumFractionDigits: 1 });
    const num = new Intl.NumberFormat(loc, { maximumFractionDigits: 0 });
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
    return { money: (n: number) => money.format(n), compact: (n: number) => compact.format(n), num: (n: number) => num.format(n), pct, share, week, weekShort };
  }, [lang]);
}

const nicheName = (k: NicheKey, lang: Lang) => NICHES.find((n) => n.key === k)!.name[lang];

/* ---------------- modal with focus trap ---------------- */
function Modal({ title, onClose, children, closeLabel }: { title: string; onClose: () => void; children: ReactNode; closeLabel: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    box.current?.querySelector<HTMLElement>("button, input")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && box.current) {
        const els = box.current.querySelectorAll<HTMLElement>("button, input, a[href]");
        const first = els[0],
          last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) (last.focus(), e.preventDefault());
        else if (!e.shiftKey && document.activeElement === last) (first.focus(), e.preventDefault());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      prev?.focus();
    };
  }, [onClose]);
  return (
    <div className="nr-modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={box} className="nr-modal__box" role="dialog" aria-modal="true" aria-labelledby="nr-modal-title">
        <div className="nr-row nr-between">
          <h2 id="nr-modal-title" className="nr-h2">
            {title}
          </h2>
          <button className="nr-icon" onClick={onClose} aria-label={closeLabel}>
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------------- root app ---------------- */
export default function NicheRadar({ lang }: { lang: Lang }) {
  const t = nr[lang];
  const f = useFmt(lang);
  const [mode, setMode] = useState<Mode>("login");
  const [auth, setAuth] = useState<Auth>(null);
  const [clients, setClients] = useState<Client[]>(() => DEMO_CLIENTS.map((c) => ({ ...c, niches: [...c.niches] })));
  const [clientId, setClientId] = useState("anna");
  const [adminSel, setAdminSel] = useState("anna");
  const [viewAs, setViewAs] = useState(false);
  const [week, setWeek] = useState(WEEKS - 1);
  const [q, setQ] = useState("");


  const client = clients.find((c) => c.id === clientId)!;
  const setNiches = useCallback((id: string, niches: NicheKey[]) => setClients((cs) => cs.map((c) => (c.id === id ? { ...c, niches } : c))), []);

  const goMode = (m: Mode) => {
    setViewAs(false);
    if (m === "client" && auth?.role !== "client") setClientId(clientId || "anna");
    setMode(m);
    window.scrollTo({ top: 0 });
  };

  const sections =
    mode === "client"
      ? Object.entries(t.sections.client)
      : mode === "admin"
        ? Object.entries(t.sections.admin)
        : mode === "mech"
          ? Object.entries(t.sections.mech)
          : [];
  const scrollTo = (id: string) => document.getElementById("nr-" + id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });

  const initials = (c: Client) => c.name[lang].slice(0, 1) + c.shop.slice(0, 1);

  return (
    <div className="nr">
      <div className="nr-proto" role="note">
        {t.banner}
      </div>
      <div className="nr-shell">
        <aside className="nr-side">
          <div className="nr-brand">
            <a href={lang === "uk" ? "/uk" : "/"} className="nr-logo" aria-label="MAKEITPRO">
              MakeIt<i>Pro</i>
            </a>
            <span className="nr-product">{t.product}</span>
          </div>
          {sections.length > 0 && (
            <nav className="nr-nav" aria-label={t.product}>
              {sections.map(([id, label]) => (
                <button key={id} className="nr-nav__a" onClick={() => scrollTo(id)}>
                  {label}
                </button>
              ))}
            </nav>
          )}
          <div className="nr-modes">
            <span className="nr-label">{t.mode}</span>
            <div className="nr-modes__list" role="group" aria-label={t.mode}>
              {(Object.keys(t.modes) as Mode[]).map((m) => (
                <button key={m} className="nr-mode" aria-pressed={mode === m} onClick={() => goMode(m)}>
                  {t.modes[m]}
                </button>
              ))}
            </div>
            <a className="nr-tosite" href={lang === "uk" ? "/uk" : "/"}>
              ‹ {t.toSite}
            </a>
          </div>
        </aside>

        <div className="nr-main">
          <header className="nr-top">
            {mode === "client" ? (
              <label className="nr-search">
                <span className="sr-only">{t.search}</span>
                <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} />
              </label>
            ) : (
              <span className="nr-top__title">{mode === "login" ? t.product : t.modes[mode]}</span>
            )}
            {(mode === "client" || mode === "admin") && (
              <div className="nr-week" role="group" aria-label={t.week}>
                <button className="nr-icon" onClick={() => setWeek((w) => Math.max(0, w - 1))} disabled={week === 0} aria-label={t.prevWeek}>
                  ‹
                </button>
                <span className="nr-week__label">{f.week(week)}</span>
                <button className="nr-icon" onClick={() => setWeek((w) => Math.min(WEEKS - 1, w + 1))} disabled={week === WEEKS - 1} aria-label={t.nextWeek}>
                  ›
                </button>
              </div>
            )}
            {mode === "client" && (
              <div className="nr-user">
                <span className="nr-user__shop">{client.shop}</span>
                <span className="nr-avatar" aria-hidden="true">
                  {initials(client)}
                </span>
              </div>
            )}
          </header>

          <main className="nr-content">
            {viewAs && mode === "client" && (
              <div className="nr-viewas">
                <span>{t.viewAs}</span>
                <button className="nr-btn nr-btn--ghost" onClick={() => (setViewAs(false), setMode("admin"))}>
                  {t.back}
                </button>
              </div>
            )}
            {mode === "login" && (
              <Login
                lang={lang}
                clients={clients}
                onClient={(id) => (setAuth({ role: "client", id }), setClientId(id), setMode("client"))}
                onAdmin={() => (setAuth({ role: "admin" }), setMode("admin"))}
              />
            )}
            {mode === "client" && <ClientView key={client.id} lang={lang} client={client} week={week} q={q} onNiches={(n) => setNiches(client.id, n)} />}
            {mode === "admin" && (
              <AdminView
                lang={lang}
                clients={clients}
                sel={adminSel}
                week={week}
                onSel={setAdminSel}
                onNiches={setNiches}
                onAdd={(c) => (setClients((cs) => [...cs, c]), setAdminSel(c.id))}
                onViewAs={(id) => (setClientId(id), setViewAs(true), setMode("client"), window.scrollTo({ top: 0 }))}
              />
            )}
            {mode === "mech" && <Mechanics lang={lang} />}
          </main>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Login ---------------- */
function Login({ lang, clients, onClient, onAdmin }: { lang: Lang; clients: Client[]; onClient: (id: string) => void; onAdmin: () => void }) {
  const t = nr[lang].login;
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const em = email.trim().toLowerCase();
    if (em === ADMIN.email && pass === ADMIN.password) return onAdmin();
    const c = clients.find((x) => x.email.toLowerCase() === em && x.password === pass);
    if (c) return onClient(c.id);
    setErr(true);
  };
  return (
    <div className="nr-login">
      <form className="nr-card nr-login__form" onSubmit={submit} noValidate>
        <h1 className="nr-h1">{t.title}</h1>
        <p className="nr-muted">{t.sub}</p>
        <label className="nr-field">
          <span>{t.email}</span>
          <input type="email" autoComplete="username" value={email} onChange={(e) => (setEmail(e.target.value), setErr(false))} aria-invalid={err || undefined} />
        </label>
        <label className="nr-field">
          <span>{t.password}</span>
          <input type="password" autoComplete="current-password" value={pass} onChange={(e) => (setPass(e.target.value), setErr(false))} aria-invalid={err || undefined} />
        </label>
        {err && (
          <p className="nr-error" role="alert">
            {t.error}
          </p>
        )}
        <button type="submit" className="nr-btn">
          {t.submit}
        </button>
      </form>
      <div className="nr-card nr-login__demo">
        <h2 className="nr-h3">{t.demo}</h2>
        <p className="nr-muted nr-small">{t.demoHint}</p>
        <ul className="nr-demo">
          {clients.slice(0, 3).map((c) => (
            <li key={c.id}>
              <button
                className="nr-demo__row"
                onClick={() => {
                  setEmail(c.email);
                  setPass(c.password);
                  setErr(false);
                }}
              >
                <b>{c.name[lang]}</b>
                <span className="nr-muted">{c.email}</span>
                <span className="nr-chip">{c.niches.map((n) => nicheName(n, lang)).join(" · ")}</span>
              </button>
            </li>
          ))}
          <li>
            <button
              className="nr-demo__row"
              onClick={() => {
                setEmail(ADMIN.email);
                setPass(ADMIN.password);
                setErr(false);
              }}
            >
              <b>{t.admin}</b>
              <span className="nr-muted">
                {ADMIN.email} / {ADMIN.password}
              </span>
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
}

/* ---------------- shared blocks ---------------- */
function Panel({ id, title, sub, children, aside, className = "" }: { id?: string; title: string; sub?: string; children: ReactNode; aside?: ReactNode; className?: string }) {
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

function Delta({ v, f }: { v: number; f: ReturnType<typeof useFmt> }) {
  const r = Math.round(v * 100);
  return <span className={"nr-delta " + (r > 0 ? "is-up" : r < 0 ? "is-down" : "")}>{f.pct(v)}</span>;
}

function CompBadge({ c, lang, short }: { c: ReturnType<typeof competition>; lang: Lang; short?: boolean }) {
  return <span className={"nr-badge nr-badge--" + c}>{short ? nr[lang].compShort[c] : nr[lang].comp[c]}</span>;
}

/* ---------------- Client dashboard ---------------- */
function ClientView({ lang, client, week, q, onNiches }: { lang: Lang; client: Client; week: number; q: string; onNiches: (n: NicheKey[]) => void }) {
  const t = nr[lang];
  const f = useFmt(lang);
  const [filter, setFilter] = useState<NicheKey | "all">("all");
  const [picked, setPicked] = useState<string | null>(null);
  const [buying, setBuying] = useState<NicheKey | null>(null);
  const [toast, setToast] = useState("");
  const open = client.niches;
  const active = filter === "all" ? open : open.includes(filter) ? [filter] : open;
  const products = PRODUCTS.filter((p) => active.includes(p.niche));
  const query = q.trim().toLowerCase();
  const visible = query ? products.filter((p) => p.name[lang].toLowerCase().includes(query) || p.name.en.toLowerCase().includes(query)) : products;
  const rows = rowsFor(visible, week);
  const prevRows = week > 0 ? rowsFor(visible, week - 1) : null;
  const total = (rs: Row[], k: "revenue" | "sold") => rs.reduce((s, r) => s + r[k], 0);
  const rev = total(rows, "revenue"),
    sold = total(rows, "sold");
  const revPrev = rows.reduce((s, r) => s + r.prev, 0);
  const soldPrev = prevRows ? total(prevRows, "sold") : rows.reduce((s, r) => s + Math.round(r.prev / r.p.price), 0);
  const aov = sold ? rev / sold : 0,
    aovPrev = soldPrev ? revPrev / soldPrev : 0;
  const avgStores = rows.length ? rows.reduce((s, r) => s + r.stores, 0) / rows.length : 0;
  const hist = (fn: (w: number) => number) => Array.from({ length: WEEKS }, (_, w) => fn(w));
  const revHist = hist((w) => visible.reduce((s, p) => s + p.history[w + 1], 0));
  const soldHist = hist((w) => visible.reduce((s, p) => s + Math.round(p.history[w + 1] / p.price), 0));
  const aovHist = revHist.map((r, i) => (soldHist[i] ? r / soldHist[i] : 0));
  const leader = [...rows].sort((a, b) => b.growth - a.growth)[0];
  const top = [...rows].sort((a, b) => b.revenue - a.revenue).slice(0, 10);
  const wins = opportunities(rows);
  const series: Series[] = active.map((k) => {
    const v = nicheSeries(k);
    const n = NICHES.find((x) => x.key === k)!;
    return { key: k, label: n.name[lang], short: n.short[lang], values: v, growth: v[WEEKS - 1] / v[0] - 1, leader: false };
  });
  if (series.length > 1) series.reduce((a, b) => (b.growth > a.growth ? b : a)).leader = true;
  const shares = stateShares(client.id + ":" + active.join(","));
  const locked = NICHES.filter((n) => !open.includes(n.key));
  const cur = price(open.length);

  const buy = (k: NicheKey) => {
    onNiches([...open, k]);
    setBuying(null);
    setToast(t.buy.done(nicheName(k, lang)));
    setTimeout(() => setToast(""), 4000);
  };

  return (
    <div className="nr-stack">
      <div id="nr-overview" className="nr-plan">
        <div>
          <b>{client.name[lang]}</b> · {client.shop} · <span className="nr-muted">{f.week(week)}</span>
        </div>
        <div className="nr-plan__right">{t.plan(open.length, NICHES.length, f.money(cur))}</div>
      </div>

      <div className="nr-filters" role="group" aria-label={t.allNiches}>
        <button className="nr-filter" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
          {t.allNiches}
        </button>
        {open.map((k) => (
          <button key={k} className="nr-filter" aria-pressed={filter === k} onClick={() => setFilter(k)}>
            {nicheName(k, lang)}
          </button>
        ))}
      </div>

      {leader && (
        <h1 className="nr-headline">
          {t.headline(leader.p.name[lang], f.pct(leader.growth))}
        </h1>
      )}

      <div className="nr-kpis">
        <Kpi label={t.kpi.revenue} value={f.money(rev)} delta={revPrev ? rev / revPrev - 1 : 0} spark={revHist} t={t} f={f} />
        <Kpi label={t.kpi.sold} value={f.num(sold)} delta={soldPrev ? sold / soldPrev - 1 : 0} spark={soldHist} t={t} f={f} />
        <Kpi label={t.kpi.aov} value={f.money(aov)} delta={aovPrev ? aov / aovPrev - 1 : 0} spark={aovHist} t={t} f={f} />
        <div className="nr-card nr-kpi">
          <span className="nr-label">{t.kpi.stores}</span>
          <b className="nr-kpi__v">{f.num(avgStores)}</b>
          {rows.length > 0 && <CompBadge c={competition(avgStores)} lang={lang} />}
        </div>
      </div>

      <div className="nr-grid2">
        <Panel id="dynamics" title={t.dyn.title} sub={t.dyn.sub}>
          <LineChart series={series} xLabels={Array.from({ length: WEEKS }, (_, w) => f.weekShort(w))} selected={week} fmtMoney={f.compact} fmtPct={(v) => f.pct(v)} selectedLabel={t.dyn.selected} />
        </Panel>
        <Panel id="states" title={t.states.title} sub={t.states.sub} aside={<span className="nr-chip">{t.estimate}</span>}>
          <StateMap shares={shares} lang={lang} f={f} />
        </Panel>
      </div>

      <div className="nr-grid2">
        <Panel id="top" title={t.top.title} sub={t.top.sub}>
          <ol className="nr-bars">
            {top.map((r, i) => (
              <li key={r.p.id} className={i === 0 ? "is-first" : i < 3 ? "is-second" : ""}>
                <span className="nr-bars__name">{r.p.name[lang]}</span>
                <span className="nr-bars__track" aria-hidden="true">
                  <i style={{ width: `${(r.revenue / top[0].revenue) * 100}%` }} />
                </span>
                <span className="nr-num">{f.money(r.revenue)}</span>
                <Delta v={r.growth} f={f} />
              </li>
            ))}
          </ol>
        </Panel>
        <Panel id="windows" title={t.windows.title} sub={t.windows.sub}>
          {wins.length === 0 ? (
            <p className="nr-muted">{t.windows.empty}</p>
          ) : (
            <ul className="nr-wins">
              {wins.map((r) => (
                <li key={r.p.id} className="nr-win">
                  <b>{r.p.name[lang]}</b>
                  <span className="nr-num">{f.money(r.revenue)}</span>
                  <span className="nr-muted nr-small">
                    {r.stores} {t.windows.stores} · {t.windows.margin} {f.pct(r.margin).replace("+", "")}
                  </span>
                  <Delta v={r.growth} f={f} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel id="table" title={t.table.title} sub={t.table.sub}>
        {rows.length === 0 ? (
          <p className="nr-muted">{t.table.empty}</p>
        ) : (
          <div className="nr-tablewrap">
            <table className="nr-table">
              <thead>
                <tr>
                  {Object.values(t.table.cols).map((c) => (
                    <th key={c} scope="col">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...rows]
                  .sort((a, b) => b.revenue - a.revenue)
                  .map((r) => (
                    <tr key={r.p.id} className={picked === r.p.id ? "is-picked" : ""} onClick={() => setPicked(picked === r.p.id ? null : r.p.id)} aria-selected={picked === r.p.id}>
                      <th scope="row" data-label={t.table.cols.product}>
                        <button className="nr-rowbtn" onClick={(e) => (e.stopPropagation(), setPicked(picked === r.p.id ? null : r.p.id))} aria-pressed={picked === r.p.id}>
                          {r.p.name[lang]}
                        </button>
                      </th>
                      <td data-label={t.table.cols.niche}>{nicheName(r.p.niche, lang)}</td>
                      <td data-label={t.table.cols.price} className="nr-num">
                        {f.money(r.p.price)}
                      </td>
                      <td data-label={t.table.cols.sold} className="nr-num">
                        {f.num(r.sold)}
                      </td>
                      <td data-label={t.table.cols.revenue} className="nr-num">
                        {f.money(r.revenue)}
                      </td>
                      <td data-label={t.table.cols.growth}>
                        <Delta v={r.growth} f={f} />
                      </td>
                      <td data-label={t.table.cols.stores} className="nr-num">
                        {r.stores}
                      </td>
                      <td data-label={t.table.cols.margin} className="nr-num">
                        {Math.round(r.margin * 100)}%
                      </td>
                      <td data-label={t.table.cols.comp}>
                        <CompBadge c={r.comp} lang={lang} short />
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {locked.length > 0 && (
        <Panel id="locked" title={t.locked.title} sub={t.locked.sub}>
          <div className="nr-locked">
            {locked.map((n) => {
              const tz = teaser(n.key, week);
              const free = open.length < 3;
              return (
                <div key={n.key} className="nr-lockcard">
                  <div className="nr-lockcard__preview" aria-hidden="true">
                    {[0.9, 0.7, 0.55, 0.4].map((w, i) => (
                      <i key={i} style={{ width: `${w * 100}%` }} />
                    ))}
                  </div>
                  <b>{n.name[lang]}</b>
                  <span className="nr-small nr-muted">{tz.hot > 0 ? t.locked.teaserHot(tz.hot) : t.locked.teaserLeader(f.pct(tz.leaderGrowth))}</span>
                  <button className="nr-btn nr-btn--ghost" onClick={() => setBuying(n.key)}>
                    {free ? t.locked.free : t.locked.buy}
                  </button>
                </div>
              );
            })}
          </div>
        </Panel>
      )}

      {buying && (
        <Modal title={t.buy.title(nicheName(buying, lang))} onClose={() => setBuying(null)} closeLabel={t.close}>
          <p className="nr-big">{t.buy.newTotal(f.money(price(open.length + 1)), f.money(cur))}</p>
          <p className="nr-muted nr-small">{t.buy.note}</p>
          <div className="nr-row">
            <button className="nr-btn" onClick={() => buy(buying)}>
              {t.buy.pay}
            </button>
            <button className="nr-btn nr-btn--ghost" onClick={() => setBuying(null)}>
              {t.buy.cancel}
            </button>
          </div>
        </Modal>
      )}
      <div className="nr-toast" role="status" aria-live="polite">
        {toast}
      </div>
    </div>
  );
}

function Kpi({ label, value, delta, spark, t, f }: { label: string; value: string; delta: number; spark: number[]; t: (typeof nr)["en"] | (typeof nr)["uk"]; f: ReturnType<typeof useFmt> }) {
  return (
    <div className="nr-card nr-kpi">
      <span className="nr-label">{label}</span>
      <b className="nr-kpi__v">{value}</b>
      <span className="nr-small nr-muted">
        <Delta v={delta} f={f} /> {t.kpi.vsPrev}
      </span>
      <Spark values={spark} label={`${label}, ${t.kpi.weeks8}`} />
    </div>
  );
}

/* ---------------- US tile map ---------------- */
function StateMap({ shares, lang, f }: { shares: Record<string, number>; lang: Lang; f: ReturnType<typeof useFmt> }) {
  const t = nr[lang].states;
  const [hover, setHover] = useState<{ id: string; x: number; y: number } | null>(null);
  const vals = Object.values(shares).sort((a, b) => a - b);
  const q = [0.25, 0.5, 0.75].map((p) => vals[Math.floor(p * (vals.length - 1))]);
  const step = (v: number) => (v <= q[0] ? 0 : v <= q[1] ? 1 : v <= q[2] ? 2 : 3);
  const top5 = [...STATES].sort((a, b) => shares[b.id] - shares[a.id]).slice(0, 5);
  const box = useRef<HTMLDivElement>(null);
  const name = (id: string) => {
    const s = STATES.find((x) => x.id === id)!;
    return lang === "uk" ? s.uk : s.en;
  };
  return (
    <div className="nr-mapwrap">
      <div ref={box} className="nr-map" onMouseLeave={() => setHover(null)}>
        {STATES.map((s) => (
          <span
            key={s.id}
            className={"nr-tile nr-heat" + step(shares[s.id])}
            style={{ gridColumn: s.c + 1, gridRow: s.r + 1 }}
            tabIndex={0}
            aria-label={`${name(s.id)}: ${f.share(shares[s.id])}`}
            onMouseEnter={(e) => {
              const b = box.current!.getBoundingClientRect();
              const r = e.currentTarget.getBoundingClientRect();
              setHover({ id: s.id, x: r.left - b.left + r.width / 2, y: r.top - b.top });
            }}
            onFocus={(e) => {
              const b = box.current!.getBoundingClientRect();
              const r = e.currentTarget.getBoundingClientRect();
              setHover({ id: s.id, x: r.left - b.left + r.width / 2, y: r.top - b.top });
            }}
            onBlur={() => setHover(null)}
          >
            {s.id}
          </span>
        ))}
        {hover && (
          <span className="nr-tip" style={{ left: hover.x, top: hover.y }} role="tooltip">
            {name(hover.id)}: {f.share(shares[hover.id])}
          </span>
        )}
      </div>
      <div className="nr-maplegend">
        <div className="nr-legend" aria-hidden="true">
          <span className="nr-small nr-muted">{t.legend[0]}</span>
          {[0, 1, 2, 3].map((i) => (
            <i key={i} className={"nr-heat" + i} />
          ))}
          <span className="nr-small nr-muted">{t.legend[3]}</span>
        </div>
        <div>
          <span className="nr-label">{t.top}</span>
          <ol className="nr-top5">
            {top5.map((s) => (
              <li key={s.id}>
                <span>{lang === "uk" ? s.uk : s.en}</span>
                <span className="nr-num">{f.share(shares[s.id])}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Admin ---------------- */
async function countRows(file: File): Promise<number | null> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".csv") || file.type === "text/csv") {
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((l) => l.trim());
    return Math.max(0, lines.length - 1);
  }
  if (name.endsWith(".xlsx")) {
    // read xl/worksheets/sheet1.xml from the zip container without extra libraries
    const buf = new Uint8Array(await file.arrayBuffer());
    const dv = new DataView(buf.buffer);
    let eocd = -1;
    for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) return null;
    let p = dv.getUint32(eocd + 16, true);
    const count = dv.getUint16(eocd + 10, true);
    for (let k = 0; k < count; k++) {
      const method = dv.getUint16(p + 10, true);
      const csize = dv.getUint32(p + 20, true);
      const nlen = dv.getUint16(p + 28, true),
        elen = dv.getUint16(p + 30, true),
        clen = dv.getUint16(p + 32, true);
      const off = dv.getUint32(p + 42, true);
      const fname = new TextDecoder().decode(buf.subarray(p + 46, p + 46 + nlen));
      if (/^xl\/worksheets\/sheet1\.xml$/i.test(fname)) {
        const start = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
        const data = buf.subarray(start, start + csize);
        let xml: string;
        if (method === 0) xml = new TextDecoder().decode(data);
        else {
          const ds = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
          xml = await new Response(ds).text();
        }
        const rows = (xml.match(/<row[\s>]/g) || []).length;
        return Math.max(0, rows - 1);
      }
      p += 46 + nlen + elen + clen;
    }
    return null;
  }
  return null;
}

function AdminView({
  lang,
  clients,
  sel,
  week,
  onSel,
  onNiches,
  onAdd,
  onViewAs,
}: {
  lang: Lang;
  clients: Client[];
  sel: string;
  week: number;
  onSel: (id: string) => void;
  onNiches: (id: string, n: NicheKey[]) => void;
  onAdd: (c: Client) => void;
  onViewAs: (id: string) => void;
}) {
  const t = nr[lang];
  const a = t.admin;
  const f = useFmt(lang);
  const c = clients.find((x) => x.id === sel) || clients[0];
  const mrr = clients.reduce((s, x) => s + price(x.niches.length), 0);
  const openTotal = clients.reduce((s, x) => s + x.niches.length, 0);
  const [form, setForm] = useState({ name: "", shop: "", email: "" });
  const [formErr, setFormErr] = useState(false);
  const [created, setCreated] = useState<{ email: string; pass: string } | null>(null);
  const [upload, setUpload] = useState<string>("");
  const [over, setOver] = useState<"all" | "open" | null>(null);

  const toggle = (k: NicheKey) => onNiches(c.id, c.niches.includes(k) ? c.niches.filter((x) => x !== k) : [...c.niches, k]);
  const drop = (target: "all" | "open", k: NicheKey) => {
    if (target === "open" && !c.niches.includes(k)) onNiches(c.id, [...c.niches, k]);
    if (target === "all" && c.niches.includes(k)) onNiches(c.id, c.niches.filter((x) => x !== k));
  };

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.shop.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setFormErr(true);
    setFormErr(false);
    const pass = genPassword(form.email);
    const id = "c" + Date.now();
    onAdd({ id, name: { en: form.name.trim(), uk: form.name.trim() }, shop: form.shop.trim(), email: form.email.trim(), password: pass, niches: [] });
    setCreated({ email: form.email.trim(), pass });
    setForm({ name: "", shop: "", email: "" });
  };

  const onFile = async (file?: File) => {
    if (!file) return;
    try {
      const rows = await countRows(file);
      setUpload(a.loaded(file.name, rows));
    } catch {
      setUpload(a.readError);
    }
  };

  const Card = ({ k }: { k: NicheKey }) => (
    <button
      className="nr-nichecard"
      draggable
      onDragStart={(e) => e.dataTransfer.setData("text/plain", k)}
      onClick={() => toggle(k)}
      aria-label={`${nicheName(k, lang)} — ${c.niches.includes(k) ? a.all : a.openTo}`}
    >
      {nicheName(k, lang)}
      <span aria-hidden="true">{c.niches.includes(k) ? "‹" : "›"}</span>
    </button>
  );
  const col = (target: "all" | "open", title: string, items: NicheKey[]) => (
    <div
      className={"nr-col" + (over === target ? " is-over" : "")}
      onDragOver={(e) => (e.preventDefault(), setOver(target))}
      onDragLeave={() => setOver(null)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(null);
        drop(target, e.dataTransfer.getData("text/plain") as NicheKey);
      }}
    >
      <span className="nr-label">
        {title} · {items.length}
      </span>
      {items.length === 0 ? <span className="nr-muted nr-small">{a.empty}</span> : items.map((k) => <Card key={k} k={k} />)}
    </div>
  );

  return (
    <div className="nr-stack">
      <div id="nr-overview" className="nr-kpis">
        <div className="nr-card nr-kpi">
          <span className="nr-label">{a.kpi.clients}</span>
          <b className="nr-kpi__v">{clients.length}</b>
        </div>
        <div className="nr-card nr-kpi">
          <span className="nr-label">{a.kpi.mrr}</span>
          <b className="nr-kpi__v">{f.money(mrr)}</b>
        </div>
        <div className="nr-card nr-kpi">
          <span className="nr-label">{a.kpi.open}</span>
          <b className="nr-kpi__v">{openTotal}</b>
        </div>
        <div className="nr-card nr-kpi">
          <span className="nr-label">{a.kpi.week}</span>
          <b className="nr-kpi__v nr-kpi__v--sm">{f.week(week)}</b>
        </div>
      </div>

      <div className="nr-grid2">
        <Panel id="clients" title={a.clients}>
          <ul className="nr-clients">
            {clients.map((x) => (
              <li key={x.id}>
                <button className="nr-clientrow" aria-pressed={x.id === c.id} onClick={() => onSel(x.id)}>
                  <span>
                    <b>{x.name[lang]}</b> <span className="nr-muted">· {x.shop}</span>
                    <span className="nr-small nr-muted nr-block">{x.niches.map((n) => nicheName(n, lang)).join(", ") || "—"}</span>
                  </span>
                  <span className="nr-num">
                    {f.money(price(x.niches.length))}
                    {a.perMonth}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel id="newClient" title={a.newClient}>
          <form className="nr-form" onSubmit={create} noValidate>
            <label className="nr-field">
              <span>{a.name}</span>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label className="nr-field">
              <span>{a.shop}</span>
              <input value={form.shop} onChange={(e) => setForm({ ...form, shop: e.target.value })} />
            </label>
            <label className="nr-field">
              <span>{a.email}</span>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>
            {formErr && (
              <p className="nr-error" role="alert">
                {a.required}
              </p>
            )}
            <button className="nr-btn" type="submit">
              {a.create}
            </button>
            {created && (
              <div className="nr-note" role="status">
                <b>{a.created(created.email, created.pass)}</b>
                <span className="nr-small nr-muted">{a.createdNote}</span>
              </div>
            )}
          </form>
        </Panel>
      </div>

      <Panel
        id="board"
        title={a.board(c.name[lang])}
        sub={a.dragHint}
        aside={
          <span className="nr-chip nr-num">
            {a.total}: {f.money(price(c.niches.length))}
            {a.perMonth}
          </span>
        }
      >
        <div className="nr-board">
          {col("all", a.all, NICHES.map((n) => n.key).filter((k) => !c.niches.includes(k)))}
          {col("open", a.openTo, c.niches)}
        </div>
        <div className="nr-row nr-wrap">
          <button className="nr-btn" onClick={() => onViewAs(c.id)}>
            {a.viewAsClient}
          </button>
          <button className="nr-btn nr-btn--ghost" onClick={() => onNiches(c.id, NICHES.map((n) => n.key))}>
            {a.openAll}
          </button>
          <button className="nr-btn nr-btn--ghost" onClick={() => onNiches(c.id, [])}>
            {a.closeAll}
          </button>
        </div>
      </Panel>

      <Panel id="data" title={a.data} sub={a.dataSub}>
        <label
          className={"nr-drop" + (over === null ? "" : "")}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            onFile(e.dataTransfer.files?.[0]);
          }}
        >
          <input type="file" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
          <span>{a.drop}</span>
          <span className="nr-btn nr-btn--ghost" aria-hidden="true">
            {a.choose}
          </span>
        </label>
        {upload && (
          <p className="nr-note" role="status">
            {upload}
          </p>
        )}
      </Panel>
    </div>
  );
}

/* ---------------- Mechanics ---------------- */
function Mechanics({ lang }: { lang: Lang }) {
  const m = nr[lang].mech;
  return (
    <div className="nr-stack nr-mech">
      <div>
        <h1 className="nr-h1">{m.title}</h1>
        <p className="nr-muted">{m.lede}</p>
      </div>
      <Panel id="cycle" title={m.cycle.title}>
        <ol className="nr-cycle">
          {m.cycle.steps.map(([h, d], i) => (
            <li key={h} className={i === 0 ? "is-first" : ""}>
              <span className="nr-num nr-muted">0{i + 1}</span>
              <b>{h}</b>
              <span className="nr-small nr-muted">{d}</span>
            </li>
          ))}
        </ol>
      </Panel>
      <div className="nr-grid2">
        <Panel id="roles" title={m.roles.title}>
          <dl className="nr-dl">
            {m.roles.items.map(([h, d]) => (
              <div key={h}>
                <dt>{h}</dt>
                <dd className="nr-muted">{d}</dd>
              </div>
            ))}
          </dl>
        </Panel>
        <Panel id="pricing" title={m.pricing.title}>
          <table className="nr-table nr-table--plain">
            <thead>
              <tr>
                {m.pricing.head.map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {m.pricing.rows.map(([a, b]) => (
                <tr key={a}>
                  <td className="nr-num">{a}</td>
                  <td>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>
      <div className="nr-grid2">
        <Panel id="buy" title={m.buy.title}>
          <p className="nr-muted">{m.buy.text}</p>
        </Panel>
        <Panel id="security" title={m.security.title}>
          <p className="nr-muted">{m.security.text}</p>
        </Panel>
      </div>
      <Panel id="dash" title={m.dash.title} sub={m.dash.note}>
        <ul className="nr-list">
          {m.dash.items.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </Panel>
      <Panel id="build" title={m.build.title}>
        <ol className="nr-list nr-list--num">
          {m.build.items.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}
