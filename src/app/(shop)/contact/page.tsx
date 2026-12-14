import ContactForm from "@/components/ContactForm";
import { CONTACT } from "@/lib/policies";
export const metadata = { title: "Contact" };
export default function Page() {
  return (
    <div className="container grid-2" style={{ paddingBlock: "48px 72px" }}>
      <div>
        <h1>Talk to us</h1>
        <p className="muted">Fastest on WhatsApp or Telegram. We reply in English and Amharic.</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <a className="btn" href={CONTACT.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
          <a className="btn btn-outline" href={CONTACT.telegram} target="_blank" rel="noreferrer">Telegram</a>
          <a className="btn btn-outline" href={`mailto:${CONTACT.email}`}>Email</a>
        </div>
      </div>
      <ContactForm />
    </div>
  );
}
