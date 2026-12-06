"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/** Morphing cursor: grows on links, shows a label on [data-cursor="View case"] etc. Desktop only. */
export default function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = -100,
      y = -100,
      rx = -100,
      ry = -100,
      raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      root.current?.classList.remove("is-hidden");
      const t = e.target as HTMLElement;
      const lab = t.closest?.("[data-cursor]") as HTMLElement | null;
      const link = t.closest?.("a, button, select, [role=button], label, input[type=range]");
      const r = root.current!;
      if (lab) {
        label.current!.textContent = lab.dataset.cursor || "";
        r.classList.add("is-label");
        r.classList.remove("is-link");
      } else {
        r.classList.remove("is-label");
        r.classList.toggle("is-link", !!link);
      }
      if (t.closest?.("input:not([type=range]), textarea, iframe")) r.classList.add("is-hidden");
    };
    const leave = () => root.current?.classList.add("is-hidden");
    const tick = () => {
      rx += (x - rx) * (reduced ? 1 : 0.18);
      ry += (y - ry) * (reduced ? 1 : 0.18);
      if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("mouseleave", leave);
    raf = requestAnimationFrame(tick);
    document.documentElement.style.cursor = "none";
    const st = document.createElement("style");
    st.textContent = "a,button,select,label,[role=button]{cursor:none}";
    document.head.appendChild(st);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("mouseleave", leave);
      document.documentElement.style.cursor = "";
      st.remove();
    };
  }, []);

  useEffect(() => {
    root.current?.classList.remove("is-label", "is-link");
  }, [pathname]);

  return (
    <div ref={root} className="cursor is-hidden" aria-hidden="true">
      <div ref={dot} style={{ position: "absolute" }}>
        <div className="cursor__dot" />
      </div>
      <div ref={ring} style={{ position: "absolute" }}>
        <div className="cursor__ring">
          <span ref={label} />
        </div>
      </div>
    </div>
  );
}
