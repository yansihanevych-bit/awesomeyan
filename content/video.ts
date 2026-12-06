import type { Accent, L } from "./types";

export interface Reel {
  t: string;
  d: L<string>;
  accent: Accent;
  /** Drop an mp4/webm into /public/media and set the path; until then the card shows a live gradient poster */
  src?: string;
  poster?: string;
  soon?: boolean;
}

export const reels: Reel[] = [
  { t: "AI Ad", accent: "volt", soon: true, d: { en: "Performance-driven creative built to stop the scroll and convert.", uk: "Перформанс-креатив, створений, щоб зупинити скрол і конвертувати." } },
  { t: "AI Social", accent: "violet", soon: true, d: { en: "Short-form content made for Reels, TikTok and Shorts feeds.", uk: "Короткий формат для стрічок Reels, TikTok і Shorts." } },
  { t: "AI Product", accent: "mint", soon: true, d: { en: "Launches, demos and feature-driven visual storytelling.", uk: "Запуски, демо та візуальний сторітелінг про можливості продукту." } },
  { t: "AI Brand", accent: "ember", soon: true, d: { en: "Cinematic, brand-led campaigns built to be remembered.", uk: "Кінематографічні бренд-кампанії, які запам'ятовуються." } },
  { t: "AI UGC", accent: "violet", soon: true, d: { en: "Creator-style content that scales across variations.", uk: "Контент у стилі креаторів, що масштабується у варіаціях." } },
  { t: "AI Experiment", accent: "volt", soon: true, d: { en: "Where we push the format to see what AI video can do next.", uk: "Тут ми тестуємо межі формату, щоб побачити, на що ще здатне AI-відео." } },
];

