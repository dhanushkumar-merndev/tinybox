import type { Metadata } from "next";
import { PolicyPage } from "@/components/editorial/page-intro";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: `How ${site.name} uses your gift bag selections, messages and photos.`,
};

const sections = [
  {
    id: "collect",
    heading: "Your gift bag",
    body: (
      <>
        <p>
          You can browse without an account. To remember your gift bag, this tab uses your
          browser’s session storage. It saves catalogue codes for the products, options and
          add-ons you choose, along with quantities and any occasion you select.
        </p>
        <p>
          The tab also remembers whether you’ve seen the opening animation. These settings
          survive a refresh and normally clear when you close the tab. You can remove items
          from your bag at any time.
        </p>
      </>
    ),
  },
  {
    id: "whatsapp",
    heading: "Opening WhatsApp",
    body: (
      <p>
        When you follow a WhatsApp link, WhatsApp can receive the draft text in the link,
        including your gift selections and estimated prices. For a long list, we may ask you
        to copy the summary into the chat. You can edit it first. We receive your message
        only when you send it.
      </p>
    ),
  },
  {
    id: "orders",
    heading: "Photos and order details",
    body: (
      <p>
        The website doesn’t ask you to upload photos or enter payment details. We use the
        names, photos and delivery details you share on WhatsApp, Instagram or email only
        to make and deliver your order and to contact you about it. We do not sell your information.
      </p>
    ),
  },
  {
    id: "contact-privacy",
    heading: "Questions and requests",
    body: (
      <p>
        To ask about your information or request its deletion, email{" "}
        <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return <PolicyPage title="Privacy" sections={sections} />;
}
