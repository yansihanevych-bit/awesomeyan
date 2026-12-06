"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Seamless page transitions: a gradient curtain covers the page on internal navigation
 * (including EN/UA switch) and lifts once the new route is rendered.
 */
export default function Curtain() {
  const el = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const busy = useRef(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest?.("a") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return; // same page / hash
      if (url.pathname.startsWith("/api/")) return;
      e.preventDefault();
      if (busy.current) return;
      busy.current = true;
      const c = el.current!;
      c.classList.remove("is-out");
      void c.offsetWidth;
      c.classList.add("is-in");
      setTimeout(() => router.push(url.pathname + url.search + url.hash), 480);
      // safety: never leave the curtain down
      setTimeout(() => {
        if (busy.current) {
          c.classList.remove("is-in");
          c.classList.add("is-out");
          busy.current = false;
        }
      }, 4000);
    };
    // capture phase: runs before next/link's own handler, which then respects defaultPrevented
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  useEffect(() => {
    const c = el.current;
    if (!c || !c.classList.contains("is-in")) return;
    const t = setTimeout(() => {
      c.classList.remove("is-in");
      c.classList.add("is-out");
      busy.current = false;
    }, 60);
    return () => clearTimeout(t);
  }, [pathname]);

  return (
    <div ref={el} className="curtain" aria-hidden="true">
      <span className="curtain__logo">
        MakeIt<span style={{ fontWeight: 300 }}>Pro</span>
      </span>
    </div>
  );
}
