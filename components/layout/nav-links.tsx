"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { primaryNav } from "@/lib/site";

export function NavLinks() {
  const pathname = usePathname();
  const activeHref = primaryNav.find((item) => pathname === item.href)?.href
    ?? (pathname.startsWith("/shop/") ? "/shop" : undefined);
  return (
    <ul className="flex items-center gap-4 text-[13px] font-medium xl:gap-8 xl:text-sm">
      {primaryNav.map((item) => {
        const active = activeHref === item.href;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className="relative inline-flex min-h-11 items-center whitespace-nowrap transition-colors hover:text-primary aria-[current=page]:text-primary after:absolute after:inset-x-0 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-[var(--duration-fast)] hover:after:scale-x-100 aria-[current=page]:after:scale-x-100"
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
