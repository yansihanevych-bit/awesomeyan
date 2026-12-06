"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Lang } from "@/content/types";
import { contacts, ui } from "@/content/site";
import LeadForm, { type LeadMode } from "./LeadForm";
import { Arrow, Close } from "./icons";

type Ctx = { open: (mode: LeadMode, service?: string) => void; close: () => void };
const LeadCtx = createContext<Ctx>({ open: () => {}, close: () => {} });
export const useLead = () => useContext(LeadCtx);

export function LeadProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; mode: LeadMode; service?: string }>({ open: false, mode: "touch" });
  const panel = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const f = ui[lang].form;

  const open = useCallback((mode: LeadMode, service?: string) => {
    lastFocus.current = document.activeElement as HTMLElement;
    setState({ open: true, mode, service });
  }, []);
  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);

  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    if (state.open) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
      setTimeout(() => panel.current?.querySelector<HTMLElement>("input, button")?.focus(), 350);
    } else {
      lenis?.start();
      document.documentElement.style.overflow = "";
      lastFocus.current?.focus?.();
    }
    const onKey = (e: KeyboardEvent) => {
      if (!state.open) return;
      if (e.key === "Escape") close();
      if (e.key === "Tab" && panel.current) {
        const els = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([tabindex="-1"]), select, textarea');
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) (last.focus(), e.preventDefault());
        else if (!e.shiftKey && document.activeElement === last) (first.focus(), e.preventDefault());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state.open, close]);

  // "#book-call" / "#get-in-touch" anchors open the modal too (useful for CMS-authored links)
  useEffect(() => {
    const check = () => {
      if (location.hash === "#book-call") open("call");
      if (location.hash === "#get-in-touch") open("touch");
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, [open]);

  return (
    <LeadCtx.Provider value={{ open, close }}>
      {children}
      <div className={"modal" + (state.open ? " is-open" : "")} aria-hidden={!state.open}>
        <div className="modal__shade" onClick={close} />
        <div ref={panel} className="modal__panel" role="dialog" aria-modal="true" aria-labelledby="lead-title" data-lenis-prevent="">
          <button className="modal__close" onClick={close} aria-label={ui[lang].close}>
            <Close />
          </button>
          <div className="modal__tabs" role="tablist">
            <button role="tab" aria-selected={state.mode === "touch"} onClick={() => setState((s) => ({ ...s, mode: "touch" }))}>
              {ui[lang].getInTouch}
            </button>
            <button role="tab" aria-selected={state.mode === "call"} onClick={() => setState((s) => ({ ...s, mode: "call" }))}>
              {ui[lang].bookCall}
            </button>
          </div>
          <h2 id="lead-title" className="h2" style={{ fontSize: "clamp(28px,3.2vw,46px)", marginBottom: 14 }}>
            {state.mode === "call" ? f.titleCall : f.titleTouch}
          </h2>
          <p className="p" style={{ marginBottom: 30 }}>
            {state.mode === "call" ? f.subCall : f.reply}
          </p>
          {state.open &&
            (state.mode === "call" && contacts.calendarUrl ? (
              <iframe className="calendar-embed" src={contacts.calendarUrl} title={ui[lang].bookCall} loading="lazy" />
            ) : (
              <LeadForm key={state.mode} lang={lang} mode={state.mode} service={state.service} idPrefix="m" />
            ))}
        </div>
      </div>
    </LeadCtx.Provider>
  );
}

export function LeadButton({
  mode,
  service,
  variant = "primary",
  size,
  children,
  arrow = true,
  className = "",
}: {
  mode: LeadMode;
  service?: string;
  variant?: "primary" | "ghost";
  size?: "sm";
  children: ReactNode;
  arrow?: boolean;
  className?: string;
}) {
  const { open } = useLead();
  return (
    <button
      type="button"
      className={`btn btn--${variant}${size ? " btn--" + size : ""} ${className}`}
      data-magnetic=""
      onClick={() => open(mode, service)}
    >
      <span className="btn__label">{children}</span>
      {arrow && <Arrow />}
    </button>
  );
}
