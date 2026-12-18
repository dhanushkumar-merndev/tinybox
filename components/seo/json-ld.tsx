import { site } from "@/lib/site";

/** Serialises JSON-LD safely (prevents `</script>` breakout). */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/**
 * Truthful Organization + WebSite data from owner-confirmed facts only.
 * No ratings, offers or prices (AGENTS.md §8).
 */
export function SiteJsonLd() {
  const url = site.hasPublicDomain ? site.url : undefined;
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            name: site.name,
            slogan: site.tagline,
            foundingDate: String(site.established),
            email: site.contact.email,
            telephone: site.contact.phoneHref,
            address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressCountry: "IN" },
            areaServed: "IN",
            sameAs: [site.instagram.href],
            ...(url ? { url } : {}),
          },
          {
            "@type": "WebSite",
            name: site.name,
            ...(url ? { url } : {}),
          },
        ],
      }}
    />
  );
}
