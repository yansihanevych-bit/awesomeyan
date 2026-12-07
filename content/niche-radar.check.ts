/**
 * Niche Radar · Product check ("Перевірка товару").
 *
 * The method follows Founder skill by Jake Schincariol (MIT, github.com/Jakeschincariol/founder-skill):
 *  - unitEconomics()  ports founder-cfo/unit_economics.py (contribution, break-even, year-1 model, payback, cash needed, what-ifs)
 *  - vanWestendorp()  ports founder-pricing/van_westendorp.py (PMC / OPP / IPP / PME)
 *  - verdict()        ports founder-plan/compile.py checks (unit earns money, year 1 profit, panel buy rate ≥ 25%)
 *  - runPanel()       stands in for founder-consumer: in the prototype the 100 buyers are simulated
 *                     deterministically here; in the working version each buyer is one AI sub-agent call.
 * The maths is real; the panel answers in the prototype are demo data.
 */
import type { Lang } from "./types";
import { rng, type NicheKey, type Platform } from "./niche-radar.demo";
import { UNIT } from "./niche-radar.config";

/* ======================= unit economics (founder-cfo) ======================= */
export interface CostItem {
  key: string;
  cost: number;
}
export interface Spec {
  price: number;
  variable: CostItem[];
  fixed: CostItem[];
  startup: CostItem[];
  planPerDay: number;
  ramp: number[]; // 12 numbers, units a day
  days?: number;
}
export interface Month {
  month: number;
  perDay: number;
  units: number;
  revenue: number;
  profit: number;
  cumulative: number;
}
export interface Economics {
  price: number;
  variablePerUnit: number;
  contribution: number;
  contributionPct: number;
  fixedMonthly: number;
  startup: number;
  planPerDay: number;
  marginAtPlan: number;
  breakevenPerDay: number; // Infinity = never
  year1Revenue: number;
  year1Profit: number;
  year1AfterStartup: number;
  paybackMonth: number | null;
  cashNeeded: number;
  months: Month[];
  flags: FlagCode[];
}
export type FlagCode = "unitLoss" | "yearLoss" | "noPayback";

const sum = (xs: CostItem[]) => xs.reduce((a, x) => a + (Number(x.cost) || 0), 0);

export function unitEconomics(spec: Spec, price = spec.price, volume = 1, costMul = 1): Economics {
  const p = price;
  const days = spec.days ?? 30;
  const v = sum(spec.variable) * costMul;
  const fixed = sum(spec.fixed);
  const startup = sum(spec.startup);
  const ramp = spec.ramp.map((x) => x * volume);
  const plan = spec.planPerDay * volume || ramp[ramp.length - 1];
  const contribution = p - v;
  const contributionPct = p > 0 ? contribution / p : 0;
  const breakevenPerDay = contribution <= 0 ? Infinity : fixed / (contribution * days);
  const planUnits = plan * days;
  const marginAtPlan = p > 0 ? (contribution - (planUnits ? fixed / planUnits : Infinity)) / p : 0;
  let cumulative = -startup;
  let paybackMonth: number | null = null;
  const months: Month[] = ramp.map((perDay, i) => {
    const units = perDay * days;
    const revenue = units * p;
    const profit = revenue - units * v - fixed;
    cumulative += profit;
    if (paybackMonth === null && cumulative >= 0) paybackMonth = i + 1;
    return { month: i + 1, perDay, units, revenue, profit, cumulative };
  });
  const year1Profit = months.reduce((a, m) => a + m.profit, 0);
  const year1Revenue = months.reduce((a, m) => a + m.revenue, 0);
  const lowest = Math.min(-startup, ...months.map((m) => m.cumulative));
  const flags: FlagCode[] = [];
  if (contribution <= 0) flags.push("unitLoss");
  if (year1Profit < 0) flags.push("yearLoss");
  if (paybackMonth === null) flags.push("noPayback");
  return {
    price: p,
    variablePerUnit: v,
    contribution,
    contributionPct,
    fixedMonthly: fixed,
    startup,
    planPerDay: plan,
    marginAtPlan,
    breakevenPerDay,
    year1Revenue,
    year1Profit,
    year1AfterStartup: year1Profit - startup,
    paybackMonth,
    cashNeeded: -lowest,
    months,
    flags,
  };
}

/** the three what-ifs every plan should survive (founder-cfo sensitivity) */
export function sensitivity(spec: Spec) {
  return [
    { key: "base" as const, e: unitEconomics(spec) },
    { key: "price10" as const, e: unitEconomics(spec, spec.price * 0.9) },
    { key: "volume20" as const, e: unitEconomics(spec, spec.price, 0.8) },
    { key: "costs15" as const, e: unitEconomics(spec, spec.price, 1, 1.15) },
  ];
}

