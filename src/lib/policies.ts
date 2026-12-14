// Draft policies (proposal: "We draft, Sewasew approves"). The chat assistant
// is grounded in this file, so edits here change its answers too.
import { shippingZones, discounts } from "./commerce";

export const CONTACT = {
  whatsapp: `https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? ""}`,
  telegram: `https://t.me/${process.env.NEXT_PUBLIC_TELEGRAM_USERNAME ?? ""}`,
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@example.com",
};

export const FAQ: { q: string; a: string; topic: string }[] = [
  { topic: "shipping", q: "Where do you ship?", a: "We ship worldwide from Addis Ababa. Rates and delivery times depend on your zone and are shown at checkout before you pay." },
  { topic: "duties", q: "Will I pay import duties?", a: "Orders shipped outside Ethiopia may be charged import duties and taxes by your country. These are paid by you on delivery, and we show a notice at checkout." },
  { topic: "returns", q: "What is your returns policy?", a: "Unworn items in their original condition can be returned within 30 days of delivery. Made-to-measure pieces cannot be returned. Return shipping is paid by the customer unless the item is faulty." },
  { topic: "sizing", q: "How do I choose my size?", a: "Use our size guide in centimetres and inches. Each product page has fit notes. Habesha kemis are relaxed through the body, so most customers take their usual size." },
  { topic: "payment", q: "How can I pay?", a: "International Visa and Mastercard, PayPal, and in Ethiopia telebirr, CBE Birr and local bank cards, all processed securely through Chapa. We never see or store your card details." },
  { topic: "care", q: "How do I care for handwoven cotton?", a: "Hand wash cold or dry clean, dry flat in shade, and iron on the reverse away from the woven tibeb band." },
  { topic: "custom", q: "Do you make to measure?", a: "Send a made-to-measure request from our appointments page and our team will reply by WhatsApp, Telegram or email." },
  { topic: "gift", q: "Can I send a gift to family in Ethiopia?", a: "Yes. Choose Ethiopia as the delivery country, add a gift message and gift wrap in your bag, and we will deliver within Ethiopia. Gift cards are also available." },
  { topic: "tracking", q: "How do I track my order?", a: "When your order ships we email a tracking number. You can also see your orders on your account page." },
];

export function policyText() {
  const zones = shippingZones
    .map((z) => `- ${z.name}: $${z.rate} flat, free over $${z.freeOver}, ${z.days}${z.duties ? ", import duties payable by customer on delivery" : ""}`)
    .join("\n");
  const codes = discounts.map((d) => `- ${d.code}: ${d.label}`).join("\n");
  const faq = FAQ.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n");
  return `SHIPPING ZONES (prices in USD):\n${zones}\n\nACTIVE DISCOUNT CODES:\n${codes}\n\nFAQ:\n${faq}\n\nCONTACT: WhatsApp, Telegram, or email ${CONTACT.email}.`;
}
