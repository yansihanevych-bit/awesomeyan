import type { Lang } from "@/content/types";
import { listings } from "@/content/home";
import { contacts, ui } from "@/content/site";
import { meta } from "@/lib/seo";
import { Eyebrow, PageHero } from "@/components/ui";
import LeadForm from "@/components/LeadForm";
import { LeadButton } from "@/components/Lead";
import FaqSection from "@/components/FaqSection";
import { pageFaq } from "@/content/faq";

type P = { params: Promise<{ lang: Lang }> };
export async function generateMetadata({ params }: P) {
  const { lang } = await params;
  const l = listings[lang].contact;
  return meta(lang, "contact", l.seoTitle, l.d);
}

export default async function Contact({ params }: P) {
  const { lang } = await params;
  const l = listings[lang].contact;
  const u = ui[lang];
  const uk = lang === "uk";
  const items = [
    { k: uk ? "Телефон" : "Phone", v: contacts.phone, h: contacts.phoneHref, a: "volt" },
    { k: "Telegram", v: contacts.telegram.label, h: contacts.telegram.href, a: "violet" },
    { k: "LinkedIn", v: contacts.linkedin.label, h: contacts.linkedin.href, a: "volt" },
    { k: "WhatsApp", v: contacts.whatsapp.label, h: contacts.whatsapp.href, a: "mint" },
    { k: "Instagram", v: contacts.instagram.label, h: contacts.instagram.href, a: "ember" },
    { k: "Email", v: contacts.email, h: `mailto:${contacts.email}`, a: "violet" },
  ];
  return (
    <>
      <PageHero lang={lang} crumbs={[{ label: u.nav.contact }]} eyebrow={u.nav.contact} title={l.title} lede={l.d}>
        <div data-reveal="">
          <LeadButton mode="call">{u.bookCall}</LeadButton>
        </div>
      </PageHero>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="contacts" data-stagger="">
            {items.map((c) => (
              <a key={c.k} href={c.h} className="card spot contact" data-accent={c.a} target={c.h.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                <span className="mono">{c.k}</span>
                <b>{c.v}</b>
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className="section" id="form">
        <div className="wrap lead">
          <div>
            <Eyebrow>{u.getInTouch}</Eyebrow>
            <h2 className="h2" data-reveal="">
              {u.form.titleTouch}
            </h2>
            <p className="lede" style={{ marginTop: 24 }} data-reveal="">
              {u.form.reply}
            </p>
          </div>
          <div className="card" style={{ padding: "clamp(22px,3vw,44px)" }} data-reveal="">
            <LeadForm lang={lang} mode="touch" idPrefix="contact" />
          </div>
        </div>
      </section>
      <FaqSection lang={lang} items={pageFaq.contact[lang]} />
    </>
  );
}
