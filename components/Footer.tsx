import Link from "next/link";
import type { Lang } from "@/content/types";
import { contacts, ui } from "@/content/site";
import { legalPaths } from "@/content/legal";
import { byGroup } from "@/lib/content";
import { href } from "@/lib/i18n";
import { LeadButton } from "./Lead";
import { Lines } from "./ui";
import { LangSwitch } from "./Header";
import FooterCta from "./FooterCta";
import { brandLine } from "@/content/brand";

export default function Footer({ lang }: { lang: Lang }) {
  const u = ui[lang];
  return (
    <footer className="ftr">
      <div className="ftr__glow" aria-hidden="true" />
      <div className="wrap">
        <FooterCta>
        <div className="ftr__cta">
          <Lines lines={u.footerCta} className="h2" as="p" />
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }} data-reveal="">
            <LeadButton mode="touch">{u.getInTouch}</LeadButton>
            <LeadButton mode="call" variant="ghost" arrow={false}>
              {u.bookCall}
            </LeadButton>
          </div>
        </div>
        </FooterCta>

        <div className="ftr__cols">
          <div>
            <h6>{u.nav.contact}</h6>
            <ul>
              <li>
                <a href={`mailto:${contacts.email}`} className="link-u" style={{ fontFamily: "var(--font-display)", fontSize: 20, color: "var(--fg)" }}>
                  {contacts.email}
                </a>
              </li>
              <li>
                <a href={contacts.phoneHref}>{contacts.phone}</a>
              </li>
            </ul>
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
              <a href={contacts.instagram.href} target="_blank" rel="noreferrer">
                Instagram
              </a>
            </div>
          </div>
          <div>
            <h6>{u.groups.marketing}</h6>
            <ul>
              {byGroup("marketing").map((e) => (
                <li key={e.path}>
                  <Link href={href(lang, e.path)}>{e.data[lang].t}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h6>{u.groups.development}</h6>
            <ul>
              {byGroup("development").map((e) => (
                <li key={e.path}>
                  <Link href={href(lang, e.path)}>{e.data[lang].t}</Link>
                </li>
              ))}
            </ul>
            <h6 style={{ marginTop: 30 }}>{u.groups.websites}</h6>
            <ul>
              {byGroup("websites").map((e) => (
                <li key={e.path}>
                  <Link href={href(lang, e.path)}>{e.data[lang].t}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h6>{u.groups.industry}</h6>
            <ul>
              {byGroup("industry").map((e) => (
                <li key={e.path}>
                  <Link href={href(lang, e.path)}>{e.data[lang].t}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h6>MAKEITPRO</h6>
            <ul>
              <li>
                <Link href={href(lang, "about")}>{u.nav.about}</Link>
              </li>
              <li>
                <Link href={href(lang, "cases")}>{u.nav.portfolio}</Link>
              </li>
              <li>
                <Link href={href(lang, "blog")}>{u.nav.blog}</Link>
              </li>
              <li>
                <Link href={href(lang, "contact")}>{u.nav.contact}</Link>
              </li>
              <li>
                <Link href={href(lang, "utm-generator")}>{lang === "uk" ? "UTM-генератор" : "UTM Generator"}</Link>
              </li>
              <li>
                <Link href={href(lang, "google-ads-generator")}>{lang === "uk" ? "Генератор Google Ads" : "Google Ads Generator"}</Link>
              </li>
              <li>
                <Link href={href(lang, "calculator")}>{lang === "uk" ? "Калькулятор вартості" : "Cost calculator"}</Link>
              </li>
            </ul>
            <div style={{ marginTop: 26 }}>
              <LangSwitch lang={lang} />
            </div>
          </div>
        </div>
      </div>
      <div className="ftr__word" aria-hidden="true" data-parallax="0.08">
        MAKEITPRO
      </div>
      <div className="wrap">
        <div className="ftr__bar">
          <span>
            {brandLine[lang]} · © {new Date().getFullYear()} · {u.rights}
          </span>
          <nav aria-label="Legal">
            <Link href={href(lang, legalPaths.privacy)}>{u.legal.privacy}</Link>
            <Link href={href(lang, legalPaths.terms)}>{u.legal.terms}</Link>
            <Link href={href(lang, legalPaths.cookies)}>{u.legal.cookies}</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