export const video = {
  en: {
    seoTitle: "AI Video | AI-Powered Creative by MAKEITPRO",
    seoDescription: "Create high-impact AI video for ads, social media, products and brands. AI-powered creative designed for speed, scale and performance.",
    eyebrow: "AI VIDEO",
    title: ["AI video", "built to perform."],
    lede: "We create scroll-stopping AI video for ads, social, products and brands — faster, smarter and at scale.",
    cta: "Create with AI",
    reel: "See our work",
    soon: "Coming soon",
    positioning: { eyebrow: "Positioning", title: ["Don't just create content.", "Create possibilities."], lede: "AI changes what's possible in video. We use it to explore more ideas, create faster, produce at scale and build creative that performs.", quote: "AI is not a tool we add to video. AI is how we rethink video.", chain: ["Idea", "Prompt", "Concept", "Generate", "Edit", "Iterate", "Perform"] },
    formats: {
      eyebrow: "Capabilities",
      title: "What can we create?",
      items: [
        { t: "AI Video Ads", d: "Performance-focused AI video creatives for Meta, TikTok, YouTube and other advertising platforms." },
        { t: "AI Social Video", d: "Reels, TikToks, Shorts and other short-form content designed for attention." },
        { t: "AI Product Video", d: "Product launches, demos, explainers and feature-driven visual content." },
        { t: "AI Brand Video", d: "Visual brand stories, campaigns and cinematic AI-generated content." },
        { t: "AI UGC", d: "AI-powered creator-style content and scalable variations." },
        { t: "AI Motion", d: "AI-assisted motion graphics, animation and visual effects." },
        { t: "AI Concepts", d: "Rapidly turn ideas into visual concepts, scenes, characters and creative directions." },
        { t: "AI Creative Variations", d: "Create multiple hooks, scenes, edits and visual directions from one core idea." },
      ],
    },
    process: {
      eyebrow: "Process",
      title: "The AI creative process",
      items: [
        { t: "Idea", d: "Understand the audience, message and business objective." },
        { t: "Concept", d: "Explore multiple creative directions using AI." },
        { t: "Generation", d: "Create scenes, characters, environments, products and visual worlds." },
        { t: "Edit", d: "Turn generated assets into a coherent piece of content." },
        { t: "Variations", d: "Create different hooks, formats, lengths and creative directions." },
        { t: "Performance", d: "Launch, measure, learn and generate the next iteration." },
      ],
    },
    scaling: { eyebrow: "Creative scaling", title: "One idea. Infinite possibilities.", lede: "AI allows us to scale creative exploration before and after production.", steps: ["One idea", "10 hooks", "5 visual directions", "3 formats", "Multiple ads", "Performance data", "New iterations"] },
    human: { eyebrow: "AI + Human", title: "AI generates possibilities. We create the direction.", ai: { t: "AI brings", items: ["Speed", "Scale", "Experimentation", "Variations", "Visual generation"] }, us: { t: "MAKEITPRO brings", items: ["Strategy", "Creative direction", "Storytelling", "Art direction", "Brand", "Performance"] }, result: "Better creative" },
    work: { eyebrow: "Featured work", title: "Welcome to the new way of making video." },
    loop: { title: "AI makes creative faster. Performance makes it smarter.", steps: ["Create", "Launch", "Measure", "Learn", "Generate", "Test"], note: "The loop never stops." },
    why: {
      eyebrow: "Why MAKEITPRO",
      title: "Why AI Video with MAKEITPRO?",
      items: [
        { t: "AI-native", d: "AI is the foundation of the workflow, not an added feature." },
        { t: "Marketing-first", d: "We start with the business goal, audience and distribution channel." },
        { t: "Creative-led", d: "AI creates possibilities, but the direction stays with the creative team." },
        { t: "Performance-driven", d: "We build creative that can be tested and improved." },
        { t: "Scalable", d: "One idea can become dozens of creative directions and variations." },
      ],
    },
    compare: { eyebrow: "AI vs Traditional", title: "AI expands what's creatively possible.", cols: ["Traditional", "AI Video"], rows: [["Limited number of concepts", "Explore many concepts"], ["Expensive iterations", "Fast iterations"], ["Fixed production", "Flexible generation"], ["One final version", "Many variations"], ["Slow changes", "Fast creative testing"]] },
    final: { title: "What will you create with AI?", lede: "Bring us an idea, a product, a campaign or just a question. We'll turn it into something worth watching." },
  },
  uk: {
    seoTitle: "AI Video | AI-креатив від MAKEITPRO",
    seoDescription: "AI-відео для реклами, соцмереж, продуктів і брендів. Креатив на базі AI, створений для швидкості, масштабу й результату.",
    eyebrow: "AI VIDEO",
    title: ["AI video", "built to perform."],
    lede: "Ми створюємо AI-відео, яке зупиняє скрол, — для реклами, соцмереж, продуктів і брендів. Швидше, розумніше і в масштабі.",
    cta: "Створити з AI",
    reel: "Наші роботи",
    soon: "Скоро",
    positioning: { eyebrow: "Позиціювання", title: ["Не просто створюйте контент.", "Створюйте можливості."], lede: "AI змінює те, що можливо у відео. Ми використовуємо це, щоб досліджувати більше ідей, створювати швидше, виробляти в масштабі та будувати креатив, який працює.", quote: "AI — це не інструмент, який ми додаємо до відео. AI — це те, як ми переосмислюємо відео.", chain: ["Ідея", "Промпт", "Концепція", "Генерація", "Монтаж", "Ітерація", "Результат"] },
    formats: {
      eyebrow: "Можливості",
      title: "Що ми можемо створити?",
      items: [
        { t: "AI Video Ads", d: "Перформанс-орієнтовані AI-відеокреативи для Meta, TikTok, YouTube та інших рекламних платформ." },
        { t: "AI Social Video", d: "Reels, TikTok-и, Shorts та інший короткий формат контенту, створений, щоб утримувати увагу." },
        { t: "AI Product Video", d: "Запуски продуктів, демо, пояснювальні ролики та візуальний контент, що показує можливості продукту." },
        { t: "AI Brand Video", d: "Візуальні бренд-історії, кампанії та кінематографічний AI-згенерований контент." },
        { t: "AI UGC", d: "AI-контент у стилі креаторів і масштабовані варіації." },
        { t: "AI Motion", d: "Моушн-графіка, анімація та візуальні ефекти за допомогою AI." },
        { t: "AI Concepts", d: "Швидко перетворюємо ідеї на візуальні концепції, сцени, персонажів і креативні напрямки." },
        { t: "AI Creative Variations", d: "Створюємо кілька гачків, сцен, монтажів і візуальних напрямків з однієї базової ідеї." },
      ],
    },
    process: {
      eyebrow: "Процес",
      title: "AI-креативний процес",
      items: [
        { t: "Ідея", d: "Розуміємо аудиторію, меседж і бізнес-мету." },
        { t: "Концепція", d: "Досліджуємо кілька креативних напрямків за допомогою AI." },
        { t: "Генерація", d: "Створюємо сцени, персонажів, середовища, продукти та візуальні світи." },
        { t: "Монтаж", d: "Перетворюємо згенеровані матеріали на цілісний контент." },
        { t: "Варіації", d: "Створюємо різні гачки, формати, тривалості та креативні напрямки." },
        { t: "Результат", d: "Запускаємо, вимірюємо, робимо висновки та генеруємо наступну ітерацію." },
      ],
    },
    scaling: { eyebrow: "Масштабування креативу", title: "Одна ідея. Безмежні можливості.", lede: "AI дозволяє нам масштабувати креативне дослідження — і до, і після виробництва.", steps: ["Одна ідея", "10 гачків", "5 візуальних напрямків", "3 формати", "Кілька реклам", "Дані про результати", "Нові ітерації"] },
    human: { eyebrow: "AI + людина", title: "AI генерує можливості. Ми створюємо напрямок.", ai: { t: "AI дає", items: ["Швидкість", "Масштаб", "Експериментування", "Варіації", "Візуальну генерацію"] }, us: { t: "MAKEITPRO дає", items: ["Стратегію", "Креативний напрямок", "Сторітелінг", "Арт-дирекшн", "Бренд", "Перформанс"] }, result: "Кращий креатив" },
    work: { eyebrow: "Наші роботи", title: "Ласкаво просимо у новий спосіб створення відео." },
    loop: { title: "AI робить креатив швидшим. Результати роблять його розумнішим.", steps: ["Створення", "Запуск", "Вимірювання", "Висновки", "Генерація", "Тестування"], note: "Цикл ніколи не зупиняється." },
    why: {
      eyebrow: "Чому MAKEITPRO",
      title: "Чому AI Video саме з MAKEITPRO?",
      items: [
        { t: "AI-нативність", d: "AI — основа процесу, а не додаткова функція." },
        { t: "Маркетинг у пріоритеті", d: "Ми починаємо з бізнес-мети, аудиторії та каналу дистрибуції." },
        { t: "Креатив на чолі", d: "AI створює можливості, але напрямок залишається за креативною командою." },
        { t: "Орієнтація на результат", d: "Ми створюємо креатив, який можна тестувати й покращувати." },
        { t: "Масштабованість", d: "Одна ідея може стати десятками креативних напрямків і варіацій." },
      ],
    },
    compare: { eyebrow: "AI проти традиційного підходу", title: "AI розширює межі творчих можливостей.", cols: ["Традиційний підхід", "AI Video"], rows: [["Обмежена кількість концепцій", "Дослідження багатьох концепцій"], ["Дорогі ітерації", "Швидкі ітерації"], ["Фіксоване виробництво", "Гнучка генерація"], ["Одна фінальна версія", "Багато варіацій"], ["Повільні зміни", "Швидке тестування креативу"]] },
    final: { title: "Що ви створите за допомогою AI?", lede: "Принесіть нам ідею, продукт, кампанію чи просто запитання. Ми перетворимо це на те, що варто подивитися." },
  },
} satisfies L<unknown>;
