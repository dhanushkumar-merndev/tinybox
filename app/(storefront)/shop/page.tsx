import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ProductTile } from "@/components/commerce/product-tile";
import { ShopResults } from "@/components/commerce/shop-results";
import { products } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Shop personalised photo gifts",
  description:
    "Explore photo magazines, instant prints, sticker prints, mini hampers, frames, photo booth strips, posters, postcards, playing cards and 2027 calendars.",
  alternates: { canonical: "/shop" },
};

export default function ShopPage() {
  return (
    <div id="gift-search" className="container-page gift-shop" tabIndex={-1}>
      <Suspense fallback={<ShopFallback />}>
        <RequestedShop />
      </Suspense>
    </div>
  );
}

async function RequestedShop() {
  // Render the URL's actual selection on first load, including shared links.
  await connection();
  return <ShopResults />;
}

function ShopFallback() {
  return (
    <>
      <h1 className="gift-shop__title">The gift <em>shop</em></h1>
      <div className="shop-grid shop-grid--loading" role="status">
        <span className="sr-only">Loading gifts</span>
        {[1, 2, 3, 4].map((id) => <div key={id} />)}
      </div>
      <noscript>
        <div className="shop-grid">
          {products.map((product) => <ProductTile key={product.slug} product={product} headingLevel="h2" />)}
        </div>
      </noscript>
    </>
  );
}
