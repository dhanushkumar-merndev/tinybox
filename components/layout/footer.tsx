import Link from "next/link";
import { WhatsAppLink } from "@/components/commerce/whatsapp-link";
import { formats } from "@/lib/catalogue";
import { policyNav, site } from "@/lib/site";
import { Wordmark } from "./wordmark";

export function Footer() {
  const { email, phoneDisplay, phoneHref } = site.contact;
  return (
    <footer className="on-dark studio-footer mt-auto">
      <div className="container-page">
        <div className="footer-links">
          <div>
            <Wordmark />
            <p className="mt-4 max-w-xs font-display text-2xl italic text-blush">{site.tagline}</p>
            <WhatsAppLink variant="light" className="mt-6">Chat on WhatsApp</WhatsAppLink>
          </div>
          <nav aria-label="Shop">
            <h2>Shop</h2>
            {formats.map(item => <Link key={item.slug} href={`/shop?format=${item.slug}`}>{item.name}</Link>)}
          </nav>
          <nav aria-label="Explore">
            <h2>Explore</h2>
            <Link href="/about">Our story</Link>
            <Link href="/reviews">Reviews</Link>
            <Link href="/#how-to-order">How to order</Link>
            <Link href="/#faq">FAQs</Link>
            <Link href="/contact">Contact</Link>
          </nav>
          <div>
            <h2>Get in touch</h2>
            <a href={`tel:${phoneHref}`}>{phoneDisplay}</a>
            <a href={`mailto:${email}`}>{email}</a>
            <a href={site.instagram.href} target="_blank" rel="noopener noreferrer">Instagram {site.instagram.handle} ↗</a>
            <p className="mt-3 text-blush">{site.location}</p>
          </div>
        </div>
        <div className="footer-tail">
          <p>© {site.name} · Est. {site.established}</p>
          {policyNav.map(item => <Link key={item.href} href={item.href}>{item.label}</Link>)}
        </div>
      </div>
    </footer>
  );
}
