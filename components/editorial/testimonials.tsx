import type { Testimonial } from "@/lib/social";

/** Real customer words; see lib/social.ts for where each one came from. */
export function Testimonials({ items }: { items: readonly Testimonial[] }) {
  return (
    <ul className="kind-words">
      {items.map((item) => (
        <li key={item.quote}>
          <figure>
            <span className="kind-mark" aria-hidden="true">“</span>
            <blockquote><p>{item.quote}</p></blockquote>
            <figcaption>
              <span>{item.product}</span>
              <span>Sent by a customer · {item.channel}</span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
