import "@fontsource-variable/unbounded";
import "@fontsource-variable/onest";
import "../globals.css";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { LANGS } from "@/content/types";
import { SITE_URL } from "@/content/site";
import { isLang } from "@/lib/i18n";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { LeadProvider } from "@/components/Lead";
import Motion from "@/components/Motion";
import Cursor from "@/components/Cursor";
import Curtain from "@/components/Curtain";
import Consent from "@/components/Consent";

export const dynamicParams = false;
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "yan-si.io", template: "%s | yan-si.io" },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#0a0a0c", width: "device-width", initialScale: 1 };

export default async function LangLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang === "uk" ? "uk" : "en"} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <a href="#main" className="skip">
          {lang === "uk" ? "До змісту" : "Skip to content"}
        </a>
        <LeadProvider lang={lang}>
          <Header lang={lang} />
          <main id="main">{children}</main>
          <Footer lang={lang} />
          <Consent lang={lang} />
        </LeadProvider>
        <Motion />
        <Cursor />
        <Curtain />
      </body>
    </html>
  );
}
