/**
 * Niche Radar — demo data and business logic for the clickable prototype.
 * In the working version this module is replaced by API responses (weekly market-data exports + Google Trends);
 * the screens only rely on the exported types and functions below.
 */
import type { L } from "./types";
import { ADS_LEVEL, AMAZON_COMP, GROWTH_MIX, INDEX_WEIGHTS, SHOPIFY_COMP, UNIT, recFor, type IndexPart, type Rec } from "./niche-radar.config";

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

/* ---------- platforms ---------- */
export type Platform = "shopify" | "amazon";
export const PLATFORMS: Platform[] = ["shopify", "amazon"];
export const PLATFORM_NAME: Record<Platform, string> = { shopify: "Shopify", amazon: "Amazon" };
export type Access = Record<Platform, NicheKey[]>;

/* ---------- products ---------- */
export interface Product {
  id: string;
  platform: Platform;
  niche: NicheKey;
  name: L<string>;
  price: number;
  /** revenue for 9 weeks, oldest first: index 0 only serves to compute growth of the first visible week */
  history: number[];
  /** competitors per visible week (8): stores (Shopify) or sellers (Amazon) */
  rivals: number[];
  /** Shopify: active ads per week (8) · Amazon: reviews of the top-10 per week (8) */
  pressure: number[];
  /** Google Trends interest, 9 weeks (0–100) */
  trends: number[];
  /** Amazon best-seller rank, 9 weeks (lower = better); empty for Shopify */
  bsr: number[];
}

