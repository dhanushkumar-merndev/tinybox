import Image from "next/image";
import type { InstagramPost } from "@/lib/social";

export function InstagramStrip({ posts }: { posts: readonly InstagramPost[] }) {
  return (
    <ul className="insta-strip">
      {posts.map((post) => (
        <li key={post.src}>
          <a href={post.href} target="_blank" rel="noopener noreferrer">
            <div className="insta-photo">
              <Image src={post.src} alt={post.alt} fill sizes="(max-width: 760px) 62vw, (max-width: 1100px) 31vw, 16vw" />
            </div>
            <span className="insta-label">
              {post.label}
              <span aria-hidden="true">↗</span>
              <span className="sr-only">(opens Instagram in a new tab)</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
