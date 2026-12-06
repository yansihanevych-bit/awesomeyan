"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Lang } from "@/content/types";
import { callSlots, contacts, ui } from "@/content/site";
import { legalPaths } from "@/content/legal";
import { href } from "@/lib/i18n";
import { Arrow, Check } from "./icons";

export type LeadMode = "touch" | "call";

type Vals = Record<string, string>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function formatPhone(raw: string) {
  let d = raw.replace(/[^\d+]/g, "");
  if (d.indexOf("+") > 0) d = d.replace(/\+/g, "");
  const plus = d.startsWith("+");
  const n = d.replace(/\D/g, "").slice(0, 15);
  if (n.startsWith("380")) {
    const p = [n.slice(0, 3), n.slice(3, 5), n.slice(5, 8), n.slice(8, 10), n.slice(10, 12)].filter(Boolean);
    return "+" + p.join(" ");
  }
  if (!n) return plus ? "+" : "";
  return (plus || n.length > 10 ? "+" : "") + n.replace(/(\d{1,3})(?=(\d{3})+(?!\d))/g, "$1 ").trim();
}

function readUtm(): Record<string, string> {
  try {
    return JSON.parse(sessionStorage.getItem("yansi_utm") || "{}");
  } catch {
    return {};
  }
}

export default function LeadForm({ lang, mode, service, idPrefix = "f" }: { lang: Lang; mode: LeadMode; service?: string; idPrefix?: string }) {
  const f = ui[lang].form;
  const [v, setV] = useState<Vals>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const formRef = useRef<HTMLFormElement>(null);

  const required = mode === "call" ? ["name", "phone", "day", "time"] : ["name", "email", "phone", "idea", "budget"];

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    for (const k of required) if (!v[k]?.trim()) e[k] = f.err.required;
    if (v.email && !EMAIL.test(v.email)) e.email = f.err.email;
    if (v.phone && v.phone.replace(/\D/g, "").length < 9) e.phone = f.err.phone;
    if (v.idea && v.idea.trim().length < 10 && !e.idea) e.idea = f.err.short;
    return e;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v, mode, lang]);

  const set = (k: string, val: string) => setV((s) => ({ ...s, [k]: k === "phone" ? formatPhone(val) : val }));
  const blur = (k: string) => setTouched((s) => ({ ...s, [k]: true }));
  const cls = (k: string) => "field" + (touched[k] && errors[k] ? " is-err" : touched[k] && v[k] && !errors[k] ? " is-ok" : "");
  const err = (k: string) =>
    touched[k] && errors[k] ? (
      <span className="err" id={`${idPrefix}-${k}-err`} role="alert">
        {errors[k]}
      </span>
    ) : null;
  const aria = (k: string) => ({
    "aria-invalid": touched[k] && !!errors[k] ? true : undefined,
    "aria-describedby": touched[k] && errors[k] ? `${idPrefix}-${k}-err` : undefined,
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const all: Record<string, boolean> = {};
    required.forEach((k) => (all[k] = true));
    ["email", "phone", "idea"].forEach((k) => v[k] && (all[k] = true));
    setTouched((s) => ({ ...s, ...all }));
    if (Object.keys(errors).length) {
      const first = formRef.current?.querySelector<HTMLElement>(`[name="${Object.keys(errors)[0]}"], [data-name="${Object.keys(errors)[0]}"]`);
      first?.focus();
      return;
    }
    setState("sending");
    try {
      const hp = (formRef.current?.elements.namedItem("company_site") as HTMLInputElement | null)?.value;
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, mode, service, lang, page: location.href, utm: readUtm(), company_site: hp }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState("done");
      try {
        (window as unknown as { dataLayer?: unknown[] }).dataLayer?.push({ event: "generate_lead", lead_type: mode, service });
      } catch {}
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div className="done" role="status">
        <div className="done__icon">
          <Check />
        </div>
        <h3 className="h3">{f.okTitle}</h3>
        <p className="p">{f.okText}</p>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => {
            setV({});
            setTouched({});
            setState("idle");
          }}
        >
          {f.okAgain}
        </button>
      </div>
    );
  }

  const id = (k: string) => `${idPrefix}-${k}`;

  return (
    <form ref={formRef} className="form" onSubmit={submit} noValidate>
      {/* honeypot */}
      <input type="text" name="company_site" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: -9999, opacity: 0 }} />

      <div className={cls("name")}>
        <label htmlFor={id("name")}>
          {f.name} <em>*</em>
        </label>
        <input id={id("name")} name="name" className="input" autoComplete="name" value={v.name || ""} onChange={(e) => set("name", e.target.value)} onBlur={() => blur("name")} {...aria("name")} />
        {err("name")}
      </div>

      {mode === "touch" ? (
        <div className={cls("email")}>
          <label htmlFor={id("email")}>
            {f.email} <em>*</em>
          </label>
          <input id={id("email")} name="email" type="email" inputMode="email" className="input" autoComplete="email" value={v.email || ""} onChange={(e) => set("email", e.target.value)} onBlur={() => blur("email")} {...aria("email")} />
          {err("email")}
        </div>
      ) : (
        <div className={cls("phone")}>
          <label htmlFor={id("phone")}>
            {f.phone} <em>*</em>
          </label>
          <input id={id("phone")} name="phone" type="tel" inputMode="tel" className="input" autoComplete="tel" placeholder="+380 __ ___ __ __" value={v.phone || ""} onChange={(e) => set("phone", e.target.value)} onBlur={() => blur("phone")} {...aria("phone")} />
          {err("phone")}
        </div>
      )}

      {mode === "touch" && (
        <>
          <div className={cls("phone")}>
            <label htmlFor={id("phone")}>
              {f.phone} <em>*</em>
            </label>
            <input id={id("phone")} name="phone" type="tel" inputMode="tel" className="input" autoComplete="tel" placeholder="+380 __ ___ __ __" value={v.phone || ""} onChange={(e) => set("phone", e.target.value)} onBlur={() => blur("phone")} {...aria("phone")} />
            {err("phone")}
          </div>
          <div className="field">
            <label htmlFor={id("telegram")}>{f.telegram}</label>
            <input id={id("telegram")} name="telegram" className="input" placeholder="@username" value={v.telegram || ""} onChange={(e) => set("telegram", e.target.value)} />
          </div>
          <div className={cls("idea") + " full"}>
            <label htmlFor={id("idea")}>
              {f.idea} <em>*</em>
            </label>
            <textarea id={id("idea")} name="idea" className="input" value={v.idea || ""} onChange={(e) => set("idea", e.target.value)} onBlur={() => blur("idea")} {...aria("idea")} />
            {err("idea")}
          </div>
          <div className={cls("budget")}>
            <label htmlFor={id("budget")}>
              {f.budget} <em>*</em>
            </label>
            <select id={id("budget")} name="budget" className="input" value={v.budget || ""} onChange={(e) => set("budget", e.target.value)} onBlur={() => blur("budget")} {...aria("budget")}>
              <option value="" disabled>
                {f.budgetPh}
              </option>
              {f.budgets.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
            {err("budget")}
          </div>
          <div className="field">
            <label htmlFor={id("source")}>{f.source}</label>
            <select id={id("source")} name="source" className="input" value={v.source || ""} onChange={(e) => set("source", e.target.value)}>
              <option value="">{f.sourcePh}</option>
              {f.sources.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </div>
        </>
      )}

      {mode === "call" && (
        <>
          <div className="field full">
            <label htmlFor={id("telegram")}>{f.telegram}</label>
            <input id={id("telegram")} name="telegram" className="input" placeholder="@username" value={v.telegram || ""} onChange={(e) => set("telegram", e.target.value)} />
          </div>
          <fieldset className={cls("day") + " full"} style={{ border: 0, padding: 0, margin: 0 }}>
            <legend>
              {f.day} <em>*</em>
            </legend>
            <div className="slots" role="group" data-name="day" tabIndex={-1}>
              {f.days.map((d) => (
                <button key={d} type="button" className="slot" aria-pressed={v.day === d} onClick={() => (set("day", d), blur("day"))}>
                  {d}
                </button>
              ))}
            </div>
            {err("day")}
          </fieldset>
          <fieldset className={cls("time") + " full"} style={{ border: 0, padding: 0, margin: 0 }}>
            <legend>
              {f.time} <em>*</em>
            </legend>
            <div className="slots" role="group" data-name="time" tabIndex={-1}>
              {callSlots.map((d) => (
                <button key={d} type="button" className="slot" aria-pressed={v.time === d} onClick={() => (set("time", d), blur("time"))}>
                  {d}
                </button>
              ))}
            </div>
            {err("time")}
          </fieldset>
        </>
      )}

      <div className="form__foot full">
        <button type="submit" className="btn btn--primary" data-magnetic="" disabled={state === "sending"}>
          {state === "sending" ? <span className="spinner" aria-hidden="true" /> : null}
          <span className="btn__label">{state === "sending" ? f.sending : mode === "call" ? f.submitCall : f.submit}</span>
          {state !== "sending" && <Arrow />}
        </button>
        <small>
          {f.reply}
          <br />
          {f.consent} <Link href={href(lang, legalPaths.privacy)}>{ui[lang].legal.privacy}</Link>
        </small>
      </div>
      {state === "error" && (
        <p className="full err" role="alert" style={{ color: "#ff7d8a", margin: 0 }}>
          {f.err.generic}{" "}
          <a href={contacts.telegram.href} target="_blank" rel="noreferrer" style={{ textDecoration: "underline" }}>
            {contacts.telegram.label}
          </a>
        </p>
      )}
    </form>
  );
}
