"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  facetKeys, formatINR, formats, readShopFilters, shopFacets, shopHref, shopResults, shopSorts,
  type ShopFacet, type ShopFilters,
} from "@/lib/catalogue";
import { ProductTile } from "./product-tile";

const initial = readShopFilters(new URLSearchParams());
const facetNames: Record<ShopFacet, string> = {
  category: "Product type",
  occasion: "Occasion",
  size: "Size",
  pack: "Pack size",
};

function resultCount(total: number) {
  return `${total} ${total === 1 ? "gift" : "gifts"}`;
}

type FilterChange = Partial<ShopFilters> | ((current: ShopFilters) => Partial<ShopFilters>);
type FilterProps = { filters: ShopFilters; update: (change: FilterChange, replace?: boolean) => void };

// Next updates useSearchParams in a transition. When actions arrive back to
// back, the address bar has the previous action before React has rendered it.
function currentFilters() {
  return readShopFilters(new URLSearchParams(window.location.search));
}

export function ShopResults() {
  const filters = readShopFilters(useSearchParams());
  const { total, results, page, pageCount } = shopResults(filters);
  const active = selectedFilters(filters);
  const clear = (current: ShopFilters) => ({ ...initial, sort: current.sort });

  // The catalogue is already in memory. Update Next's URL state without a
  // server round trip, keeping distinct filter choices in browser history.
  function update(change: FilterChange, replace = false) {
    const current = currentFilters();
    const patch = typeof change === "function" ? change(current) : change;
    const url = shopHref({ ...current, page: 1, ...patch });
    if (url === window.location.pathname + window.location.search) return;
    if (replace) window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  }

  return (
    <>
      <div className="gift-shop__head">
        <div>
          <h1 className="gift-shop__title">The gift <em>shop</em></h1>
          <p>Personalise your gifts here and confirm the final price on WhatsApp.</p>
        </div>
        <ShopSearch filters={filters} update={update} />
      </div>

      <nav aria-label="Gift formats" className="shop-formats">
        {[{ name: "All gifts", slug: "" }, ...formats].map(({ name, slug }) => (
          <Link
            key={slug}
            href={shopHref({ ...filters, format: slug, page: 1 })}
            scroll={false}
            onNavigate={(event) => {
              event.preventDefault();
              update({ format: slug });
            }}
            aria-current={slug === filters.format ? "true" : undefined}
          >
            {name}
          </Link>
        ))}
      </nav>

      <div className="shop-tools">
        <ShopFilterSheet filters={filters} update={update} count={active.length} />
        <p role="status" aria-atomic="true">
          {resultCount(total)}
          {filters.q && <span className="sr-only"> for “{filters.q}”</span>}
        </p>
        <label className="shop-sort">
          <span className="sr-only">Sort gifts by</span>
          <select
            value={filters.sort}
            onChange={(event) => update({ sort: event.target.value as ShopFilters["sort"] })}
          >
            {shopSorts.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
          </select>
          <Caret />
        </label>
      </div>

      {active.length > 0 && (
        <div className="shop-applied" role="group" aria-label="Active filters">
          {active.map(({ key, label, patch }) => (
            <button type="button" key={key} onClick={() => update(patch)}>
              <span className="sr-only">Remove </span>{label}<Cross />
            </button>
          ))}
          <button type="button" onClick={() => update(clear)}>Clear all</button>
        </div>
      )}

      {total > 0 ? (
        <div className="shop-grid">
          {results.map(({ product, variants }) => (
            <ProductTile
              key={product.slug} product={product} variants={variants} headingLevel="h2"
              occasion={filters.occasion.length === 1 ? filters.occasion[0] : undefined}
            />
          ))}
        </div>
      ) : (
        <div className="shop-empty">
          <h2>No gifts match your selection.</h2>
          <p>Try a different search or remove a filter.</p>
          <button type="button" className="shop-action" onClick={() => update(clear)}>Show all gifts</button>
        </div>
      )}

      {pageCount > 1 && (
        <nav className="shop-pages" aria-label="Shop pages">
          {Array.from({ length: pageCount }, (_, i) => (
            <Link
              key={i} href={shopHref({ ...filters, page: i + 1 })}
              aria-label={`Page ${i + 1}`} aria-current={page === i + 1 ? "page" : undefined}
            >
              {i + 1}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}

function ShopSearch({ filters, update }: FilterProps) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    // Keep the caret and any trailing space while typing. Sync back/forward.
    if (input.current && filters.q === currentFilters().q && input.current.value.trim() !== filters.q) {
      input.current.value = filters.q;
    }
  }, [filters.q]);
  return (
    <form
      role="search" className="shop-search" action="/shop"
      onSubmit={(event) => {
        event.preventDefault();
        update({ q: input.current?.value ?? "" }, true);
      }}
    >
      <button type="submit" aria-label="Search gifts">
        <svg width="22" height="22" viewBox="0 0 24 24" strokeWidth="1.5" fill="none" stroke="currentColor" aria-hidden="true">
          <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" />
        </svg>
      </button>
      <label htmlFor="shop-query" className="sr-only">Search gifts</label>
      <input
        id="shop-query" ref={input} name="q" type="search" autoComplete="off" maxLength={80}
        placeholder="Search gifts, sizes and occasions" defaultValue={filters.q}
        onChange={(event) => update({ q: event.target.value }, true)}
      />
      {filters.q && (
        <button type="button" aria-label="Clear search" onClick={() => {
          update({ q: "" });
          input.current?.focus();
        }}>
          <Cross />
        </button>
      )}
    </form>
  );
}

function selectedFilters(filters: ShopFilters) {
  const chips: { key: string; label: string; patch: FilterChange }[] = [];
  const format = formats.find((item) => item.slug === filters.format);
  if (format) chips.push({ key: "format", label: format.name, patch: { format: "" } });
  for (const key of facetKeys) {
    for (const { slug, name } of shopFacets[key]) {
      if (!filters[key].includes(slug)) continue;
      chips.push({
        key: `${key}-${slug}`, label: name,
        patch: (current) => ({ [key]: current[key].filter((item) => item !== slug) }),
      });
    }
  }
  if (filters.min !== undefined) chips.push({ key: "min", label: `From ${formatINR(filters.min)}`, patch: { min: undefined } });
  if (filters.max !== undefined) chips.push({ key: "max", label: `Up to ${formatINR(filters.max)}`, patch: { max: undefined } });
  return chips;
}

function ShopFilterSheet({ filters, update, count }: FilterProps & { count: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(filters);
  const invalid = draft.min !== undefined && draft.max !== undefined && draft.min > draft.max;
  const draftTotal = shopResults(draft).total;

  function toggle(key: ShopFacet, slug: string) {
    const selected = draft[key];
    const next = selected.includes(slug) ? selected.filter((value) => value !== slug) : [...selected, slug];
    setDraft({ ...draft, [key]: next });
  }

  return (
    <>
      <button
        type="button" className="shop-filter-trigger" aria-haspopup="dialog"
        onClick={() => {
          setDraft({ ...currentFilters(), page: 1 });
          dialog.current?.showModal();
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" fill="none" aria-hidden="true">
          <path d="M2 7h4m5 0h11M2 17h11m5 0h4" />
          <circle cx="8.5" cy="7" r="2.5" /><circle cx="15.5" cy="17" r="2.5" />
        </svg>
        Filters{count > 0 && ` (${count})`}
      </button>
      <dialog
        ref={dialog} className="shop-sheet" aria-labelledby="shop-filters-title"
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      >
        <form onSubmit={(event) => {
          event.preventDefault();
          if (invalid) return;
          update(draft);
          dialog.current?.close();
        }}>
          <header>
            <h2 id="shop-filters-title">Filter gifts</h2>
            <button type="button" aria-label="Close filters" onClick={() => dialog.current?.close()}><Cross /></button>
          </header>

          <div className="shop-sheet__body">
            <label className="shop-sheet__format">
              Gift format
              <select value={draft.format} onChange={(event) => setDraft({ ...draft, format: event.target.value })}>
                <option value="">All formats</option>
                {formats.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
              </select>
            </label>
            <fieldset>
              <legend>Price per item or pack</legend>
              <div className="shop-budget">
                {(["min", "max"] as const).map((bound) => (
                  <label key={bound}>
                    {bound === "min" ? "Minimum" : "Maximum"} (₹)
                    <input
                      type="number" inputMode="numeric" min={0} max={999999} step={1}
                      placeholder={bound === "min" ? "0" : "Any"} value={draft[bound] ?? ""}
                      onChange={(event) => setDraft({
                        ...draft, [bound]: event.target.value === "" ? undefined : event.target.valueAsNumber,
                      })}
                      aria-invalid={invalid} aria-describedby={invalid ? "budget-error" : undefined}
                    />
                  </label>
                ))}
              </div>
              {invalid && <p id="budget-error" role="alert">Choose a maximum at least as high as the minimum.</p>}
            </fieldset>
            {facetKeys.map((key) => (
              <fieldset key={key}>
                <legend>{facetNames[key]}</legend>
                <div className="shop-choices">
                  {shopFacets[key].map(({ slug, name }) => (
                    <label key={slug}>
                      <input type="checkbox" checked={draft[key].includes(slug)} onChange={() => toggle(key, slug)} />
                      {name}
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>

          <footer>
            <button type="button" onClick={() => setDraft({ ...initial, q: filters.q, sort: filters.sort })}>
              Reset filters
            </button>
            <button type="submit" className="shop-action" disabled={invalid}>
              <span aria-live="polite">Show {resultCount(draftTotal)}</span>
            </button>
          </footer>
        </form>
      </dialog>
    </>
  );
}

function Cross() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="m4 4 12 12M4 16 16 4" />
    </svg>
  );
}

function Caret() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="m4 7 6 6 6-6" />
    </svg>
  );
}
