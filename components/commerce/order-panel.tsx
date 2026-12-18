"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { formatProductPrice, getVariant, type Product } from "@/lib/catalogue";
import { occasions } from "@/lib/whatsapp";
import { useBag } from "./bag";
import { WhatsAppLink } from "./whatsapp-link";
import { GiftChoices } from "./gift-choices";

function LinkedChoices({ product }: { product: Product }) {
  const params = useSearchParams();
  const { add } = useBag();
  const variant = getVariant(product, params.get("variant") ?? "") ?? product.variants[0];
  const occasion = occasions.find((choice) => choice.toLowerCase().replaceAll(" ", "-") === params.get("occasion"));
  return (
    <GiftChoices
      key={`${product.slug}-${variant.id}-${occasion}`}
      product={product}
      initialVariant={variant.id}
      initialOccasion={occasion}
      save={add}
    />
  );
}

export function OrderPanel({ product }: { product: Product }) {
  // Do not offer a preset order before the selected option is known.
  const prices = (
    <div className="mt-8 min-h-80">
      <h2 className="gift-label">Options and prices</h2>
      <dl className="divide-y divide-border text-sm">
        {product.prices.map(price => (
          <div className="flex justify-between gap-3 py-3" key={price.id}>
            <dt>{price.label}</dt>
            <dd>{price.addOn && "+ "}{formatProductPrice(price)}</dd>
          </div>
        ))}
      </dl>
      <WhatsAppLink className="mt-6" context={{ productName: product.name, productPath: "/shop/" + product.slug }}>
        Ask about this gift
      </WhatsAppLink>
    </div>
  );
  return (
    <Suspense fallback={prices}>
      <LinkedChoices product={product} />
    </Suspense>
  );
}
