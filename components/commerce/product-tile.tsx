import Image from "next/image";
import Link from "next/link";
import { productPriceSummary, type Product, type ProductVariant } from "@/lib/catalogue";
import "@/styles/shop.css";

type ProductTileProps = {
  product: Product;
  headingLevel?: "h2" | "h3";
  occasion?: string;
  /** Options that match all active shop filters, in catalogue order. */
  variants?: readonly ProductVariant[];
};

export function ProductTile({ product, headingLevel: Heading = "h3", variants = product.variants, occasion }: ProductTileProps) {
  const narrowed = variants.length < product.variants.length;
  const selection = narrowed
    ? variants.reduce((best, variant) => variant.rupees < best.rupees ? variant : best)
    : undefined;
  const params = new URLSearchParams();
  if (selection) params.set("variant", selection.id);
  if (occasion) params.set("occasion", occasion);
  const href = `/shop/${product.slug}${params.size ? `?${params}` : ""}`;
  const detail = narrowed
    ? variants.length === 1 ? variants[0].label : `${variants.length} matching options`
    : product.short;

  return (
    <article className="gift-tile">
      <Link href={href} className="gift-tile__link">
        <div className="gift-tile__photo">
          <Image
            src={product.image.src}
            alt={product.image.alt}
            fill
            sizes="(max-width: 359px) 92vw, (max-width: 767px) 45vw, (max-width: 1023px) 30vw, (max-width: 1440px) 22vw, 320px"
          />
          {product.image.mockup && <span className="gift-tile__label">Mockup</span>}
        </div>
        <div className="gift-tile__title">
          <Heading>{product.name}</Heading>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M5 19 19 5M6 5h13v13" />
          </svg>
        </div>
        <p className="gift-tile__detail">{detail}</p>
        <p className="gift-tile__price">{productPriceSummary(variants)}</p>
      </Link>
    </article>
  );
}
