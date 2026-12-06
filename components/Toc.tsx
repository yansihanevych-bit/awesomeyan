"use client";

import { useEffect, useState } from "react";

export default function Toc({ items, title }: { items: { t: string; id: string }[]; title: string }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-20% 0px -70% 0px" }
    );
    items.forEach((i) => {
      const el = document.getElementById(i.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [items]);
  return (
    <nav className="toc" aria-label={title}>
      <span className="mono muted" style={{ marginBottom: 12 }}>
        {title}
      </span>
      {items.map((i) => (
        <a
          key={i.id}
          href={"#" + i.id}
          className={active === i.id ? "is-active" : undefined}
          onClick={(e) => {
            e.preventDefault();
            const el = document.getElementById(i.id);
            const l = (window as unknown as { __lenis?: { scrollTo(t: Element, o?: object): void } }).__lenis;
            if (el) l ? l.scrollTo(el, { offset: -100 }) : el.scrollIntoView({ behavior: "smooth" });
            history.replaceState(null, "", "#" + i.id);
          }}
        >
          {i.t}
        </a>
      ))}
    </nav>
  );
}
