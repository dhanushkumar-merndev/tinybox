import Link from "next/link";
import { BagButton } from "@/components/commerce/bag";
import { WhatsAppLink } from "@/components/commerce/whatsapp-link";
import { Sparkle } from "@/components/editorial/brand-motif";
import { HeaderSearch } from "./header-search";
import { MobileNav } from "./mobile-nav";
import { NavLinks } from "./nav-links";
import { Wordmark } from "./wordmark";

export function Header() {
  return (
    <>
      <Link href="/terms" className="delivery-strip on-dark">
        <Sparkle size={11} /> Free delivery across India on orders above ₹499 <Sparkle size={11} />
      </Link>
      <header className="studio-header">
        <div className="container-page studio-bar">
          <MobileNav />
          <Wordmark />
          <nav aria-label="Main" className="hidden lg:block"><NavLinks /></nav>
          <div className="studio-actions">
            <HeaderSearch />
            <BagButton />
            <WhatsAppLink className="studio-chat">WhatsApp</WhatsAppLink>
          </div>
        </div>
      </header>
    </>
  );
}
