# MAKEITPRO — makeitpro.io (Next.js 16)

**Made by Pro Humans. Performed by AI.**

Redesign built from scratch per the brief. Sitemap and texts are carried over 1:1 from the current site
(yansi-tech.vercel.app); design, layout and code are new.

## Stack
- **Next.js 16 (App Router) + React 19 + TypeScript** — every page is pre-rendered (SSG), deploys to Vercel as is
- **GSAP + ScrollTrigger** (parallax, progress bars, counters) and **Lenis** (inertial scroll, desktop only)
- Fonts: **Unbounded** (display, Latin + Cyrillic) + **Onest** (text), self-hosted via `@fontsource-variable` — no Google Fonts requests
- No UI framework: one design-system stylesheet `app/globals.css` (tokens at the top)

## Run
```bash
npm install
cp .env.example .env.local   # fill Telegram / webhook / email
npm run dev                  # http://localhost:3000
npm run build && npm start
```

## URLs (kept identical to the current site → no SEO loss)
| | EN | UA |
|---|---|---|
| Home | `/` | `/uk` |
| Services / 9 marketing | `/services`, `/services/google-ads` … | `/uk/services/...` |
| Development (5) | `/blockchain-development`, `/nft-marketplace-development-services`, `/web-development-services`, `/ai-development-services`, `/custom-ai-agents` | `/uk/...` |
| Websites on (4) | `/web-development-services/wordpress` · `opencart` · `shopify` · `magento` | `/uk/...` |
| Industries (7) | `/industries`, `/industries/saas` … | `/uk/industries/...` |
| AI VIDEO | `/videoproduction` | `/uk/videoproduction` |
| Portfolio | `/cases`, `/cases/[slug]` | `/uk/cases/...` |
| Blog | `/blog`, `/blog/[slug]` | `/uk/blog/...` |
| About (new page) | `/about` | `/uk/about` |
| Contact | `/contact` | `/uk/contact` |
| Legal | `/policies` (kept) + `/privacy-policy`, `/terms-and-conditions`, `/cookies-policy` | `/uk/...` |
| ROMI calculator (kept) | `/calculator` | `/uk/calculator` |

EN is served from the root via a rewrite to the internal `/en` segment (`next.config.ts`); `/en/*` 301-redirects to the root.
`/utm-generator` and `/google-ads-generator` are not part of the new sitemap and temporarily redirect to the home page — port them if they bring traffic.
`hreflang`, canonical, Open Graph, `sitemap.xml` (with language alternates), `robots.txt` and JSON-LD (Service, BlogPosting) are generated automatically.

## Content ("admin")
The current site keeps its content in the repository (git + Vercel), so the new one does the same — every text lives in typed files and nothing is hard-coded in templates:

| File | What |
|---|---|
| `content/services.ts` | 18 service pages (EN/UA): hero, tools, included, facts, FAQ blocks… + `accent` (card gradient) |
| `content/industries.ts` | 7 industry pages |
| `content/cases.ts` | Portfolio: metrics, tags, filter categories, optional `cover` / `video` (put files in `public/media`) |
| `content/blog.ts` | Articles (markdown-lite body: `##`, `###`, `- `, `1. `) |
| `content/video.ts` | AI VIDEO page + reels (`src` / `poster` for real videos) |
| `content/home.ts` | Home, About, listing-page heroes |
| `content/site.ts` | Contacts, UI strings, shared blocks (pricing factors, budgets, process, FAQ) |
| `content/legal.ts` | Privacy / Terms (from the current site) + Cookies Policy (**new — review before launch**) |

Adding a page = adding an object to the relevant array; menu, footer, listings, sitemap and static params update themselves.
If you later plug in a headless CMS, replace these imports with fetches — the `Entry` / `Detail` types in `content/types.ts` are the contract.

## Forms (Get in Touch / Book a Call)
`POST /api/lead` — validation on client and server, honeypot, UTM + gclid/fbclid captured for the session and attached to the lead.
Delivery channels (any combination, via env): Telegram bot, `LEAD_WEBHOOK_URL` (CRM / n8n / Make / existing handler), email via Resend.
`NEXT_PUBLIC_CALENDAR_URL` swaps the built-in day/time picker for a Calendly / Cal.com embed.
Links with `#get-in-touch` or `#book-call` open the modal from anywhere.

## Motion
Masked line reveals, stagger, spotlight cards, magnetic buttons, morphing cursor (`data-cursor="View case"`), smart header,
gradient-curtain page transitions (also on EN/UA switch), WebGL mesh-gradient hero (cursor-reactive, paused off-screen),
industries accordion with cross-fading visuals, marquees, AI-video reels with full-screen player.
Only `transform` / `opacity` / `clip-path` are animated. `prefers-reduced-motion` disables loops, Lenis and the cursor; touch devices get no cursor/Lenis.

## Analytics
`NEXT_PUBLIC_GTM_ID` → GTM is injected only after the visitor accepts cookies. A `generate_lead` event is pushed to `dataLayer` on successful submit.

## Brand: Made by Humans. Performed by AI.
Narrative copy lives in `content/brand.ts` (hero, philosophy, founder, capabilities, process, vision, mission, About page).
**Founder photo:** put the portrait at `public/media/founder.jpg` and set `FOUNDER_PHOTO = "/media/founder.jpg"` in `content/brand.ts` (rendered black-and-white with a soft rim light; until then an editorial placeholder is shown).

## FAQ on every page
Every page renders an FAQ block plus `FAQPage` JSON-LD. Service/industry FAQs are generated from the page data (`content/faq.ts → detailFaq`), other pages use `pageFaq` / `postFaq`.

## Free tools
`/utm-generator`, `/google-ads-generator`, `/calculator` (project-cost wizard → `/api/lead` with `mode: "calc"`), ROMI calculator on the home page.

## Hidden prototype: Niche Radar
`/niche-radar` and `/uk/niche-radar` — reachable by direct link only (not in menus, footer, sitemap or robots.txt; `noindex, nofollow` meta + `X-Robots-Tag` header).
- Route lives outside the `(site)` route group, so it shares fonts/tokens/analytics but not the site header/footer.
- Demo data and all business rules: `content/niche-radar.demo.ts` (replace with API responses later). Copy: `content/niche-radar.i18n.ts`.
- Colours come only from site tokens (`app/[lang]/niche-radar/radar.css` maps roles to tokens; light theme derived with `color-mix`).
- Demo access: anna@demo.shop / ihor@demo.shop / maryna@demo.shop (demo123), admin@radar.app / admin.


## Niche Radar · Product check

Client page “Product check” (`components/radar/ProductCheck.tsx`, logic in `content/niche-radar.check.ts`):
100-buyer panel with objections, Van Westendorp price range, unit economics (break-even, year-1 model, payback, what-ifs),
verdict, and offer re-test. The maths is real; the buyer panel is simulated in the prototype — in production each buyer
is one AI call on the server. Billing: 1 free check per month, then $3 from the balance.
Method adapted from Founder skill by Jake Schincariol (MIT) — see `THIRD_PARTY_NOTICES.md`.
