import Link from "next/link";
import { notFound } from "next/navigation";
import CollectionView from "@/components/CollectionView";
import { collections, getCollection, productsInCollection } from "@/lib/catalog";

export function generateStaticParams() {
  return collections.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const c = getCollection((await params).slug);
  return c ? { title: c.title, description: c.blurb } : {};
}

export default async function CollectionPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { slug } = await params;
  const sp = await searchParams;
  const c = getCollection(slug);
  if (!c) notFound();
  const items = productsInCollection(slug);
  return (
    <div className="container" style={{ paddingBottom: 72 }}>
      <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link>/<span>{c.title}</span></nav>
      <h1 style={{ fontSize: 44 }}>{c.title}</h1>
      <p className="muted" style={{ maxWidth: 560 }}>{c.blurb}</p>
      <CollectionView key={slug + (sp.colour ?? "")} items={items} initial={{ colour: sp.colour, badge: sp.badge }} />
    </div>
  );
}
