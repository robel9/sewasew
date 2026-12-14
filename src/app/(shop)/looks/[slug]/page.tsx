import Link from "next/link";
import { notFound } from "next/navigation";
import LookFeature from "@/components/LookFeature";
import { getLook, looks } from "@/lib/catalog";

export function generateStaticParams() {
  return looks.map((l) => ({ slug: l.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const l = getLook((await params).slug);
  return l ? { title: `${l.title} — Shop the look`, description: l.subtitle } : {};
}

export default async function LookPage({ params }: { params: Promise<{ slug: string }> }) {
  const l = getLook((await params).slug);
  if (!l) notFound();
  return (
    <div className="container" style={{ paddingBottom: 72 }}>
      <nav className="crumbs"><Link href="/">Home</Link>/<Link href="/looks">Shop the look</Link>/<span>{l.title}</span></nav>
      <LookFeature look={l} />
      <div className="center" style={{ marginTop: 40 }}><Link className="link" href="/looks">See all looks</Link></div>
    </div>
  );
}
