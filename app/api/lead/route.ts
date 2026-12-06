import { NextResponse } from "next/server";

/**
 * Lead endpoint for "Get in Touch" and "Book a Call".
 * Delivers to every channel that is configured via env (all optional):
 *   TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID   → Telegram message
 *   LEAD_WEBHOOK_URL                        → JSON POST (CRM / n8n / Make / existing admin handler)
 *   RESEND_API_KEY + LEAD_EMAIL_TO          → email via Resend
 */
export const runtime = "nodejs";

const esc = (s: unknown) => String(s ?? "").replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" })[c]!);
const clip = (s: unknown, n = 2000) => String(s ?? "").slice(0, n);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad_json" }, { status: 400 });
  }
  // honeypot
  if (body.company_site) return NextResponse.json({ ok: true });

  const mode = body.mode === "call" ? "call" : body.mode === "calc" ? "calc" : "touch";
  const need = mode === "call" ? ["name", "phone", "day", "time"] : mode === "calc" ? ["name", "email", "phone"] : ["name", "email", "phone", "idea", "budget"];
  const missing = need.filter((k) => !String(body[k] ?? "").trim());
  if (missing.length) return NextResponse.json({ ok: false, error: "missing", fields: missing }, { status: 422 });
  if (mode !== "call" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(body.email))) return NextResponse.json({ ok: false, error: "email" }, { status: 422 });

  const utm = (body.utm && typeof body.utm === "object" ? body.utm : {}) as Record<string, string>;
  const lead = {
    type: mode,
    name: clip(body.name, 200),
    email: clip(body.email, 200),
    phone: clip(body.phone, 40),
    telegram: clip(body.telegram, 100),
    idea: clip(body.idea),
    budget: clip(body.budget, 100),
    source: clip(body.source, 100),
    service: clip(body.service, 200),
    day: clip(body.day, 40),
    time: clip(body.time, 40),
    lang: clip(body.lang, 4),
    page: clip(body.page, 500),
    utm,
    at: new Date().toISOString(),
  };

  const lines = [
    `<b>${mode === "call" ? "📞 Book a Call" : mode === "calc" ? "🧮 Project cost calculator" : "✉️ Get in Touch"}</b>${lead.service ? " · " + esc(lead.service) : ""}`,
    `👤 ${esc(lead.name)}`,
    lead.email && `📧 ${esc(lead.email)}`,
    lead.phone && `📱 ${esc(lead.phone)}`,
    lead.telegram && `💬 ${esc(lead.telegram)}`,
    lead.day && `🗓 ${esc(lead.day)} ${esc(lead.time)}`,
    lead.budget && `💰 ${esc(lead.budget)}`,
    lead.source && `🔎 ${esc(lead.source)}`,
    lead.idea && `\n${esc(lead.idea)}`,
    `\n🌐 ${esc(lead.page)} (${lead.lang})`,
    Object.keys(utm).length ? "🏷 " + Object.entries(utm).map(([k, v]) => `${esc(k)}=${esc(v)}`).join(" · ") : "",
  ]
    .filter(Boolean)
    .join("\n");

  const jobs: Promise<unknown>[] = [];
  const { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, LEAD_WEBHOOK_URL, RESEND_API_KEY, LEAD_EMAIL_TO, LEAD_EMAIL_FROM } = process.env;

  if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
    jobs.push(
      fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text: lines, parse_mode: "HTML", disable_web_page_preview: true }),
      }).then((r) => {
        if (!r.ok) throw new Error("telegram " + r.status);
      })
    );
  }
  if (LEAD_WEBHOOK_URL) {
    jobs.push(
      fetch(LEAD_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lead) }).then((r) => {
        if (!r.ok) throw new Error("webhook " + r.status);
      })
    );
  }
  if (RESEND_API_KEY && LEAD_EMAIL_TO) {
    jobs.push(
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: LEAD_EMAIL_FROM || "makeitpro.io <leads@yan-si.io>",
          to: LEAD_EMAIL_TO.split(","),
          reply_to: lead.email || undefined,
          subject: `${mode === "call" ? "Book a Call" : "New lead"}: ${lead.name}${lead.service ? " — " + lead.service : ""}`,
          html: lines.replace(/\n/g, "<br>"),
        }),
      }).then((r) => {
        if (!r.ok) throw new Error("resend " + r.status);
      })
    );
  }

  if (!jobs.length) {
    console.warn("[lead] no delivery channel configured — lead:", lead);
    return NextResponse.json({ ok: true, delivered: 0 });
  }
  const res = await Promise.allSettled(jobs);
  const ok = res.filter((r) => r.status === "fulfilled").length;
  res.forEach((r) => r.status === "rejected" && console.error("[lead]", r.reason));
  if (!ok) return NextResponse.json({ ok: false, error: "delivery" }, { status: 502 });
  return NextResponse.json({ ok: true, delivered: ok });
}