/* ======================= price sensitivity (founder-pricing) ======================= */
export type PriceAnswers = [number, number, number, number]; // too cheap, a bargain, getting expensive, too expensive
export interface PricePoints {
  n: number;
  PMC: number | null;
  OPP: number | null;
  IPP: number | null;
  PME: number | null;
  grid: number[];
  curves: { tooCheap: number[]; cheap: number[]; expensive: number[]; tooExpensive: number[] };
}

function cross(grid: number[], falling: number[], rising: number[]) {
  for (let i = 1; i < grid.length; i++) {
    const d0 = rising[i - 1] - falling[i - 1];
    const d1 = rising[i] - falling[i];
    if (d0 === 0) return grid[i - 1];
    if (d0 <= 0 && 0 <= d1 && d1 !== d0) {
      const t = -d0 / (d1 - d0);
      return grid[i - 1] + t * (grid[i] - grid[i - 1]);
    }
  }
  return null;
}

export function vanWestendorp(all: PriceAnswers[]): PricePoints | null {
  const rows = all.filter((r) => r.every((v) => v > 0) && r[0] <= r[1] && r[1] <= r[2] && r[2] <= r[3]);
  if (rows.length < 5) return null;
  const lo = Math.min(...rows.map((r) => r[0]));
  const hi = Math.max(...rows.map((r) => r[3]));
  const step = Math.max(0.01, (hi - lo) / 200);
  const grid: number[] = [];
  for (let p = lo; p <= hi + 1e-9; p += step) grid.push(p);
  const n = rows.length;
  const share = (fn: (r: PriceAnswers) => boolean) => rows.filter(fn).length / n;
  const tooCheap = grid.map((p) => share((r) => r[0] >= p));
  const cheap = grid.map((p) => share((r) => r[1] >= p));
  const expensive = grid.map((p) => share((r) => r[2] <= p));
  const tooExpensive = grid.map((p) => share((r) => r[3] <= p));
  return {
    n,
    PMC: cross(grid, tooCheap, cheap.map((v) => 1 - v)),
    PME: cross(grid, expensive.map((v) => 1 - v), tooExpensive),
    OPP: cross(grid, tooCheap, tooExpensive),
    IPP: cross(grid, cheap, expensive),
    grid,
    curves: { tooCheap, cheap, expensive, tooExpensive },
  };
}

/* ======================= buyer panel (founder-consumer, simulated) ======================= */
export type Reason = "price" | "trust" | "habit" | "quality" | "need" | "timing" | "convenience";
export type Behaviour = "deal" | "reviews" | "impulse" | "loyal" | "quality" | "gift";
export type Segment = "young" | "pros" | "families";
export type Lever = "guarantee" | "freeShip" | "reviews" | "bundle" | "discount";

export const SEGMENTS: { key: Segment; share: number; income: [number, number]; age: [number, number] }[] = [
  { key: "young", share: 0.3, income: [18000, 38000], age: [19, 27] },
  { key: "pros", share: 0.4, income: [42000, 95000], age: [26, 44] },
  { key: "families", share: 0.3, income: [38000, 80000], age: [30, 52] },
];
export const BEHAVIOURS: { key: Behaviour; share: number; base: number; mult: number; pass: Reason[] }[] = [
  { key: "deal", share: 0.2, base: 0.36, mult: 0.8, pass: ["price", "price", "convenience"] },
  { key: "reviews", share: 0.2, base: 0.33, mult: 1.0, pass: ["trust", "trust", "quality"] },
  { key: "impulse", share: 0.15, base: 0.5, mult: 1.05, pass: ["need", "timing"] },
  { key: "loyal", share: 0.15, base: 0.14, mult: 0.95, pass: ["habit", "habit", "trust"] },
  { key: "quality", share: 0.15, base: 0.34, mult: 1.2, pass: ["quality", "trust"] },
  { key: "gift", share: 0.15, base: 0.38, mult: 1.1, pass: ["timing", "convenience", "need"] },
];
/** which pass reasons each offer lever can flip, and how often */
export const LEVERS: { key: Lever; fixes: Reason[]; odds: number }[] = [
  { key: "guarantee", fixes: ["trust", "quality"], odds: 0.42 },
  { key: "freeShip", fixes: ["convenience", "price"], odds: 0.3 },
  { key: "reviews", fixes: ["trust", "quality", "need"], odds: 0.35 },
  { key: "bundle", fixes: ["price", "need", "timing"], odds: 0.28 },
  { key: "discount", fixes: ["price", "timing"], odds: 0.4 },
];
/** what each lever costs the business (applied to the unit economics) */
export const LEVER_COST: Record<Lever, { variable?: number; returnsPp?: number; startup?: number; priceMul?: number }> = {
  guarantee: { returnsPp: 0.03 },
  freeShip: { variable: 3 },
  reviews: { startup: 200 },
  bundle: { variable: 2 },
  discount: { priceMul: 0.9 },
};

