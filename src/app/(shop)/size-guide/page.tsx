import SizeGuideTable from "@/components/SizeGuideTable";
import Link from "next/link";
export const metadata = { title: "Size guide" };
export default function Page() {
  return (
    <div className="container" style={{ maxWidth: 820, paddingBlock: "48px 72px" }}>
      <h1>Size guide</h1>
      <p className="muted">All measurements are body measurements. Habesha kemis are cut relaxed, so take your usual size. Between sizes? Choose the larger, or <Link href="/appointments" style={{ textDecoration: "underline" }}>request made to measure</Link>.</p>
      <h2 style={{ marginTop: 32 }}>Women & men</h2>
      <SizeGuideTable />
      <h2 style={{ marginTop: 40 }}>Kids</h2>
      <SizeGuideTable kids />
    </div>
  );
}
