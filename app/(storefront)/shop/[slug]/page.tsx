import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderPanel } from "@/components/commerce/order-panel";
import { ProductGallery } from "@/components/commerce/product-gallery";
import { ProductTile } from "@/components/commerce/product-tile";
import { JsonLd } from "@/components/seo/json-ld";
import { formats, getProduct, products } from "@/lib/catalogue";
import { policy, site } from "@/lib/site";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  return {
    title: product.name,
    description: `${product.short} Personalised by ${site.name}, ${site.location}.`,
    alternates: { canonical: `/shop/${product.slug}` },
    ...(product.image.mockup ? {} : { openGraph: { images: [{ url: product.image.src, alt: product.image.alt }] } }),
  };
}

export default async function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  const format = formats.find((group) => group.slug === product.format);
  const related = products.filter((p) => p.slug !== product.slug)
    .sort((a, b) => Number(b.format === product.format) - Number(a.format === product.format))
    .slice(0, 4);
  const url = new URL(`/shop/${product.slug}`, site.url).toString();
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: new URL("/", site.url).toString() },
      { "@type": "ListItem", position: 2, name: "Shop", item: new URL("/shop", site.url).toString() },
      { "@type": "ListItem", position: 3, name: product.name, item: url },
    ],
  };

  return (
    <>
      <JsonLd data={breadcrumbs} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.description,
        url,
        brand: { "@type": "Brand", name: site.name },
        ...(!product.image.mockup && { image: new URL(product.image.src, site.url).toString() }),
      }} />

      <div className="container-page">
        <nav aria-label="Breadcrumb" className="gift-breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/shop">Shop</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{product.name}</span>
        </nav>
        <article className="gift-detail">
          <ProductGallery key={product.slug} gallery={product.gallery} />
          <div className="gift-options">
            <Link className="eyebrow" href={`/shop?format=${product.format}`}>{format?.name}</Link>
            <h1>{product.name}</h1>
            <p>{product.description}</p>
            <OrderPanel product={product} />
            <details>
              <summary>How to personalise</summary>
              <p>Choose your options and quantity here. Add your photos, wording and any date you have in mind to the conversation on WhatsApp.</p>
            </details>
            <details>
              <summary>Delivery &amp; returns</summary>
              <p>We ship across India. Delivery is {policy.shipping[1].detail}. Free delivery on orders above ₹499.</p>
              {policy.turnaround.map((t) => <p key={t.region}>{t.region} · {t.time}</p>)}
              <p>{policy.turnaroundNote} {policy.cancellation} Cash on delivery is unavailable.</p>
              <Link href="/terms" className="link-underline">Delivery and order policy</Link>
            </details>
          </div>
        </article>
      </div>

      <section aria-labelledby="related-heading" className="section border-t border-border">
        <div className="container-page">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 id="related-heading" className="text-primary">You may also love</h2>
            <Link href="/shop" className="link-underline text-sm text-primary">All gifts</Link>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-x-4 gap-y-10 min-[360px]:grid-cols-2 lg:grid-cols-4 lg:gap-x-8">
            {related.map((p) => <ProductTile key={p.slug} product={p} />)}
          </div>
        </div>
      </section>
    </>
  );
}
