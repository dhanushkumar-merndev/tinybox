"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { WhatsAppLink } from "@/components/commerce/whatsapp-link";
import { primaryNav, site } from "@/lib/site";
import { Wordmark } from "./wordmark";

export function MobileNav() {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const close = () => dialog.current?.close();
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const dismiss = () => dialog.current?.close();
    desktop.addEventListener("change", dismiss);
    window.addEventListener("popstate", dismiss);
    return () => {
      desktop.removeEventListener("change", dismiss);
      window.removeEventListener("popstate", dismiss);
    };
  }, []);
  return (
    <div className="lg:hidden">
      <button type="button" aria-label="Open menu" aria-haspopup="dialog" className="menu-trigger"
        onClick={() => dialog.current?.showModal()}>
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M2 6h20M2 12h16M2 18h20" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      <dialog ref={dialog} className="mobile-menu on-dark" aria-label="Menu"
        onClick={event => { if (event.target === dialog.current) close(); }}>
        <div className="menu-inner">
          <div className="flex items-center justify-between">
            <div onClick={close}><Wordmark /></div>
            <button type="button" className="size-11 text-3xl" onClick={close} aria-label="Close menu">×</button>
          </div>
          <nav aria-label="Main" className="my-8">
            {primaryNav.map(item => (
              <Link key={item.href} href={item.href} onClick={close}
                aria-current={pathname === item.href ? "page" : undefined}
                className="block border-b border-maroon-soft py-3 font-display text-3xl aria-[current=page]:text-gold">
                {item.label}
              </Link>
            ))}
          </nav>
          <WhatsAppLink variant="light" className="mt-auto" onClick={close} />
          <p className="mt-6 text-center text-sm text-blush">{site.contact.phoneDisplay}</p>
        </div>
      </dialog>
    </div>
  );
}
