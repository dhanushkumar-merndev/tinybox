import type { Metadata } from "next";
import Link from "next/link";
import { WhatsAppLink } from "@/components/commerce/whatsapp-link";
import { PageIntro, StudioPhoto } from "@/components/editorial/page-intro";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Ask ${site.name} about a gift or request a quote on WhatsApp at ${site.contact.phoneDisplay}, by email or on Instagram.`,
};

export default function ContactPage() {
  const { email, phoneDisplay, phoneHref } = site.contact;
  const channels = [
    { label: "Call", value: phoneDisplay, href: `tel:${phoneHref}`, note: "Speak to the studio" },
    { label: "Email", value: email, href: `mailto:${email}`, note: "Detailed or bulk enquiries" },
    { label: "Instagram", value: site.instagram.handle, href: site.instagram.href, note: "Send us a message", external: true },
  ];

  return (
    <div className="container-page paper-page">
      <div className="paper-spread paper-spread--contact">
        <PageIntro eyebrow="Contact" title={<>Tell us about <em>your gift.</em></>}>
          <p>
            WhatsApp is the quickest way to reach us. Tell us the occasion, what you’d like,
            how many you need and the date you have in mind.
          </p>
          <p>We’ll confirm the final price and delivery date with you in the chat.</p>
          <div className="paper-actions">
            <WhatsAppLink>Chat on WhatsApp</WhatsAppLink>
            <Link className="link-underline" href="/terms">Delivery &amp; orders</Link>
          </div>
          <p className="paper-small">You can edit the message before you send it.</p>
        </PageIntro>
        <StudioPhoto
          src="/studio/wrapping.webp"
          alt="A gift wrapped in kraft paper with a curled gold ribbon and scissors."
          caption={<><span>{site.location}</span><span>{site.claims.shipping}</span></>}
        />
      </div>

      <section aria-labelledby="channels" className="paper-notes paper-contacts">
        <h2 id="channels">Other ways <em>to reach us</em></h2>
        <ul>
          {channels.map(({ label, value, href, note, external }) => (
            <li key={label}>
              <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                <span className="eyebrow">{label}</span>
                <span className="paper-address">
                  {value}
                  <span className="paper-small">{note}</span>
                </span>
                <span aria-hidden="true">↗</span>
                {external && <span className="sr-only">(opens in a new tab)</span>}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
