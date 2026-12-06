export type Lang = "en" | "uk";
export const LANGS: Lang[] = ["en", "uk"];
export type L<T> = Record<Lang, T>;

/** Gradient accent a card/page can pick (editable per item in content). */
export type Accent = "volt" | "violet" | "mint" | "ember";

/** Shape of every service / industry landing page. Mirrors the fields of the current site. */
export interface Detail {
  /** Menu / card title */
  t: string;
  /** Hero title split in two lines (second line gets the gradient accent) */
  h1: [string, string];
  lede: string;
  /** Short card description (listing pages). Falls back to lede. */
  card?: string;
  tools: string[];
  /** "What you get" paragraph */
  get: string;
  /** "What's included" bullets */
  inc: string[];
  /** Quick facts: [label, value] */
  facts: [string, string][];
  /** "How clients decide" block */
  chT: string;
  chP: string;
  chB: string[];
  /** Quick-start plan: what we check / what you get / when */
  chk: [string, string, string];
  seoTitle?: string;
  seoDescription?: string;
}

export interface Entry {
  /** URL path without language prefix, e.g. "services/google-ads" — kept 1:1 with the current site */
  path: string;
  group: "marketing" | "development" | "websites" | "industry";
  accent: Accent;
  data: L<Detail>;
}
