import Link from "next/link";
import ShopLayout from "./(shop)/layout";

// Any URL that matches no route lands here: same header, footer and contact
// buttons as the shop, so a mistyped link never leaves the customer stranded.
export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <ShopLayout>
      <div className="container empty" style={{ paddingBlock: "96px 120px" }}>
        <span className="eyebrow">Error 404</span>
        <h1>This page could not be found</h1>
        <p>The page may have moved. Try searching, or start from our collections.</p>
        <div className="cta-row" style={{ justifyContent: "center", marginTop: 24 }}>
          <Link href="/collections/all" className="btn">Shop all</Link>
          <Link href="/design" className="btn btn-outline">Design your own</Link>
          <Link href="/track" className="link">Track an order</Link>
        </div>
      </div>
    </ShopLayout>
  );
}
