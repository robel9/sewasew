"use client";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { formatPrice, linePrice, totals } from "@/lib/commerce";
import { getProductById } from "@/lib/catalog";
import ProductArt from "./ProductArt";
import { CloseIcon, GiftIcon } from "./Icons";
import { useState } from "react";

const FREE_OVER = 250;

export function LineThumb({ productId, colour }: { productId: string; colour: string }) {
  if (productId === "giftcard") {
    return (
      <div style={{ width: "100%", height: "100%", background: "var(--accent)", color: "#fff", display: "grid", placeItems: "center" }}>
        <GiftIcon size={26} />
      </div>
    );
  }
  const p = getProductById(productId)!;
  const c = p.colours.find((x) => x.name === colour) ?? p.colours[0];
  return <ProductArt garment={p.garment} fabric={c.hex} band={c.band} />;
}

export function lineName(productId: string, amount?: number) {
  return productId === "giftcard" ? `Sewasew gift card ($${amount})` : getProductById(productId)?.name ?? "Item";
}

export default function CartDrawer() {
  const { cart, cartOpen, setCartOpen, setQty, removeLine, currency, cartMeta, setCartMeta } = useStore();
  const [code, setCode] = useState(cartMeta.code);
  if (!cartOpen) return null;
  const t = totals(cart, { code: cartMeta.code, giftWrap: cartMeta.giftWrap });
  const toFree = Math.max(0, FREE_OVER - (t.subtotal - t.discount));
  const codeTried = cartMeta.code && !t.discountApplied;

  return (
    <>
      <div className="overlay" onClick={() => setCartOpen(false)} />
      <aside className="drawer" role="dialog" aria-label="Shopping bag">
        <div className="drawer-head">
          <h3 style={{ margin: 0 }}>Your bag</h3>
          <button className="icon-btn" aria-label="Close bag" onClick={() => setCartOpen(false)}><CloseIcon /></button>
        </div>
        {cart.length === 0 ? (
          <div className="drawer-body empty">
            <p>Your bag is empty.</p>
            <Link href="/collections/new" className="btn" onClick={() => setCartOpen(false)}>Shop new in</Link>
          </div>
        ) : (
          <>
            <div className="drawer-body">
              <div style={{ padding: "12px 0", fontSize: 13 }}>
                {toFree > 0 ? <>You are <b>{formatPrice(toFree, currency)}</b> away from free international shipping.</> : <>You have unlocked <b>free shipping</b>.</>}
                <div className="progress"><i style={{ width: `${Math.min(100, ((t.subtotal - t.discount) / FREE_OVER) * 100)}%` }} /></div>
              </div>
              {cart.map((l) => (
                <div className="line" key={l.key}>
                  <div className="thumb"><LineThumb productId={l.productId} colour={l.colour} /></div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{lineName(l.productId, l.giftCardAmount)}</div>
                    {l.productId !== "giftcard" && <div className="muted">{l.colour} · {l.size}</div>}
                    {l.lookSlug && <div className="small" style={{ color: "var(--green)" }}>Look bundle price</div>}
                    <div className="qty">
                      <button aria-label="Decrease" onClick={() => setQty(l.key, l.qty - 1)}>−</button>
                      <span>{l.qty}</span>
                      <button aria-label="Increase" onClick={() => setQty(l.key, l.qty + 1)}>+</button>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: 600 }}>{formatPrice(linePrice(l) * l.qty, currency)}</div>
                    <button className="small muted" style={{ background: "none", border: 0, textDecoration: "underline", marginTop: 8 }} onClick={() => removeLine(l.key)}>Remove</button>
                  </div>
                </div>
              ))}
              <div style={{ padding: "16px 0", display: "grid", gap: 12 }}>
                <form style={{ display: "flex", gap: 8 }} onSubmit={(e) => { e.preventDefault(); setCartMeta({ code: code.trim().toUpperCase() }); }}>
                  <input className="input" placeholder="Discount code" value={code} onChange={(e) => setCode(e.target.value)} aria-label="Discount code" />
                  <button className="btn btn-outline btn-sm" style={{ height: 46 }}>Apply</button>
                </form>
                {t.discountApplied && <div className="notice green">{t.discountApplied.code}: {t.discountApplied.label}</div>}
                {codeTried && <div className="notice">That code is not valid for this bag. Try WELCOME10.</div>}
                <label className="check"><input type="checkbox" checked={cartMeta.giftWrap} onChange={(e) => setCartMeta({ giftWrap: e.target.checked })} /> Gift wrap with handwoven ribbon (+{formatPrice(6, currency)})</label>
                <textarea className="textarea" placeholder="Gift message (printed on a card)" value={cartMeta.giftMessage} maxLength={240} onChange={(e) => setCartMeta({ giftMessage: e.target.value })} aria-label="Gift message" />
                <textarea className="textarea" placeholder="Order note (optional)" value={cartMeta.note} maxLength={500} onChange={(e) => setCartMeta({ note: e.target.value })} aria-label="Order note" style={{ minHeight: 60 }} />
              </div>
            </div>
            <div className="drawer-foot">
              <div className="sum-row"><span>Subtotal</span><span>{formatPrice(t.subtotal, currency)}</span></div>
              {t.discount > 0 && <div className="sum-row" style={{ color: "var(--green)" }}><span>Discount</span><span>−{formatPrice(t.discount, currency)}</span></div>}
              {t.wrap > 0 && <div className="sum-row"><span>Gift wrap</span><span>{formatPrice(t.wrap, currency)}</span></div>}
              <div className="small muted">Shipping and any import duties are shown at checkout.</div>
              <Link href="/checkout" className="btn btn-block" onClick={() => setCartOpen(false)}>Checkout · {formatPrice(t.total, currency)}</Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
