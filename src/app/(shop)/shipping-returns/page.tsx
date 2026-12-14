import { shippingZones } from "@/lib/commerce";
export const metadata = { title: "Shipping & returns" };
export default function Page() {
  return (
    <div className="container" style={{ maxWidth: 820, padding: "48px 24px 72px" }}>
      <h1>Shipping & returns</h1>
      <p className="muted">Draft for Sewasew to approve. Orders ship from Addis Ababa within 2 working days with a tracked courier.</p>
      <div className="panel" style={{ margin: "24px 0" }}>
        <table className="table">
          <thead><tr><th>Zone</th><th>Countries</th><th>Rate</th><th>Free over</th><th>Delivery</th></tr></thead>
          <tbody>{shippingZones.map((z) => (<tr key={z.id}><td><b>{z.name}</b></td><td>{z.countries.join(", ")}</td><td>${z.rate}</td><td>${z.freeOver}</td><td>{z.days}</td></tr>))}</tbody>
        </table>
      </div>
      <h2>Import duties</h2>
      <p>Orders shipped outside Ethiopia may be charged import duties and taxes by the destination country. These are payable by the customer on delivery. We show a notice at checkout before you pay.</p>
      <h2>Returns</h2>
      <p>Unworn items in original condition can be returned within 30 days of delivery. Contact us first by WhatsApp, Telegram or email for a return reference. Made-to-measure pieces and gift cards cannot be returned. Return shipping is paid by the customer unless the item is faulty.</p>
    </div>
  );
}
