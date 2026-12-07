"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

type W = Window & { __lenis?: Lenis };

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/**
 * Global motion layer:
 *  - Lenis inertial scroll (desktop only, off with reduced motion)
 *  - reveal / masked-line reveal via IntersectionObserver
 *  - GSAP ScrollTrigger: parallax, progress bars, counters
 *  - spotlight + magnetic hover
 *  - UTM capture for lead forms
 */
export default function Motion() {
  const pathname = usePathname();

  // once: lenis + pointer effects + utm
  useEffect(() => {
    const w = window as W;
    let lenis: Lenis | undefined;
    if (!reduced() && fine()) {
      lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
      w.__lenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      const raf = (time: number) => lenis!.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    }

    // spotlight
    const onMove = (e: PointerEvent) => {
      const el = (e.target as HTMLElement)?.closest?.(".spot") as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - r.left + "px");
      el.style.setProperty("--my", e.clientY - r.top + "px");
    };
    // magnetic
    let mag: HTMLElement | null = null;
    const onMag = (e: PointerEvent) => {
      const el = (e.target as HTMLElement)?.closest?.("[data-magnetic]") as HTMLElement | null;
      if (mag && mag !== el) {
        gsap.to(mag, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1,0.45)" });
        mag = null;
      }
      if (!el || reduced()) return;
      mag = el;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) * 0.28;
      const y = (e.clientY - (r.top + r.height / 2)) * 0.38;
      gsap.to(el, { x, y, duration: 0.5, ease: "power3.out" });
    };
    if (fine()) {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointermove", onMag, { passive: true });
    }

    // UTM capture (kept for the session, sent with every form)
    try {
      const p = new URLSearchParams(location.search);
      const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid", "ttclid"];
      const found: Record<string, string> = {};
      keys.forEach((k) => p.get(k) && (found[k] = p.get(k)!));
      const prev = JSON.parse(sessionStorage.getItem("yansi_utm") || "{}");
      if (Object.keys(found).length || !prev.landing) {
        sessionStorage.setItem("yansi_utm", JSON.stringify({ ...prev, ...found, landing: prev.landing || location.pathname, referrer: prev.referrer ?? document.referrer }));
      }
    } catch {}

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointermove", onMag);
      lenis?.destroy();
      delete w.__lenis;
    };
  }, []);

  // per page
  useEffect(() => {
    const w = window as W;
    if (!location.hash) {
      w.__lenis ? w.__lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0);
    }
    const ctx = gsap.context(() => {});
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.setAttribute("data-in", "");
            io.unobserve(en.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    const setup = () => {
      // stagger children
      document.querySelectorAll<HTMLElement>("[data-stagger]").forEach((wrap) => {
        Array.from(wrap.children).forEach((c, i) => {
          const el = c as HTMLElement;
          if (!el.hasAttribute("data-reveal")) el.setAttribute("data-reveal", "");
          el.style.setProperty("--d", `${(i % 6) * 0.08}s`);
        });
      });
      // while the first-visit preloader covers the page, start reveals only when it lifts
      const observe = () => document.querySelectorAll("[data-reveal]:not([data-in]), [data-lines]:not([data-in])").forEach((el) => io.observe(el));
      if (document.documentElement.classList.contains("pl-on")) window.addEventListener("pl:done", observe, { once: true });
      else observe();

      if (reduced()) {
        document.querySelectorAll("[data-count]").forEach((el) => (el.textContent = (el as HTMLElement).dataset.count!));
        return;
      }

      ctx.add(() => {
        // parallax
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          const k = parseFloat(el.dataset.parallax || "0.1");
          gsap.fromTo(el, { yPercent: -k * 100 }, { yPercent: k * 100, ease: "none", scrollTrigger: { trigger: el.parentElement || el, start: "top bottom", end: "bottom top", scrub: true } });
        });
        // process bars
        gsap.utils.toArray<HTMLElement>(".step__bar i").forEach((el, i) => {
          gsap.to(el, { scaleX: 1, ease: "none", scrollTrigger: { trigger: el.closest(".steps") || el, start: `top ${80 - i * 6}%`, end: `top ${40 - i * 6}%`, scrub: true } });
        });
        // counters
        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const end = parseFloat(el.dataset.count || "0");
          const o = { v: 0 };
          gsap.to(o, {
            v: end,
            duration: 1.8,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
            onUpdate: () => (el.textContent = Math.round(o.v).toString()),
          });
        });
        // reels parallax
        gsap.utils.toArray<HTMLElement>(".reel__bg").forEach((el) => {
          gsap.fromTo(el, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: el.parentElement!, start: "top bottom", end: "bottom top", scrub: true } });
        });
        // reading progress
        const prog = document.querySelector<HTMLElement>(".progress");
        if (prog) gsap.to(prog, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".prose", start: "top 30%", end: "bottom 80%", scrub: true } });
      });
      ScrollTrigger.refresh();
    };

    const id = requestAnimationFrame(() => requestAnimationFrame(setup));
    return () => {
      cancelAnimationFrame(id);
      io.disconnect();
      ctx.revert();
    };
  }, [pathname]);

  return null;
}
