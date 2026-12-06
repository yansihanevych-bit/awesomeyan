"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Lang } from "@/content/types";

/** Category filter over server-rendered post cards (keeps SSR markup for SEO) */
export default function BlogFilter({ categories, allLabel, children }: { lang: Lang; categories: string[]; allLabel: string; children: ReactNode }) {
  const [cat, setCat] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelectorAll<HTMLElement>("[data-cat]").forEach((el) => {
      el.style.display = !cat || el.dataset.cat === cat ? "" : "none";
    });
  }, [cat]);
  return (
    <>
      <div className="filters" role="toolbar" aria-label="Categories" data-reveal="">
        <button className="filter" aria-pressed={!cat} onClick={() => setCat(null)}>
          {allLabel}
        </button>
        {categories.map((c) => (
          <button key={c} className="filter" aria-pressed={cat === c} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>
      <div className="posts" ref={ref} data-stagger="">
        {children}
      </div>
    </>
  );
}
