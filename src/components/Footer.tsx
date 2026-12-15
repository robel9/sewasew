import Link from "next/link";
import Motto from "@/components/Motto";
import Logo from "@/components/Logo";
import { CONTACT } from "@/lib/policies";
import { BRAND } from "@/lib/brand";
import Newsletter from "./Newsletter";
import { TelegramIcon, WhatsAppIcon } from "./Icons";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="weave" aria-hidden />
      <Newsletter />
      <div className="container" style={{ paddingTop: 56 }}>
        <div className="footer-grid">
          <div>
            <h2 className="h-label">Sewasew Design</h2>
            <p style={{ maxWidth: 300 }}>Ethiopian clothing, handwoven and embroidered by artisans in {BRAND.city}, shipped worldwide.</p>
            <div className="social">
              <a href={CONTACT.whatsapp} target="_blank" rel="noreferrer" aria-label="Chat with Sewasew on WhatsApp"><WhatsAppIcon size={15} /> WhatsApp</a>
              <a href={CONTACT.telegram} target="_blank" rel="noreferrer" aria-label="Chat with Sewasew on Telegram"><TelegramIcon size={15} /> Telegram</a>
            </div>
          </div>
          <div>
            <h2 className="h-label">Shop</h2>
            <Link href="/collections/women">Women</Link>
            <Link href="/collections/men">Men</Link>
            <Link href="/collections/kids">Kids</Link>
            <Link href="/looks">Shop the look</Link>
            <Link href="/gifts">Gifts & gift cards</Link>
            <Link href="/collections/sale">Sale</Link>
          </div>
          <div>
            <h2 className="h-label">The house</h2>
            <Link href="/about">About Sewasew</Link>
            <Link href="/story">Our story</Link>
            <Link href="/design">Design your own</Link>
            <Link href="/craft/tibeb">Tibeb</Link>
            <Link href="/craft/shemma">Shemma weaving</Link>
            <Link href="/appointments">Made to measure</Link>
          </div>
          <div>
            <h2 className="h-label">Help</h2>
            <Link href="/track">Track your order</Link>
            <Link href="/size-guide">Size guide</Link>
            <Link href="/shipping-returns">Shipping & returns</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/contact">Contact us</Link>
          </div>
          <div>
            <h2 className="h-label">Account</h2>
            <Link href="/sign-in">Sign in</Link>
            <Link href="/account">My account</Link>
            <Link href="/account?tab=wishlist">Wishlist</Link>
            <Link href="/legal/privacy">Privacy</Link>
            <Link href="/legal/terms">Terms</Link>
          </div>
        </div>
        <div className="footer-logo"><Logo variant="full" alt="" lazy /></div>
        <div className="footer-motto"><Motto /></div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Sewasew Design, {BRAND.city}. Prices shown in your chosen currency; you are charged in the currency confirmed at payment.</span>
          <div className="pay-chips"><span>Visa</span><span>Mastercard</span><span>PayPal</span><span>telebirr</span><span>CBE Birr</span><span>Chapa</span></div>
        </div>
      </div>
      {/* The netela's fringe, along the foot of every page */}
      <div className="fringe-row" aria-hidden />
    </footer>
  );
}
