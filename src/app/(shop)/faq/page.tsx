import { FAQ } from "@/lib/policies";
export const metadata = { title: "FAQ" };
export default function Page() {
  return (
    <div className="container" style={{ maxWidth: 820, padding: "48px 24px 72px" }}>
      <h1>Questions, answered</h1>
      <p className="muted">Can’t find it? Ask our assistant (bottom right) in English, Amharic or Afaan Oromoo, or message us.</p>
      <div className="accordion" style={{ marginTop: 24 }}>
        {FAQ.map((f) => (<details key={f.q}><summary style={{ textTransform: "none", letterSpacing: 0, fontSize: 16 }}>{f.q}</summary><div>{f.a}</div></details>))}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }) }} />
    </div>
  );
}
