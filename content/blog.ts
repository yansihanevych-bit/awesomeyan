import type { Accent, L } from "./types";

export interface Post {
  slug: string;
  date: string; // ISO
  minutes: number;
  accent: Accent;
  category: L<string>;
  title: L<string>;
  lede: L<string>;
  /** Markdown-lite: "## h2", "### h3", "- bullet", "1. numbered", blank line = paragraph */
  body: L<string>;
  cover?: string;
}

export const posts: Post[] = [
  {
    slug: "how-to-choose-marketing-channel",
    date: "2026-07-08",
    minutes: 7,
    accent: "volt",
    category: { en: "Strategy", uk: "Стратегія" },
    title: {
      en: "How to Choose a Marketing Channel: a Framework That Starts With Math, Not Trends",
      uk: "Як обрати канал просування: фреймворк, що починається з математики, а не трендів",
    },
    lede: {
      en: "TikTok is hot, everyone runs Meta, your competitor swears by SEO. None of that matters until you've done the math. Here's the decision framework we use before spending the first dollar of a client's budget.",
      uk: "TikTok на хайпі, всі ллють у Meta, конкурент присягається SEO. Ніщо з цього не має значення, поки ви не порахували математику. Ось фреймворк рішень, який ми використовуємо перед першим витраченим доларом бюджету клієнта.",
    },
    body: {
      en: `## Start with unit economics
Before comparing channels, answer three questions: what's your average order value, what's your margin, and what's your customer lifetime value? These three numbers define your maximum allowable CPA — the most you can pay for a customer and stay profitable.

If your product sells for $40 with a 30% margin and no repeat purchases, your allowable CPA is around $10–12. That single number already disqualifies most B2B-style channels and expensive competitive keywords. If your LTV is $900 over two years, suddenly channels with $150 CPAs become interesting.

## Demand capture vs demand creation
Every channel does one of two jobs. Demand capture harvests people already looking for a solution: Google Search, Shopping, marketplace ads, SEO. Demand creation interrupts people who weren't looking: Meta, TikTok, YouTube, display.

The question is simple: does your audience already search for what you sell? Plumbing repair, hotel in Lviv, CRM for dentists — capture demand first, it converts cheaper. A genuinely new product nobody searches for — you have no choice but to create demand, and your creative becomes 70% of the result.

## Every channel has a budget floor
Channels don't scale down infinitely. Meta's algorithm needs roughly 50 conversions per week per ad set to exit learning phase. Google Search in a competitive niche can burn $500 just mapping which keywords are garbage. SEO needs 4–6 months before you can even judge it.

Practical floors we see: Google Search from ~$1,000/mo, Meta from ~$1,500/mo, TikTok from ~$2,000/mo (creative production included), SEO from ~$800/mo sustained for at least six months. If your budget is below the floor of a channel, don't run it "a little bit" — pick a cheaper channel and dominate it.

## Match the channel to your sales cycle
Impulse purchases under $100 live happily on Meta and TikTok. Considered purchases ($500–5,000, weeks of research) need search plus remarketing plus email — the buyer will visit you six times before paying. B2B with months-long cycles needs content, LinkedIn-style ABM and a CRM that doesn't lose leads, because the first click and the contract are separated by a quarter.

## Test one channel properly, not five badly
The most common mistake we inherit: $3,000 spread across four channels, $750 each, every one below its floor, all four "didn't work." Spread budget proves nothing. Concentrated budget produces a verdict.

Our testing protocol: one channel, 4–6 weeks, budget above its floor, one clear success metric agreed upfront (CPA or ROAS, not "brand awareness"), and a kill/scale decision at the end. Then the next channel. Two quarters later you have real data on 3–4 channels instead of noise on eight.

## The checklist
- Allowable CPA calculated from margin and LTV — written down, not "in my head"
- Search demand checked (Keyword Planner, Search Console) — capture before you create
- Channel floor vs your actual monthly budget — no "little bit of everything"
- Sales cycle mapped — impulse, considered or B2B
- One channel, one metric, 4–6 weeks, then verdict

Channels aren't good or bad. They're profitable or unprofitable for your specific math. Do the math first.`,
      uk: `## Почніть з unit-економіки
Перш ніж порівнювати канали, дайте відповідь на три питання: який ваш середній чек, яка маржа і який LTV клієнта? Ці три числа визначають ваш максимально допустимий CPA — найбільше, що ви можете заплатити за клієнта й залишитися в прибутку.

Якщо продукт коштує $40 з маржею 30% і без повторних покупок, допустимий CPA — близько $10–12. Це одне число вже відсіює більшість B2B-каналів і дорогі конкурентні ключі. Якщо LTV — $900 за два роки, раптом стають цікавими канали з CPA $150.

## Захоплення попиту vs створення попиту
Кожен канал робить одну з двох робіт. Захоплення попиту збирає людей, які вже шукають рішення: Google Search, Shopping, реклама на маркетплейсах, SEO. Створення попиту перериває тих, хто не шукав: Meta, TikTok, YouTube, банери.

Питання просте: чи шукає ваша аудиторія те, що ви продаєте? Ремонт сантехніки, готель у Львові, CRM для стоматологів — спершу захоплюйте попит, він конвертується дешевше. Справді новий продукт, який ніхто не гуглить — доведеться створювати попит, і креатив стане 70% результату.

## У кожного каналу є мінімальний бюджет
Канали не масштабуються вниз нескінченно. Алгоритму Meta потрібно ~50 конверсій на тиждень на ad set, щоб вийти з фази навчання. Google Search у конкурентній ніші може спалити $500 лише на зʼясування, які ключі — сміття. SEO потребує 4–6 місяців, перш ніж його взагалі можна оцінювати.

Практичні мінімуми, які ми бачимо: Google Search від ~$1,000/міс, Meta від ~$1,500/міс, TikTok від ~$2,000/міс (з продакшном креативів), SEO від ~$800/міс мінімум пів року. Якщо бюджет нижче мінімуму каналу — не запускайте його «потрошку», оберіть дешевший канал і домінуйте в ньому.

## Канал під ваш цикл продажу
Імпульсивні покупки до $100 чудово живуть у Meta й TikTok. Обдумані покупки ($500–5,000, тижні досліджень) потребують пошуку + ремаркетингу + email — покупець зайде до вас шість разів перед оплатою. B2B з циклами в місяці потребує контенту, ABM-підходу та CRM, що не губить ліди, бо перший клік і контракт розділяє квартал.

## Тестуйте один канал якісно, а не пʼять абияк
Найчастіша помилка, яку ми успадковуємо: $3,000, розмазані на чотири канали по $750, кожен нижче свого мінімуму, всі чотири «не спрацювали». Розмазаний бюджет не доводить нічого. Сконцентрований — дає вердикт.

Наш протокол тесту: один канал, 4–6 тижнів, бюджет вище мінімуму, одна чітка метрика успіху, узгоджена наперед (CPA або ROAS, а не «впізнаваність»), і рішення kill/scale наприкінці. Потім наступний канал. Через два квартали у вас реальні дані по 3–4 каналах замість шуму по восьми.

## Чекліст
- Допустимий CPA порахований з маржі та LTV — записаний, а не «в голові»
- Пошуковий попит перевірений (Keyword Planner, Search Console) — спершу захоплюйте, потім створюйте
- Мінімум каналу vs ваш реальний місячний бюджет — жодного «потрошку всюди»
- Цикл продажу визначений — імпульс, обдуманий чи B2B
- Один канал, одна метрика, 4–6 тижнів, потім вердикт

Канали не бувають хорошими чи поганими. Вони бувають прибутковими або збитковими для вашої конкретної математики. Спершу — математика.`,
    },
  },
  {
    slug: "ai-agents-osint-wartime",
    date: "2026-07-02",
    minutes: 8,
    accent: "mint",
    category: { en: "AI", uk: "AI" },
    title: {
      en: "How AI Agents Work in Wartime OSINT: Monitoring, Verification and the Limits of Automation",
      uk: "Як AI-агенти працюють у воєнному OSINT: моніторинг, верифікація та межі автоматизації",
    },
    lede: {
      en: "Open-source intelligence used to be a craft of patient people with browser tabs. The volume of open data in this war made that impossible — and turned AI agents into the analysts' first reading layer. Here's what they actually do, and what they still can't.",
      uk: "Розвідка з відкритих джерел колись була ремеслом терплячих людей із вкладками браузера. Обсяг відкритих даних у цій війні зробив це неможливим — і перетворив AI-агентів на перший читацький шар аналітиків. Ось що вони реально роблять — і чого досі не можуть.",
    },
    body: {
      en: `## What OSINT is and why volume broke it
OSINT — open-source intelligence — is analysis built entirely on publicly available data: social media posts, Telegram channels, satellite imagery, ship and flight trackers, official statements, local news. Organizations like Bellingcat turned it into a discipline; the war in Ukraine turned it into a firehose.

The scale is the problem. Thousands of Telegram channels, millions of posts and videos, daily satellite passes over the same territory. A human analyst reading everything relevant to one region would need a day per hour of events. Something has to read first and decide what deserves human eyes. That something is increasingly an AI agent.

## What an AI agent is in this context
Not a chatbot. An OSINT agent is a pipeline that runs continuously: it collects from defined sources, filters noise, extracts structured facts ("what, where, when, claimed by whom"), cross-references against other sources, and escalates to a human when something is new, contradictory or urgent. Modern language models sit in the middle of that pipeline as the reading and summarizing engine; classic software around them handles collection, storage and alerting.

## Four jobs agents actually do
1. Monitoring and triage. Agents watch thousands of public channels and feeds around the clock, cluster duplicate reports of the same event, and produce a deduplicated stream: one event, twelve sources, first mention at 06:41. Analysts start their morning from a digest instead of an ocean.
2. Translation and normalization. Wartime OSINT is multilingual by nature. Agents translate on the fly and normalize slang, transliterated place names and unit designations into consistent entities a database can index.
3. Geolocation assistance. Matching a video's terrain, buildings and shadows to satellite and street-level imagery used to take hours of manual comparison. Vision models now propose candidate locations and matching landmarks in minutes. The confirmation is still made by a person — but the search space collapses from a whole oblast to three intersections.
4. Archiving and documentation. Posts get deleted, channels vanish. Agents preserve content with hashes and timestamps the moment it appears, building evidence chains that later matter for accountability and war-crimes documentation — work public projects in Ukraine have been doing at scale since 2022.

## Verification: humans stay in the loop
The core rule of serious OSINT hasn't changed: nothing is true because one source said it. Agents accelerate verification — pulling the original file, checking metadata, finding the earliest posting, comparing against imagery — but the judgment call stays human. The mature pattern is a confidence pipeline: machine-collected, machine-corroborated, human-confirmed. Teams that skip the last step eventually publish a fake, and in wartime a published fake costs credibility that took years to build.

## Failure modes and adversarial data
Agents fail in known ways. Language models hallucinate — confidently misread a caption or invent a detail that wasn't in the source. The information space is adversarial: both sides seed disinformation, recycle old footage as new, and increasingly generate synthetic imagery designed to pass a casual check. Deepfake detection is an arms race, not a solved problem. And automation bias is human: when the agent is right 95% of the time, people stop checking the 5%.

Serious teams treat agent output as leads, never as conclusions — the same status a tip from an anonymous source would get.

## The takeaway
AI agents didn't replace OSINT analysts; they replaced the impossible part of the job — reading everything. Monitoring, translation, geolocation candidates and archiving are now largely automated. Judgment, verification and responsibility for what gets published are not, and shouldn't be. The teams doing this well treat the agent as a tireless junior researcher with no right to publish — and that division of labor is the honest state of the art.`,
      uk: `## Що таке OSINT і чому обсяг його зламав
OSINT — розвідка з відкритих джерел — це аналітика, побудована виключно на публічних даних: пости в соцмережах, Telegram-канали, супутникові знімки, трекери суден і літаків, офіційні заяви, локальні новини. Організації на кшталт Bellingcat перетворили це на дисципліну; війна в Україні перетворила на пожежний шланг.

Проблема — в масштабі. Тисячі Telegram-каналів, мільйони постів і відео, щоденні проходи супутників над однією територією. Людині-аналітику, що читає все релевантне по одному регіону, знадобився б день на годину подій. Хтось має читати першим і вирішувати, що заслуговує на людські очі. Цим «кимось» дедалі частіше є AI-агент.

## Що таке AI-агент у цьому контексті
Не чат-бот. OSINT-агент — це пайплайн, що працює безперервно: збирає з визначених джерел, фільтрує шум, витягує структуровані факти («що, де, коли, хто стверджує»), звіряє з іншими джерелами й ескалює людині, коли щось нове, суперечливе чи термінове. Сучасні мовні моделі сидять у середині цього пайплайна як движок читання й підсумовування; класичний софт довкола відповідає за збір, зберігання та алерти.

## Чотири роботи, які агенти реально виконують
1. Моніторинг і тріаж. Агенти стежать за тисячами публічних каналів і стрічок цілодобово, кластеризують дублікати повідомлень про одну подію та видають дедупльований потік: одна подія, дванадцять джерел, перша згадка о 06:41. Аналітики починають ранок з дайджесту, а не з океану.
2. Переклад і нормалізація. Воєнний OSINT багатомовний за природою. Агенти перекладають на льоту й нормалізують сленг, транслітеровані топоніми та позначення підрозділів у консистентні сутності, які може індексувати база даних.
3. Допомога в геолокації. Зіставлення рельєфу, будівель і тіней з відео із супутниковими та вуличними знімками колись займало години ручного порівняння. Vision-моделі тепер пропонують кандидатів локацій і збіги орієнтирів за хвилини. Підтвердження досі робить людина — але простір пошуку стискається з цілої області до трьох перехресть.
4. Архівація та документування. Пости видаляють, канали зникають. Агенти зберігають контент із хешами й таймстемпами в момент появи, будуючи ланцюги доказів, що згодом важать для підзвітності та документування воєнних злочинів — роботу, яку публічні проєкти в Україні масштабно ведуть із 2022 року.

## Верифікація: людина лишається в контурі
Головне правило серйозного OSINT не змінилося: ніщо не є правдою лише тому, що одне джерело це сказало. Агенти прискорюють верифікацію — дістають оригінальний файл, перевіряють метадані, знаходять найранішу публікацію, звіряють зі знімками — але судження лишається людським. Зрілий патерн — це пайплайн довіри: зібрано машиною, підтверджено машиною, схвалено людиною. Команди, що пропускають останній крок, рано чи пізно публікують фейк, а у воєнний час опублікований фейк коштує репутації, яку будували роками.

## Режими відмов і ворожі дані
Агенти відмовляють відомими способами. Мовні моделі галюцинують — впевнено неправильно читають підпис або вигадують деталь, якої не було в джерелі. Інформаційний простір ворожий: обидві сторони сіють дезінформацію, перевикористовують старі кадри як нові й дедалі частіше генерують синтетичні зображення, розраховані пройти поверхневу перевірку. Виявлення діпфейків — гонка озброєнь, а не розвʼязана задача. А автоматизаційне упередження — людське: коли агент правий у 95% випадків, люди перестають перевіряти ті 5%.

Серйозні команди ставляться до виходу агента як до наводок, а не висновків — той самий статус, що й у підказки від анонімного джерела.

## Висновок
AI-агенти не замінили OSINT-аналітиків; вони замінили неможливу частину роботи — читати все. Моніторинг, переклад, кандидати геолокації та архівація тепер здебільшого автоматизовані. Судження, верифікація та відповідальність за опубліковане — ні, і не повинні бути. Команди, що роблять це добре, ставляться до агента як до невтомного молодшого дослідника без права публікації — і саме такий поділ праці є чесним станом мистецтва.`,
    },
  },
  {
    slug: "google-shopping-free-listings-local-inventory",
    date: "2026-06-24",
    minutes: 6,
    accent: "ember",
    category: { en: "Google Ads", uk: "Google Ads" },
    title: {
      en: "Google Shopping Free Listings and Local Inventory: Traffic You're Probably Not Collecting",
      uk: "Безкоштовні розміщення в Google Shopping і локальний асортимент: трафік, який ви, ймовірно, не збираєте",
    },
    lede: {
      en: "Google shows products in the Shopping tab for free — and can tell searchers your item is in stock in a store two kilometers away. Most local retailers use neither. Here's how both mechanisms work and how to turn them on.",
      uk: "Google показує товари у вкладці Shopping безкоштовно — і може сказати покупцю, що ваш товар є в наявності в магазині за два кілометри. Більшість локальних рітейлерів не використовує ні те, ні інше. Ось як працюють обидва механізми і як їх увімкнути.",
    },
    body: {
      en: `## What free listings actually are
Since 2020, the Shopping tab in Google is no longer pay-to-play. Products from any approved Merchant Center feed can appear there — and in Google Images, Search and Lens — at zero cost per click. Google did this to compete with Amazon as a product discovery engine, and the side effect is free traffic for merchants who bothered to upload a feed.

Free listings won't replace paid Shopping campaigns: they get lower placements and less volume. But for stores with hundreds of SKUs, they routinely generate 5–15% of Shopping-tab traffic without any ad spend. That's margin-free revenue you're leaving on the table by not having a feed.

## Merchant Center: the only real requirement
Everything runs through Google Merchant Center. The minimum path: create an account, verify your website, upload a product feed and enable free listings (in most accounts they're on by default once the feed is approved).

The feed itself is where shops fail. Required attributes: id, title, description, link, image_link, price, availability, and for most categories a GTIN or brand+MPN. Titles matter enormously — "Nike Air Zoom Pegasus 41 men's running shoes, black, size 42–46" outperforms "Pegasus 41" because free listings are ranked by relevance to the query, and the query lives in your title.

## Local inventory: your stock in Google search
Local inventory takes it one step further: Google shows that a specific item is in stock right now in your physical store. A person searches "cordless drill near me" — and sees your shop, the price, and "In stock · 2 km away." These appear in Search, Maps and the Shopping tab, and the free version of this program is available alongside paid local inventory ads.

Requirements: a Google Business Profile linked to Merchant Center, a local products feed and a local inventory feed (which store has how many units). For small chains, Google's Pointy-style integrations and POS connectors can sync stock levels automatically.

Why it matters: "near me" queries convert at store-visit rates online ads can only dream of. The buyer already decided to buy today — you're just telling them where.

## How free and paid work together
Free listings and Performance Max don't conflict — they stack. The practical pattern: free listings cover your long tail (hundreds of low-volume SKUs where paid CPCs don't pay off), while paid Shopping / PMax pushes your hero products and high-margin categories. One feed feeds both. Improving the feed improves both simultaneously — it's the highest-leverage hour in e-commerce marketing.

## Feed errors that kill your listings
- Price mismatch between feed and site — instant disapproval; keep sync frequent
- Missing GTIN where required — items demoted or rejected
- Generic titles — no brand, model, attribute = no impressions
- Availability lies — "in stock" for items you don't have gets the account suspended
- Policy violations in restricted categories — check before uploading, not after suspension

## Action plan
Week 1: Merchant Center + verified site + feed from your platform plugin. Week 2: fix disapprovals, rewrite top-100 titles. Week 3: link Business Profile, add local inventory feed if you have physical stores. Week 4: layer paid Shopping on hero products. From there, feed quality is a monthly hygiene routine — thirty minutes that keeps both free and paid traffic compounding.`,
      uk: `## Що таке безкоштовні розміщення
З 2020 року вкладка Shopping у Google більше не є суто платною. Товари з будь-якого схваленого фіда Merchant Center можуть зʼявлятися там — а також у Google Images, Search і Lens — з нульовою вартістю за клік. Google зробив це, щоб конкурувати з Amazon як движок пошуку товарів, а побічний ефект — безкоштовний трафік для мерчантів, які завантажили фід.

Безкоштовні розміщення не замінять платні Shopping-кампанії: у них нижчі позиції та менші обсяги. Але для магазинів із сотнями SKU вони регулярно дають 5–15% трафіку вкладки Shopping без жодних витрат на рекламу. Це виручка без витрат, яку ви залишаєте на столі, не маючи фіда.

## Merchant Center: єдина справжня вимога
Все працює через Google Merchant Center. Мінімальний шлях: створити акаунт, підтвердити сайт, завантажити товарний фід і увімкнути безкоштовні розміщення (у більшості акаунтів вони вмикаються автоматично після схвалення фіда).

Саме на фіді магазини й провалюються. Обовʼязкові атрибути: id, title, description, link, image_link, price, availability, а для більшості категорій — GTIN або бренд+MPN. Заголовки критично важливі: «Nike Air Zoom Pegasus 41 чоловічі бігові кросівки, чорні, 42–46» обганяє «Pegasus 41», бо безкоштовні розміщення ранжуються за релевантністю запиту, а запит живе у вашому заголовку.

## Локальний асортимент: ваш склад у пошуку Google
Локальний асортимент іде на крок далі: Google показує, що конкретний товар є в наявності просто зараз у вашому фізичному магазині. Людина шукає «шуруповерт поруч» — і бачить ваш магазин, ціну та «В наявності · 2 км». Це зʼявляється в Пошуку, Картах і вкладці Shopping, і безкоштовна версія програми доступна поряд із платними local inventory ads.

Вимоги: Google Business Profile, привʼязаний до Merchant Center, фід локальних товарів і фід локальних залишків (у якому магазині скільки одиниць). Для невеликих мереж інтеграції типу Pointy та POS-конектори синхронізують залишки автоматично.

Чому це важливо: запити «поруч» конвертуються у візити до магазину з показниками, про які онлайн-реклама може лише мріяти. Покупець уже вирішив купити сьогодні — ви просто кажете йому, де.

## Як безкоштовне працює разом з платним
Безкоштовні розміщення й Performance Max не конфліктують — вони складаються. Практичний патерн: безкоштовні розміщення покривають довгий хвіст (сотні низькочастотних SKU, де платні CPC не окупаються), а платний Shopping / PMax штовхає товари-герої та маржинальні категорії. Один фід годує обидва канали. Покращення фіда покращує обидва одночасно — це найефективніша година в e-commerce маркетингу.

## Помилки фіда, що вбивають розміщення
- Розбіжність цін між фідом і сайтом — миттєве відхилення; синхронізуйтесь часто
- Відсутній GTIN там, де він обовʼязковий — товари понижуються або відхиляються
- Загальні заголовки — без бренду, моделі, атрибутів = без показів
- Неправдива наявність — «в наявності» для відсутніх товарів веде до блокування акаунта
- Порушення політик в обмежених категоріях — перевіряйте до завантаження, а не після бану

## План дій
Тиждень 1: Merchant Center + підтверджений сайт + фід із плагіна вашої платформи. Тиждень 2: виправити відхилення, переписати топ-100 заголовків. Тиждень 3: привʼязати Business Profile, додати фід локальних залишків, якщо є фізичні магазини. Тиждень 4: додати платний Shopping на товари-герої. Далі якість фіда — щомісячна гігієна: тридцять хвилин, що змушують і безкоштовний, і платний трафік рости разом.`,
    },
  },
];
