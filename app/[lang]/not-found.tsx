"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ui } from "@/content/site";

export default function NotFound() {
  const lang = (usePathname() || "").startsWith("/uk") ? "uk" : "en";
  const n = ui[lang].notFound;
  return (
    <section className="nf">
      <div style={{ display: "grid", gap: 26, justifyItems: "center" }}>
        <div className="nf__code grad-anim">404</div>
        <h1 className="h3">{n.title}</h1>
        <p className="lede">{n.text}</p>
        <Link href={lang === "uk" ? "/uk" : "/"} className="btn btn--primary" data-magnetic="">
          <span className="btn__label">{n.cta}</span>
        </Link>
      </div>
    </section>
  );
}
