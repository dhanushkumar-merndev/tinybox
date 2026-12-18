/** Native <details> accordion — keyboard and screen-reader accessible without JS. */
export function FaqList({ items }: { items: readonly { q: string; a: string | readonly string[] }[] }) {
  return (
    <div className="divide-y divide-border border-y border-border">
      {items.map((item) => (
        <details key={item.q} className="group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 text-base font-semibold marker:hidden hover:text-primary [&::-webkit-details-marker]:hidden">
            {item.q}
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              className="shrink-0 text-primary transition-transform duration-[var(--duration-fast)] group-open:rotate-45"
            >
              <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </summary>
          {typeof item.a === "string" ? (
            <p className="prose-measure pb-6 text-muted-foreground">{item.a}</p>
          ) : (
            <ul className="prose-measure list-disc space-y-1 pb-6 pl-5 text-muted-foreground">
              {item.a.map((line) => <li key={line}>{line}</li>)}
            </ul>
          )}
        </details>
      ))}
    </div>
  );
}
