import type { L } from "./types";

/** Free tools — functionality and copy carried over from the current site (utm-generator, google-ads-generator, calculator). */

const bi = <T,>(en: T, uk: T): L<T> => ({ en, uk });

export const utm = {
  seoTitle: bi("UTM Generator — free UTM builder", "UTM-генератор — безкоштовний конструктор UTM"),
  eyebrow: bi("UTM Generator", "UTM-генератор"),
  title: bi(["Track every", "click"], ["Відстежуйте", "кожен клік"]),
  lede: bi(
    "Generate precise UTM parameters for any traffic source. Real-time URL preview with one-click copy.",
    "Генеруйте точні UTM-параметри для будь-якого джерела трафіку. Миттєвий попередній перегляд URL і копіювання в один клік.",
  ),
  baseUrl: bi("Base URL", "Базовий URL"),
  platform: bi("Source platform", "Джерело трафіку"),
  variablesTitle: bi("Dynamic variables — click to add to utm_campaign", "Динамічні змінні — натисніть, щоб додати в utm_campaign"),
  noVariables: bi("No dynamic variables for this source", "Для цього джерела немає динамічних змінних"),
  output: bi("Generated URL", "Згенерований URL"),
  copy: bi("Copy", "Копіювати"),
  open: bi("Open", "Відкрити"),
  copied: bi("Copied to clipboard", "Скопійовано в буфер обміну"),
  invalid: bi("Enter a full URL starting with https://", "Введіть повний URL, що починається з https://"),
  placeholders: { utm_campaign: "summer_sale", utm_content: "banner_v1", utm_term: "luxury watches" },
  platforms: {
    google: { label: bi("Google", "Google"), source: "google", medium: "cpc", variables: [
      { code: "{campaignid}", desc: bi("Campaign ID", "ID кампанії") },
      { code: "{adgroupid}", desc: bi("Ad Group ID", "ID групи оголошень") },
      { code: "{keyword}", desc: bi("Matched Keyword", "Відповідне ключове слово") },
      { code: "{matchtype}", desc: bi("Match Type", "Тип відповідності") },
      { code: "{device}", desc: bi("Device", "Пристрій") },
    ] },
    meta: { label: bi("Meta", "Meta"), source: "facebook", medium: "cpc", variables: [
      { code: "{{campaign.name}}", desc: bi("Campaign Name", "Назва кампанії") },
      { code: "{{adset.name}}", desc: bi("Ad Set Name", "Назва групи оголошень") },
      { code: "{{ad.name}}", desc: bi("Ad Name", "Назва оголошення") },
      { code: "{{placement}}", desc: bi("Placement", "Розміщення") },
    ] },
    tiktok: { label: bi("TikTok", "TikTok"), source: "tiktok", medium: "cpc", variables: [
      { code: "__CAMPAIGN_NAME__", desc: bi("Campaign Name", "Назва кампанії") },
      { code: "__AID__", desc: bi("Ad ID", "ID оголошення") },
      { code: "__CID__", desc: bi("Campaign ID", "ID кампанії") },
    ] },
    linkedin: { label: bi("LinkedIn", "LinkedIn"), source: "linkedin", medium: "cpc", variables: [
      { code: "{campaignid}", desc: bi("Campaign ID", "ID кампанії") },
      { code: "{accountid}", desc: bi("Account ID", "ID акаунта") },
    ] },
    email: { label: bi("Email", "Email"), source: "email", medium: "email", variables: [
      { code: "{subscriber_id}", desc: bi("Subscriber ID", "ID підписника") },
      { code: "{email_type}", desc: bi("Email Type", "Тип листа") },
    ] },
    organic: { label: bi("Organic", "Органічний"), source: "organic", medium: "organic", variables: [] },
    manual: { label: bi("Manual", "Вручну"), source: "", medium: "", variables: [] },
  },
};
export type UtmPlatform = keyof typeof utm.platforms;

