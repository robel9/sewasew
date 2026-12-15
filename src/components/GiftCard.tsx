"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { formatPrice, GIFT_CARD_AMOUNTS } from "@/lib/commerce";
import { GiftIcon } from "./Icons";

export default function GiftCard() {
  const { addToCart, currency } = useStore();
  const [amount, setAmount] = useState(50);
  return (
    <section id="giftcard" className="service" style={{ marginTop: 56, background: "var(--accent)" }}>
      <div className="service-copy">
        <GiftIcon size={34} />
        <h2 style={{ color: "#fff" }}>Sewasew gift card</h2>
        <p style={{ opacity: 0.85, maxWidth: 380 }}>Delivered by email with your message. Spend online on anything at Sewasew.</p>
      </div>
      <div style={{ padding: "clamp(24px, 6vw, 48px)", display: "grid", gap: 16, alignContent: "center", background: "#fff", color: "var(--ink)" }}>
        <div className="sizes" role="radiogroup" aria-label="Amount">
          {GIFT_CARD_AMOUNTS.map((a) => (
            <button key={a} role="radio" aria-checked={amount === a} className={amount === a ? "on" : ""} onClick={() => setAmount(a)}>{formatPrice(a, currency)}</button>
          ))}
        </div>
        <button className="btn" onClick={() => addToCart({ productId: "giftcard", colour: "-", size: "-", giftCardAmount: amount })}>Add gift card to bag</button>
      </div>
    </section>
  );
}
