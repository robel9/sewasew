import Link from "next/link";
import { CONTACT } from "@/lib/policies";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="logo" style={{ textAlign: "left", color: "#fff" }}>Sewasew<small style={{ color: "#9b8f80" }}>Design · Addis Ababa</small></div>
            <p style={{ marginTop: 18, maxWidth: 300 }}>Ethiopian clothing, handwoven and embroidered by artisans, shipped worldwide.</p>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <a className="btn btn-sm btn-light" href={CONTACT.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
              <a className="btn btn-sm btn-light" href={CONTACT.telegram} target="_blank" rel="noreferrer">Telegram</a>
            </div>
          </div>
          <div>
            <h4>Shop</h4>
            <Link href="/collections/women">Women</Link>
            <Link href="/collections/men">Men</Link>
            <Link href="/collections/kids">Kids</Link>
            <Link href="/looks">Shop the look</Link>
            <Link href="/gifts">Gifts & gift cards</Link>
            <Link href="/collections/sale">Sale</Link>
          </div>
          <div>
            <h4>Sewasew</h4>
            <Link href="/story">Our story</Link>
            <Link href="/craft/tibeb">Tibeb</Link>
            <Link href="/craft/shemma">Shemma weaving</Link>
            <Link href="/craft/embroidery">Embroidery</Link>
            <Link href="/appointments">Made to measure</Link>
          </div>
          <div>
            <h4>Help</h4>
            <Link href="/size-guide">Size guide</Link>
            <Link href="/shipping-returns">Shipping & returns</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/contact">Contact us</Link>
            <Link href="/account">Track an order</Link>
          </div>
          <div>
            <h4>Legal</h4>
            <Link href="/legal/privacy">Privacy</Link>
            <Link href="/legal/terms">Terms</Link>
            <Link href="/style-guide">Style guide</Link>
            <Link href="/admin">Admin</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Sewasew Design. Prices shown in your chosen currency; you are charged in the currency confirmed at payment.</span>
          <div className="pay-chips"><span>Visa</span><span>Mastercard</span><span>PayPal</span><span>telebirr</span><span>CBE Birr</span><span>Chapa</span></div>
        </div>
      </div>
    </footer>
  );
}
