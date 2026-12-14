import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import ProductArt from "@/components/ProductArt";
export const metadata = { title: "Made to measure" };
export default function Page() {
  return (
    <div className="container grid-2" style={{ paddingBlock: "48px 72px", alignItems: "start" }}>
      <div>
        <div className="eyebrow">Personal service</div>
        <h1>Made to measure & styling</h1>
        <p className="muted">Send your measurements for a made-to-measure kemis or suit, ask for styling help for a wedding, or book a fitting if you are visiting Addis Ababa.</p>
        <p className="muted">Want to choose the fabric and tibeb yourself? <Link className="u" href="/design">Design your own piece</Link> and we will send you a quote.</p>
        <div className="tile plain" style={{ aspectRatio: "4/3", marginTop: 20 }}><ProductArt garment="suit" fabric="#2E3B5E" band="#D9B160" backdrop="#CDB89A" scale={0.62} label="Habesha suit in indigo with gold tibeb" /></div>
      </div>
      <div><ContactForm kind="fitting" /></div>
    </div>
  );
}
