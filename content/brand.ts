import type { L } from "./types";

/**
 * MAKEITPRO brand narrative: Made by Pro Humans. Performed by AI.
 * Used on the home page and the About page. Founder facts come from the founder's own brief —
 * do not add credentials, awards or client names that are not listed here.
 */

export const SLOGAN: L<[string, string]> = {
  en: ["Made by Pro Humans.", "Performed by AI."],
  uk: ["Створено професіоналами.", "Втілено штучним інтелектом."],
};

export const brandLine: L<string> = {
  en: "MAKEITPRO — Human Vision. AI-Powered Execution.",
  uk: "MAKEITPRO — людське бачення. Виконання на базі AI.",
};

/** Founder portrait (public/media/founder.webp, JPG copy for structured data). Set to undefined to show the placeholder. */
export const FOUNDER_PHOTO: string | undefined = "/media/founder.webp";

export const brand = {
  en: {
    hero: {
      eyebrow: "Human creativity × artificial intelligence",
      title: SLOGAN.en,
      lede: "Human creativity meets artificial intelligence. Ideas, strategy and imagination brought to life through intelligent technology.",
      primary: "Explore what I do",
      secondary: "Meet the founder",
    },
    philosophy: {
      eyebrow: "Philosophy",
      title: ["Technology is powerful.", "Human imagination is limitless."],
      lede: "Everything meaningful begins with a human idea — a vision, a question, an emotion, a wish to create something that doesn't exist yet. Technology changes how ideas become real. It doesn't replace the imagination behind them.",
      pair: [
        { k: "Human", t: "Defines the direction", d: "Creates the concept, shapes the strategy and gives every project its purpose." },
        { k: "AI", t: "Expands the possibilities", d: "Accelerates production and turns creative thinking into tangible results." },
      ],
      quote: "The future belongs not to machines replacing humans, but to humans who know how to work with them.",
    },
    founder: {
      eyebrow: "The human behind the vision",
      title: ["Meet", "Yan."],
      sub: "Human thinking. Creative vision. Intelligent execution.",
      bio: [
        "I'm Yan — a digital marketing and growth strategist with over 8 years of experience working with businesses, digital products and international markets.",
        "My work combines strategic thinking, marketing expertise, creative direction and technology. I'm interested in the intersection of human creativity and artificial intelligence — not as a replacement for human intelligence, but as a way to expand it.",
        "I believe the most powerful results emerge when original thinking meets intelligent execution. MAKEITPRO is where I bring these disciplines together.",
      ],
      factsTitle: "Background",
      facts: [
        "8+ years of marketing and growth experience",
        "Startups, digital products and international service businesses",
        "Performance marketing and growth strategy",
        "Google Ads, Meta Ads and paid media",
        "Analytics, conversion optimization and CRM",
        "Marketing automation and AI-powered workflows",
        "Digital strategy, creative production and technology",
      ],
      photoNote: "Portrait coming soon",
      linkedin: "Connect on LinkedIn",
      more: "More about me",
    },
    capabilities: {
      eyebrow: "What MAKEITPRO does",
      title: ["Six disciplines.", "One connected system."],
      lede: "Strategy sets the direction, marketing and creative bring people in, analytics shows what works, and AI with technology makes it run at scale. Each area feeds the next.",
      human: "Human",
      ai: "AI",
      items: [
        { key: "strategy", t: "Strategy & Growth", h: "Research, positioning and the growth plan are human decisions.", a: "AI speeds up market research and scenario modelling.", list: ["Business and marketing strategy", "Growth planning", "Market research", "Positioning", "Go-to-market strategy"], links: [] as string[] },
        { key: "performance", t: "Performance Marketing", h: "Offers, audiences and budgets are set against unit economics.", a: "Bidding, creative variations and reporting run on automation.", list: ["Google Ads", "Meta Ads", "Paid media strategy", "Campaign management", "Performance optimization"], links: ["services/google-ads", "services/meta-ads", "services/tiktok-ads", "services/youtube-ads", "services/bing-ads", "services/x-ads"] },
        { key: "analytics", t: "Analytics & Optimization", h: "Deciding what to measure and what the numbers mean.", a: "Tracking, alerts and anomaly detection keep the data honest.", list: ["Marketing analytics", "Tracking infrastructure", "Conversion rate optimization", "Data-driven decisions", "CRM integration"], links: ["services/seo", "services/email-marketing"] },
        { key: "ai", t: "AI & Automation", h: "Choosing the processes worth automating and where people must stay in the loop.", a: "Agents and workflows take over the repetitive work.", list: ["AI-powered workflows", "AI agents and intelligent systems", "Business process automation", "AI-assisted research and production", "Intelligent integrations"], links: ["ai-development-services", "custom-ai-agents"] },
        { key: "tech", t: "Technology & Digital Infrastructure", h: "Architecture and UX designed around how the business sells.", a: "AI-assisted development ships and iterates faster.", list: ["Web development", "Digital products", "Landing pages and websites", "Marketing infrastructure", "Technical integrations"], links: ["web-development-services", "web-development-services/wordpress", "web-development-services/shopify", "web-development-services/magento", "web-development-services/opencart", "blockchain-development", "nft-marketplace-development-services"] },
        { key: "creative", t: "Creative Direction & Production", h: "The idea, the story and the art direction.", a: "AI-assisted production explores more directions and variations.", list: ["Creative strategy", "AI-assisted visual production", "Content development", "Digital storytelling", "Creative experimentation"], links: ["services/content-marketing"] },
      ],
      explore: "Explore services",
    },
    process: {
      eyebrow: "How I work",
      title: ["Human judgment at every step.", "AI throughout the workflow."],
      steps: [
        { t: "Imagine", d: "Everything starts with a human idea, question, ambition or business challenge." },
        { t: "Think", d: "Research, analysis, strategy and the creative direction." },
        { t: "Create", d: "Ideas become concepts, systems, campaigns and solutions." },
        { t: "Execute", d: "Technology and AI accelerate production, implementation and delivery." },
        { t: "Evolve", d: "Analyze outcomes, learn, optimize and discover new possibilities." },
      ],
      ai: "AI-assisted",
    },
    vision: {
      eyebrow: "Vision",
      title: ["Expanding the boundaries", "of what's possible."],
      lede: "A future where the limits of execution no longer restrict the scale of human imagination — where ideas that once seemed too complex, expensive or technically demanding become real through human and artificial intelligence working together.",
      line: "Technology should expand human potential, not define its limits.",
    },
    mission: {
      eyebrow: "Mission",
      title: ["Turning human ideas", "into real-world impact."],
      lede: "Human expertise, creative thinking, marketing intelligence and AI — combined to turn ideas into meaningful outcomes. Every project starts with a human understanding of the problem and a clear picture of what should be achieved.",
      points: ["Strategy", "Digital marketing", "Technology", "Analytics", "Automation", "AI-powered production"],
      line: "I don't use AI because it's available. I use it where it creates genuine value.",
    },
    contact: {
      eyebrow: "Contact",
      title: ["Have an idea worth", "bringing to life?"],
      lede: "Let's turn human imagination into something real.",
      cta: "Let's talk",
    },
    aboutPage: {
      seoTitle: "About MAKEITPRO — Made by Pro Humans. Performed by AI.",
      seoDescription: "MAKEITPRO brings human creativity and artificial intelligence together: strategy, performance marketing, analytics, AI automation, technology and creative production. Meet the founder, Yan.",
      eyebrow: "About MAKEITPRO",
      title: ["Human vision.", "Artificial execution."],
      lede: "At MAKEITPRO, human creativity and artificial intelligence work together. Human intelligence defines the direction, creates the concept and gives every project its purpose. AI expands the possibilities, accelerates production and turns creative thinking into results.",
    },
  },
  uk: {
    hero: {
      eyebrow: "Людська творчість × штучний інтелект",
      title: SLOGAN.uk,
      lede: "Людська творчість поєднується зі штучним інтелектом. Ідеї, стратегія та уява оживають завдяки розумним технологіям.",
      primary: "Що я роблю",
      secondary: "Знайомство із засновником",
    },
    philosophy: {
      eyebrow: "Філософія",
      title: ["Технології потужні.", "Людська уява безмежна."],
      lede: "Усе важливе починається з людської ідеї — бачення, запитання, емоції, бажання створити те, чого ще не існує. Технології змінюють те, як ідеї стають реальністю, але не замінюють уяву, що стоїть за ними.",
      pair: [
        { k: "Людина", t: "Визначає напрямок", d: "Створює концепцію, формує стратегію й надає кожному проєкту сенс." },
        { k: "AI", t: "Розширює можливості", d: "Прискорює виробництво й перетворює творче мислення на відчутний результат." },
      ],
      quote: "Майбутнє не за машинами, що замінюють людей, а за людьми, які вміють з ними працювати.",
    },
    founder: {
      eyebrow: "Людина за баченням",
      title: ["Знайомтесь —", "Ян."],
      sub: "Людське мислення. Творче бачення. Розумне виконання.",
      bio: [
        "Я Ян — стратег із digital-маркетингу та зростання з понад 8 роками досвіду роботи з бізнесами, цифровими продуктами й міжнародними ринками.",
        "Моя робота поєднує стратегічне мислення, маркетингову експертизу, креативний напрям і технології. Мене цікавить перетин людської творчості та штучного інтелекту — не як заміна людського інтелекту, а як спосіб його розширити.",
        "Я вірю, що найсильніші результати народжуються там, де оригінальне мислення зустрічає розумне виконання. MAKEITPRO — місце, де я поєдную ці дисципліни.",
      ],
      factsTitle: "Досвід",
      facts: [
        "8+ років досвіду в маркетингу та зростанні",
        "Стартапи, цифрові продукти й міжнародні сервісні бізнеси",
        "Перформанс-маркетинг і стратегія зростання",
        "Google Ads, Meta Ads і платні медіа",
        "Аналітика, оптимізація конверсії та CRM",
        "Автоматизація маркетингу й AI-сценарії",
        "Digital-стратегія, креативний продакшн і технології",
      ],
      photoNote: "Портрет незабаром",
      linkedin: "LinkedIn",
      more: "Більше про мене",
    },
    capabilities: {
      eyebrow: "Що робить MAKEITPRO",
      title: ["Шість дисциплін.", "Одна пов’язана система."],
      lede: "Стратегія задає напрямок, маркетинг і креатив приводять людей, аналітика показує, що працює, а AI та технології дають змогу масштабувати. Кожен напрям підсилює наступний.",
      human: "Людина",
      ai: "AI",
      items: [
        { key: "strategy", t: "Стратегія та зростання", h: "Дослідження, позиціонування й план зростання — людські рішення.", a: "AI пришвидшує дослідження ринку та моделювання сценаріїв.", list: ["Бізнес- і маркетингова стратегія", "Планування зростання", "Дослідження ринку", "Позиціонування", "Go-to-market стратегія"], links: [] as string[] },
        { key: "performance", t: "Перформанс-маркетинг", h: "Офери, аудиторії та бюджети — від unit-економіки.", a: "Ставки, варіації креативів і звітність — на автоматизації.", list: ["Google Ads", "Meta Ads", "Стратегія платних медіа", "Ведення кампаній", "Оптимізація ефективності"], links: ["services/google-ads", "services/meta-ads", "services/tiktok-ads", "services/youtube-ads", "services/bing-ads", "services/x-ads"] },
        { key: "analytics", t: "Аналітика та оптимізація", h: "Що вимірювати й що насправді означають цифри.", a: "Трекінг, алерти й пошук аномалій тримають дані чесними.", list: ["Маркетингова аналітика", "Інфраструктура трекінгу", "Оптимізація конверсії", "Рішення на основі даних", "Інтеграція з CRM"], links: ["services/seo", "services/email-marketing"] },
        { key: "ai", t: "AI та автоматизація", h: "Які процеси варто автоматизувати і де людина має лишатися в контурі.", a: "Агенти й сценарії забирають на себе рутину.", list: ["AI-сценарії", "AI-агенти та розумні системи", "Автоматизація бізнес-процесів", "AI-допомога в дослідженнях і продакшні", "Розумні інтеграції"], links: ["ai-development-services", "custom-ai-agents"] },
        { key: "tech", t: "Технології та цифрова інфраструктура", h: "Архітектура й UX під те, як бізнес продає.", a: "Розробка з допомогою AI запускається та ітерується швидше.", list: ["Веброзробка", "Цифрові продукти", "Лендінги та сайти", "Маркетингова інфраструктура", "Технічні інтеграції"], links: ["web-development-services", "web-development-services/wordpress", "web-development-services/shopify", "web-development-services/magento", "web-development-services/opencart", "blockchain-development", "nft-marketplace-development-services"] },
        { key: "creative", t: "Креативний напрям і продакшн", h: "Ідея, історія та арт-дирекшн.", a: "Продакшн із допомогою AI досліджує більше напрямків і варіацій.", list: ["Креативна стратегія", "Візуальний продакшн з AI", "Створення контенту", "Цифровий сторітелінг", "Креативні експерименти"], links: ["services/content-marketing"] },
      ],
      explore: "Усі послуги",
    },
    process: {
      eyebrow: "Як я працюю",
      title: ["Людське судження на кожному кроці.", "AI — у всьому процесі."],
      steps: [
        { t: "Уявити", d: "Усе починається з людської ідеї, запитання, амбіції чи бізнес-задачі." },
        { t: "Обміркувати", d: "Дослідження, аналіз, стратегія та креативний напрям." },
        { t: "Створити", d: "Ідеї стають концепціями, системами, кампаніями й рішеннями." },
        { t: "Втілити", d: "Технології та AI прискорюють виробництво, впровадження й запуск." },
        { t: "Розвивати", d: "Аналізуємо результати, вчимося, оптимізуємо й шукаємо нові можливості." },
      ],
      ai: "З AI",
    },
    vision: {
      eyebrow: "Бачення",
      title: ["Розширюємо межі", "можливого."],
      lede: "Майбутнє, де обмеження виконання більше не стримують масштаб людської уяви, — де ідеї, які здавалися надто складними, дорогими чи технічно вимогливими, стають реальністю завдяки спільній роботі людського й штучного інтелекту.",
      line: "Технології мають розширювати людський потенціал, а не визначати його межі.",
    },
    mission: {
      eyebrow: "Місія",
      title: ["Перетворювати людські ідеї", "на реальний вплив."],
      lede: "Людська експертиза, творче мислення, маркетингова аналітика й AI — разом, щоб перетворювати ідеї на вагомі результати. Кожен проєкт починається з людського розуміння проблеми та чіткого бачення того, чого треба досягти.",
      points: ["Стратегія", "Digital-маркетинг", "Технології", "Аналітика", "Автоматизація", "Продакшн на базі AI"],
      line: "Я використовую AI не тому, що він є, а там, де він створює справжню цінність.",
    },
    contact: {
      eyebrow: "Контакти",
      title: ["Маєте ідею, яку варто", "втілити в життя?"],
      lede: "Перетворімо людську уяву на щось реальне.",
      cta: "Поговорімо",
    },
    aboutPage: {
      seoTitle: "Про MAKEITPRO — Made by Pro Humans. Performed by AI.",
      seoDescription: "MAKEITPRO поєднує людську творчість і штучний інтелект: стратегія, перформанс-маркетинг, аналітика, AI-автоматизація, технології та креативний продакшн. Знайомтесь із засновником — Яном.",
      eyebrow: "Про MAKEITPRO",
      title: ["Людське бачення.", "Штучне виконання."],
      lede: "У MAKEITPRO людська творчість і штучний інтелект працюють разом. Людський інтелект визначає напрямок, створює концепцію й надає кожному проєкту сенс. AI розширює можливості, прискорює виробництво та перетворює творче мислення на результат.",
    },
  },
} satisfies L<unknown>;
