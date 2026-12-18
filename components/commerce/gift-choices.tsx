"use client";

import { useId, useState } from "react";
import { addOnsFor, MAX_QUANTITY, orderDraft, priceItem, subtotal, type BagLine } from "@/lib/bag";
import { formatProductPrice, type Product } from "@/lib/catalogue";
import { occasions } from "@/lib/whatsapp";
import { Dropdown } from "@/components/ui/dropdown";
import { WhatsAppIcon } from "./whatsapp-link";

export function BagIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d="M4 7.5h16l1 13.75H3L4 7.5Z" />
      <path d="M8.25 10V6a3.75 3.75 0 0 1 7.5 0v4" />
    </svg>
  );
}

export function OrderLink({ lines, quick }: { lines: BagLine[]; quick?: boolean }) {
  const draft = lines.length ? orderDraft(lines) : undefined;
  return (
    <>
      {draft?.copy && <CopyDraft key={draft.copy} text={draft.copy} />}
      <a
        className={`gift-action ${quick ? "gift-action--outline" : ""}`}
        href={draft?.href}
        aria-disabled={!draft}
        target="_blank"
        rel="noopener noreferrer"
      >
        <WhatsAppIcon />
        {draft?.copy ? "Open WhatsApp" : quick ? "Order on WhatsApp" : "Checkout on WhatsApp"}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </>
  );
}

function CopyDraft({ text }: { text: string }) {
  const [state, setState] = useState<"ready" | "copied" | "manual">("ready");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("manual");
    }
  }
  return (
    <div className="gift-copy">
      <p>This order is too long for a link. Copy your summary and paste it in WhatsApp.</p>
      <button type="button" className="link-underline" onClick={copy}>Copy order summary</button>
      <p role="status">{state === "copied" ? "Copied. Open WhatsApp to paste your order." : ""}</p>
      {state === "manual" && (
        <label>
          Select and copy the full summary below.
          <textarea readOnly onFocus={(e) => e.target.select()} value={text} rows={4} />
        </label>
      )}
    </div>
  );
}

type GiftChoicesProps = {
  product: Product;
  initialVariant: string;
  initialOccasion?: string;
  editing?: BagLine;
  save: (line: BagLine) => boolean;
  cancel?: () => void;
};

/** One option selector for the product page and the bag's inline editor. */
export function GiftChoices({ product, initialVariant, initialOccasion, editing, save, cancel }: GiftChoicesProps) {
  const id = useId();
  const [variantId, setVariant] = useState(initialVariant);
  const [addOnId, setAddOn] = useState(editing?.item.addOnId);
  const [quantity, setQuantity] = useState(String(editing?.item.quantity ?? 1));
  const [occasion, setOccasion] = useState(initialOccasion ?? "");
  const [tooMany, setTooMany] = useState(false);
  const available = addOnsFor(product, variantId);
  const count = /^\d+$/.test(quantity) ? Number(quantity) : 0;
  const line = priceItem({ slug: product.slug, variantId, quantity: count, addOnId, occasion: occasion || undefined });

  return (
    <form
      className="gift-choices"
      aria-label={editing ? `Edit ${product.name}` : `Choose your ${product.name}`}
      onChange={() => setTooMany(false)}
      onSubmit={(e) => {
        e.preventDefault();
        if (line) setTooMany(!save(line));
      }}
    >
      <fieldset className="gift-variants">
        <legend className="gift-label">{product.variants.length > 1 ? "Choose an option" : "Your selection"}</legend>
        {product.variants.map((variant) => (
          <label key={variant.id}>
            <input
              type="radio"
              name={`${id}-variant`}
              checked={variantId === variant.id}
              value={variant.id}
              onChange={() => {
                setVariant(variant.id);
                setAddOn(undefined);
              }}
            />
            <span>{variant.label}</span>
            <strong>{formatProductPrice(variant)}</strong>
          </label>
        ))}
      </fieldset>
      {available.map((extra) => (
        <label key={extra.id} className="gift-extra">
          <input type="checkbox" checked={addOnId === extra.id} onChange={(event) => setAddOn(event.target.checked ? extra.id : undefined)} />
          <span>{extra.label}</span>
          <strong>+ {formatProductPrice(extra)} each</strong>
        </label>
      ))}
      {product.pricingNote && <p className="gift-note">{product.pricingNote}</p>}

      <div className="gift-fields">
        <div>
          <label className="gift-label" htmlFor={`${id}-qty`}>Quantity</label>
          <div className="gift-counter">
            <button type="button" aria-label="Decrease quantity" disabled={count <= 1} onClick={() => setQuantity(String(count - 1))}>−</button>
            <input
              id={`${id}-qty`}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              value={quantity}
              required
              onChange={(event) => setQuantity(event.target.value)}
              aria-invalid={!line}
              aria-describedby={line ? undefined : `${id}-error`}
            />
            <button type="button" aria-label="Increase quantity" disabled={count >= MAX_QUANTITY} onClick={() => setQuantity(String(count + 1))}>+</button>
          </div>
        </div>
        <div>
          <label className="gift-label" htmlFor={`${id}-occasion`}>Occasion <span>(optional)</span></label>
          <Dropdown
            id={`${id}-occasion`}
            value={occasion}
            options={[{ value: "", label: "Choose an occasion" }, ...occasions.map((choice) => ({ value: choice as string, label: choice }))]}
            onChange={setOccasion}
          />
        </div>
      </div>
      {!line && <p id={`${id}-error`} role="alert" className="gift-error">Enter a whole number from 1 to {MAX_QUANTITY}.</p>}
      {tooMany && <p role="alert" className="gift-error">This would put more than {MAX_QUANTITY} of this selection in your bag. Lower the quantity to continue.</p>}
      <div className="gift-total">
        <span>Estimated total</span>
        <output aria-live="polite">{line ? subtotal([line]) : "—"}</output>
      </div>

      <div className="gift-actions">
        <button type="submit" disabled={!line} className="gift-action">
          {!editing && <BagIcon size={18} />}
          {editing ? "Save changes" : "Add to bag"}
        </button>
        {editing ? (
          <button className="gift-action gift-action--outline" type="button" onClick={cancel}>Cancel</button>
        ) : (
          <OrderLink quick lines={line ? [line] : []} />
        )}
      </div>
      {!editing && <p className="gift-note">Review your draft and add photos in WhatsApp. We’ll confirm the price and delivery with you there.</p>}
    </form>
  );
}
