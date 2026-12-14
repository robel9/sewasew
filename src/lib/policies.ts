// Draft policies (proposal: "We draft, Sewasew approves"). The chat assistant
// is grounded in this file, so edits here change its answers too.
import { shippingZones, discounts } from "./commerce";

// Set NEXT_PUBLIC_WHATSAPP_NUMBER (international format, digits only, e.g.
// 251911234567) and NEXT_PUBLIC_TELEGRAM_USERNAME (without @) in Vercel.
const waNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
const tgUser = (process.env.NEXT_PUBLIC_TELEGRAM_USERNAME ?? "").replace(/^@/, "").trim();
export const CONTACT = {
  whatsapp: waNumber ? `https://wa.me/${waNumber}` : "https://wa.me/",
  telegram: tgUser ? `https://t.me/${tgUser}` : "https://t.me/",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@example.com",
  configured: { whatsapp: Boolean(waNumber), telegram: Boolean(tgUser), email: Boolean(process.env.NEXT_PUBLIC_CONTACT_EMAIL) },
};
/** WhatsApp link that opens a chat with Sewasew with a message already typed. */
export const whatsappWith = (text: string) => `${waNumber ? `https://wa.me/${waNumber}` : "https://wa.me/"}?text=${encodeURIComponent(text)}`;

export const FAQ: { q: string; a: string; topic: string }[] = [
  { topic: "shipping", q: "Where do you ship?", a: "We ship worldwide from Addis Ababa. Rates and delivery times depend on your zone and are shown at checkout before you pay." },
  { topic: "duties", q: "Will I pay import duties?", a: "Orders shipped outside Ethiopia may be charged import duties and taxes by your country. These are paid by you on delivery, and we show a notice at checkout." },
  { topic: "returns", q: "What is your returns policy?", a: "Unworn items in their original condition can be returned within 30 days of delivery. Made-to-measure pieces cannot be returned. Return shipping is paid by the customer unless the item is faulty." },
  { topic: "sizing", q: "How do I choose my size?", a: "Use our size guide in centimetres and inches. Each product page has fit notes. Habesha kemis are relaxed through the body, so most customers take their usual size." },
  { topic: "payment", q: "How can I pay?", a: "International Visa and Mastercard, PayPal, and in Ethiopia telebirr, CBE Birr and local bank cards, all processed securely through Chapa. We never see or store your card details." },
  { topic: "care", q: "How do I care for handwoven cotton?", a: "Hand wash cold or dry clean, dry flat in shade, and iron on the reverse away from the woven tibeb band." },
  { topic: "custom", q: "Do you make to measure?", a: "Send a made-to-measure request from our appointments page and our team will reply by WhatsApp, Telegram or email." },
  { topic: "gift", q: "Can I send a gift to family in Ethiopia?", a: "Yes. Choose Ethiopia as the delivery country, add a gift message and gift wrap in your bag, and we will deliver within Ethiopia. Gift cards are also available." },
  { topic: "tracking", q: "How do I track my order?", a: "Use the Track order page with your order number and email, or open your account. When your order ships we add the courier and tracking number." },
  { topic: "design", q: "Can I design my own dress?", a: "Yes. Use Design your own to choose the garment, fabric colour, tibeb pattern, embroidery and your measurements. You see a live preview, send it to us, and our team replies with a quote before anything is made." },
];

export function policyText() {
  const zones = shippingZones
    .map((z) => `- ${z.name}: $${z.rate} flat, free over $${z.freeOver}, ${z.days}${z.duties ? ", import duties payable by customer on delivery" : ""}`)
    .join("\n");
  const codes = discounts.map((d) => `- ${d.code}: ${d.label}`).join("\n");
  const faq = FAQ.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n");
  return `SHIPPING ZONES (prices in USD):\n${zones}\n\nACTIVE DISCOUNT CODES:\n${codes}\n\nFAQ:\n${faq}\n\nCONTACT: WhatsApp, Telegram, or email ${CONTACT.email}.`;
}
