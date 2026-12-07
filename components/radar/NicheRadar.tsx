"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Lang } from "@/content/types";
import { nr } from "@/content/niche-radar.i18n";
import {
  ADMIN,
  BASE,
  PROMO_OFF,
  DEMO_CLIENTS,
  DEMO_PUBLISHED,
  NICHES,
  PLATFORMS,
  PLATFORM_NAME,
  STATES,
  WEEKS,
  binOf,
  genPassword,
  nicheCount,
  nicheDemand,
  opportunities,
  ovKey,
  planPrice,
  price,
  productsOf,
  promoEnds,
  promoPrice,
  nextCharge,
  unlockCharge,
  rowsFor,
  scores,
  stateShares,
  teaser,
  weekRange,
  withNiche,
  type Access,
  type Client,
  type Level,
  type NicheKey,
  type Override,
  type Overrides,
  type Platform,
  type Row,
  type Score,
  type Tx,
} from "@/content/niche-radar.demo";
import { COMMENT_MAX, INDEX_WEIGHTS, REVENUE_BINS, UNITS_BINS, recFor, type IndexPart, type Rec } from "@/content/niche-radar.config";
import { LineChart, Spark, type Series } from "./charts";
import { MINUS, Panel, nicheName, useFmt } from "./ui";
import { ProductCheck } from "./ProductCheck";
import { chk } from "@/content/niche-radar.check.i18n";

/* ---------------- modal with focus trap ---------------- */

type Mode = "login" | "client" | "admin" | "mech";
type Page = "dash" | "billing" | "settings" | "check";
type T = (typeof nr)["en"];
type Auth = { role: "client"; id: string } | { role: "admin" } | null;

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

