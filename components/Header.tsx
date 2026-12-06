"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/content/types";
import { contacts, ui } from "@/content/site";
import { byGroup } from "@/lib/content";
import { href, stripLang } from "@/lib/i18n";
import { LeadButton, useLead } from "./Lead";
import { Arrow, Chevron, Plus } from "./icons";

type Menu = null | "services" | "industries";

export function LangSwitch({ lang, className = "" }: { lang: Lang; className?: string }) {
  const path = stripLang(usePathname() || "/");
  return (
    <div className={"lang " + className} aria-label="Language">
      <Link href={href("en", path)} aria-current={lang === "en"} hrefLang="en" data-lang-switch="">
        EN
      </Link>
      <Link href={href("uk", path)} aria-current={lang === "uk"} hrefLang="uk" data-lang-switch="">
        UA
      </Link>
    </div>
  );
}

export default function Header({ lang }: { lang: Lang }) {
  const u = ui[lang];
  const pathname = usePathname() || "/";
  const path = stripLang(pathname);
  const [menu, setMenu] = useState<Menu>(null);
  const [mobile, setMobile] = useState(false);
  const [sub, setSub] = useState<Menu>(null);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const closeT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { open } = useLead();

  // smart header: hide on scroll down, show on scroll up
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 240);
        last = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenu(null);
    setMobile(false);
  }, [pathname]);

  useEffect(() => {
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    if (mobile) lenis?.stop();
    else lenis?.start();
    document.documentElement.style.overflow = mobile ? "hidden" : "";
  }, [mobile]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && (setMenu(null), setMobile(false));
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const enter = (m: Menu) => {
    if (closeT.current) clearTimeout(closeT.current);
    setMenu(m);
  };
  const leave = () => {
    closeT.current = setTimeout(() => setMenu(null), 180);
  };

  const groups = [
    { key: "marketing" as const, items: byGroup("marketing") },
    { key: "development" as const, items: byGroup("development") },
    { key: "websites" as const, items: byGroup("websites") },
  ];
  const inds = byGroup("industry");
  const isActive = (p: string) => (p === "" ? path === "" : path === p || path.startsWith(p + "/"));
  const servicesActive = groups.some((g) => g.items.some((i) => isActive(i.path))) || isActive("services");

  return (
    <>
      <header className={`hdr${scrolled ? " is-scrolled" : ""}${hidden && !menu && !mobile ? " is-hidden" : ""}${mobile ? " is-open" : ""}`}>
        <div className="wrap hdr__in">
          <Link href={href(lang)} className="logo" aria-label="YanSi — home">
            Yan<i>Si</i>
            <b aria-hidden="true" />
          </Link>

          <nav className="nav" aria-label="Main">
            <div className="nav__item">
              <Link href={href(lang, "about")} className={"nav__link" + (isActive("about") ? " is-active" : "")}>
                {u.nav.about}
              </Link>
            </div>
            <div className="nav__item" onMouseEnter={() => enter("services")} onMouseLeave={leave}>
              <button className={"nav__link" + (servicesActive ? " is-active" : "")} aria-expanded={menu === "services"} aria-controls="mega-services" onClick={() => setMenu(menu === "services" ? null : "services")}>
                {u.nav.services} <Chevron />
              </button>
            </div>
            <div className="nav__item" onMouseEnter={() => enter("industries")} onMouseLeave={leave}>
              <button className={"nav__link" + (isActive("industries") ? " is-active" : "")} aria-expanded={menu === "industries"} aria-controls="mega-industries" onClick={() => setMenu(menu === "industries" ? null : "industries")}>
                {u.nav.industries} <Chevron />
              </button>
            </div>
            <div className="nav__item">
              <Link href={href(lang, "videoproduction")} className={"nav__link nav__link--ai" + (isActive("videoproduction") ? " is-active" : "")}>
                <span>{u.nav.video}</span>
              </Link>
            </div>
            {(
              [
                ["cases", u.nav.portfolio],
                ["blog", u.nav.blog],
                ["contact", u.nav.contact],
              ] as const
            ).map(([p, l]) => (
              <div className="nav__item" key={p}>
                <Link href={href(lang, p)} className={"nav__link" + (isActive(p) ? " is-active" : "")}>
                  {l}
                </Link>
              </div>
            ))}
          </nav>

          <div className="hdr__actions">
            <LangSwitch lang={lang} />
            <LeadButton mode="call" variant="ghost" size="sm" arrow={false}>
              {u.bookCall}
            </LeadButton>
            <LeadButton mode="touch" size="sm">
              {u.getInTouch}
            </LeadButton>
          </div>

          <LangSwitch lang={lang} className="hdr__mobile-lang" />
          <button className="burger" aria-label={u.menu} aria-expanded={mobile} aria-controls="mnav" onClick={() => setMobile((m) => !m)}>
            <span />
          </button>
        </div>

        {/* Services mega menu */}
        <div id="mega-services" className={"mega" + (menu === "services" ? " is-open" : "")} onMouseEnter={() => enter("services")} onMouseLeave={leave} aria-hidden={menu !== "services"}>
          <div className="mega__panel">
            <div className="mega__grid">
              {groups.map((g) => (
                <div className={"mega__col" + (g.key === "marketing" ? " mega__col--two" : "")} key={g.key}>
                  <h6>{u.groups[g.key]}</h6>
                  <ul>
                    {g.items.map((i) => (
                      <li key={i.path}>
                        <Link className="mega__a" href={href(lang, i.path)} tabIndex={menu === "services" ? 0 : -1}>
                          <span>{i.data[lang].t}</span>
                          <Arrow className="" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <Link href={href(lang, "videoproduction")} className="mega__feat" tabIndex={menu === "services" ? 0 : -1} data-cursor={u.view}>
                <span className="orb" aria-hidden="true" />
                <span className="mono" style={{ color: "rgba(255,255,255,.8)" }}>
                  New
                </span>
                <span className="h3" style={{ marginTop: 8, fontWeight: 700 }}>
                  AI Video
                </span>
                <span className="small" style={{ color: "rgba(255,255,255,.8)", marginTop: 8 }}>
                  {lang === "uk" ? "AI-відео, яке зупиняє скрол — для реклами, соцмереж і брендів." : "Scroll-stopping AI video for ads, social and brands."}
                </span>
              </Link>
            </div>
            <div className="mega__foot">
              <span>{lang === "uk" ? "19 напрямків — одна команда, один контур зростання." : "19 disciplines — one team, one growth loop."}</span>
              <Link className="link-u" href={href(lang, "services")} style={{ color: "var(--fg)" }} tabIndex={menu === "services" ? 0 : -1}>
                {u.allServices} <Arrow className="" />
              </Link>
            </div>
          </div>
        </div>

        {/* Industries dropdown */}
        <div id="mega-industries" className={"mega" + (menu === "industries" ? " is-open" : "")} onMouseEnter={() => enter("industries")} onMouseLeave={leave} aria-hidden={menu !== "industries"}>
          <div className="mega__panel">
            <div className="mega__grid mega__grid--ind">
              {[0, 1, 2].map((c) => (
                <div className="mega__col" key={c}>
                  {c === 0 && <h6>{u.groups.industry}</h6>}
                  {c > 0 && <h6 style={{ visibility: "hidden" }}>.</h6>}
                  <ul>
                    {inds.slice(c * 3, c * 3 + 3).map((i) => (
                      <li key={i.path}>
                        <Link className="mega__a" href={href(lang, i.path)} tabIndex={menu === "industries" ? 0 : -1}>
                          <span>
                            {i.data[lang].t}
                            <small>{i.data[lang].card}</small>
                          </span>
                          <Arrow className="" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mega__foot">
              <span>{lang === "uk" ? "Комплаєнс, цикл угоди, сезонність — враховуємо до запуску." : "Compliance, sales cycle, seasonality — accounted for before launch."}</span>
              <Link className="link-u" href={href(lang, "industries")} style={{ color: "var(--fg)" }} tabIndex={menu === "industries" ? 0 : -1}>
                {u.allIndustries} <Arrow className="" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile menu: multi-level accordion */}
      <div id="mnav" className={"mnav" + (mobile ? " is-open" : "")} aria-hidden={!mobile} data-lenis-prevent="">
        <ul className="mnav__list">
          <li>
            <Link className="mnav__row" href={href(lang, "about")}>
              {u.nav.about}
            </Link>
          </li>
          <li>
            <button className="mnav__row" aria-expanded={sub === "services"} onClick={() => setSub(sub === "services" ? null : "services")}>
              {u.nav.services} <Plus />
            </button>
            <div className={"mnav__sub" + (sub === "services" ? " is-open" : "")}>
              <div>
                {groups.map((g) => (
                  <div className="mnav__group" key={g.key}>
                    <h6>{u.groups[g.key]}</h6>
                    {g.items.map((i) => (
                      <Link key={i.path} href={href(lang, i.path)}>
                        {i.data[lang].t}
                      </Link>
                    ))}
                  </div>
                ))}
                <div className="mnav__group">
                  <Link href={href(lang, "services")} style={{ color: "var(--fg)" }}>
                    {u.allServices} →
                  </Link>
                </div>
              </div>
            </div>
          </li>
          <li>
            <button className="mnav__row" aria-expanded={sub === "industries"} onClick={() => setSub(sub === "industries" ? null : "industries")}>
              {u.nav.industries} <Plus />
            </button>
            <div className={"mnav__sub" + (sub === "industries" ? " is-open" : "")}>
              <div>
                <div className="mnav__group">
                  {inds.map((i) => (
                    <Link key={i.path} href={href(lang, i.path)}>
                      {i.data[lang].t}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </li>
          <li>
            <Link className="mnav__row" href={href(lang, "videoproduction")}>
              <span className="grad" style={{ fontWeight: 700 }}>
                {u.nav.video}
              </span>
            </Link>
          </li>
          {(
            [
              ["cases", u.nav.portfolio],
              ["blog", u.nav.blog],
              ["contact", u.nav.contact],
            ] as const
          ).map(([p, l]) => (
            <li key={p}>
              <Link className="mnav__row" href={href(lang, p)}>
                {l}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mnav__foot">
          <button className="btn btn--primary" onClick={() => (setMobile(false), open("touch"))}>
            {u.getInTouch} <Arrow />
          </button>
          <button className="btn btn--ghost" onClick={() => (setMobile(false), open("call"))}>
            {u.bookCall}
          </button>
          <div className="socials">
            <a href={contacts.telegram.href} target="_blank" rel="noreferrer">
              Telegram
            </a>
            <a href={contacts.whatsapp.href} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
            <a href={contacts.linkedin.href} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a href={contacts.phoneHref}>{contacts.phone}</a>
          </div>
        </div>
      </div>
    </>
  );
}
