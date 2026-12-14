import ContactForm from "@/components/ContactForm";
import ProductArt from "@/components/ProductArt";
export const metadata = { title: "Made to measure" };
export default function Page() {
  return (
    <div className="container grid-2" style={{ padding: "48px 24px 72px", alignItems: "start" }}>
      <div>
        <div className="eyebrow">Personal service</div>
        <h1>Made to measure & styling</h1>
        <p className="muted">Send your measurements for a made-to-measure kemis or suit, ask for styling help for a wedding, or book a fitting if you are visiting Addis Ababa. (Shown if Sewasew offers these services.)</p>
        <div className="tile" style={{ aspectRatio: "4/3", marginTop: 20 }}><ProductArt garment="suit" fabric="#2E3B5E" band="#D9B160" backdrop="#CDB89A" /></div>
      </div>
      <div><ContactForm kind="fitting" /></div>
    </div>
  );
}
