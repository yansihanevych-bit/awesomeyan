import type { Lang } from "@/content/types";
import PreloaderRun from "./PreloaderRun";

/**
 * First-visit preloader: HUD frame + scrambled wordmark that resolves letter by letter.
 * Server-rendered so it covers the page from the first paint; an inline script skips it
 * for returning visitors in the same session and for reduced-motion users.
 */
const WORD = "MAKEITPRO";
const SKIP = `try{var d=document.documentElement;if(sessionStorage.getItem("mip_pl")||matchMedia("(prefers-reduced-motion: reduce)").matches){d.classList.add("pl-skip")}else{d.classList.add("pl-on")}}catch(e){document.documentElement.classList.add("pl-skip")}`;

export default function Preloader({ lang }: { lang: Lang }) {
  const t =
    lang === "uk"
      ? { a: "Створено професіоналами", b: "Втілено штучним інтелектом", load: "Завантаження" }
      : { a: "Made by Pro Humans", b: "Performed by AI", load: "Loading" };
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SKIP }} />
      <div className="pl" id="pl" aria-hidden="true">
        <div className="pl__hud">
          <i className="pl__line pl__line--h" />
          <i className="pl__line pl__line--v" />
          <i className="pl__ring" />
          <svg className="pl__diag" viewBox="0 0 100 100" preserveAspectRatio="none">
            <line x1="0" y1="100" x2="100" y2="0" />
          </svg>
          <i className="pl__cross pl__cross--l" />
          <i className="pl__cross pl__cross--r" />
        </div>
        <span className="pl__corner pl__corner--tl" data-scramble="">
          MAKEITPRO.IO
        </span>
        <span className="pl__corner pl__corner--tr" data-scramble="">
          EN / UA
        </span>
        <span className="pl__corner pl__corner--bl" data-scramble="">
          {t.a}
        </span>
        <span className="pl__corner pl__corner--br" data-scramble="">
          {t.b}
        </span>
        <div className="pl__center">
          <span className="pl__kicker" data-scramble="">
            {t.load}
          </span>
          <span className="pl__word">
            {WORD.split("").map((ch, i) => (
              <span key={i} className={"pl__ch" + (i >= 6 ? " is-pro" : "")}>
                <span className="pl__base">{ch}</span>
                <span className="pl__g">{ch}</span>
              </span>
            ))}
          </span>
        </div>
        <div className="pl__foot">
          <span className="pl__bars" />
          <span className="pl__count">
            <b>000</b>%
          </span>
          <span className="pl__progress">
            <i />
          </span>
        </div>
        <span className="pl__wipe" />
      </div>
      <PreloaderRun />
    </>
  );
}
