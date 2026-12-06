import "@fontsource-variable/manrope";
import "@fontsource-variable/golos-text";
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "404 — makeitpro.io", robots: { index: false } };

/** Branded 404 for any unmatched URL (bilingual: the language isn't known here) */
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <section className="nf">
          <div style={{ display: "grid", gap: 26, justifyItems: "center" }}>
            <a href="/" className="logo" aria-label="MAKEITPRO">
              MakeIt<i>Pro</i>
              <b aria-hidden="true" />
            </a>
            <div className="nf__code grad-anim">404</div>
            <h1 className="h3">Page not found · Сторінку не знайдено</h1>
            <p className="lede" style={{ textAlign: "center" }}>
              This page drifted out of the funnel. · Ця сторінка випала з воронки.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
              <a href="/" className="btn btn--primary">
                Go home
              </a>
              <a href="/uk" className="btn btn--ghost">
                На головну
              </a>
            </div>
          </div>
        </section>
      </body>
    </html>
  );
}