export const ads = {
  seoTitle: bi("Google Ads Campaign Generator — free tool", "Генератор кампаній Google Ads — безкоштовний інструмент"),
  eyebrow: bi("Google Ads Generator", "Генератор кампаній Google Ads"),
  title: bi(["Generate campaigns", "in minutes"], ["Створюйте кампанії", "за хвилини"]),
  lede: bi(
    "Turn keywords into structured Google Ads campaigns. Auto-generate ad groups, headlines, and descriptions that convert.",
    "Перетворюйте ключові слова на структуровані кампанії Google Ads. Автоматично генеруйте групи оголошень, заголовки й описи, що конвертують.",
  ),
  keywordsTitle: bi("Keywords", "Ключові слова"),
  keywordsLabel: bi("Paste your keywords (one per line)", "Вставте ключові слова (по одному в рядку)"),
  keywordsPlaceholder: "buy tissot watches\ntissot prx\ntissot seastar\ntissot gentleman",
  settingsTitle: bi("Campaign settings", "Налаштування кампанії"),
  campaignName: bi("Campaign name", "Назва кампанії"),
  campaignNamePh: "Summer Sale 2026",
  finalUrl: bi("Final URL", "Кінцевий URL"),
  path1: bi("Display path 1", "Шлях відображення 1"),
  path2: bi("Display path 2", "Шлях відображення 2"),
  templatesTitle: bi("Headline & description templates", "Шаблони заголовків і описів"),
  templatesHint: bi("Use {keyword} — it is replaced with each keyword.", "Використовуйте {keyword} — його буде замінено кожним ключовим словом."),
  h: [bi("Headline 1", "Заголовок 1"), bi("Headline 2", "Заголовок 2"), bi("Headline 3", "Заголовок 3")],
  hDefaults: ["{keyword}", "Buy {keyword}", "Official Store"],
  d: [bi("Description 1", "Опис 1"), bi("Description 2", "Опис 2")],
  dDefaults: [bi("Wide selection. Fast delivery.", "Великий вибір. Швидка доставка."), bi("Order online today.", "Замовляйте онлайн вже сьогодні.")],
  generate: bi("Generate campaign", "Згенерувати кампанію"),
  empty: bi("Please enter at least one keyword", "Введіть хоча б одне ключове слово"),
  csv: bi("Download CSV", "Завантажити CSV"),
  copyAll: bi("Copy all", "Копіювати все"),
  copied: bi("Campaign data copied to clipboard", "Дані кампанії скопійовано в буфер обміну"),
  adGroup: bi("Ad group:", "Група оголошень:"),
  over: bi("over the limit", "понад ліміт"),
};

export const calc = {
  seoTitle: bi("Project Cost Calculator", "Калькулятор вартості проєкту"),
  seoDescription: bi(
    "Select your services and industry to get an approximate project cost and a free consultation.",
    "Оберіть послуги та галузь — отримайте орієнтовну вартість проєкту та безкоштовну консультацію.",
  ),
  eyebrow: bi("Project cost calculator", "Калькулятор вартості проєкту"),
  steps: [
    { t: bi("Calculate your project cost", "Розрахуйте вартість проєкту"), s: bi("Select the services you need", "Оберіть потрібні послуги") },
    { t: bi("How else can we help?", "Чим ще ми можемо допомогти?"), s: bi("Select additional services (optional)", "Оберіть додаткові послуги (необов’язково)") },
    { t: bi("Your industry", "Ваша галузь"), s: bi("Select the area you work in", "Оберіть сферу, в якій ви працюєте") },
    { t: bi("We have an approximate vision", "У нас уже є орієнтовне бачення"), s: bi("Fill in your contact details and get a free consultation!", "Залиште контакти та отримайте безкоштовну консультацію!") },
  ],
  services: [
    { key: "retention", label: bi("Retention Marketing", "Ретеншн-маркетинг") },
    { key: "analytics", label: bi("Analytics", "Аналітика") },
    { key: "content", label: bi("Content Marketing", "Контент-маркетинг") },
    { key: "smm", label: bi("SMM", "SMM") },
    { key: "ppc", label: bi("PPC", "PPC") },
    { key: "media", label: bi("Media", "Медіа") },
  ],
  additional: [
    { key: "strategy", t: bi("Strategy Consulting", "Стратегічний консалтинг"), d: bi("Marketing strategy development", "Розробка маркетингової стратегії") },
    { key: "creative", t: bi("Creative Production", "Продакшн креативів"), d: bi("Creative design and copywriting", "Дизайн креативів і копірайтинг") },
    { key: "setup", t: bi("Setup & Implementation", "Налаштування та запуск"), d: bi("Campaign setup and launch", "Налаштування та запуск кампаній") },
  ],
  industries: [
    { key: "ecommerce", label: bi("E-commerce", "E-commerce") },
    { key: "saas", label: bi("SaaS", "SaaS") },
    { key: "realestate", label: bi("Real Estate", "Нерухомість") },
    { key: "education", label: bi("Education", "Освіта") },
    { key: "b2b", label: bi("B2B", "B2B") },
    { key: "other", label: bi("Other", "Інше") },
  ],
  l: {
    next: bi("Next", "Далі"),
    back: bi("Back", "Назад"),
    submit: bi("Get consultation", "Отримати консультацію"),
    selection: bi("Your selection", "Ваш вибір"),
    main: bi("Main services:", "Основні послуги:"),
    extra: bi("Additional:", "Додатково:"),
    industry: bi("Industry:", "Галузь:"),
    none: bi("not selected", "не обрано"),
    contact: bi("Telegram or Viber", "Telegram чи Viber"),
    step: bi("Step", "Крок"),
  },
};