export interface Buyer {
  id: number;
  name: string;
  age: number;
  income: number;
  segment: Segment;
  behaviour: Behaviour;
  prices: PriceAnswers;
  buys: boolean;
  reason: Reason | null; // why they pass
  flippedBy: Lever | null;
}
export interface PanelResult {
  buyers: Buyer[];
  buys: number;
  rate: number;
  bySegment: { key: Segment; buys: number; n: number }[];
  reasons: { key: Reason; n: number }[];
  flipped: number;
}

const NAMES: Record<Lang, string[]> = {
  en: ["Emma", "Liam", "Olivia", "Noah", "Ava", "Ethan", "Mia", "Lucas", "Sophia", "Mason", "Chloe", "Logan", "Grace", "Ryan", "Zoe", "Daniel", "Lily", "Jack", "Ella", "Owen", "Nora", "Caleb", "Ruby", "Leo", "Hannah"],
  uk: ["Олена", "Андрій", "Марія", "Дмитро", "Софія", "Максим", "Анна", "Олег", "Ірина", "Тарас", "Катерина", "Богдан", "Юлія", "Сергій", "Наталія", "Віктор", "Оксана", "Роман", "Дарина", "Ігор", "Христина", "Павло", "Вікторія", "Назар", "Леся"],
};

function quota<T extends { share: number }>(items: T[], n: number): T[] {
  const total = items.reduce((a, x) => a + x.share, 0);
  const raw = items.map((x) => (n * x.share) / total);
  const counts = raw.map(Math.floor);
  const order = raw.map((r, i) => [r - counts[i], i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; k < n - counts.reduce((a, b) => a + b, 0); k++) counts[order[k][1]]++;
  return items.flatMap((x, i) => Array(counts[i]).fill(x));
}

/**
 * Deal 100 buyers and simulate their answers. Same product + price + seed = same panel every time.
 * `market` is the typical price buyers have seen for this kind of product (the radar's market price).
 */
export function runPanel(opts: { seed: string; market: number; price: number; lang: Lang; levers?: Lever[]; n?: number }): PanelResult {
  const { seed, market, price, lang, levers = [], n = 100 } = opts;
  const r = rng("panel:" + seed);
  const segs = quota(SEGMENTS, n);
  const behs = quota(BEHAVIOURS, n);
  // shuffle behaviours so segments and behaviours mix
  for (let i = behs.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [behs[i], behs[j]] = [behs[j], behs[i]];
  }
  const names = NAMES[lang];
  const buyers: Buyer[] = segs.map((s, i) => {
    const b = behs[i];
    const income = Math.round((s.income[0] + r() * (s.income[1] - s.income[0])) / 1000) * 1000;
    const age = Math.round(s.age[0] + r() * (s.age[1] - s.age[0]));
    const m = Math.pow(income / 55000, 0.22) * b.mult;
    const noise = () => 0.82 + r() * 0.36;
    const raw = [0.5, 0.86, 1.22, 1.7].map((k) => Math.round(market * k * m * noise() * 100) / 100);
    const prices = [...raw].sort((a, z) => a - z) as PriceAnswers;
    // decision
    let prob = b.base;
    if (price <= prices[1]) prob += b.key === "deal" ? 0.25 : 0.1;
    if (price > prices[2]) prob *= 0.35;
    if (s.key === "families" && (b.key === "gift" || b.key === "quality")) prob += 0.05;
    const roll = r();
    let buys = price < prices[3] && price >= prices[0] * 0.85 && roll < prob;
    let reason: Reason | null = null;
    if (!buys) {
      if (price >= prices[3]) reason = "price";
      else if (price < prices[0] * 0.85) reason = "trust";
      else reason = b.pass[Math.floor(r() * b.pass.length)];
    }
    // the offer re-test: each lever may flip a "no" whose reason it addresses
    let flippedBy: Lever | null = null;
    const leverRoll = r();
    if (!buys && reason) {
      for (const lv of LEVERS) {
        if (!levers.includes(lv.key) || !lv.fixes.includes(reason)) continue;
        if (reason === "price" && price >= prices[3] * (lv.key === "discount" ? 1.1 : 1)) continue; // far too expensive stays a no
        if (leverRoll < lv.odds) {
          buys = true;
          flippedBy = lv.key;
          break;
        }
      }
    }
    return { id: i + 1, name: names[i % names.length] + (i >= names.length ? ` ${String.fromCharCode(65 + Math.floor(i / names.length) - 1)}.` : ""), age, income, segment: s.key, behaviour: b.key, prices, buys, reason: buys ? null : reason, flippedBy };
  });
  const buys = buyers.filter((b) => b.buys).length;
  const reasons = new Map<Reason, number>();
  buyers.forEach((b) => b.reason && reasons.set(b.reason, (reasons.get(b.reason) || 0) + 1));
  return {
    buyers,
    buys,
    rate: buys / n,
    bySegment: SEGMENTS.map((s) => ({ key: s.key, n: buyers.filter((b) => b.segment === s.key).length, buys: buyers.filter((b) => b.segment === s.key && b.buys).length })),
    reasons: [...reasons.entries()].map(([key, n]) => ({ key, n })).sort((a, z) => z.n - a.n),
    flipped: buyers.filter((b) => b.flippedBy).length,
  };
}

/* ======================= verdict (founder-plan) ======================= */
export const MIN_BUY_RATE = 0.25;
export type Verdict = "profitable" | "notYet" | "incomplete";
export function verdict(e: Economics | null, panel: PanelResult | null) {
  const checks: { key: "unit" | "year" | "panel"; ok: boolean }[] = [];
  if (e) {
    checks.push({ key: "unit", ok: e.contribution > 0 });
    checks.push({ key: "year", ok: e.year1Profit > 0 });
  }
  if (panel) checks.push({ key: "panel", ok: panel.rate >= MIN_BUY_RATE });
  const v: Verdict = !e ? "incomplete" : checks.every((c) => c.ok) ? "profitable" : "notYet";
  return { v, checks };
}

/* ======================= inputs → spec ======================= */
export interface CheckInput {
  productId: string | null; // null = own idea
  /** unit economics follow the platform, same as the dashboard margin */
  platform?: Platform;
  name: string;
  niche: NicheKey | null;
  market: number; // typical market price
  price: number;
  cogs: number;
  shipping: number;
  adPerSale: number;
  feePct: number; // payment fee, %
  returnsPct: number; // %
  fixed: number; // per month
  stock: number; // first batch, units
  content: number; // creatives / photos, one-off
  planPerDay: number;
}

export function defaultsFor(price: number, market = price, platform: Platform = "shopify"): Omit<CheckInput, "productId" | "name" | "niche"> {
  const r2 = (v: number) => Math.round(v * 100) / 100;
  const amazon = platform === "amazon";
  return {
    platform,
    market: r2(market),
    price: r2(price),
    cogs: r2(price * UNIT[platform].cogs),
    // Amazon: FBA fee per unit; Shopify: shipping per order
    shipping: amazon ? UNIT.amazon.fba : price > 80 ? 9 : 4.5,
    adPerSale: r2(Math.max(amazon ? 3 : 5, price * (amazon ? 0.2 : 0.3))),
    feePct: amazon ? UNIT.amazon.referralPct * 100 : 2.9,
    returnsPct: 3,
    fixed: amazon ? 59 : 89,
    stock: amazon ? 100 : 50,
    content: 300,
    planPerDay: price > 100 ? 3 : 6,
  };
}

export function specFrom(i: CheckInput, levers: Lever[] = []): Spec {
  let price = i.price;
  let extraVar = 0;
  let returnsPp = 0;
  let extraStartup = 0;
  for (const l of levers) {
    const c = LEVER_COST[l];
    if (c.priceMul) price *= c.priceMul;
    extraVar += c.variable ?? 0;
    returnsPp += c.returnsPp ?? 0;
    extraStartup += c.startup ?? 0;
  }
  const ramp = Array.from({ length: 12 }, (_, m) => i.planPerDay * (m === 0 ? 0.35 : m === 1 ? 0.6 : m === 2 ? 0.85 : 1));
  return {
    price,
    variable: [
      { key: "cogs", cost: i.cogs },
      { key: "shipping", cost: i.shipping + extraVar },
      { key: "fee", cost: price * (i.feePct / 100) + (i.platform === "amazon" ? 0 : 0.3) },
      { key: "ads", cost: i.adPerSale },
      { key: "returns", cost: price * (i.returnsPct / 100 + returnsPp) },
    ],
    fixed: [{ key: "fixed", cost: i.fixed }],
    startup: [
      { key: "stock", cost: i.stock * i.cogs },
      { key: "content", cost: i.content + extraStartup },
    ],
    planPerDay: i.planPerDay,
    ramp,
  };
}

/** a check costs $3 from the balance; the first check of each month is included in the subscription */
export const CHECK_PRICE = 3;
