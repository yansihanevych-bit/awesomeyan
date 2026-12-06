"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useState } from "react";
import type { Lang } from "@/content/types";
import { ui } from "@/content/site";
import { legalPaths } from "@/content/legal";
import { href } from "@/lib/i18n";

const GTM = process.env.NEXT_PUBLIC_GTM_ID;

/** Cookie banner + GTM loaded only after consent */
export default function Consent({ lang }: { lang: Lang }) {
  const [choice, setChoice] = useState<string | null>("pending");
  useEffect(() => {
    try {
      setChoice(localStorage.getItem("yansi_consent"));
    } catch {
      setChoice(null);
    }
  }, []);
  const save = (v: "all" | "necessary") => {
    try {
      localStorage.setItem("yansi_consent", v);
    } catch {}
    setChoice(v);
  };
  const c = ui[lang].cookie;
  return (
    <>
      {choice === "all" && GTM && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM}');`}
        </Script>
      )}
      {choice === null && (
        <div className="cookie" role="region" aria-label="Cookies">
          <span>
            {c.text}{" "}
            <Link href={href(lang, legalPaths.cookies)}>{c.more}</Link>
          </span>
          <div>
            <button className="btn btn--primary btn--sm" onClick={() => save("all")}>
              {c.accept}
            </button>
            <button className="btn btn--ghost btn--sm" onClick={() => save("necessary")}>
              {c.decline}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
