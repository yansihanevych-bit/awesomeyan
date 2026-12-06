/**
 * Niche Radar — demo data and business logic for the clickable prototype.
 * In the working version this module is replaced by API responses (ZIK Analytics export + Google Trends);
 * the screens only rely on the exported types and functions below.
 */
import type { L } from "./types";

export type NicheKey = "pets" | "home" | "kitchen" | "gadgets" | "beauty" | "health" | "sport" | "kids" | "auto" | "garden" | "accessories" | "office";

export const NICHES: { key: NicheKey; name: L<string>; short: L<string> }[] = [
  { key: "pets", name: { en: "Pets", uk: "Тварини" }, short: { en: "Pets", uk: "Тварини" } },
  { key: "home", name: { en: "Home", uk: "Дім" }, short: { en: "Home", uk: "Дім" } },
  { key: "kitchen", name: { en: "Kitchen", uk: "Кухня" }, short: { en: "Kitchen", uk: "Кухня" } },
  { key: "gadgets", name: { en: "Gadgets", uk: "Гаджети" }, short: { en: "Gadgets", uk: "Гаджети" } },
  { key: "beauty", name: { en: "Beauty", uk: "Краса" }, short: { en: "Beauty", uk: "Краса" } },
  { key: "health", name: { en: "Health", uk: "Здоров’я" }, short: { en: "Health", uk: "Здоров’я" } },
  { key: "sport", name: { en: "Sports", uk: "Спорт" }, short: { en: "Sports", uk: "Спорт" } },
  { key: "kids", name: { en: "Kids", uk: "Дитячі товари" }, short: { en: "Kids", uk: "Дитячі" } },
  { key: "auto", name: { en: "Auto", uk: "Авто" }, short: { en: "Auto", uk: "Авто" } },
  { key: "garden", name: { en: "Garden", uk: "Сад" }, short: { en: "Garden", uk: "Сад" } },
  { key: "accessories", name: { en: "Accessories", uk: "Аксесуари" }, short: { en: "Access.", uk: "Аксес." } },
  { key: "office", name: { en: "Office", uk: "Офіс" }, short: { en: "Office", uk: "Офіс" } },
];

