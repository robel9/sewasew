import { notFound } from "next/navigation";
const PAGES: Record<string, { title: string; body: string[] }> = {
  privacy: { title: "Privacy policy", body: ["Draft for Sewasew to approve.", "We collect the details needed to deliver your order (name, email, phone, address) and keep them only as long as needed. Payments are processed by Chapa; we never receive or store card numbers.", "Chat messages sent to our assistant are processed by Google's Gemini API to generate answers and may be reviewed by our team to improve service. Do not share payment details in chat.", "Analytics cookies are only set after you accept them in the consent banner."] },
  terms: { title: "Terms of sale", body: ["Draft for Sewasew to approve.", "Prices are set in US dollars and shown in other currencies for reference. You are charged in the currency shown at payment.", "Import duties and taxes outside Ethiopia are the customer's responsibility.", "Handmade items vary slightly in colour and pattern; this is part of their character and not a fault."] },
};
export function generateStaticParams() { return Object.keys(PAGES).map((page) => ({ page })); }
export default async function Page({ params }: { params: Promise<{ page: string }> }) {
  const p = PAGES[(await params).page];
  if (!p) notFound();
  return <div className="container" style={{ maxWidth: 760, paddingBlock: "48px 72px" }}><h1>{p.title}</h1>{p.body.map((b) => <p key={b}>{b}</p>)}</div>;
}
