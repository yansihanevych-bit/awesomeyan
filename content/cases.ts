import type { Accent, L } from "./types";

export type CaseCategory = "marketing" | "development" | "websites" | "video" | "industries";

export interface CaseItem {
  slug: string;
  num: string;
  categories: CaseCategory[];
  accent: Accent;
  site?: { label: string; href?: string };
  /** Optional media for the redesigned cards: drop files into /public/media and reference them here */
  cover?: string;
  video?: string;
  tags: L<string[]>;
  title: L<string>;
  short: L<string>;
  body: L<string>;
  metrics: L<{ v: string; l: string }[]>;
}

export const caseCategories: L<Record<CaseCategory, string>> = {
  en: { marketing: "Marketing", development: "Development", websites: "Websites", video: "AI Video", industries: "Industries" },
  uk: { marketing: "Маркетинг", development: "Розробка", websites: "Сайти", video: "AI Video", industries: "Галузі" },
};

export const cases: CaseItem[] = [
  {
    slug: "security-systems",
    num: "01",
    categories: ["marketing", "industries"],
    accent: "volt",
    site: { label: "kratos-systems.com", href: "https://kratos-systems.com" },
    tags: { en: ["Google Ads", "Search", "Security"], uk: ["Google Ads", "Пошук", "Безпека"] },
    title: { en: "Integrated security systems (AJAX, Smart Security)", uk: "Інтегровані системи безпеки (AJAX, Smart Security)" },
    short: { en: "Security systems: 1 910 requests", uk: "Системи безпеки: 1 910 заявок" },
    body: {
      en: "Google Search campaigns for a security-systems integrator: high-intent keywords around AJAX equipment and installation, tight geo-targeting and call tracking. Dominant share of voice in the niche.",
      uk: "Кампанії в Google Пошуку для інтегратора систем безпеки: високоінтентні запити навколо обладнання AJAX та монтажу, точний гео-таргетинг і відстеження дзвінків. Домінуюча частка голосу в ніші.",
    },
    metrics: {
      en: [{ v: "1 910", l: "requests" }, { v: "205 UAH", l: "cost per request" }, { v: "5.1%", l: "conversion rate" }, { v: "65.5%", l: "impression share" }],
      uk: [{ v: "1 910", l: "заявки" }, { v: "205 UAH", l: "вартість заявки" }, { v: "5.1%", l: "конверсія" }, { v: "65.5%", l: "частка показів" }],
    },
  },
  {
    slug: "law-practice",
    num: "02",
    categories: ["marketing", "industries"],
    accent: "violet",
    site: { label: "Website under NDA" },
    tags: { en: ["Google Ads", "Search", "Legal"], uk: ["Google Ads", "Пошук", "Юридична сфера"] },
    title: { en: "Legal services — law practice", uk: "Юридичні послуги — адвокатська практика" },
    short: { en: "Law practice: leads at 155 UAH", uk: "Юридична практика: ліди по 155 UAH" },
    body: {
      en: "Lead generation for a law practice in a market where every click is expensive and trust decides. Search campaigns segmented by practice area, landing pages per service and strict negative-keyword hygiene to filter free-consultation hunters.",
      uk: "Генерація лідів для юридичної практики на ринку, де кожен клік коштує дорого, а рішення ухвалюють на основі довіри. Пошукові кампанії, сегментовані за напрямом практики, лендинги під кожну послугу та строга робота з мінус-словами для відсіювання шукачів безкоштовних консультацій.",
    },
    metrics: {
      en: [{ v: "389", l: "requests" }, { v: "155 UAH", l: "cost per request" }, { v: "2.37%", l: "conversion rate" }],
      uk: [{ v: "389", l: "заявки" }, { v: "155 UAH", l: "вартість заявки" }, { v: "2.37%", l: "конверсія" }],
    },
  },
  {
    slug: "crazy-box",
    num: "03",
    categories: ["marketing", "websites"],
    accent: "ember",
    site: { label: "crazybox.com.ua", href: "https://crazybox.com.ua" },
    tags: { en: ["Google Ads", "Shopping", "E-commerce"], uk: ["Google Ads", "Shopping", "E-commerce"] },
    title: { en: "CRAZY BOX — e-commerce", uk: "CRAZY BOX — e-commerce" },
    short: { en: "CRAZY BOX: 4 240 requests", uk: "CRAZY BOX: 4 240 заявок" },
    body: {
      en: "Volume lead generation for an e-commerce brand: Search plus Shopping working as one system, feed optimization and bid strategies tuned for cost per request under 100 hryvnias at four-thousand-plus scale.",
      uk: "Масштабна генерація заявок для e-commerce бренду: Пошук і Shopping працюють як єдина система, оптимізація фіда та стратегії ставок, налаштовані на вартість заявки нижче 100 гривень при масштабі понад чотири тисячі заявок.",
    },
    metrics: {
      en: [{ v: "4 240", l: "requests" }, { v: "90.65 UAH", l: "cost per request" }, { v: "4.06%", l: "conversion rate" }],
      uk: [{ v: "4 240", l: "заявки" }, { v: "90.65 UAH", l: "вартість заявки" }, { v: "4.06%", l: "конверсія" }],
    },
  },
];
