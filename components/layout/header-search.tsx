"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { searchProducts } from "@/lib/catalogue";

export function HeaderSearch() {
  const pathname = usePathname();
  const [openOnPath, setOpenOnPath] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const open = openOnPath === pathname;
  const searching = query.trim().length > 0;
  const results = searching ? searchProducts(query) : [];

  useEffect(() => {
    if (!open) return;
    input.current?.focus();

    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpenOnPath(null);
    }

    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [open]);

  return (
    <div
      ref={root}
      className="shrink-0 lg:relative"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpenOnPath(null);
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.stopPropagation();
          setOpenOnPath(null);
          trigger.current?.focus();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-label="Search photo gifts"
        aria-expanded={open}
        aria-controls={id}
        className="grid size-10 sm:size-11 cursor-pointer place-items-center rounded-[var(--radius-control)] border border-transparent text-primary transition-colors hover:border-border hover:bg-blush-surface aria-expanded:border-border aria-expanded:bg-blush-surface"
        onClick={() => {
          if (!open) setQuery("");
          setOpenOnPath(open ? null : pathname);
        }}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <circle cx="10.5" cy="10.5" r="5.75" />
          <path d="m15 15 5 5" />
        </svg>
      </button>

      <div
        id={id}
        role="search"
        aria-label="Photo gift catalogue"
        hidden={!open}
        className="absolute inset-x-[var(--gutter)] top-full z-50 max-h-[calc(100dvh-var(--header-h)-1rem)] overflow-auto rounded-[var(--radius-control)] border border-border bg-surface p-4 shadow-lg lg:right-0 lg:left-auto lg:mt-2 lg:w-96"
      >
        <label htmlFor={`${id}-input`} className="block text-sm font-semibold text-primary">Search photo gifts</label>
        <input
          id={`${id}-input`}
          ref={input}
          type="search"
          value={query}
          maxLength={80}
          placeholder="Try photo magazine or frame"
          onChange={(event) => setQuery(event.target.value)}
          className="mt-2 min-h-11 w-full rounded-[var(--radius-control)] border border-input-border bg-background px-3 text-base placeholder:text-muted-foreground"
        />
        <p role="status" className={searching && !results.length ? "mt-3 text-sm text-muted-foreground" : "sr-only"}>
          {searching && (results.length ? `${results.length} ${results.length === 1 ? "gift" : "gifts"} found` : "No gifts match that search.")}
        </p>
        {results.length > 0 && (
          <ul className="mt-3 divide-y divide-border">
            {results.map((product) => (
              <li key={product.slug}>
                <Link href={`/shop/${product.slug}`} onClick={() => setOpenOnPath(null)} className="flex min-h-11 items-center justify-between gap-3 px-2 py-2 text-sm font-semibold text-primary hover:bg-blush-surface focus-visible:bg-blush-surface">
                  {product.name}<span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
