"use client";

import { useEffect } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>";
const rnd = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

/** text scramble for small labels: random glyphs that settle left to right */
function scrambleText(el: HTMLElement, duration: number, delay: number) {
  const final = el.textContent || "";
  const start = performance.now() + delay;
  let raf = 0;
  const tick = (now: number) => {
    const p = Math.min(1, Math.max(0, (now - start) / duration));
    const settled = Math.floor(p * final.length);
    el.textContent = final
      .split("")
      .map((c, i) => (i < settled || c === " " || c === "/" || c === "." ? c : p === 0 ? " " : rnd()))
      .join("");
    if (p < 1) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}

/**
 * Runs the preloader: scrambles the wordmark (letters with a motion-blur streak until they settle),
 * counts 0→100 against the real page load (min ~1.7 s), then wipes up and hands over to the page.
 */
export default function PreloaderRun() {
  useEffect(() => {
    const root = document.documentElement;
    const pl = document.getElementById("pl");
    if (!pl) return;
    if (!root.classList.contains("pl-on")) {
      pl.style.display = "none";
      return;
    }
    const cleanups: (() => void)[] = [];
    const chars = Array.from(pl.querySelectorAll<HTMLElement>(".pl__ch"));
    const count = pl.querySelector<HTMLElement>(".pl__count b")!;
    const bar = pl.querySelector<HTMLElement>(".pl__progress i")!;
    pl.querySelectorAll<HTMLElement>("[data-scramble]").forEach((el, i) => cleanups.push(scrambleText(el, 700, 150 + i * 90)));
    pl.classList.add("is-run");

    const MIN = 1700;
    const t0 = performance.now();
    let loaded = document.readyState === "complete";
    const onLoad = () => (loaded = true);
    window.addEventListener("load", onLoad);
    // settle order: left to right, each letter flickers for a while first
    const settleAt = chars.map((_, i) => 380 + i * 110 + Math.random() * 60);
    let lastSwap = 0;
    let raf = 0;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      chars.forEach((c) => c.classList.add("is-set"));
      count.textContent = "100";
      bar.style.transform = "scaleX(1)";
      pl.classList.add("is-done");
      window.setTimeout(() => {
        pl.classList.add("is-out");
        try {
          sessionStorage.setItem("mip_pl", "1");
        } catch {}
      }, 380);
      window.setTimeout(() => {
        root.classList.remove("pl-on");
        window.dispatchEvent(new Event("pl:done"));
      }, 620);
      window.setTimeout(() => (pl.style.display = "none"), 1500);
    };

    const tick = (now: number) => {
      const el = now - t0;
      // progress follows time, but holds at 90% until the page has loaded
      const target = Math.min(el / MIN, loaded ? 1 : 0.9);
      const p = Math.max(Number(count.textContent) / 100, target);
      count.textContent = String(Math.round(p * 100)).padStart(3, "0");
      bar.style.transform = `scaleX(${p})`;
      if (now - lastSwap > 55) {
        lastSwap = now;
        chars.forEach((c, i) => {
          if (el >= settleAt[i]) {
            c.classList.add("is-set");
          } else if (el > 120) {
            c.classList.add("is-on");
            (c.lastElementChild as HTMLElement).textContent = rnd();
          }
        });
      }
      if (p >= 1 && el >= MIN) return finish();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // never keep the page covered
    const safety = window.setTimeout(finish, 5000);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(safety);
      window.removeEventListener("load", onLoad);
      cleanups.forEach((c) => c());
    };
  }, []);
  return null;
}
