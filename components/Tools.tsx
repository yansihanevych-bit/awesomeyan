"use client";

import { useMemo, useState } from "react";
import type { Lang } from "@/content/types";
import { ads, calc, utm, type UtmPlatform } from "@/content/tools";
import { ui } from "@/content/site";
import { Arrow, Check } from "./icons";
import { formatPhone } from "./LeadForm";

/* ───────────────────────── UTM generator ───────────────────────── */
export function UtmGenerator({ lang }: { lang: Lang }) {
  const [platform, setPlatform] = useState<UtmPlatform>("google");
  const [base, setBase] = useState("https://example.com");
  const [v, setV] = useState<Record<string, string>>({ utm_source: "google", utm_medium: "cpc", utm_campaign: "", utm_content: "", utm_term: "" });
  const [copied, setCopied] = useState(false);
  const p = utm.platforms[platform];

  const pick = (k: UtmPlatform) => {
    setPlatform(k);
    setV((s) => ({ ...s, utm_source: utm.platforms[k].source, utm_medium: utm.platforms[k].medium }));
  };
  const valid = /^https?:\/\/[^\s.]+\.[^\s]+/.test(base);
  const url = useMemo(() => {
    const qs = new URLSearchParams();
    Object.entries(v).forEach(([k, val]) => val && qs.append(k, val));
    const b = base || "https://example.com";
    const q = qs.toString().replace(/%7B/g, "{").replace(/%7D/g, "}");
    return q ? `${b}${b.includes("?") ? "&" : "?"}${q}` : b;
  }, [base, v]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="tool">
      <div className="card tool__panel">
        <div className="field">
          <label htmlFor="utm-base">
            {utm.baseUrl[lang]} <em>*</em>
          </label>
          <input id="utm-base" className="input" type="url" value={base} onChange={(e) => setBase(e.target.value)} placeholder="https://example.com" aria-invalid={!valid || undefined} />
          {!valid && <span className="err">{utm.invalid[lang]}</span>}
        </div>
        <div className="field">
          <label>{utm.platform[lang]}</label>
          <div className="slots">
            {(Object.keys(utm.platforms) as UtmPlatform[]).map((k) => (
              <button key={k} type="button" className="slot" aria-pressed={platform === k} onClick={() => pick(k)}>
                {utm.platforms[k].label[lang]}
              </button>
            ))}
          </div>
        </div>
        <div className="form">
          {(["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const).map((k) => (
            <div className={"field" + (k === "utm_campaign" ? " full" : "")} key={k}>
              <label htmlFor={`utm-${k}`}>
                {k}
                {["utm_source", "utm_medium", "utm_campaign"].includes(k) && <em> *</em>}
              </label>
              <input
                id={`utm-${k}`}
                className="input"
                value={v[k]}
                placeholder={k === "utm_source" ? "google" : k === "utm_medium" ? "cpc" : utm.placeholders[k as keyof typeof utm.placeholders]}
                onChange={(e) => setV((s) => ({ ...s, [k]: e.target.value }))}
              />
            </div>
          ))}
        </div>
        <div className="tool__vars">
          <span className="mono muted">{utm.variablesTitle[lang]}</span>
          {p.variables.length === 0 ? (
            <span className="small muted">{utm.noVariables[lang]}</span>
          ) : (
            <div className="chips">
              {p.variables.map((x) => (
                <button key={x.code} type="button" className="chip tool__var" onClick={() => setV((s) => ({ ...s, utm_campaign: s.utm_campaign ? `${s.utm_campaign}_${x.code}` : x.code }))} title={x.desc[lang]}>
                  <code>{x.code}</code> <span className="muted">{x.desc[lang]}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="card tool__out">
        <span className="mono muted">{utm.output[lang]}</span>
        <output className="tool__url" aria-live="polite">
          {url}
        </output>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <button type="button" className="btn btn--primary btn--sm" onClick={copy} disabled={!valid}>
            {copied ? <Check /> : null}
            <span className="btn__label">{copied ? utm.copied[lang] : utm.copy[lang]}</span>
          </button>
          <a className="btn btn--ghost btn--sm" href={valid ? url : undefined} target="_blank" rel="noreferrer" aria-disabled={!valid}>
            <span className="btn__label">{utm.open[lang]}</span>
            <Arrow />
          </a>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Google Ads campaign generator ───────────────────────── */
type Group = { keyword: string; h: string[]; d: string[] };
const fill = (tpl: string, k: string) => tpl.replace(/\{keyword\}/gi, k);

function kwCount(n: number, lang: Lang) {
  if (lang === "en") return `${n} keyword${n === 1 ? "" : "s"}`;
  const m10 = n % 10,
    m100 = n % 100;
  const w = m10 === 1 && m100 !== 11 ? "ключове слово" : m10 >= 2 && m10 <= 4 && !(m100 >= 12 && m100 <= 14) ? "ключові слова" : "ключових слів";
  return `${n} ${w}`;
}

export function AdsGenerator({ lang }: { lang: Lang }) {
  const [keywords, setKeywords] = useState("");
  const [name, setName] = useState("");
  const [finalUrl, setFinalUrl] = useState("");
  const [p1, setP1] = useState("");
  const [p2, setP2] = useState("");
  const [h, setH] = useState<string[]>(ads.hDefaults);
  const [d, setD] = useState<string[]>(ads.dDefaults.map((x) => x[lang]));
  const [groups, setGroups] = useState<Group[] | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const list = useMemo(() => keywords.split("\n").map((k) => k.trim()).filter(Boolean), [keywords]);

  const generate = () => {
    if (!list.length) return setError(ads.empty[lang]);
    setError("");
    setGroups(list.map((k) => ({ keyword: k, h: h.map((t) => fill(t, k)), d: d.map((t) => fill(t, k)) })));
  };
  const url = finalUrl || "https://example.com";

  const csv = () => {
    if (!groups) return;
    const rows = [
      ["Campaign", "Ad Group", "Keyword", "Headline 1", "Headline 2", "Headline 3", "Description 1", "Description 2", "Final URL", "Path 1", "Path 2"],
      ...groups.map((g) => [name || "Campaign", g.keyword, g.keyword, ...g.h, ...g.d, url, p1, p2]),
    ];
    const blob = new Blob(["﻿" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "google-ads-campaign.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const copyAll = async () => {
    if (!groups) return;
    const text = groups
      .map((g) => `Campaign: ${name || "Campaign"}\nAd Group: ${g.keyword}\nKeyword: ${g.keyword}\n${g.h.map((x, i) => `H${i + 1}: ${x}`).join("\n")}\n${g.d.map((x, i) => `D${i + 1}: ${x}`).join("\n")}\nURL: ${url}\nPath: ${p1} > ${p2}`)
      .join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const counter = (n: number, max: number) => (
    <span className={"small " + (n > max ? "tool__over" : "muted")}>
      {n} / {max}
      {n > max ? ` · ${ads.over[lang]}` : ""}
    </span>
  );

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div className="card tool__panel">
        <h2 className="h4">{ads.keywordsTitle[lang]}</h2>
        <div className="field">
          <label htmlFor="ads-kw">{ads.keywordsLabel[lang]}</label>
          <textarea id="ads-kw" className="input" rows={5} value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder={ads.keywordsPlaceholder} />
          <span className="small muted">{kwCount(list.length, lang)}</span>
        </div>
      </div>
      <div className="card tool__panel">
        <h2 className="h4">{ads.settingsTitle[lang]}</h2>
        <div className="form">
          <div className="field">
            <label htmlFor="ads-name">{ads.campaignName[lang]}</label>
            <input id="ads-name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={ads.campaignNamePh} />
          </div>
          <div className="field">
            <label htmlFor="ads-url">{ads.finalUrl[lang]}</label>
            <input id="ads-url" className="input" type="url" value={finalUrl} onChange={(e) => setFinalUrl(e.target.value)} placeholder="https://example.com" />
          </div>
          <div className="field">
            <label htmlFor="ads-p1">{ads.path1[lang]}</label>
            <input id="ads-p1" className="input" maxLength={15} value={p1} onChange={(e) => setP1(e.target.value)} placeholder="watches" />
            {counter(p1.length, 15)}
          </div>
          <div className="field">
            <label htmlFor="ads-p2">{ads.path2[lang]}</label>
            <input id="ads-p2" className="input" maxLength={15} value={p2} onChange={(e) => setP2(e.target.value)} placeholder="tissot" />
            {counter(p2.length, 15)}
          </div>
        </div>
      </div>
      <div className="card tool__panel">
        <h2 className="h4">{ads.templatesTitle[lang]}</h2>
        <p className="small muted" style={{ margin: 0 }}>
          {ads.templatesHint[lang]}
        </p>
        <div className="form">
          {h.map((val, i) => (
            <div className="field" key={"h" + i}>
              <label htmlFor={`ads-h${i}`}>{ads.h[i][lang]}</label>
              <input id={`ads-h${i}`} className="input" value={val} onChange={(e) => setH((s) => s.map((x, j) => (j === i ? e.target.value : x)))} />
            </div>
          ))}
          <div className="field" />
          {d.map((val, i) => (
            <div className="field" key={"d" + i}>
              <label htmlFor={`ads-d${i}`}>{ads.d[i][lang]}</label>
              <input id={`ads-d${i}`} className="input" value={val} onChange={(e) => setD((s) => s.map((x, j) => (j === i ? e.target.value : x)))} />
              {counter(val.length, 90)}
            </div>
          ))}
        </div>
        {error && (
          <p className="err" role="alert" style={{ margin: 0 }}>
            {error}
          </p>
        )}
        <div>
          <button type="button" className="btn btn--primary" onClick={generate} data-magnetic="">
            <span className="btn__label">{ads.generate[lang]}</span>
            <Arrow />
          </button>
        </div>
      </div>

      {groups && (
        <div style={{ display: "grid", gap: 14 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            <button type="button" className="btn btn--ghost btn--sm" onClick={csv}>
              <span className="btn__label">{ads.csv[lang]}</span>
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={copyAll}>
              <span className="btn__label">{copied ? ads.copied[lang] : ads.copyAll[lang]}</span>
            </button>
          </div>
          <div className="ads-grid">
            {groups.map((g) => (
              <div className="card ad" key={g.keyword}>
                <span className="mono muted">
                  {ads.adGroup[lang]} {g.keyword}
                </span>
                <div className="ad__preview">
                  <span className="ad__label">Ad · {url.replace(/^https?:\/\//, "").split("/")[0]}
                    {p1 && `/${p1}`}
                    {p2 && `/${p2}`}
                  </span>
                  <span className="ad__h">{g.h.join(" | ")}</span>
                  <span className="ad__d">{g.d.join(" ")}</span>
                </div>
                <div className="small muted">
                  {g.h.map((x, i) => (
                    <span key={i} className={x.length > 30 ? "tool__over" : undefined}>
                      H{i + 1}: {x.length}/30{"  "}
                    </span>
                  ))}
                  <br />
                  {g.d.map((x, i) => (
                    <span key={i} className={x.length > 90 ? "tool__over" : undefined}>
                      D{i + 1}: {x.length}/90{"  "}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── Project cost wizard ───────────────────────── */
export function CostWizard({ lang }: { lang: Lang }) {
  const f = ui[lang].form;
  const [step, setStep] = useState(0);
  const [svc, setSvc] = useState<string[]>([]);
  const [extra, setExtra] = useState<string[]>([]);
  const [ind, setInd] = useState<string | null>(null);
  const [v, setV] = useState({ name: "", email: "", phone: "", telegram: "" });
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  const toggle = (arr: string[], set: (x: string[]) => void, k: string) => set(arr.includes(k) ? arr.filter((x) => x !== k) : [...arr, k]);
  const svcL = calc.services.filter((s) => svc.includes(s.key)).map((s) => s.label[lang]);
  const extraL = calc.additional.filter((s) => extra.includes(s.key)).map((s) => s.t[lang]);
  const indL = calc.industries.find((i) => i.key === ind)?.label[lang];
  const go = (n: number) => {
    setStep(n);
    document.getElementById("wizard")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!v.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email) || v.phone.replace(/\D/g, "").length < 9) {
      setErr(f.err.required);
      return;
    }
    setErr("");
    setState("sending");
    try {
      let utmData = {};
      try {
        utmData = JSON.parse(sessionStorage.getItem("yansi_utm") || "{}");
      } catch {}
      const idea = [`${calc.l.main[lang]} ${svcL.join(", ") || calc.l.none[lang]}`, extraL.length ? `${calc.l.extra[lang]} ${extraL.join(", ")}` : "", `${calc.l.industry[lang]} ${indL || calc.l.none[lang]}`].filter(Boolean).join("\n");
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "calc", ...v, idea, service: "Project cost calculator", lang, page: location.href, utm: utmData }),
      });
      if (!res.ok) throw new Error();
      setState("done");
    } catch {
      setState("error");
    }
  }

  const head = (i: number) => (
    <div style={{ display: "grid", gap: 10, marginBottom: 28 }}>
      <span className="mono muted">
        {calc.l.step[lang]} {i + 1} / 4
      </span>
      <h2 className="h3">{calc.steps[i].t[lang]}</h2>
      <p className="p">{calc.steps[i].s[lang]}</p>
    </div>
  );

  return (
    <div id="wizard" className="card tool__panel wizard" style={{ scrollMarginTop: 120 }}>
      <div className="wizard__dots" aria-hidden="true">
        {[0, 1, 2, 3].map((n) => (
          <i key={n} data-on={n <= step || undefined} />
        ))}
      </div>

      {step === 0 && (
        <div>
          {head(0)}
          <div className="opts">
            {calc.services.map((s) => (
              <button key={s.key} type="button" className="opt" aria-pressed={svc.includes(s.key)} onClick={() => toggle(svc, setSvc, s.key)}>
                {s.label[lang]}
              </button>
            ))}
          </div>
          <div className="wizard__nav">
            <span />
            <button type="button" className="btn btn--primary" disabled={!svc.length} onClick={() => go(1)}>
              <span className="btn__label">{calc.l.next[lang]}</span>
              <Arrow />
            </button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div>
          {head(1)}
          <div className="opts opts--list">
            {calc.additional.map((s) => (
              <button key={s.key} type="button" className="opt" aria-pressed={extra.includes(s.key)} onClick={() => toggle(extra, setExtra, s.key)}>
                <b>{s.t[lang]}</b>
                <span className="small muted">{s.d[lang]}</span>
              </button>
            ))}
          </div>
          <div className="wizard__nav">
            <button type="button" className="btn btn--ghost" onClick={() => go(0)}>
              <span className="btn__label">{calc.l.back[lang]}</span>
            </button>
            <button type="button" className="btn btn--primary" onClick={() => go(2)}>
              <span className="btn__label">{calc.l.next[lang]}</span>
              <Arrow />
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          {head(2)}
          <div className="opts">
            {calc.industries.map((s) => (
              <button key={s.key} type="button" className="opt" aria-pressed={ind === s.key} onClick={() => setInd(s.key)}>
                {s.label[lang]}
              </button>
            ))}
          </div>
          <div className="wizard__nav">
            <button type="button" className="btn btn--ghost" onClick={() => go(1)}>
              <span className="btn__label">{calc.l.back[lang]}</span>
            </button>
            <button type="button" className="btn btn--primary" onClick={() => go(3)}>
              <span className="btn__label">{calc.l.next[lang]}</span>
              <Arrow />
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          {head(3)}
          {state === "done" ? (
            <div className="done" role="status">
              <div className="done__icon">
                <Check />
              </div>
              <h3 className="h3">{f.okTitle}</h3>
              <p className="p">{f.okText}</p>
            </div>
          ) : (
            <form onSubmit={submit} noValidate style={{ display: "grid", gap: 22 }}>
              <div className="card" style={{ padding: 20, background: "rgba(255,255,255,.02)" }}>
                <span className="mono muted">{calc.l.selection[lang]}</span>
                <p className="p small" style={{ marginTop: 10 }}>
                  <b>{calc.l.main[lang]}</b> {svcL.join(", ") || calc.l.none[lang]}
                  <br />
                  {extraL.length > 0 && (
                    <>
                      <b>{calc.l.extra[lang]}</b> {extraL.join(", ")}
                      <br />
                    </>
                  )}
                  <b>{calc.l.industry[lang]}</b> {indL || calc.l.none[lang]}
                </p>
              </div>
              <div className="form">
                <div className="field">
                  <label htmlFor="cw-name">
                    {f.name} <em>*</em>
                  </label>
                  <input id="cw-name" className="input" autoComplete="name" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="cw-email">
                    {f.email} <em>*</em>
                  </label>
                  <input id="cw-email" className="input" type="email" autoComplete="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor="cw-phone">
                    {f.phone} <em>*</em>
                  </label>
                  <input id="cw-phone" className="input" type="tel" autoComplete="tel" placeholder="+380 __ ___ __ __" value={v.phone} onChange={(e) => setV({ ...v, phone: formatPhone(e.target.value) })} />
                </div>
                <div className="field">
                  <label htmlFor="cw-tg">{calc.l.contact[lang]}</label>
                  <input id="cw-tg" className="input" placeholder="@username" value={v.telegram} onChange={(e) => setV({ ...v, telegram: e.target.value })} />
                </div>
              </div>
              {(err || state === "error") && (
                <p className="err" role="alert" style={{ margin: 0 }}>
                  {err || f.err.generic}
                </p>
              )}
              <div className="wizard__nav">
                <button type="button" className="btn btn--ghost" onClick={() => go(2)}>
                  <span className="btn__label">{calc.l.back[lang]}</span>
                </button>
                <button type="submit" className="btn btn--primary" disabled={state === "sending"}>
                  {state === "sending" && <span className="spinner" aria-hidden="true" />}
                  <span className="btn__label">{state === "sending" ? f.sending : calc.l.submit[lang]}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
