/**
 * Niche Radar · expert-layer config.
 * Weights and thresholds live here so they can be changed without touching the screens.
 */

/** Index components and weights (sum = 1). Each component is normalised to 0–100 within its platform and week. */
export const INDEX_WEIGHTS = {
  growth: 0.35, // demand growth: 4-week sales trend + Google Trends
  volume: 0.25, // demand volume: revenue level of the product and its niche
  freedom: 0.25, // freedom from competition: inverse of sellers/stores and ads
  margin: 0.15, // margin before ads, from our unit economics
} as const;
export type IndexPart = keyof typeof INDEX_WEIGHTS;

/** growth component: share of the 4-week sales trend vs Google Trends */
export const GROWTH_MIX = { sales: 0.7, trends: 0.3 } as const;

/** recommendation thresholds */
export const REC_THRESHOLDS = { test: 70, watch: 45 } as const;
export type Rec = "test" | "watch" | "avoid";
export const recFor = (index: number): Rec => (index >= REC_THRESHOLDS.test ? "test" : index >= REC_THRESHOLDS.watch ? "watch" : "avoid");

/** ranges shown to clients instead of exact estimates */
export const REVENUE_BINS = [10_000, 25_000, 50_000, 100_000, 250_000];
export const UNITS_BINS = [500, 1_000, 2_500, 5_000];

/** competition levels */
export const SHOPIFY_COMP = { low: 30, mid: 70 }; // stores selling the product
export const AMAZON_COMP = { low: 3.8, mid: 4.8 }; // sellers / 12 + top-10 reviews / 3000
export const ADS_LEVEL = { low: 15, mid: 40 }; // active ads (Shopify)

/** unit economics per platform (margin before ads) */
export const UNIT = {
  shopify: { cogs: 0.3, shipping: 4, feePct: 0.029, feeFixed: 0.3 },
  amazon: { cogs: 0.3, referralPct: 0.15, fba: 5.5 },
} as const;

/** max length of an expert comment */
export const COMMENT_MAX = 200;