const SHOPIFY_RAW: [NicheKey, string, string, number, number?][] = [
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

/** typical Amazon products, $15–60 */
const AMAZON_RAW: [NicheKey, string, string, number, number?][] = [
  ["pets", "Pet hair remover roller", "Ролик для видалення шерсті", 25, 1.38],
  ["pets", "Slow feeder dog bowl", "Миска-повільногодівниця для собак", 17],
  ["pets", "Cat window perch", "Віконний гамак для кота", 39],
  ["pets", "Dog car seat cover", "Чохол на сидіння авто для собак", 45],
  ["home", "Under-sink organizer", "Органайзер під раковину", 29],
  ["home", "Motion sensor closet lights", "Світильники з датчиком руху", 24, 1.34],
  ["home", "Filtered shower head", "Душова лійка з фільтром", 35],
  ["home", "Vacuum storage bags", "Вакуумні пакети для зберігання", 27],
  ["kitchen", "Oil sprayer bottle", "Розпилювач для олії", 15, 1.45],
  ["kitchen", "Salad spinner", "Сушарка для салату", 29],
  ["kitchen", "Knife sharpener", "Точилка для ножів", 22],
  ["kitchen", "Air fryer liners", "Паперові форми для аерогриля", 16],
  ["gadgets", "Wireless earbuds", "Бездротові навушники", 49],
  ["gadgets", "Phone tripod with remote", "Трипод для телефона з пультом", 29, 1.41],
  ["gadgets", "Smart plug 4-pack", "Розумні розетки, 4 шт", 25],
  ["gadgets", "USB-C hub", "USB-C хаб", 39],
  ["beauty", "Gua sha set", "Набір гуаша", 19],
  ["beauty", "Hair dryer brush", "Фен-щітка", 59, 1.33],
  ["beauty", "Makeup organizer", "Органайзер для косметики", 32],
  ["beauty", "Nail drill kit", "Апарат для манікюру", 45],
  ["health", "Pill organizer", "Таблетниця на тиждень", 15],
  ["health", "Blood pressure monitor", "Тонометр", 39],
  ["health", "Electric heating pad", "Електрогрілка", 35, 1.3],
  ["health", "Foot massage roller", "Ролик-масажер для стоп", 24],
  ["sport", "Non-slip yoga mat", "Нековзний килимок для йоги", 29],
  ["sport", "Adjustable dumbbells", "Регульовані гантелі", 59],
  ["sport", "Massage ball set", "Набір масажних м’ячів", 17, 1.29],
  ["sport", "Insulated water bottle", "Термопляшка", 25],
  ["kids", "Montessori busy board", "Бізіборд Монтессорі", 32, 1.47],
  ["kids", "Bath toys set", "Набір іграшок для ванни", 19],
  ["kids", "Baby white noise machine", "Генератор білого шуму для малюків", 29],
  ["kids", "Kids smartwatch", "Дитячий смарт-годинник", 55],
  ["auto", "Car trash can", "Автомобільний смітник", 16],
  ["auto", "Car seat gap filler", "Заглушка щілини між сидіннями", 19],
  ["auto", "Portable jump starter", "Портативний пускач", 59, 1.27],
  ["auto", "Digital tire pressure gauge", "Цифровий манометр для шин", 15],
  ["garden", "Window bird feeder", "Віконна годівниця для птахів", 29, 1.36],
  ["garden", "Self-watering spikes", "Автополив для вазонів", 16],
  ["garden", "Pruning shears", "Секатор", 22],
  ["garden", "Raised garden bed", "Висока грядка", 49],
  ["accessories", "Canvas tote bag", "Сумка-шопер", 25],
  ["accessories", "Bucket hat", "Панама", 18],
  ["accessories", "Phone grip ring", "Кільце-тримач для телефона", 15],
  ["accessories", "Travel jewelry case", "Дорожній футляр для прикрас", 22, 1.31],
  ["office", "Monitor stand riser", "Підставка під монітор", 35],
  ["office", "Desk organizer", "Органайзер для столу", 24],
  ["office", "Keyboard wrist rest", "Підставка під зап’ястя", 19],
  ["office", "Webcam ring light", "Кільцева лампа для вебкамери", 29, 1.35],
];

function build(raw: typeof SHOPIFY_RAW, platform: Platform, prefix: string, revMin: number, revSpan: number): Product[] {
  return raw.map(([niche, en, uk, price, spike], i) => {
    const r = rng(prefix + i);
    const base = revMin + r() * revSpan;
    const trend = -0.04 + r() * 0.12;
    const history: number[] = [];
    let v = base;
    for (let w = 0; w < 9; w++) {
      v = v * (1 + trend + (r() - 0.5) * 0.12);
      history.push(Math.round(w === 8 && spike ? history[7] * spike : v));
    }
    const r0 = platform === "shopify" ? Math.round(10 + r() * 95) : Math.round(4 + r() * 38);
    const rivals = Array.from({ length: 8 }, (_, w) => Math.max(3, Math.round(r0 * (0.82 + w * 0.03 + (r() - 0.5) * 0.06))));
    const p0 = platform === "shopify" ? 4 + r() * 60 : 800 + r() * 9000;
    const pressure = Array.from({ length: 8 }, (_, w) => Math.max(1, Math.round(p0 * (0.85 + w * 0.025 + (r() - 0.5) * 0.08))));
    const g0 = 30 + r() * 40;
    const trends = history.map((h, w) => Math.round(Math.min(100, g0 * (h / history[0]) ** 0.6 * (0.94 + r() * 0.12))));
    const b0 = 2000 + r() * 40000;
    const bsr = platform === "amazon" ? history.map((h) => Math.round(b0 * (history[0] / h) ** 1.1 * (0.95 + r() * 0.1))) : [];
    return { id: prefix + i, platform, niche, name: { en, uk }, price, history, rivals, pressure, trends, bsr };
  });
}

export const PRODUCTS: Product[] = [...build(SHOPIFY_RAW, "shopify", "p", 6000, 42000), ...build(AMAZON_RAW, "amazon", "a", 9000, 70000)];
export const productsOf = (platform: Platform) => PRODUCTS.filter((p) => p.platform === platform);

/* ---------- weeks ---------- */
export const WEEKS = 8;
/** Monday of the latest data week: 30 Nov – 6 Dec 2026 */
const LAST_MONDAY = Date.UTC(2026, 10, 30);
export function weekRange(w: number): [Date, Date] {
  const start = new Date(LAST_MONDAY - (WEEKS - 1 - w) * 7 * 86400000);
  return [start, new Date(start.getTime() + 6 * 86400000)];
}

/* ---------- pricing ---------- */
/** price for n niches on one platform */
export const price = (n: number) => (n === 0 ? 0 : Math.min(29 + Math.max(0, n - 3) * 5, 59));
export const nicheCount = (a: Access) => a.shopify.length + a.amazon.length;
/** niches of both platforms add up; cap $59 with one platform, $99 with both */
export const planPrice = (a: Access) => {
  const n = nicheCount(a);
  if (!n) return 0;
  const cap = a.shopify.length && a.amazon.length ? 99 : 59;
  return Math.min(29 + Math.max(0, n - 3) * 5, cap);
};
export const withNiche = (a: Access, p: Platform, k: NicheKey): Access => ({ ...a, [p]: a[p].includes(k) ? a[p] : [...a[p], k] });

/* ---------- limited offer: −50% on the base package (first 3 niches) for the current month ---------- */
export const BASE = 29;
export const PROMO_OFF = 0.5;
/** the offer runs until the end of the current calendar month (a rolling “this month” offer) */
export const promoEnds = (now = new Date()) => new Date(now.getFullYear(), now.getMonth() + 1, 1);
/** first day of next month = next monthly charge */
export const nextCharge = promoEnds;
/** price for the current month with the offer applied */
export const promoPrice = (a: Access) => (nicheCount(a) === 0 ? 0 : planPrice(a) - BASE * PROMO_OFF);
/** amount charged now from the balance when the client opens one more niche */
export const unlockCharge = (a: Access, p: Platform, k: NicheKey) => promoPrice(withNiche(a, p, k)) - promoPrice(a);

/* ---------- unit economics & levels ---------- */
export function margin(p: number, platform: Platform = "shopify") {
  if (platform === "amazon") {
    const u = UNIT.amazon;
    return (p - p * u.cogs - p * u.referralPct - u.fba) / p;
  }
  const u = UNIT.shopify;
  return (p - p * u.cogs - u.shipping - p * u.feePct - u.feeFixed) / p;
}
export type Level = "low" | "mid" | "high";
export type Competition = Level;
export function competitionOf(p: Product, w: number): Level {
  if (p.platform === "amazon") {
    const score = p.rivals[w] / 12 + p.pressure[w] / 3000;
    return score < AMAZON_COMP.low ? "low" : score < AMAZON_COMP.mid ? "mid" : "high";
  }
  const s = p.rivals[w];
  return s < SHOPIFY_COMP.low ? "low" : s < SHOPIFY_COMP.mid ? "mid" : "high";
}
export const adsLevel = (ads: number): Level => (ads < ADS_LEVEL.low ? "low" : ads < ADS_LEVEL.mid ? "mid" : "high");

/** index of the first value at or above each bin: 0 = below the first bin */
export const binOf = (v: number, bins: number[]) => bins.filter((b) => v >= b).length;

/* ---------- index ---------- */
export interface Score {
  index: number;
  parts: Record<IndexPart, number>;
  rec: Rec;
}
const pctRank = (vals: number[]) => {
  const sorted = [...vals].sort((a, b) => a - b);
  return vals.map((v) => {
    const lo = sorted.findIndex((x) => x >= v);
    const hi = sorted.length - 1 - [...sorted].reverse().findIndex((x) => x <= v);
    return sorted.length > 1 ? (((lo + hi) / 2) / (sorted.length - 1)) * 100 : 50;
  });
};
const nicheRevenue = (platform: Platform, niche: NicheKey, w: number) => productsOf(platform).filter((p) => p.niche === niche).reduce((s, p) => s + p.history[w + 1], 0);

const scoreCache = new Map<string, Map<string, Score>>();
/** index of every product of a platform for a week; components are ranked 0–100 within the platform */
export function scores(platform: Platform, w: number): Map<string, Score> {
  const key = platform + w;
  const hit = scoreCache.get(key);
  if (hit) return hit;
  const ps = productsOf(platform);
  const back = Math.max(0, w + 1 - 4);
  const growth = ps.map((p) => GROWTH_MIX.sales * (p.history[w + 1] / p.history[back] - 1) + GROWTH_MIX.trends * (p.trends[w + 1] / p.trends[back] - 1));
  const volume = ps.map((p) => 0.5 * Math.log(p.history[w + 1]) + 0.5 * Math.log(nicheRevenue(platform, p.niche, w)));
  const crowd = ps.map((p) => (platform === "shopify" ? p.rivals[w] * (1 + p.pressure[w] / 80) : p.rivals[w] / 12 + p.pressure[w] / 3000));
  const marg = ps.map((p) => margin(p.price, platform));
  const g = pctRank(growth),
    v = pctRank(volume),
    c = pctRank(crowd),
    m = pctRank(marg);
  const out = new Map<string, Score>();
  ps.forEach((p, i) => {
    const parts = { growth: Math.round(g[i]), volume: Math.round(v[i]), freedom: Math.round(100 - c[i]), margin: Math.round(m[i]) };
    const index = Math.round(parts.growth * INDEX_WEIGHTS.growth + parts.volume * INDEX_WEIGHTS.volume + parts.freedom * INDEX_WEIGHTS.freedom + parts.margin * INDEX_WEIGHTS.margin);
    out.set(p.id, { index, parts, rec: recFor(index) });
  });
  scoreCache.set(key, out);
  return out;
}

/* ---------- expert overrides (admin) ---------- */
export interface Override {
  rec?: Rec;
  /** typed by the admin in one language; demo comments come in both */
  comment?: string | L<string>;
}
export type Overrides = Record<string, Override>; // key: `${productId}:${week}`
export const ovKey = (id: string, w: number) => `${id}:${w}`;
/** comments already published for the latest week, so the client view shows them */
export const DEMO_PUBLISHED: Overrides = {
  [ovKey("p12", WEEKS - 1)]: { comment: { en: "Holiday-season peak. Launch with a gift bundle and keep the price under $159.", uk: "Святковий пік. Запускайте з подарунковим комплектом і тримайте ціну до $159." } },
  [ovKey("p16", WEEKS - 1)]: { rec: "watch", comment: { en: "Strong demand, but returns are high in this category. Test only with a clear money-back guarantee.", uk: "Попит сильний, але в категорії багато повернень. Тестуйте лише з чіткою гарантією повернення грошей." } },
  [ovKey("a13", WEEKS - 1)]: { rec: "test", comment: { en: "Demand is growing faster than competition thanks to TikTok. Worth a test with a bundle (tripod + light).", uk: "Попит росте швидше за конкуренцію завдяки TikTok. Варто тестувати з комплектом (трипод + лампа)." } },
};

/* ---------- rows for the screens ---------- */
export interface Row {
  p: Product;
  revenue: number;
  prev: number;
  growth: number;
  sold: number;
  margin: number;
  comp: Level;
  /** Shopify: active ads level · Amazon: null */
  ads: Level | null;
  /** Amazon: BSR change vs previous week, negative = better rank · Shopify: null */
  bsr: number | null;
  score: Score;
  rec: Rec;
  comment: string | L<string> | null;
  /** true when the admin changed the automatic recommendation */
  overridden: boolean;
}

export function rowsFor(products: Product[], w: number, published: Overrides = {}): Row[] {
  return products.map((p) => {
    const revenue = p.history[w + 1];
    const prev = p.history[w];
    const score = scores(p.platform, w).get(p.id)!;
    const ov = published[ovKey(p.id, w)];
    return {
      p,
      revenue,
      prev,
      growth: revenue / prev - 1,
      sold: Math.round(revenue / p.price),
      margin: margin(p.price, p.platform),
      comp: competitionOf(p, w),
      ads: p.platform === "shopify" ? adsLevel(p.pressure[w]) : null,
      bsr: p.platform === "amazon" ? p.bsr[w + 1] / p.bsr[w] - 1 : null,
      score,
      rec: ov?.rec ?? score.rec,
      comment: ov?.comment || null,
      overridden: !!ov?.rec && ov.rec !== score.rec,
    };
  });
}

/** opportunity windows: recommended to test and low competition, best index first, up to 5 */
export const opportunities = (rows: Row[]) => rows.filter((r) => r.rec === "test" && r.comp === "low").sort((a, b) => b.score.index - a.score.index).slice(0, 5);

/** demand index of a niche for the 8 visible weeks, first week = 100 */
export function nicheDemand(platform: Platform, niche: NicheKey) {
  const ps = productsOf(platform).filter((p) => p.niche === niche);
  const rev = Array.from({ length: WEEKS }, (_, w) => ps.reduce((s, p) => s + p.history[w + 1], 0));
  return rev.map((v) => (v / rev[0]) * 100);
}

export function teaser(platform: Platform, niche: NicheKey, w: number) {
  const rows = rowsFor(productsOf(platform).filter((p) => p.niche === niche), w);
  const hot = rows.filter((r) => r.growth >= 0.4).length;
  const leader = [...rows].sort((a, b) => b.growth - a.growth)[0];
  return { hot, leaderGrowth: leader.growth, tests: rows.filter((r) => r.rec === "test").length };
}

/* ---------- clients ---------- */
export type TxKind = "topup" | "monthly" | "niche" | "credit" | "check";
export interface Tx {
  id: string;
  date: string; // ISO
  kind: TxKind;
  amount: number; // + top-up, − charge
  niche?: NicheKey;
  platform?: Platform;
  promo?: boolean;
  /** product name for a paid product check */
  note?: string;
}
/** a saved product check: inputs + offer levers; results are recomputed from them */
export interface CheckRun {
  id: string;
  date: string; // ISO
  input: import("./niche-radar.check").CheckInput;
  levers: import("./niche-radar.check").Lever[];
  paid: number;
}
export interface Client {
  checks: CheckRun[];
  id: string;
  name: L<string>;
  shop: string;
  email: string;
  password: string;
  access: Access;
  balance: number;
  tx: Tx[];
  autoRenew: boolean;
  notify: { issue: boolean; offers: boolean };
}

/** billing history relative to today so the demo never looks stale */
function demoTx(id: string, access: Access, topups: [number, number][]): Tx[] {
  const now = new Date();
  const d = (monthShift: number, day: number) => new Date(now.getFullYear(), now.getMonth() + monthShift, day, 10).toISOString();
  const list: Tx[] = [
    ...topups.map(([shift, amount], i) => ({ id: `${id}-t${i}`, date: d(shift, 27), kind: "topup" as const, amount })),
    { id: `${id}-m1`, date: d(-1, 1), kind: "monthly", amount: -planPrice(access) },
    { id: `${id}-m0`, date: d(0, 1), kind: "monthly", amount: -promoPrice(access), promo: true },
  ];
  return list.sort((a, b) => b.date.localeCompare(a.date));
}

/** Anna checked the cat fountain last month (her free check for that month) */
function annaCheck(): CheckRun {
  const now = new Date();
  return {
    id: "chk-anna-1",
    date: new Date(now.getFullYear(), now.getMonth() - 1, 18, 11).toISOString(),
    input: { productId: "p3", platform: "shopify", name: "Cat water fountain", niche: "pets", market: 34, price: 34, cogs: 10.2, shipping: 4.5, adPerSale: 10.2, feePct: 2.9, returnsPct: 3, fixed: 89, stock: 50, content: 300, planPerDay: 6 },
    levers: ["guarantee", "reviews"],
    paid: 0,
  };
}

const ANNA: Access = { shopify: ["pets", "home", "kitchen"], amazon: [] };
const IHOR: Access = { shopify: ["gadgets", "auto", "sport", "office"], amazon: ["gadgets"] };
const MARYNA: Access = { shopify: ["beauty", "health"], amazon: [] };

export const DEMO_CLIENTS: Client[] = [
  { id: "anna", checks: [annaCheck()], name: { en: "Anna", uk: "Анна" }, shop: "Cozy Paws Store", email: "anna@demo.shop", password: "demo123", access: ANNA, balance: 42, tx: demoTx("anna", ANNA, [[-2, 50], [-1, 35]]), autoRenew: true, notify: { issue: true, offers: true } },
  { id: "ihor", checks: [], name: { en: "Ihor", uk: "Ігор" }, shop: "GearNest", email: "ihor@demo.shop", password: "demo123", access: IHOR, balance: 3.5, tx: demoTx("ihor", IHOR, [[-2, 70]]), autoRenew: true, notify: { issue: true, offers: false } },
  { id: "maryna", checks: [], name: { en: "Maryna", uk: "Марина" }, shop: "Glow Lab", email: "maryna@demo.shop", password: "demo123", access: MARYNA, balance: 20, tx: demoTx("maryna", MARYNA, [[-2, 40], [-1, 23.5]]), autoRenew: false, notify: { issue: true, offers: true } },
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
