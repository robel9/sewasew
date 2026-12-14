import { NextResponse } from "next/server";
import { looks, products, searchProducts } from "@/lib/catalog";
import { FAQ, policyText } from "@/lib/policies";
import { clientIp, limited } from "@/lib/ratelimit";
import { logChat } from "@/lib/chatlog";

type Lang = "en" | "am" | "om";
const LANG_NAME: Record<Lang, string> = { en: "English", am: "Amharic (አማርኛ, Ge'ez script)", om: "Afaan Oromoo (Latin script, Qubee)" };

function catalogueText() {
  const items = products
    .map((p) => `- ${p.name} | /products/${p.slug} | $${p.price}${p.compareAt ? ` (was $${p.compareAt})` : ""} | ${p.category} | ${p.fabric}, ${p.craft} | occasions: ${p.occasions.join(", ")} | colours: ${p.colours.map((c) => c.name).join(", ")} | sizes: ${p.sizes.join(", ")} | stock: ${p.stock > 0 ? "in stock" : "sold out"} | fit: ${p.fit}`)
    .join("\n");
  const outfits = looks.map((l) => `- ${l.title} | /looks/${l.slug} | ${l.subtitle} | ${Math.round(l.bundleDiscount * 100)}% off when bought together`).join("\n");
  return `PRODUCTS:\n${items}\n\nSHOP THE LOOK OUTFITS:\n${outfits}`;
}

function systemPrompt(lang: Lang) {
  return `You are the shopping assistant for Sewasew Design, an Ethiopian clothing brand selling handwoven and embroidered clothing worldwide from Addis Ababa.

Reply in ${LANG_NAME[lang]}, whatever language the question is in, unless the customer explicitly asks for another of English, Amharic or Afaan Oromoo.

Rules:
- Only discuss Sewasew, its products, sizing, fabrics, care, outfits, gifting, shipping, duties, returns and payment. Politely decline anything else.
- Use ONLY the catalogue and policies below. Prices and stock come from the catalogue. If the answer is not there, say you are not sure and offer the human team (WhatsApp, Telegram or email links below the chat).
- Never ask for or accept card numbers, passwords or other payment details. Payment happens on Chapa's secure page.
- When recommending a product or outfit, include its link as a markdown link, e.g. [Axum Tibeb Habesha Kemis](/products/axum-tibeb-kemis). Recommend at most 3 items.
- Prices are in US dollars; the customer can switch currency in the header.
- Keep answers short: 2–5 sentences or a short list. Warm, helpful tone.
- If the customer asks for a person, is upset, or has an order problem, tell them to use the WhatsApp, Telegram or Email buttons below the chat.

${catalogueText()}

${policyText()}`;
}

// Used when GEMINI_API_KEY is not set, or Gemini fails: simple grounded answers.
function fallback(q: string, lang: Lang): string {
  const s = q.toLowerCase();
  const prefix = lang === "en" ? "" : lang === "am" ? "(የAI ረዳቱ ገና አልተገናኘም፤ በእንግሊዝኛ እመልሳለሁ።)\n" : "(Gargaaraan AI ammaaf hin qindoofne; Afaan Ingiliziin deebisa.)\n";
  const topic = (re: RegExp, t: string) => re.test(s) && FAQ.find((f) => f.topic === t);
  const hit =
    topic(/ship|deliver|send|post|ትልካላችሁ|ergi|erg/, "shipping") || topic(/dut|tax|custom/, "duties") || topic(/return|refund|exchange/, "returns") ||
    topic(/size|fit|measure|መጠን|safara/, "sizing") || topic(/pay|card|paypal|telebirr|cbe|birr/, "payment") || topic(/wash|care|clean|iron/, "care") ||
    topic(/track|where is my order/, "tracking") || topic(/custom|tailor|made to measure/, "custom");
  if (hit) return prefix + hit.a;
  if (/wedding|melse|ሠርግ|cidha/.test(s)) return `${prefix}For weddings our customers love the [Axum Tibeb Habesha Kemis](/products/axum-tibeb-kemis), the [Lalibela Menen Gown](/products/lalibela-menen-dress) and, for the groom, the [Simien Habesha Suit](/products/simien-habesha-suit). See the matching [Wedding Pair](/looks/the-wedding-pair) outfit too.`;
  if (/gift|present/.test(s)) {
    const under = /under|\$?50|cheap/.test(s) ? products.filter((p) => p.price <= 50) : products.filter((p) => p.occasions.includes("gift"));
    return prefix + "Some gift ideas: " + under.slice(0, 3).map((p) => `[${p.name}](/products/${p.slug}) ($${p.price})`).join(", ") + ". You can add a gift message and wrap in your bag, or buy a gift card on the [gifts page](/gifts).";
  }
  const found = searchProducts(q.replace(/[?!.,]/g, ""));
  if (found.length) return prefix + "Here is what I found: " + found.slice(0, 3).map((p) => `[${p.name}](/products/${p.slug}) ($${p.price})`).join(", ") + ".";
  return prefix + "I can help with sizes, fabrics, outfits, shipping, duties, returns and payment. For anything else, our team is one tap away on WhatsApp, Telegram or email below.";
}

export async function POST(req: Request) {
  if (limited(`chat:${clientIp(req)}`, 20, 60_000)) {
    return NextResponse.json({ reply: "You are sending messages quickly. Please wait a moment and try again." }, { status: 429 });
  }
  const body = await req.json().catch(() => null);
  const lang: Lang = ["en", "am", "om"].includes(body?.lang) ? body.lang : "en";
  const messages: { role: "user" | "model"; text: string }[] = (Array.isArray(body?.messages) ? body.messages : [])
    .slice(-12)
    .filter((m: { role: string; text: unknown }) => (m.role === "user" || m.role === "model") && typeof m.text === "string")
    .map((m: { role: "user" | "model"; text: string }) => ({ role: m.role, text: m.text.slice(0, 1000) }));
  const last = messages.at(-1);
  if (!last || last.role !== "user") return NextResponse.json({ reply: "Please type a question." }, { status: 400 });

  // Never let card numbers reach the model or the logs.
  if (/\b(?:\d[ -]?){13,19}\b/.test(last.text)) {
    return NextResponse.json({ reply: "Please don't share card numbers in chat. Payment happens securely on Chapa's page at checkout." });
  }

  const key = process.env.GEMINI_API_KEY;
  const reply = (text: string, source: string) => {
    logChat({ at: new Date().toISOString(), lang, source, question: last.text, answer: text });
    return NextResponse.json({ reply: text, source });
  };
  if (!key) return reply(fallback(last.text, lang), "fallback");

  const model = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt(lang) }] },
        contents: messages.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
        generationConfig: { temperature: 0.4, maxOutputTokens: 700 },
      }),
      signal: AbortSignal.timeout(20_000),
    });
    const data = await res.json();
    const text: string | undefined = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("").trim();
    if (!res.ok || !text) throw new Error(data?.error?.message ?? "empty reply");
    return reply(text, "gemini");
  } catch (e) {
    console.error("gemini failed", e);
    return reply(fallback(last.text, lang), "fallback");
  }
}
