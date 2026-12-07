"use client";

import { useEffect, useRef, useState } from "react";

/** Width of an element, kept in sync with ResizeObserver */
export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/** KPI sparkline (info color) */
export function Spark({ values, label }: { values: number[]; label: string }) {
  const W = 120,
    H = 34;
  const min = Math.min(...values),
    max = Math.max(...values);
  const y = (v: number) => H - 3 - ((v - min) / (max - min || 1)) * (H - 6);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * W},${y(v)}`).join(" ");
  return (
    <svg className="nr-spark" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={label}>
      <polyline points={pts} fill="none" stroke="var(--nr-info)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      <circle cx={W} cy={y(values[values.length - 1])} r="2.5" fill="var(--nr-info)" />
    </svg>
  );
}

export interface Series {
  key: string;
  label: string;
  short: string;
  values: number[];
  growth: number;
  leader: boolean;
}

/** Revenue dynamics: lines per niche, leader in bright accent, dashed marker on the selected week. One series → area. */
export function LineChart({ series, xLabels, selected, fmtMoney, fmtPct, selectedLabel, fromMin }: { series: Series[]; xLabels: string[]; selected: number; fmtMoney: (n: number) => string; fmtPct: (n: number) => string; selectedLabel: string; fromMin?: boolean }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const narrow = width < 520;
  const H = narrow ? 220 : 280;
  const padL = narrow ? 40 : 56,
    padR = narrow ? 84 : 128,
    padT = 14,
    padB = 30;
  const W = Math.max(width, 280);
  const all = series.flatMap((s) => s.values);
  const hi = Math.max(...all);
  const lo = fromMin ? Math.min(...all) : 0;
  const pad = fromMin ? (hi - lo) * 0.12 || 5 : 0;
  const max = fromMin ? hi + pad : hi * 1.08;
  const min = fromMin ? Math.max(0, lo - pad) : 0;
  const n = xLabels.length;
  const x = (i: number) => padL + (i / (n - 1)) * (W - padL - padR);
  const y = (v: number) => padT + (1 - (v - min) / (max - min)) * (H - padT - padB);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => min + t * (max - min));
  const step = narrow ? 2 : 1;
  const single = series.length === 1;
  // keep end labels from overlapping
  const ends = series.map((s) => ({ s, y: y(s.values[n - 1]) })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 15) ends[i].y = ends[i - 1].y + 15;

  return (
    <div ref={ref} className="nr-chart">
      {width > 0 && (
        <svg width={W} height={H} role="img" aria-label={series.map((s) => `${s.label} ${fmtPct(s.growth)}`).join(", ")}>
          {ticks.map((t, i) => (
            <g key={i}>
              <line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} className="nr-grid" />
              <text x={padL - 8} y={y(t) + 4} textAnchor="end" className="nr-axis">
                {fmtMoney(t)}
              </text>
            </g>
          ))}
          {xLabels.map((l, i) =>
            i % step === (n - 1) % step ? (
              <text key={i} x={x(i)} y={H - 8} textAnchor="middle" className="nr-axis">
                {l}
              </text>
            ) : null
          )}
          <line x1={x(selected)} x2={x(selected)} y1={padT} y2={H - padB} className="nr-sel">
            <title>{selectedLabel}</title>
          </line>
          {single && (
            <path
              d={`M${x(0)},${y(series[0].values[0])} ` + series[0].values.map((v, i) => `L${x(i)},${y(v)}`).join(" ") + ` L${x(n - 1)},${H - padB} L${x(0)},${H - padB} Z`}
              className="nr-area"
            />
          )}
          {[...series]
            .sort((a, b) => Number(a.leader) - Number(b.leader))
            .map((s) => (
              <g key={s.key} className={s.leader || single ? "nr-line nr-line--lead" : "nr-line"}>
                <polyline points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" />
                <circle cx={x(selected)} cy={y(s.values[selected])} r={s.leader || single ? 4 : 3} />
              </g>
            ))}
          {ends.map(({ s, y: ly }) => (
            <text key={s.key} x={W - padR + 8} y={ly + 4} className={"nr-end" + (s.leader || single ? " nr-end--lead" : "")}>
              {narrow ? s.short : s.label} {fmtPct(s.growth)}
            </text>
          ))}
        </svg>
      )}
    </div>
  );
}
