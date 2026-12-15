import Link from "next/link";
import Photo from "@/components/Photo";
import type { DetailKey, PhotoKey } from "@/lib/photos";
import { BRAND } from "@/lib/brand";
import { CONTACT } from "@/lib/policies";
import { TelegramIcon, WhatsAppIcon } from "@/components/Icons";

export const metadata = { title: "About", description: "Sewasew Design is an Ethiopian clothing house in Addis Ababa: handwoven, hand-embroidered and made to order." };

// Copy is a draft for Sewasew to approve. No figures are stated until Sewasew confirms them (proposal).
const PROCESS: { title: string; text: string; name?: PhotoKey; detail?: DetailKey }[] = [
  { title: "Spun & woven", text: "Cotton is spun, then woven into shemma on traditional pit looms, a few metres a day.", name: "spinning" },
  { title: "Tibeb", text: "The decorative border is woven in, thread by thread, never printed.", detail: "tibeb" },
  { title: "Embroidered & tailored", text: "Embroiderers and tailors finish each piece by hand in our studio.", detail: "cross" },
  { title: "Pressed & shipped", text: "Checked, pressed, wrapped and sent from Addis Ababa to your door.", detail: "neckline" },
];

export default function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <div className="art">
          <div><Photo name="taupe" sizes="(max-width: 900px) 100vw, 50vw" priority /></div>
          <div><Photo name="whiteKemis" sizes="50vw" /></div>
        </div>
        <div className="caption">
          <span className="eyebrow">About Sewasew</span>
          <h1>A house of <em>Ethiopian dress</em></h1>
        </div>
      </section>

      <section className="section container narrow center">
        <span className="eyebrow">Who we are</span>
        <p className="quote" style={{ marginBottom: 28 }}>{BRAND.meaning}</p>
        <p className="lede">
          Sewasew Design is an Ethiopian clothing brand from {BRAND.city}. We make habesha kemis, tibeb shirts, suits, netela and gifts with weavers, embroiderers and tailors, and we send them to customers wherever they live, so family abroad can wear home for every wedding, holiday and Sunday.
        </p>
      </section>

      <section className="split">
        <div className="art">
          <Photo name="charcoal" sizes="(max-width: 900px) 100vw, 50vw" />
        </div>
        <div className="copy">
          <span className="eyebrow">Our motto</span>
          <h2>{BRAND.motto}</h2>
          <p className="lede">Bring us a picture in your head, a colour from a wedding invitation or your grandmother’s favourite tibeb. Design it with our builder, send your measurements, and our atelier makes it for you by hand. You see a quote before anything is made, and you can follow every step until it reaches your door.</p>
          <div className="cta-row">
            <Link href="/design" className="btn">Design your own</Link>
            <Link href="/track" className="link">Track an order</Link>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="section-head centered">
          <span className="eyebrow">What we stand for</span>
          <h2>Four promises</h2>
        </div>
        <div className="values">
          <div><h3>Made by hand</h3><p className="small muted">Every piece is woven, embroidered or tailored by a person, and we name the craft on every product page.</p></div>
          <div><h3>Fair to makers</h3><p className="small muted">We pay for the time handwork takes and plan collections around the loom, not the other way round.</p></div>
          <div><h3>Made for you</h3><p className="small muted">Ready-to-wear in standard sizes, or designed and made to your measurements.</p></div>
          <div><h3>Honest to the door</h3><p className="small muted">Prices in your currency, duties shown before you pay, and a tracker for every order.</p></div>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: "clamp(64px, 8vw, 120px)" }}>
        <div className="section-head centered">
          <span className="eyebrow">How a piece is made</span>
          <h2>From loom to <em>your door</em></h2>
        </div>
        <div className="process">
          {PROCESS.map((p) => (
            <div key={p.title}>
              <div className="frame" style={{ aspectRatio: "4 / 5" }}>
                <Photo name={p.name} detail={p.detail} sizes="(max-width: 900px) 100vw, (max-width: 1180px) 50vw, 25vw" />
              </div>
              <h3 style={{ fontSize: 20 }}>{p.title}</h3>
              <p className="small muted">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section" style={{ background: "var(--paper)" }}>
        <div className="container grid-2" style={{ alignItems: "center" }}>
          <div>
            <span className="eyebrow">Visit & contact</span>
            <h2>Our studio in {BRAND.city}</h2>
            <p className="lede">Fittings and visits are by appointment. For anything else, write to us on WhatsApp or Telegram and a person from our team will reply.</p>
          </div>
          <div style={{ display: "grid", gap: 10, maxWidth: 420 }}>
            <a className="btn" href={CONTACT.whatsapp} target="_blank" rel="noreferrer"><WhatsAppIcon size={18} /> Chat on WhatsApp</a>
            <a className="btn btn-outline" href={CONTACT.telegram} target="_blank" rel="noreferrer"><TelegramIcon size={18} /> Chat on Telegram</a>
            <Link className="btn btn-outline" href="/appointments">Book a fitting</Link>
            <a className="small muted" href={`mailto:${CONTACT.email}`} style={{ textAlign: "center", marginTop: 6 }}>{CONTACT.email}</a>
          </div>
        </div>
      </section>
    </>
  );
}