/* ---------- deterministic randomness (numbers don't jump between reloads) ---------- */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
export function rng(seed: string) {
  let a = hash(seed);
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- products ---------- */
export interface Product {
  id: string;
  niche: NicheKey;
  name: L<string>;
  price: number;
  /** revenue for 9 weeks, oldest first: index 0 only serves to compute growth of the first visible week */
  history: number[];
  /** number of stores selling it, per visible week (8) */
  stores: number[];
}

const RAW: [NicheKey, string, string, number, number?][] = [
  // niche, EN, UK, price, last-week spike (optional)
  ["pets", "Self-cleaning cat litter box", "Самоочисний лоток для кота", 189, 1.65],
  ["pets", "Orthopedic dog bed", "Ортопедичний лежак для собаки", 69],
  ["pets", "Automatic pet feeder", "Автогодівниця для тварин", 59],
  ["pets", "Cat water fountain", "Фонтан-поїлка для кота", 34],
  ["home", "LED sunset lamp", "LED-лампа «захід сонця»", 29, 1.31],
  ["home", "Weighted blanket", "Обтяжена ковдра", 89],
  ["home", "Mini cordless vacuum", "Міні-пилосос бездротовий", 49],
  ["home", "Ultrasonic aroma diffuser", "Ультразвуковий аромадифузор", 36],
  ["kitchen", "Electric milk frother", "Електричний спінювач молока", 24],
  ["kitchen", "Vegetable chopper", "Овочерізка", 32, 1.42],
  ["kitchen", "Silicone stretch lids", "Силіконові кришки-стретч", 19],
  ["kitchen", "Digital meat thermometer", "Цифровий термометр для м’яса", 27],
  ["gadgets", "Smart ring", "Смарт-кільце", 149, 1.58],
  ["gadgets", "Magnetic power bank", "Магнітний павербанк", 45],
  ["gadgets", "Mini projector", "Міні-проєктор", 119],
  ["gadgets", "Bluetooth tracker tag", "Bluetooth-трекер", 25],
  ["beauty", "LED face mask", "LED-маска для обличчя", 129, 1.47],
  ["beauty", "Ice roller", "Льодовий ролер", 18],
  ["beauty", "Heatless curling rod", "Бігуді без нагрівання", 22, 1.41],
  ["beauty", "Scalp massager", "Масажер для шкіри голови", 16],
  ["health", "Posture corrector", "Коректор постави", 35],
  ["health", "Neck massager", "Масажер для шиї", 79, 1.22],
  ["health", "Blue-light glasses", "Окуляри від синього світла", 29],
  ["health", "Acupressure mat", "Акупресурний килимок", 42],
  ["sport", "Resistance bands set", "Набір фітнес-резинок", 29],
  ["sport", "Smart jump rope", "Розумна скакалка", 39, 1.36],
  ["sport", "Mini massage gun", "Міні-масажний пістолет", 69],
  ["sport", "Ab roller", "Ролик для преса", 24],
  ["kids", "Magnetic tiles set", "Магнітний конструктор", 59],
  ["kids", "Star projector night light", "Нічник-проєктор зоряного неба", 34, 1.52],
  ["kids", "Kids drawing tablet", "Дитячий планшет для малювання", 19],
  ["kids", "Bottle warmer", "Підігрівач пляшечок", 39],
  ["auto", "Car vacuum cleaner", "Автомобільний пилосос", 45],
  ["auto", "Dash cam", "Відеореєстратор", 79],
  ["auto", "Magnetic phone mount", "Магнітний тримач для телефона", 19, 1.33],
  ["auto", "Portable tire inflator", "Портативний компресор", 59],
  ["garden", "Solar garden lights", "Садові ліхтарі на сонячних батареях", 39, 1.44],
  ["garden", "Expandable hose", "Розтяжний садовий шланг", 35],
  ["garden", "Plant grow light", "Фітолампа для рослин", 29, 1.4],
  ["garden", "Garden kneeler", "Садова лава-наколінник", 49],
  ["accessories", "Minimalist wallet", "Мінімалістичний гаманець", 29],
  ["accessories", "Crossbody phone strap", "Ремінець для телефона через плече", 19, 1.28],
  ["accessories", "Silk scrunchies set", "Набір шовкових резинок", 15],
  ["accessories", "Polarized sunglasses", "Поляризаційні сонцезахисні окуляри", 25],
  ["office", "Laptop stand", "Підставка для ноутбука", 39],
  ["office", "Felt desk mat", "Фетровий килимок для столу", 25],
  ["office", "Cable organizer box", "Органайзер для кабелів", 22, 1.26],
  ["office", "Ergonomic footrest", "Ергономічна підставка для ніг", 45],
];

export const PRODUCTS: Product[] = RAW.map(([niche, en, uk, price, spike], i) => {
  const r = rng("p" + i);
  const base = 6000 + r() * 42000;
  const trend = -0.04 + r() * 0.12;
  const history: number[] = [];
  let v = base;
  for (let w = 0; w < 9; w++) {
    v = v * (1 + trend + (r() - 0.5) * 0.12);
    history.push(Math.round(w === 8 && spike ? history[7] * spike : v));
  }
  const s0 = Math.round(10 + r() * 95);
  const stores = Array.from({ length: 8 }, (_, w) => Math.max(4, Math.round(s0 * (0.82 + w * 0.03 + (r() - 0.5) * 0.06))));
  return { id: "p" + i, niche, name: { en, uk }, price, history, stores };
});

/* ---------- weeks ---------- */
export const WEEKS = 8;
/** Monday of the latest data week: 30 Nov – 6 Dec 2026 */
const LAST_MONDAY = Date.UTC(2026, 10, 30);
export function weekRange(w: number): [Date, Date] {
  const start = new Date(LAST_MONDAY - (WEEKS - 1 - w) * 7 * 86400000);
  return [start, new Date(start.getTime() + 6 * 86400000)];
}

/* ---------- business rules ---------- */
export const price = (n: number) => (n === 0 ? 0 : Math.min(29 + Math.max(0, n - 3) * 5, 59));

/* ---------- limited offer: −50% on the base package (first 3 niches) for the current month ---------- */
export const BASE = 29;
export const PROMO_OFF = 0.5;
/** the offer runs until the end of the current calendar month (a rolling “this month” offer) */
export const promoEnds = (now = new Date()) => new Date(now.getFullYear(), now.getMonth() + 1, 1);
/** first day of next month = next monthly charge */
export const nextCharge = promoEnds;
/** price for the current month with the offer applied */
export const promoPrice = (n: number) => (n === 0 ? 0 : price(n) - BASE * PROMO_OFF);
/** amount charged now from the balance when the client goes from n to n+1 niches */
export const unlockCharge = (n: number) => promoPrice(n + 1) - promoPrice(n);

export function margin(p: number) {
  return (p - p * 0.3 - 4 - p * 0.029 - 0.3) / p;
}
export type Competition = "low" | "mid" | "high";
export const competition = (stores: number): Competition => (stores < 30 ? "low" : stores < 70 ? "mid" : "high");

export interface Row {
  p: Product;
  revenue: number;
  prev: number;
  growth: number;
  sold: number;
  stores: number;
  margin: number;
  comp: Competition;
}

export function rowsFor(products: Product[], w: number): Row[] {
  return products.map((p) => {
    const revenue = p.history[w + 1];
    const prev = p.history[w];
    const stores = p.stores[w];
    return { p, revenue, prev, growth: revenue / prev - 1, sold: Math.round(revenue / p.price), stores, margin: margin(p.price), comp: competition(stores) };
  });
}

export const opportunities = (rows: Row[]) => rows.filter((r) => r.growth > 0.1 && r.stores < 45).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

/** revenue per niche for the 8 visible weeks */
export function nicheSeries(niche: NicheKey) {
  const ps = PRODUCTS.filter((p) => p.niche === niche);
  return Array.from({ length: WEEKS }, (_, w) => ps.reduce((s, p) => s + p.history[w + 1], 0));
}

export function teaser(niche: NicheKey, w: number) {
  const rows = rowsFor(PRODUCTS.filter((p) => p.niche === niche), w);
  const hot = rows.filter((r) => r.growth >= 0.4).length;
  const leader = [...rows].sort((a, b) => b.growth - a.growth)[0];
  return { hot, leaderGrowth: leader.growth };
}

/* ---------- clients ---------- */
export type TxKind = "topup" | "monthly" | "niche" | "credit";
export interface Tx {
  id: string;
  date: string; // ISO
  kind: TxKind;
  amount: number; // + top-up, − charge
  niche?: NicheKey;
  promo?: boolean;
}
export interface Client {
  id: string;
  name: L<string>;
  shop: string;
  email: string;
  password: string;
  niches: NicheKey[];
  balance: number;
  tx: Tx[];
  autoRenew: boolean;
  notify: { issue: boolean; offers: boolean };
}

/** billing history relative to today so the demo never looks stale */
function demoTx(id: string, niches: number, topups: [number, number][]): Tx[] {
  const now = new Date();
  const d = (monthShift: number, day: number) => new Date(now.getFullYear(), now.getMonth() + monthShift, day, 10).toISOString();
  const list: Tx[] = [
    ...topups.map(([shift, amount], i) => ({ id: `${id}-t${i}`, date: d(shift, 27), kind: "topup" as const, amount })),
    { id: `${id}-m1`, date: d(-1, 1), kind: "monthly", amount: -price(niches) },
    { id: `${id}-m0`, date: d(0, 1), kind: "monthly", amount: -promoPrice(niches), promo: true },
  ];
  return list.sort((a, b) => b.date.localeCompare(a.date));
}

export const DEMO_CLIENTS: Client[] = [
  { id: "anna", name: { en: "Anna", uk: "Анна" }, shop: "Cozy Paws Store", email: "anna@demo.shop", password: "demo123", niches: ["pets", "home", "kitchen"], balance: 42, tx: demoTx("anna", 3, [[-2, 50], [-1, 35]]), autoRenew: true, notify: { issue: true, offers: true } },
  { id: "ihor", name: { en: "Ihor", uk: "Ігор" }, shop: "GearNest", email: "ihor@demo.shop", password: "demo123", niches: ["gadgets", "auto", "sport", "office"], balance: 3.5, tx: demoTx("ihor", 4, [[-2, 70]]), autoRenew: true, notify: { issue: true, offers: false } },
  { id: "maryna", name: { en: "Maryna", uk: "Марина" }, shop: "Glow Lab", email: "maryna@demo.shop", password: "demo123", niches: ["beauty", "health"], balance: 20, tx: demoTx("maryna", 2, [[-2, 40], [-1, 23.5]]), autoRenew: false, notify: { issue: true, offers: true } },
];
export const ADMIN = { email: "admin@radar.app", password: "admin" };

export function genPassword(seed: string) {
  const r = rng(seed + Date.now());
  const abc = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from({ length: 10 }, () => abc[Math.floor(r() * abc.length)]).join("");
}

/* ---------- US states (tile grid: col, row) ---------- */
export const STATES: { id: string; en: string; uk: string; pop: number; c: number; r: number }[] = [
  { id: "AK", en: "Alaska", uk: "Аляска", pop: 0.73, c: 0, r: 0 },
  { id: "ME", en: "Maine", uk: "Мен", pop: 1.4, c: 11, r: 0 },
  { id: "WI", en: "Wisconsin", uk: "Вісконсин", pop: 5.9, c: 6, r: 1 },
  { id: "VT", en: "Vermont", uk: "Вермонт", pop: 0.65, c: 10, r: 1 },
  { id: "NH", en: "New Hampshire", uk: "Нью-Гемпшир", pop: 1.4, c: 11, r: 1 },
  { id: "WA", en: "Washington", uk: "Вашингтон", pop: 7.8, c: 1, r: 2 },
  { id: "ID", en: "Idaho", uk: "Айдахо", pop: 2.0, c: 2, r: 2 },
  { id: "MT", en: "Montana", uk: "Монтана", pop: 1.1, c: 3, r: 2 },
  { id: "ND", en: "North Dakota", uk: "Північна Дакота", pop: 0.78, c: 4, r: 2 },
  { id: "MN", en: "Minnesota", uk: "Міннесота", pop: 5.7, c: 5, r: 2 },
  { id: "IL", en: "Illinois", uk: "Іллінойс", pop: 12.5, c: 6, r: 2 },
  { id: "MI", en: "Michigan", uk: "Мічиган", pop: 10.0, c: 7, r: 2 },
  { id: "NY", en: "New York", uk: "Нью-Йорк", pop: 19.6, c: 9, r: 2 },
  { id: "MA", en: "Massachusetts", uk: "Массачусетс", pop: 7.0, c: 10, r: 2 },
  { id: "OR", en: "Oregon", uk: "Орегон", pop: 4.2, c: 1, r: 3 },
  { id: "NV", en: "Nevada", uk: "Невада", pop: 3.2, c: 2, r: 3 },
  { id: "WY", en: "Wyoming", uk: "Вайомінг", pop: 0.58, c: 3, r: 3 },
  { id: "SD", en: "South Dakota", uk: "Південна Дакота", pop: 0.92, c: 4, r: 3 },
  { id: "IA", en: "Iowa", uk: "Айова", pop: 3.2, c: 5, r: 3 },
  { id: "IN", en: "Indiana", uk: "Індіана", pop: 6.9, c: 6, r: 3 },
  { id: "OH", en: "Ohio", uk: "Огайо", pop: 11.8, c: 7, r: 3 },
  { id: "PA", en: "Pennsylvania", uk: "Пенсильванія", pop: 13.0, c: 8, r: 3 },
  { id: "NJ", en: "New Jersey", uk: "Нью-Джерсі", pop: 9.3, c: 9, r: 3 },
  { id: "CT", en: "Connecticut", uk: "Коннектикут", pop: 3.6, c: 10, r: 3 },
  { id: "RI", en: "Rhode Island", uk: "Род-Айленд", pop: 1.1, c: 11, r: 3 },
  { id: "CA", en: "California", uk: "Каліфорнія", pop: 39.0, c: 1, r: 4 },
  { id: "UT", en: "Utah", uk: "Юта", pop: 3.4, c: 2, r: 4 },
  { id: "CO", en: "Colorado", uk: "Колорадо", pop: 5.9, c: 3, r: 4 },
  { id: "NE", en: "Nebraska", uk: "Небраска", pop: 2.0, c: 4, r: 4 },
  { id: "MO", en: "Missouri", uk: "Міссурі", pop: 6.2, c: 5, r: 4 },
  { id: "KY", en: "Kentucky", uk: "Кентуккі", pop: 4.5, c: 6, r: 4 },
  { id: "WV", en: "West Virginia", uk: "Західна Вірджинія", pop: 1.8, c: 7, r: 4 },
  { id: "VA", en: "Virginia", uk: "Вірджинія", pop: 8.7, c: 8, r: 4 },
  { id: "MD", en: "Maryland", uk: "Меріленд", pop: 6.2, c: 9, r: 4 },
  { id: "DE", en: "Delaware", uk: "Делавер", pop: 1.0, c: 10, r: 4 },
  { id: "AZ", en: "Arizona", uk: "Аризона", pop: 7.4, c: 2, r: 5 },
  { id: "NM", en: "New Mexico", uk: "Нью-Мексико", pop: 2.1, c: 3, r: 5 },
  { id: "KS", en: "Kansas", uk: "Канзас", pop: 2.9, c: 4, r: 5 },
  { id: "AR", en: "Arkansas", uk: "Арканзас", pop: 3.1, c: 5, r: 5 },
  { id: "TN", en: "Tennessee", uk: "Теннессі", pop: 7.1, c: 6, r: 5 },
  { id: "NC", en: "North Carolina", uk: "Північна Кароліна", pop: 10.8, c: 7, r: 5 },
  { id: "SC", en: "South Carolina", uk: "Південна Кароліна", pop: 5.4, c: 8, r: 5 },
  { id: "DC", en: "District of Columbia", uk: "Округ Колумбія", pop: 0.68, c: 9, r: 5 },
  { id: "OK", en: "Oklahoma", uk: "Оклахома", pop: 4.1, c: 4, r: 6 },
  { id: "LA", en: "Louisiana", uk: "Луїзіана", pop: 4.6, c: 5, r: 6 },
  { id: "MS", en: "Mississippi", uk: "Міссісіпі", pop: 2.9, c: 6, r: 6 },
  { id: "AL", en: "Alabama", uk: "Алабама", pop: 5.1, c: 7, r: 6 },
  { id: "GA", en: "Georgia", uk: "Джорджія", pop: 11.0, c: 8, r: 6 },
  { id: "HI", en: "Hawaii", uk: "Гаваї", pop: 1.4, c: 0, r: 7 },
  { id: "TX", en: "Texas", uk: "Техас", pop: 30.5, c: 4, r: 7 },
  { id: "FL", en: "Florida", uk: "Флорида", pop: 22.6, c: 9, r: 7 },
];

/** Interest share by state, %: population × a coefficient fixed for the client and niche selection */
export function stateShares(seed: string) {
  const raw = STATES.map((s) => ({ id: s.id, v: s.pop * (0.6 + 0.8 * rng(seed + s.id)()) }));
  const sum = raw.reduce((a, b) => a + b.v, 0);
  return Object.fromEntries(raw.map((x) => [x.id, (x.v / sum) * 100])) as Record<string, number>;
}