/* ---------------- limited-offer bar ---------------- */
function useCountdown() {
  const [left, setLeft] = useState<{ d: number; h: number } | null>(null);
  useEffect(() => {
    const tick = () => {
      const ms = Math.max(0, promoEnds().getTime() - Date.now());
      setLeft({ d: Math.floor(ms / 864e5), h: Math.floor((ms % 864e5) / 36e5) });
    };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);
  return left;
}

function OfferBar({ lang, onCta }: { lang: Lang; onCta?: () => void }) {
  const t = nr[lang];
  const f = useFmt(lang);
  const left = useCountdown();
  return (
    <div className="nr-offer" role="note">
      <span className="nr-offer__tag">{t.offer.tag}</span>
      <b className="nr-offer__text">{t.offer.text}</b>
      <span className="nr-offer__price">{t.offer.price(f.fm(BASE * PROMO_OFF), f.fm(BASE))}</span>
      {left && <span className="nr-offer__timer">{t.offer.ends(left.d, left.h)}</span>}
      {onCta && (
        <button className="nr-offer__cta" onClick={onCta}>
          {t.offer.cta} ›
        </button>
      )}
    </div>
  );
}

/* ---------------- top-up modal ---------------- */
function TopUpModal({ lang, need, onPay, onClose }: { lang: Lang; need?: number; onPay: (amount: number) => void; onClose: () => void }) {
  const t = nr[lang];
  const f = useFmt(lang);
  const presets = [25, 50, 100];
  const initial = need ? Math.max(5, Math.ceil(need)) : 50;
  const [val, setVal] = useState(String(initial));
  const amount = Number(val.replace(",", "."));
  const ok = Number.isFinite(amount) && amount >= 5 && amount <= 1000;
  return (
    <Modal title={t.topup.title} onClose={onClose} closeLabel={t.close}>
      {need ? <p className="nr-note">{t.buy.short(f.money2(need))}</p> : null}
      <div className="nr-presets" role="group" aria-label={t.topup.amount}>
        {[...(need && !presets.includes(initial) ? [initial] : []), ...presets].map((p) => (
          <button key={p} className="nr-filter" aria-pressed={amount === p} onClick={() => setVal(String(p))}>
            {f.fm(p)}
          </button>
        ))}
      </div>
      <label className="nr-field">
        <span>{t.topup.amount}</span>
        <input inputMode="decimal" value={val} onChange={(e) => setVal(e.target.value.replace(/[^\d.,]/g, ""))} aria-invalid={!ok || undefined} aria-describedby="nr-topup-hint" />
      </label>
      <p id="nr-topup-hint" className={ok ? "nr-muted nr-small" : "nr-error"}>
        {t.topup.min}
      </p>
      <button className="nr-btn" disabled={!ok} onClick={() => ok && onPay(Math.round(amount * 100) / 100)}>
        {t.topup.pay(ok ? f.money2(amount) : "")}
      </button>
      <p className="nr-muted nr-small">{t.topup.note}</p>
    </Modal>
  );
}

/* ---------------- root app ---------------- */
export default function NicheRadar({ lang }: { lang: Lang }) {
  const t = nr[lang];
  const f = useFmt(lang);
  const [mode, setMode] = useState<Mode>("login");
  const [page, setPage] = useState<Page>("dash");
  const [auth, setAuth] = useState<Auth>(null);
  const [clients, setClients] = useState<Client[]>(() => DEMO_CLIENTS.map((c) => ({ ...c, access: { shopify: [...c.access.shopify], amazon: [...c.access.amazon] }, tx: [...c.tx], notify: { ...c.notify } })));
  const [platform, setPlatform] = useState<Platform>("shopify");
  const [published, setPublished] = useState<Overrides>(DEMO_PUBLISHED);
  const [draft, setDraft] = useState<Overrides>(DEMO_PUBLISHED);
  const [publishedAt, setPublishedAt] = useState<Record<string, string>>(() => {
    const d = new Date(Date.UTC(2026, 11, 7, 9, 30)).toISOString();
    return { ["shopify:" + (WEEKS - 1)]: d, ["amazon:" + (WEEKS - 1)]: d };
  });
  const [clientId, setClientId] = useState("anna");
  const [adminSel, setAdminSel] = useState("anna");
  const [viewAs, setViewAs] = useState(false);
  const [week, setWeek] = useState(WEEKS - 1);
  const [q, setQ] = useState("");
  const [menu, setMenu] = useState(false);
  const [topup, setTopup] = useState<{ need?: number; then?: { p: Platform; k: NicheKey } } | null>(null);
  const [toast, setToast] = useState("");
  const [checkProduct, setCheckProduct] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const client = clients.find((c) => c.id === clientId)!;
  const update = useCallback((id: string, fn: (c: Client) => Client) => setClients((cs) => cs.map((c) => (c.id === id ? fn(c) : c))), []);
  const setNiches = useCallback((id: string, p: Platform, niches: NicheKey[]) => update(id, (c) => ({ ...c, access: { ...c.access, [p]: niches } })), [update]);
  const say = useCallback((m: string) => {
    setToast(m);
    window.setTimeout(() => setToast((cur) => (cur === m ? "" : cur)), 4000);
  }, []);
  const txId = () => "tx" + Date.now() + Math.floor(Math.random() * 1000);

  /** pay from balance and open the niche; returns the missing amount if the balance is short */
  const unlock = (id: string, p: Platform, k: NicheKey): number => {
    const c = clients.find((x) => x.id === id)!;
    const charge = unlockCharge(c.access, p, k);
    if (charge > c.balance + 1e-9) return charge - c.balance;
    update(id, (x) => ({
      ...x,
      access: withNiche(x.access, p, k),
      balance: Math.round((x.balance - charge) * 100) / 100,
      tx: charge > 0 ? [{ id: txId(), date: new Date().toISOString(), kind: "niche", amount: -charge, niche: k, platform: p, promo: nicheCount(x.access) < 3 } as Tx, ...x.tx] : x.tx,
    }));
    say(t.buy.done(`${nicheName(k, lang)} · ${PLATFORM_NAME[p]}`));
    return 0;
  };

  const payTopup = (amount: number) => {
    const then = topup?.then;
    const c = client;
    const nextBalance = Math.round((c.balance + amount) * 100) / 100;
    const charge = then ? unlockCharge(c.access, then.p, then.k) : 0;
    update(c.id, (x) => {
      let y: Client = { ...x, balance: nextBalance, tx: [{ id: txId(), date: new Date().toISOString(), kind: "topup", amount } as Tx, ...x.tx] };
      if (then && charge <= nextBalance + 1e-9 && !x.access[then.p].includes(then.k)) {
        y = {
          ...y,
          access: withNiche(y.access, then.p, then.k),
          balance: Math.round((nextBalance - charge) * 100) / 100,
          tx: charge > 0 ? [{ id: txId() + "n", date: new Date().toISOString(), kind: "niche", amount: -charge, niche: then.k, platform: then.p, promo: nicheCount(x.access) < 3 } as Tx, ...y.tx] : y.tx,
        };
      }
      return y;
    });
    setTopup(null);
    say(then && charge <= nextBalance ? t.buy.done(`${nicheName(then.k, lang)} · ${PLATFORM_NAME[then.p]}`) : t.topup.done(f.money2(amount)));
  };

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    window.addEventListener("mousedown", close);
    window.addEventListener("keydown", close);
    return () => (window.removeEventListener("mousedown", close), window.removeEventListener("keydown", close));
  }, [menu]);

  const goMode = (m: Mode) => {
    setViewAs(false);
    setPage("dash");
    setMenu(false);
    if (m === "client" && auth?.role !== "client") setClientId(clientId || "anna");
    setMode(m);
    window.scrollTo({ top: 0 });
  };
  const goCheck = (productId: string | null) => {
    setCheckProduct(productId);
    setPage("check");
    setMenu(false);
    window.scrollTo({ top: 0 });
  };
  const goPage = (p: Page) => {
    if (p !== "check") setCheckProduct(null);
    setPage(p);
    setMenu(false);
    window.scrollTo({ top: 0 });
  };
  const signOut = () => {
    setAuth(null);
    setMenu(false);
    setPage("dash");
    setViewAs(false);
    setMode("login");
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
  const smooth = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth") as ScrollBehavior;
  const scrollTo = (id: string) => {
    const go = () => document.getElementById("nr-" + id)?.scrollIntoView({ behavior: smooth(), block: "start" });
    if (mode === "client" && page !== "dash") {
      setPage("dash");
      window.setTimeout(go, 60);
    } else go();
  };
  const toOffer = () => {
    if (mode !== "client") return goMode("client");
    scrollTo(client.access[platform].length < NICHES.length ? "locked" : "overview");
  };

  const initials = (c: Client) => c.name[lang].slice(0, 1) + c.shop.slice(0, 1);

  return (
    <div className="nr">
      <OfferBar lang={lang} onCta={mode === "admin" || mode === "mech" ? undefined : toOffer} />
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
          {mode === "client" && (
            <nav className="nr-nav nr-nav--account nr-nav--tools" aria-label={chk[lang].nav}>
              <button className="nr-nav__a" aria-current={page === "check" ? "page" : undefined} onClick={() => goCheck(null)}>
                {chk[lang].nav}
                <span className="nr-new">new</span>
              </button>
            </nav>
          )}
          {mode === "client" && (
            <nav className="nr-nav nr-nav--account" aria-label={t.account.menu}>
              <span className="nr-label">{t.account.menu}</span>
              <button className="nr-nav__a" aria-current={page === "billing" ? "page" : undefined} onClick={() => goPage("billing")}>
                {t.account.balance}
                <span className="nr-nav__meta nr-num">{f.money2(client.balance)}</span>
              </button>
              <button className="nr-nav__a" aria-current={page === "settings" ? "page" : undefined} onClick={() => goPage("settings")}>
                {t.account.settings}
              </button>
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
            <p className="nr-protonote">{t.prototypeNote}</p>
            <a className="nr-tosite" href={lang === "uk" ? "/uk" : "/"}>
              ‹ {t.toSite}
            </a>
          </div>
        </aside>

        <div className="nr-main">
          <header className="nr-top">
            {mode === "client" && page === "dash" ? (
              <label className="nr-search">
                <span className="sr-only">{t.search}</span>
                <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} />
              </label>
            ) : (
              <span className="nr-top__title">{mode === "login" ? t.product : mode === "client" ? (page === "check" ? chk[lang].nav : t.pages[page === "dash" ? "dashboard" : page]) : t.modes[mode]}</span>
            )}
            {((mode === "client" && page === "dash") || mode === "admin") && (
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
            {((mode === "client" && (page === "dash" || page === "check")) || mode === "admin") && (
              <div className="nr-platform" role="group" aria-label={t.x.platform}>
                {PLATFORMS.map((p) => (
                  <button key={p} className="nr-platform__b" aria-pressed={platform === p} onClick={() => setPlatform(p)}>
                    {PLATFORM_NAME[p]}
                    {mode === "client" && <span className="nr-platform__n">{client.access[p].length}</span>}
                  </button>
                ))}
              </div>
            )}
            {mode === "client" && (
              <div className={"nr-user" + (page !== "dash" ? " nr-user--push" : "")} ref={menuRef}>
                <button className={"nr-balance" + (client.balance < planPrice(client.access) ? " is-low" : "")} onClick={() => goPage("billing")} title={t.account.balance}>
                  <span className="nr-balance__l">{t.account.balance}</span>
                  <b className="nr-num">{f.money2(client.balance)}</b>
                </button>
                <button className="nr-balance__add" onClick={() => setTopup({})} aria-label={t.account.topUp}>
                  +
                </button>
                <button className="nr-userbtn" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
                  <span className="nr-user__shop">{client.shop}</span>
                  <span className="nr-avatar" aria-hidden="true">
                    {initials(client)}
                  </span>
                </button>
                {menu && (
                  <div className="nr-menu" role="menu" aria-label={t.account.menu}>
                    <div className="nr-menu__head">
                      <b>{client.name[lang]}</b>
                      <span className="nr-muted nr-small">{client.email}</span>
                    </div>
                    <button role="menuitem" onClick={() => goPage("dash")}>
                      {t.pages.dashboard}
                    </button>
                    <button role="menuitem" onClick={() => goPage("billing")}>
                      {t.account.balance} <span className="nr-num nr-muted">{f.money2(client.balance)}</span>
                    </button>
                    <button role="menuitem" onClick={() => goPage("settings")}>
                      {t.account.settings}
                    </button>
                    <button role="menuitem" className="nr-menu__out" onClick={signOut}>
                      {t.account.signOut}
                    </button>
                  </div>
                )}
              </div>
            )}
          </header>

          <main className="nr-content">
            {viewAs && mode === "client" && (
              <div className="nr-viewas">
                <span>{t.viewAs}</span>
                <button className="nr-btn nr-btn--ghost" onClick={() => (setViewAs(false), setPage("dash"), setMode("admin"))}>
                  {t.back}
                </button>
              </div>
            )}
            {mode === "login" && (
              <Login
                lang={lang}
                clients={clients}
                onClient={(id) => {
                  const c = clients.find((x) => x.id === id)!;
                  setAuth({ role: "client", id });
                  setClientId(id);
                  setPlatform(c.access.shopify.length || !c.access.amazon.length ? "shopify" : "amazon");
                  setPage("dash");
                  setMode("client");
                }}
                onAdmin={() => (setAuth({ role: "admin" }), setMode("admin"))}
              />
            )}
            {mode === "client" && page === "dash" && (
              <ClientView
                key={client.id}
                lang={lang}
                client={client}
                platform={platform}
                week={week}
                q={q}
                published={published}
                onUnlock={(p, k) => unlock(client.id, p, k)}
                onTopUp={(need, p, k) => setTopup({ need, then: { p, k } })}
                onCheck={goCheck}
              />
            )}
            {mode === "client" && page === "check" && (
              <ProductCheck
                lang={lang}
                client={client}
                platform={platform}
                initialProduct={checkProduct}
                onPay={(amount, name) => {
                  if (amount <= 0) return 0;
                  if (amount > client.balance + 1e-9) return amount - client.balance;
                  update(client.id, (c) => ({
                    ...c,
                    balance: Math.round((c.balance - amount) * 100) / 100,
                    tx: [{ id: txId(), date: new Date().toISOString(), kind: "check", amount: -amount, note: name } as Tx, ...c.tx],
                  }));
                  return 0;
                }}
                onTopUp={(need) => setTopup({ need })}
                onSave={(run) => update(client.id, (c) => ({ ...c, checks: c.checks.some((x) => x.id === run.id) ? c.checks.map((x) => (x.id === run.id ? run : x)) : [run, ...c.checks] }))}
              />
            )}
            {mode === "client" && page === "billing" && (
              <BillingView
                lang={lang}
                client={client}
                onTopUp={() => setTopup({})}
                onAutoRenew={(v) => update(client.id, (c) => ({ ...c, autoRenew: v }))}
                onManage={() => scrollTo("locked")}
              />
            )}
            {mode === "client" && page === "settings" && <SettingsView lang={lang} client={client} clients={clients} onSave={(fn) => update(client.id, fn)} onSaved={say} />}
            {mode === "admin" && (
              <AdminView
                lang={lang}
                clients={clients}
                sel={adminSel}
                week={week}
                platform={platform}
                onPlatform={setPlatform}
                draft={draft}
                published={published}
                publishedAt={publishedAt[platform + ":" + week]}
                onDraft={(key, ov) => setDraft((d) => ({ ...d, [key]: ov }))}
                onPublish={() => {
                  const keys = productsOf(platform).map((p) => ovKey(p.id, week));
                  setPublished((pub) => {
                    const next = { ...pub };
                    keys.forEach((k) => (draft[k] ? (next[k] = draft[k]) : delete next[k]));
                    return next;
                  });
                  setPublishedAt((m) => ({ ...m, [platform + ":" + week]: new Date().toISOString() }));
                  say(t.pub.done);
                }}
                onSel={setAdminSel}
                onNiches={setNiches}
                onCredit={(id) => (update(id, (c) => ({ ...c, balance: Math.round((c.balance + 29) * 100) / 100, tx: [{ id: txId(), date: new Date().toISOString(), kind: "credit", amount: 29 } as Tx, ...c.tx] })), say(t.admin.credited))}
                onAdd={(c) => (setClients((cs) => [...cs, c]), setAdminSel(c.id))}
                onViewAs={(id) => {
                  const c = clients.find((x) => x.id === id)!;
                  if (!c.access[platform].length && c.access[platform === "shopify" ? "amazon" : "shopify"].length) setPlatform(platform === "shopify" ? "amazon" : "shopify");
                  setClientId(id);
                  setViewAs(true);
                  setPage("dash");
                  setMode("client");
                  window.scrollTo({ top: 0 });
                }}
              />
            )}
            {mode === "mech" && <Mechanics lang={lang} />}
          </main>
        </div>
      </div>
      {topup && <TopUpModal lang={lang} need={topup.need} onPay={payTopup} onClose={() => setTopup(null)} />}
      <div className="nr-toast" role="status" aria-live="polite">
        {toast}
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
                <span className="nr-chip">{accessLabel(c.access, lang)}</span>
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
function Delta({ v, f }: { v: number; f: ReturnType<typeof useFmt> }) {
  const r = Math.round(v * 100);
  return <span className={"nr-delta " + (r > 0 ? "is-up" : r < 0 ? "is-down" : "")}>{f.pct(v)}</span>;
}

const LEVEL_TONE: Record<Level, string> = { low: "low", mid: "mid", high: "high" };
const REC_TONE: Record<Rec, string> = { test: "low", watch: "mid", avoid: "high" };

function CompBadge({ c, lang, short }: { c: Level; lang: Lang; short?: boolean }) {
  return <span className={"nr-badge nr-badge--" + LEVEL_TONE[c]}>{short ? nr[lang].compShort[c] : nr[lang].comp[c]}</span>;
}
function RecBadge({ rec, lang }: { rec: Rec; lang: Lang }) {
  return <span className={"nr-badge nr-rec nr-badge--" + REC_TONE[rec]}>{nr[lang].x.rec[rec]}</span>;
}
/** ads level for Shopify: more ads = more pressure, so "high" is the warning tone */
function LevelText({ l, lang }: { l: Level; lang: Lang }) {
  return <span className={"nr-level nr-level--" + l}>{nr[lang].compShort[l]}</span>;
}
function BsrTrend({ v, f, lang }: { v: number; f: ReturnType<typeof useFmt>; lang: Lang }) {
  // lower rank number = better, so a negative change is an improvement
  const better = v < -0.005;
  const worse = v > 0.005;
  return (
    <span className={"nr-delta " + (better ? "is-up" : worse ? "is-down" : "")} title={nr[lang].x.bsrHint}>
      {better ? "↑ " : worse ? "↓ " : ""}
      {f.pct(Math.abs(v)).replace("+", "")}
    </span>
  );
}

/** "Pets · Home · Amazon: Gadgets" */
const accessLabel = (a: Access, lang: Lang) =>
  PLATFORMS.filter((p) => a[p].length)
    .map((p) => `${PLATFORM_NAME[p]}: ${a[p].map((k) => nicheName(k, lang)).join(", ")}`)
    .join(" · ") || "—";

const commentText = (c: Row["comment"], lang: Lang) => (c == null ? "" : typeof c === "string" ? c : c[lang]);

/** index number with a popover: the four components and their weights */
function IndexBadge({ score, lang }: { score: Score; lang: Lang }) {
  const x = nr[lang].x;
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const show = () => {
    const r = btn.current!.getBoundingClientRect();
    const left = Math.min(Math.max(8, r.left + r.width / 2 - 145), window.innerWidth - 298);
    const below = r.bottom + 8 + 180 < window.innerHeight;
    setPos({ top: below ? r.bottom + 8 : r.top - 8 - 176, left });
  };
  useEffect(() => {
    if (!pos) return;
    const hide = () => setPos(null);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    return () => (window.removeEventListener("scroll", hide, true), window.removeEventListener("resize", hide));
  }, [pos]);
  const tone = REC_TONE[score.rec];
  return (
    <>
      <button
        ref={btn}
        type="button"
        className={"nr-idx nr-idx--" + tone}
        aria-expanded={!!pos}
        aria-label={`${x.indexName} ${score.index}. ${x.partsHint}`}
        onMouseEnter={show}
        onMouseLeave={() => setPos(null)}
        onFocus={show}
        onBlur={() => setPos(null)}
        onClick={(e) => (e.stopPropagation(), pos ? setPos(null) : show())}
      >
        {score.index}
      </button>
      {pos && (
        <span className="nr-idxpop" role="tooltip" style={{ top: pos.top, left: pos.left }}>
          <b>
            {x.indexName}: {score.index}
          </b>
          <span className="nr-small nr-muted">{x.partsHint}</span>
          {(Object.keys(INDEX_WEIGHTS) as IndexPart[]).map((k) => (
            <span key={k} className="nr-idxpop__row">
              <span>{x.parts[k]}</span>
              <span className="nr-idxpop__bar" aria-hidden="true">
                <i style={{ width: `${score.parts[k]}%` }} />
              </span>
              <span className="nr-num">{score.parts[k]}</span>
              <span className="nr-small nr-muted">{x.weight(Math.round(INDEX_WEIGHTS[k] * 100))}</span>
            </span>
          ))}
        </span>
      )}
    </>
  );
}

function Comment({ text, lang }: { text: string; lang: Lang }) {
  return (
    <details className="nr-cmt" onClick={(e) => e.stopPropagation()}>
      <summary>{nr[lang].x.comment}</summary>
      <p>{text}</p>
    </details>
  );
}

/** ranges instead of exact estimates */
function useRanges(lang: Lang) {
  const n = (v: number) => (lang === "uk" ? String(v).replace(".", ",") : String(v));
  const k = (v: number) => n(v / 1000);
  const K = lang === "uk" ? " тис." : "K";
  return {
    revenue: (v: number) => {
      const i = binOf(v, REVENUE_BINS);
      if (i === 0) return `<$${k(REVENUE_BINS[0])}${K}`;
      if (i === REVENUE_BINS.length) return `>$${k(REVENUE_BINS[i - 1])}${K}`;
      return `$${k(REVENUE_BINS[i - 1])}–${k(REVENUE_BINS[i])}${K}`;
    },
    units: (v: number) => {
      const i = binOf(v, UNITS_BINS);
      const u = (x: number) => (x < 1000 ? n(x) : k(x) + K);
      if (i === 0) return `<${u(UNITS_BINS[0])}`;
      if (i === UNITS_BINS.length) return `>${u(UNITS_BINS[i - 1])}`;
      const lo = UNITS_BINS[i - 1],
        hi = UNITS_BINS[i];
      return lo < 1000 && hi >= 1000 ? `${n(lo)}–${n(hi).replace(/\B(?=(\d{3})+(?!\d))/g, lang === "uk" ? " " : ",")}` : lo >= 1000 ? `${k(lo)}–${k(hi)}${K}` : `${n(lo)}–${n(hi)}`;
    },
  };
}

type SortKey = "product" | "niche" | "price" | "revenue" | "growth" | "comp" | "margin" | "extra" | "index" | "rec";
const LV: Record<Level, number> = { low: 0, mid: 1, high: 2 };
const RV: Record<Rec, number> = { test: 0, watch: 1, avoid: 2 };

/* ---------------- Client dashboard ---------------- */
function ClientView({
  lang,
  client,
  platform,
  week,
  q,
  published,
  onUnlock,
  onTopUp,
  onCheck,
}: {
  lang: Lang;
  client: Client;
  platform: Platform;
  week: number;
  q: string;
  published: Overrides;
  onUnlock: (p: Platform, k: NicheKey) => number;
  onTopUp: (need: number, p: Platform, k: NicheKey) => void;
  onCheck: (productId: string | null) => void;
}) {
  const t = nr[lang];
  const x = t.x;
  const f = useFmt(lang);
  const rg = useRanges(lang);
  const [filter, setFilter] = useState<NicheKey | "all">("all");
  const [picked, setPicked] = useState<string | null>(null);
  const [buying, setBuying] = useState<NicheKey | null>(null);
  const [recFilter, setRecFilter] = useState<Rec | "all">("all");
  const [sort, setSort] = useState<{ k: SortKey; dir: 1 | -1 }>({ k: "index", dir: -1 });
  useEffect(() => setFilter("all"), [platform]);
  const open = client.access[platform];
  const active = filter === "all" ? open : open.includes(filter) ? [filter] : open;
  const products = productsOf(platform).filter((p) => active.includes(p.niche));
  const query = q.trim().toLowerCase();
  const visible = query ? products.filter((p) => p.name[lang].toLowerCase().includes(query) || p.name.en.toLowerCase().includes(query)) : products;
  const rows = rowsFor(visible, week, published);
  const prevRows = week > 0 ? rowsFor(visible, week - 1, published) : null;
  const total = (rs: Row[], k: "revenue" | "sold") => rs.reduce((s, r) => s + r[k], 0);
  const rev = total(rows, "revenue"),
    sold = total(rows, "sold");
  const revPrev = rows.reduce((s, r) => s + r.prev, 0);
  const soldPrev = prevRows ? total(prevRows, "sold") : rows.reduce((s, r) => s + Math.round(r.prev / r.p.price), 0);
  const aov = sold ? rev / sold : 0,
    aovPrev = soldPrev ? revPrev / soldPrev : 0;
  const compAvg = rows.length ? rows.reduce((s, r) => s + LV[r.comp], 0) / rows.length : 0;
  const compLevel: Level = compAvg < 0.67 ? "low" : compAvg < 1.34 ? "mid" : "high";
  const toTest = rows.filter((r) => r.rec === "test").length;
  const hist = (fn: (w: number) => number) => Array.from({ length: WEEKS }, (_, w) => fn(w));
  const revHist = hist((w) => visible.reduce((s, p) => s + p.history[w + 1], 0));
  const soldHist = hist((w) => visible.reduce((s, p) => s + Math.round(p.history[w + 1] / p.price), 0));
  const aovHist = revHist.map((r, i) => (soldHist[i] ? r / soldHist[i] : 0));
  const best = [...rows].sort((a, b) => b.score.index - a.score.index)[0];
  const top = [...rows].sort((a, b) => b.score.index - a.score.index).slice(0, 10);
  const wins = opportunities(rows);
  const series: Series[] = active.map((k) => {
    const v = nicheDemand(platform, k);
    const n = NICHES.find((nn) => nn.key === k)!;
    return { key: k, label: n.name[lang], short: n.short[lang], values: v, growth: v[WEEKS - 1] / 100 - 1, leader: false };
  });
  if (series.length > 1) series.reduce((a, b) => (b.growth > a.growth ? b : a)).leader = true;
  const shares = stateShares(client.id + ":" + platform + ":" + active.join(","));
  const locked = NICHES.filter((n) => !open.includes(n.key));
  const n = nicheCount(client.access);
  const cur = planPrice(client.access);
  const next = f.date(nextCharge());

  const extraKey = platform === "shopify" ? "ads" : "bsr";
  const sortVal = (r: Row, k: SortKey): number | string => {
    switch (k) {
      case "product":
        return r.p.name[lang];
      case "niche":
        return nicheName(r.p.niche, lang);
      case "price":
        return r.p.price;
      case "revenue":
        return r.revenue;
      case "growth":
        return r.growth;
      case "comp":
        return LV[r.comp];
      case "margin":
        return r.margin;
      case "extra":
        return r.ads ? LV[r.ads] : -(r.bsr ?? 0);
      case "index":
        return r.score.index;
      case "rec":
        return RV[r.rec];
    }
  };
  const tableRows = rows
    .filter((r) => recFilter === "all" || r.rec === recFilter)
    .sort((a, b) => {
      const va = sortVal(a, sort.k),
        vb = sortVal(b, sort.k);
      const d = typeof va === "string" ? va.localeCompare(vb as string, lang) : (va as number) - (vb as number);
      return d * sort.dir;
    });
  const cols: [SortKey, string][] = [
    ["product", x.cols.product],
    ["niche", x.cols.niche],
    ["price", x.cols.price],
    ["revenue", x.cols.revenue],
    ["growth", x.cols.growth],
    ["comp", x.cols.comp],
    ["margin", x.cols.margin],
    ["extra", x.cols[extraKey]],
    ["index", x.cols.index],
    ["rec", x.cols.rec],
  ];
  const sortBy = (k: SortKey) => setSort((s) => (s.k === k ? { k, dir: (s.dir * -1) as 1 | -1 } : { k, dir: k === "product" || k === "niche" || k === "rec" || k === "comp" ? 1 : -1 }));

  const buyCharge = buying ? unlockCharge(client.access, platform, buying) : 0;
  const short = Math.max(0, buyCharge - client.balance);
  const after = buying ? withNiche(client.access, platform, buying) : client.access;
  const buy = (k: NicheKey) => {
    const missing = onUnlock(platform, k);
    setBuying(null);
    if (missing > 0) onTopUp(missing, platform, k);
  };
  const lockLabel = n === 0 ? t.locked.start(f.fm(promoPrice(withNiche(client.access, platform, "pets")))) : n < 3 ? t.locked.free : t.locked.buy;

  return (
    <div className="nr-stack">
      <div id="nr-overview" className="nr-plan">
        <div>
          <b>{client.name[lang]}</b> · {client.shop} · <span className="nr-muted">{f.week(week)}</span>
        </div>
        <div className="nr-plan__right">
          {x.plan(n, client.access.shopify.length, client.access.amazon.length)}
          {n > 0 && (
            <>
              {" · "}
              <b>{f.fm(promoPrice(client.access))}</b> <s className="nr-muted">{f.fm(cur)}</s>
              {t.admin.perMonth}
            </>
          )}
        </div>
      </div>

      {open.length === 0 ? (
        <p className="nr-note">{x.empty(PLATFORM_NAME[platform])}</p>
      ) : (
        <>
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

          {best && (
            <h1 className="nr-headline">
              {x.headline(best.p.name[lang], best.score.index, x.rec[best.rec])}
            </h1>
          )}

          <div className="nr-kpis nr-kpis--5">
            <Kpi label={x.kpi.revenue} value={"≈\u00a0" + f.compact(rev)} delta={revPrev ? rev / revPrev - 1 : 0} spark={revHist} t={t} f={f} />
            <Kpi label={x.kpi.sold} value={"≈\u00a0" + f.compactNum(sold)} delta={soldPrev ? sold / soldPrev - 1 : 0} spark={soldHist} t={t} f={f} />
            <Kpi label={x.kpi.aov} value={"≈\u00a0" + f.money(aov)} delta={aovPrev ? aov / aovPrev - 1 : 0} spark={aovHist} t={t} f={f} />
            <div className="nr-card nr-kpi">
              <span className="nr-label">{x.kpi.comp}</span>
              <b className={"nr-kpi__v nr-level--" + compLevel}>{t.compShort[compLevel]}</b>
            </div>
            <div className="nr-card nr-kpi">
              <span className="nr-label">{x.kpi.toTest}</span>
              <b className="nr-kpi__v nr-up">{toTest}</b>
              <span className="nr-small nr-muted">{x.kpi.toTestSub(rows.length)}</span>
            </div>
          </div>

          <div className="nr-grid2">
            <Panel id="dynamics" title={x.dyn.title} sub={x.dyn.sub}>
              <LineChart series={series} xLabels={Array.from({ length: WEEKS }, (_, w) => f.weekShort(w))} selected={week} fmtMoney={(v) => f.num(v)} fmtPct={(v) => f.pct(v)} selectedLabel={t.dyn.selected} fromMin />
            </Panel>
            <Panel id="states" title={t.states.title} sub={platform === "amazon" ? x.statesAmazon : t.states.sub} aside={<span className="nr-chip">{t.estimate}</span>}>
              <StateMap shares={shares} lang={lang} f={f} />
            </Panel>
          </div>

          <div className="nr-grid2">
            <Panel id="top" title={x.top.title} sub={x.top.sub}>
              <ol className="nr-bars nr-bars--idx">
                {top.map((r, i) => (
                  <li key={r.p.id} className={i === 0 ? "is-first" : i < 3 ? "is-second" : ""}>
                    <span className="nr-bars__name">{r.p.name[lang]}</span>
                    <span className="nr-bars__track" aria-hidden="true">
                      <i style={{ width: `${r.score.index}%` }} />
                    </span>
                    <span className="nr-num nr-bars__idx">{r.score.index}</span>
                    <span className="nr-num nr-muted nr-small">{rg.revenue(r.revenue)}</span>
                    <Delta v={r.growth} f={f} />
                  </li>
                ))}
              </ol>
            </Panel>
            <Panel id="windows" title={t.windows.title} sub={x.windows.sub}>
              {wins.length === 0 ? (
                <p className="nr-muted">{t.windows.empty}</p>
              ) : (
                <ul className="nr-wins">
                  {wins.map((r) => (
                    <li key={r.p.id} className="nr-win">
                      <b>{r.p.name[lang]}</b>
                      <IndexBadge score={r.score} lang={lang} />
                      <span className="nr-muted nr-small">
                        {rg.revenue(r.revenue)} · {t.windows.margin} {Math.round(r.margin * 100)}% · <CompBadge c={r.comp} lang={lang} short />
                      </span>
                      <Delta v={r.growth} f={f} />
                      {r.comment && (
                        <blockquote className="nr-quote">
                          <span className="nr-label">{x.comment}</span>
                          {commentText(r.comment, lang)}
                        </blockquote>
                      )}
                      <button className="nr-win__check" onClick={() => onCheck(r.p.id)}>
                        {chk[lang].cta} ›
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>

          <Panel id="table" title={t.table.title} sub={t.table.sub}>
            <div className="nr-filters" role="group" aria-label={x.recFilter}>
              {(["all", "test", "watch", "avoid"] as const).map((k) => (
                <button key={k} className="nr-filter" aria-pressed={recFilter === k} onClick={() => setRecFilter(k)}>
                  {k === "all" ? x.recAll : x.rec[k]}
                  <span className="nr-filter__n">{k === "all" ? rows.length : rows.filter((r) => r.rec === k).length}</span>
                </button>
              ))}
            </div>
            {tableRows.length === 0 ? (
              <p className="nr-muted">{t.table.empty}</p>
            ) : (
              <div className="nr-tablewrap">
                <table className="nr-table nr-table--idx">
                  <thead>
                    <tr>
                      {cols.map(([k, label]) => (
                        <th key={k} scope="col" aria-sort={sort.k === k ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
                          <button className="nr-sort" onClick={() => sortBy(k)} title={x.sortBy(label)}>
                            {label}
                            <span aria-hidden="true">{sort.k === k ? (sort.dir === 1 ? " ↑" : " ↓") : ""}</span>
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tableRows.map((r) => (
                      <tr key={r.p.id} className={picked === r.p.id ? "is-picked" : ""} onClick={() => setPicked(picked === r.p.id ? null : r.p.id)} aria-selected={picked === r.p.id}>
                        <th scope="row" data-label={x.cols.product}>
                          <button className="nr-rowbtn" onClick={(e) => (e.stopPropagation(), setPicked(picked === r.p.id ? null : r.p.id))} aria-pressed={picked === r.p.id}>
                            {r.p.name[lang]}
                          </button>
                        </th>
                        <td data-label={x.cols.niche}>{nicheName(r.p.niche, lang)}</td>
                        <td data-label={x.cols.price} className="nr-num">
                          {f.money(r.p.price)}
                        </td>
                        <td data-label={x.cols.revenue} className="nr-num">
                          {rg.revenue(r.revenue)}
                        </td>
                        <td data-label={x.cols.growth}>
                          <Delta v={r.growth} f={f} />
                        </td>
                        <td data-label={x.cols.comp}>
                          <CompBadge c={r.comp} lang={lang} short />
                        </td>
                        <td data-label={x.cols.margin} className="nr-num">
                          {Math.round(r.margin * 100)}%
                        </td>
                        <td data-label={x.cols[extraKey]}>{r.ads ? <LevelText l={r.ads} lang={lang} /> : <BsrTrend v={r.bsr ?? 0} f={f} lang={lang} />}</td>
                        <td data-label={x.cols.index}>
                          <IndexBadge score={r.score} lang={lang} />
                        </td>
                        <td data-label={x.cols.rec} className="nr-reccell">
                          <RecBadge rec={r.rec} lang={lang} />
                          {r.comment && <Comment text={commentText(r.comment, lang)} lang={lang} />}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="nr-small nr-muted">{x.marginNote[platform]}</p>
          </Panel>
        </>
      )}

      {locked.length > 0 && (
        <Panel id="locked" title={`${t.locked.title} · ${PLATFORM_NAME[platform]}`} sub={t.locked.sub}>
          <div className="nr-locked">
            {locked.map((nn) => {
              const tz = teaser(platform, nn.key, week);
              return (
                <div key={nn.key} className="nr-lockcard">
                  <div className="nr-lockcard__preview" aria-hidden="true">
                    {[0.9, 0.7, 0.55, 0.4].map((w, i) => (
                      <i key={i} style={{ width: `${w * 100}%` }} />
                    ))}
                  </div>
                  <b>{nn.name[lang]}</b>
                  <span className="nr-small nr-muted">{tz.tests > 0 ? x.teaserTests(tz.tests) : tz.hot > 0 ? t.locked.teaserHot(tz.hot) : t.locked.teaserLeader(f.pct(tz.leaderGrowth))}</span>
                  <button className="nr-btn nr-btn--ghost" onClick={() => setBuying(nn.key)}>
                    {lockLabel}
                  </button>
                </div>
              );
            })}
          </div>
        </Panel>
      )}

      <p className="nr-footnote">{x.footer}</p>

      {buying && (
        <Modal title={t.buy.title(`${nicheName(buying, lang)} · ${PLATFORM_NAME[platform]}`)} onClose={() => setBuying(null)} closeLabel={t.close}>
          <dl className="nr-bill">
            <div>
              <dt>{t.buy.chargeNow}</dt>
              <dd className="nr-num">{buyCharge > 0 ? <b>{f.money2(buyCharge)}</b> : <span>{t.buy.free}</span>}</dd>
            </div>
            <div>
              <dt>{t.buy.thisMonth}</dt>
              <dd className="nr-num">
                <b>{f.fm(promoPrice(after))}</b> <s className="nr-muted">{f.fm(planPrice(after))}</s>
              </dd>
            </div>
            <div>
              <dt>{t.buy.fromNext(next)}</dt>
              <dd className="nr-num">
                <span className="nr-muted">{f.fm(cur)} → </span>
                {f.fm(planPrice(after))}
                {t.admin.perMonth}
              </dd>
            </div>
            <div>
              <dt>{t.account.balance}</dt>
              <dd className="nr-num">{short > 0 ? <span className="nr-down">{t.buy.short(f.money2(short))}</span> : t.buy.balanceAfter(f.money2(client.balance - buyCharge))}</dd>
            </div>
          </dl>
          <p className="nr-muted nr-small">{t.buy.note}</p>
          <div className="nr-row nr-wrap">
            <button className="nr-btn" onClick={() => buy(buying)}>
              {short > 0 ? t.buy.topUpFirst : buyCharge > 0 ? t.buy.pay : t.buy.unlockFree}
            </button>
            <button className="nr-btn nr-btn--ghost" onClick={() => setBuying(null)}>
              {t.buy.cancel}
            </button>
          </div>
        </Modal>
      )}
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
  platform,
  onPlatform,
  draft,
  published,
  publishedAt,
  onDraft,
  onPublish,
  onSel,
  onNiches,
  onCredit,
  onAdd,
  onViewAs,
}: {
  lang: Lang;
  clients: Client[];
  sel: string;
  week: number;
  platform: Platform;
  onPlatform: (p: Platform) => void;
  draft: Overrides;
  published: Overrides;
  publishedAt?: string;
  onDraft: (key: string, ov: Override) => void;
  onPublish: () => void;
  onSel: (id: string) => void;
  onNiches: (id: string, p: Platform, n: NicheKey[]) => void;
  onCredit: (id: string) => void;
  onAdd: (c: Client) => void;
  onViewAs: (id: string) => void;
}) {
  const t = nr[lang];
  const a = t.admin;
  const f = useFmt(lang);
  const c = clients.find((x) => x.id === sel) || clients[0];
  const mrr = clients.reduce((s, x) => s + planPrice(x.access), 0);
  const openTotal = clients.reduce((s, x) => s + nicheCount(x.access), 0);
  const mine = c.access[platform];
  const set = (list: NicheKey[]) => onNiches(c.id, platform, list);
  const [form, setForm] = useState({ name: "", shop: "", email: "" });
  const [formErr, setFormErr] = useState(false);
  const [created, setCreated] = useState<{ email: string; pass: string } | null>(null);
  const [upload, setUpload] = useState<string>("");
  const [over, setOver] = useState<"all" | "open" | null>(null);

  const toggle = (k: NicheKey) => set(mine.includes(k) ? mine.filter((x) => x !== k) : [...mine, k]);
  const drop = (target: "all" | "open", k: NicheKey) => {
    if (target === "open" && !mine.includes(k)) set([...mine, k]);
    if (target === "all" && mine.includes(k)) set(mine.filter((x) => x !== k));
  };

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.shop.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setFormErr(true);
    setFormErr(false);
    const pass = genPassword(form.email);
    const id = "c" + Date.now();
    onAdd({ id, name: { en: form.name.trim(), uk: form.name.trim() }, shop: form.shop.trim(), email: form.email.trim(), password: pass, access: { shopify: [], amazon: [] }, checks: [], balance: 0, tx: [], autoRenew: true, notify: { issue: true, offers: true } });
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
      aria-label={`${nicheName(k, lang)} — ${mine.includes(k) ? a.all : a.openTo}`}
    >
      {nicheName(k, lang)}
      <span aria-hidden="true">{mine.includes(k) ? "‹" : "›"}</span>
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
                    <span className="nr-small nr-muted nr-block">{accessLabel(x.access, lang)}</span>
                  </span>
                  <span className="nr-num nr-right">
                    {f.money(planPrice(x.access))}
                    {a.perMonth}
                    <span className={"nr-small nr-block " + (x.balance < planPrice(x.access) ? "nr-down" : "nr-muted")}>
                      {a.balance} {f.money2(x.balance)}
                    </span>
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
            {a.total}: {f.money(planPrice(c.access))}
            {a.perMonth}
          </span>
        }
      >
        <div className="nr-tabs" role="tablist" aria-label={t.x.platform}>
          {PLATFORMS.map((p) => (
            <button key={p} role="tab" className="nr-tab" aria-selected={platform === p} onClick={() => onPlatform(p)}>
              {PLATFORM_NAME[p]} <span className="nr-platform__n">{c.access[p].length}</span>
            </button>
          ))}
        </div>
        <div className="nr-board">
          {col("all", a.all, NICHES.map((n) => n.key).filter((k) => !mine.includes(k)))}
          {col("open", a.openTo, mine)}
        </div>
        <div className="nr-row nr-wrap">
          <button className="nr-btn" onClick={() => onViewAs(c.id)}>
            {a.viewAsClient}
          </button>
          <button className="nr-btn nr-btn--ghost" onClick={() => set(NICHES.map((n) => n.key))}>
            {a.openAll}
          </button>
          <button className="nr-btn nr-btn--ghost" onClick={() => set([])}>
            {a.closeAll}
          </button>
          <button className="nr-btn nr-btn--ghost" onClick={() => onCredit(c.id)}>
            {a.credit}
          </button>
          <span className="nr-chip nr-num">
            {a.balance}: {f.money2(c.balance)}
          </span>
        </div>
      </Panel>

      <Panel id="data" title={`${a.data} · ${PLATFORM_NAME[platform]}`} sub={t.pub.upload}>
        <label
          className="nr-drop"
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
        <PublishList lang={lang} platform={platform} week={week} draft={draft} published={published} publishedAt={publishedAt} onDraft={onDraft} onPublish={onPublish} />
      </Panel>
    </div>
  );
}

/* ---------------- Admin: review and publish the week ---------------- */
function PublishList({
  lang,
  platform,
  week,
  draft,
  published,
  publishedAt,
  onDraft,
  onPublish,
}: {
  lang: Lang;
  platform: Platform;
  week: number;
  draft: Overrides;
  published: Overrides;
  publishedAt?: string;
  onDraft: (key: string, ov: Override) => void;
  onPublish: () => void;
}) {
  const t = nr[lang];
  const x = t.x;
  const f = useFmt(lang);
  const sc = scores(platform, week);
  const list = productsOf(platform)
    .map((p) => ({ p, s: sc.get(p.id)! }))
    .sort((a, b) => b.s.index - a.s.index)
    .slice(0, 12);
  const same = (a?: Override, b?: Override) => (a?.rec ?? "") === (b?.rec ?? "") && commentText(a?.comment ?? null, lang) === commentText(b?.comment ?? null, lang);
  const changes = productsOf(platform).filter((p) => !same(draft[ovKey(p.id, week)], published[ovKey(p.id, week)])).length;
  return (
    <div className="nr-publish">
      <div className="nr-panel__head">
        <div>
          <h3 className="nr-h3">{t.pub.title}</h3>
          <p className="nr-small nr-muted">{t.pub.sub}</p>
        </div>
      </div>
      <ol className="nr-publist">
        {list.map(({ p, s: score }) => {
          const key = ovKey(p.id, week);
          const ov = draft[key] ?? {};
          const text = commentText(ov.comment ?? null, lang);
          return (
            <li key={p.id}>
              <div className="nr-publist__head">
                <IndexBadge score={score} lang={lang} />
                <span>
                  <b>{p.name[lang]}</b>
                  <span className="nr-small nr-muted nr-block">{nicheName(p.niche, lang)}</span>
                </span>
                <label className="nr-field nr-field--inline">
                  <span className="sr-only">{x.cols.rec}</span>
                  <select value={ov.rec ?? ""} onChange={(e) => onDraft(key, { ...ov, rec: (e.target.value || undefined) as Rec | undefined })}>
                    <option value="">{t.pub.auto(x.rec[recFor(score.index)])}</option>
                    {(["test", "watch", "avoid"] as const).map((r) => (
                      <option key={r} value={r}>
                        {x.rec[r]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="nr-field">
                <span className="sr-only">{x.comment}</span>
                <textarea rows={2} maxLength={COMMENT_MAX} placeholder={t.pub.commentPh} value={text} onChange={(e) => onDraft(key, { ...ov, comment: e.target.value || undefined })} />
                <small className="nr-muted nr-right">
                  {text.length}/{COMMENT_MAX}
                </small>
              </label>
            </li>
          );
        })}
      </ol>
      <div className="nr-row nr-wrap">
        <button className="nr-btn" onClick={onPublish} disabled={changes === 0}>
          {t.pub.publish}
        </button>
        <span className={"nr-small " + (changes ? "nr-warn" : "nr-muted")}>{changes ? t.pub.changes(changes) : publishedAt ? t.pub.published(f.date(publishedAt)) : ""}</span>
      </div>
    </div>
  );
}

/* ---------------- Balance & billing ---------------- */
function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <label className="nr-toggle">
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="nr-toggle__ui" aria-hidden="true" />
      <span>
        {label}
        {hint && <span className="nr-small nr-muted nr-block">{hint}</span>}
      </span>
    </label>
  );
}

function BillingView({ lang, client, onTopUp, onAutoRenew, onManage }: { lang: Lang; client: Client; onTopUp: () => void; onAutoRenew: (v: boolean) => void; onManage: () => void }) {
  const t = nr[lang];
  const b = t.billing;
  const f = useFmt(lang);
  const n = nicheCount(client.access);
  const regular = planPrice(client.access);
  const nowPrice = promoPrice(client.access);
  const nextDate = f.date(nextCharge());
  const months = regular > 0 ? Math.floor(client.balance / regular) : 0;
  const low = client.autoRenew && n > 0 && client.balance < regular;
  const label = (x: Tx) => (x.kind === "niche" && x.niche ? b.kinds.niche(`${nicheName(x.niche, lang)}${x.platform ? " · " + PLATFORM_NAME[x.platform] : ""}`) : x.kind === "niche" ? "" : x.kind === "check" ? chk[lang].tx(x.note ?? "") : b.kinds[x.kind]);
  return (
    <div className="nr-stack">
      <div className="nr-grid2">
        <section id="nr-balance" className="nr-card nr-panel nr-balancecard">
          <span className="nr-label">{b.balance}</span>
          <b className="nr-balancecard__v nr-num">{f.money2(client.balance)}</b>
          <p className="nr-muted nr-small">{n > 0 ? b.enough(months) : b.balanceSub}</p>
          <div className="nr-row nr-wrap">
            <button className="nr-btn" onClick={onTopUp}>
              {b.topUp}
            </button>
          </div>
          {low && <p className="nr-note nr-note--warn">{b.low(f.money2(regular - client.balance), nextDate)}</p>}
        </section>
        <section className="nr-card nr-panel">
          <div className="nr-panel__head">
            <h2 className="nr-h3">{b.sub}</h2>
            <button className="nr-btn nr-btn--ghost nr-btn--sm" onClick={onManage}>
              {b.manage}
            </button>
          </div>
          <dl className="nr-bill">
            <div>
              <dt>{b.niches}</dt>
              <dd>
                <b>{n}</b>
                <span className="nr-small nr-muted nr-block">{accessLabel(client.access, lang)}</span>
              </dd>
            </div>
            <div>
              <dt>{b.thisMonth}</dt>
              <dd className="nr-num">
                <b>{f.money2(nowPrice)}</b> {n > 0 && <s className="nr-muted">{f.money2(regular)}</s>}
                {n > 0 && <span className="nr-badge nr-badge--low nr-ml">{b.promoApplied}</span>}
              </dd>
            </div>
            <div>
              <dt>{b.next}</dt>
              <dd className="nr-num">
                {client.autoRenew ? (
                  <>
                    <b>{f.money2(regular)}</b> · {b.nextOn(nextDate)}
                  </>
                ) : (
                  "—"
                )}
              </dd>
            </div>
          </dl>
          <Toggle checked={client.autoRenew} onChange={onAutoRenew} label={b.autoRenew} hint={client.autoRenew ? b.autoRenewOn : b.autoRenewOff(nextDate)} />
        </section>
      </div>
      <Panel id="history" title={b.history}>
        <div className="nr-tablewrap">
          <table className="nr-table nr-table--plain nr-table--tx">
            <thead>
              <tr>
                <th scope="col">{b.cols.date}</th>
                <th scope="col">{b.cols.what}</th>
                <th scope="col" className="nr-right">
                  {b.cols.amount}
                </th>
              </tr>
            </thead>
            <tbody>
              {client.tx.length === 0 ? (
                <tr>
                  <td colSpan={3} className="nr-muted">
                    —
                  </td>
                </tr>
              ) : (
                client.tx.map((x) => (
                  <tr key={x.id}>
                    <td className="nr-num nr-muted">{f.dateShort(x.date)}</td>
                    <td>
                      {label(x)}
                      {x.promo && <span className="nr-badge nr-badge--low nr-ml">{b.promo}</span>}
                    </td>
                    <td className={"nr-num nr-right " + (x.amount > 0 ? "nr-up" : "")}>{f.signed(x.amount)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

/* ---------------- Account settings ---------------- */
function SettingsView({ lang, client, clients, onSave, onSaved }: { lang: Lang; client: Client; clients: Client[]; onSave: (fn: (c: Client) => Client) => void; onSaved: (m: string) => void }) {
  const t = nr[lang];
  const s = t.settings;
  const [prof, setProf] = useState({ name: client.name[lang], shop: client.shop, email: client.email });
  const [profErr, setProfErr] = useState("");
  const [pw, setPw] = useState({ cur: "", next: "", confirm: "" });
  const [pwErr, setPwErr] = useState("");
  const [pwOk, setPwOk] = useState(false);

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const email = prof.email.trim();
    if (!prof.name.trim() || !prof.shop.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setProfErr(s.required);
    if (clients.some((c) => c.id !== client.id && c.email.toLowerCase() === email.toLowerCase())) return setProfErr(s.required);
    setProfErr("");
    onSave((c) => ({ ...c, name: { ...c.name, [lang]: prof.name.trim() }, shop: prof.shop.trim(), email }));
    onSaved(s.saved);
  };
  const changePw = (e: React.FormEvent) => {
    e.preventDefault();
    setPwOk(false);
    if (pw.cur !== client.password) return setPwErr(s.wrongCurrent);
    if (pw.next.length < 8) return setPwErr(s.short);
    if (pw.next !== pw.confirm) return setPwErr(s.mismatch);
    setPwErr("");
    onSave((c) => ({ ...c, password: pw.next }));
    setPw({ cur: "", next: "", confirm: "" });
    setPwOk(true);
  };
  return (
    <div className="nr-stack nr-settings">
      <div className="nr-grid2">
        <Panel id="profile" title={s.profile} sub={s.profileSub}>
          <form className="nr-form" onSubmit={saveProfile} noValidate>
            <label className="nr-field">
              <span>{t.admin.name}</span>
              <input value={prof.name} onChange={(e) => setProf({ ...prof, name: e.target.value })} autoComplete="name" />
            </label>
            <label className="nr-field">
              <span>{t.admin.shop}</span>
              <input value={prof.shop} onChange={(e) => setProf({ ...prof, shop: e.target.value })} autoComplete="organization" />
            </label>
            <label className="nr-field">
              <span>{t.admin.email}</span>
              <input type="email" value={prof.email} onChange={(e) => setProf({ ...prof, email: e.target.value })} autoComplete="email" />
            </label>
            {profErr && (
              <p className="nr-error" role="alert">
                {profErr}
              </p>
            )}
            <button className="nr-btn" type="submit">
              {s.save}
            </button>
          </form>
        </Panel>
        <Panel id="password" title={s.security}>
          <form className="nr-form" onSubmit={changePw} noValidate>
            <label className="nr-field">
              <span>{s.current}</span>
              <input type="password" autoComplete="current-password" value={pw.cur} onChange={(e) => setPw({ ...pw, cur: e.target.value })} />
            </label>
            <label className="nr-field">
              <span>{s.next}</span>
              <input type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
            </label>
            <label className="nr-field">
              <span>{s.confirm}</span>
              <input type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
            </label>
            {pwErr && (
              <p className="nr-error" role="alert">
                {pwErr}
              </p>
            )}
            {pwOk && (
              <p className="nr-note" role="status">
                {s.changed}
              </p>
            )}
            <button className="nr-btn" type="submit">
              {s.change}
            </button>
          </form>
        </Panel>
      </div>
      <div className="nr-grid2">
        <Panel id="notify" title={s.notify}>
          <div className="nr-form">
            <Toggle checked={client.notify.issue} onChange={(v) => onSave((c) => ({ ...c, notify: { ...c.notify, issue: v } }))} label={s.issue} />
            <Toggle checked={client.notify.offers} onChange={(v) => onSave((c) => ({ ...c, notify: { ...c.notify, offers: v } }))} label={s.offers} />
          </div>
        </Panel>
        <Panel id="lang" title={s.language}>
          <div className="nr-row">
            <a className={"nr-filter nr-filter--link"} aria-current={lang === "en" ? "true" : undefined} href="/niche-radar">
              English
            </a>
            <a className={"nr-filter nr-filter--link"} aria-current={lang === "uk" ? "true" : undefined} href="/uk/niche-radar">
              Українська
            </a>
          </div>
        </Panel>
      </div>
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
          <p className="nr-small nr-muted">{m.pricing.note}</p>
        </Panel>
      </div>
      <Panel id="index" title={nr[lang].x.indexName}>
        <div className="nr-grid2 nr-grid2--flat">
          <dl className="nr-bill">
            {(Object.keys(INDEX_WEIGHTS) as IndexPart[]).map((k) => (
              <div key={k}>
                <dt>{nr[lang].x.parts[k]}</dt>
                <dd className="nr-num">{Math.round(INDEX_WEIGHTS[k] * 100)}%</dd>
              </div>
            ))}
          </dl>
          <dl className="nr-bill">
            {(["test", "watch", "avoid"] as const).map((r) => (
              <div key={r}>
                <dt>
                  <span className={"nr-badge nr-badge--" + REC_TONE[r]}>{nr[lang].x.rec[r]}</span>
                </dt>
                <dd className="nr-num">{r === "test" ? "70–100" : r === "watch" ? "45–69" : "0–44"}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Panel>
      <Panel id="check" title={chk[lang].mech.title}>
        <ol className="nr-steps">
          {chk[lang].mech.steps.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
        <p className="nr-small nr-muted">{chk[lang].mech.credit}</p>
      </Panel>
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
