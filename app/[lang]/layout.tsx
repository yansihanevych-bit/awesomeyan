import "@fontsource-variable/manrope";
import "@fontsource-variable/golos-text";
import "../globals.css";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { LANGS } from "@/content/types";
import { SITE_URL } from "@/content/site";
import { isLang } from "@/lib/i18n";
import { LeadProvider } from "@/components/Lead";
import Consent from "@/components/Consent";

export const dynamicParams = false;
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "makeitpro.io", template: "%s | makeitpro.io" },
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
        <LeadProvider lang={lang}>
          {children}
          <Consent lang={lang} />
        </LeadProvider>
      </body>
    </html>
  );
}
