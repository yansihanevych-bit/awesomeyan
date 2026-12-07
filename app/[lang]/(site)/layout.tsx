import type { ReactNode } from "react";
import type { Lang } from "@/content/types";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Motion from "@/components/Motion";
import Cursor from "@/components/Cursor";
import Curtain from "@/components/Curtain";
import Preloader from "@/components/Preloader";

/** Public website chrome (header, footer, motion). Apps like /niche-radar live outside this group. */
export default async function SiteLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = (await params) as { lang: Lang };
  return (
    <>
      <Preloader lang={lang} />
      <a href="#main" className="skip">
        {lang === "uk" ? "До змісту" : "Skip to content"}
      </a>
      <Header lang={lang} />
      <main id="main">{children}</main>
      <Footer lang={lang} />
      <Motion />
      <Cursor />
      <Curtain />
    </>
  );
}
