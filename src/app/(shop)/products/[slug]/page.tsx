import Link from "next/link";
import { notFound } from "next/navigation";
import ProductDetail from "@/components/ProductDetail";
import ProductCard from "@/components/ProductCard";
import LookFeature from "@/components/LookFeature";
import { getProduct, looks, products, relatedProducts } from "@/lib/catalog";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProduct((await params).slug);
  return p ? { title: p.name, description: p.description, openGraph: { title: p.name, description: p.description } } : {};
}

export default async function ProductPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ colour?: string }> }) {
  const { slug } = await params;
  const { colour } = await searchParams;
  const p = getProduct(slug);
  if (!p) notFound();
  const look = looks.find((l) => l.items.includes(p.slug));
  const related = relatedProducts(p);
  const collection = p.category === "accessories" ? "accessories" : p.category;
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description, sku: p.id, brand: { "@type": "Brand", name: "Sewasew Design" },
      aggregateRating: p.reviews.length ? { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviews.length } : undefined,
      offers: { "@type": "Offer", price: p.price, priceCurrency: "USD", availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock", url: `${site}/products/${p.slug}` },
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: site },
        { "@type": "ListItem", position: 2, name: collection, item: `${site}/collections/${collection}` },
        { "@type": "ListItem", position: 3, name: p.name },
      ],
    },
  ];

  return (
    <div className="container">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>/<Link href={`/collections/${collection}`} style={{ textTransform: "capitalize" }}>{collection}</Link>/<span>{p.name}</span>
      </nav>
      <ProductDetail key={p.slug} p={p} initialColour={colour} />

      {look && (
        <section style={{ paddingBottom: 64 }}>
          <h2>Complete the look</h2>
          <LookFeature look={look} showTitle={false} />
        </section>
      )}

      <section style={{ paddingBottom: 64 }}>
        <h2>Reviews</h2>
        {p.reviews.length === 0 ? (
          <p className="muted">No reviews yet. Reviews are collected after delivery.</p>
        ) : (
          p.reviews.map((r) => (
            <div key={r.name} className="review">
              <span className="stars">{"★".repeat(r.stars)}</span> <b>{r.name}</b> <span className="muted small">· {r.country} · verified buyer</span>
              <p style={{ marginTop: 6 }}>{r.text}</p>
            </div>
          ))
        )}
      </section>

      <section style={{ paddingBottom: 72 }}>
        <h2>You may also like</h2>
        <div className="grid-4">{related.map((r) => (<ProductCard key={r.id} p={r} />))}</div>
      </section>
    </div>
  );
}
