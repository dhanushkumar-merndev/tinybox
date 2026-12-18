import type { Metadata } from "next";
import { WhatsAppLink } from "@/components/commerce/whatsapp-link";
import { PolicyPage } from "@/components/editorial/page-intro";
import { policy, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Delivery & orders",
  description: "Delivery times, shipping charges and how to confirm your order with the studio.",
};

function PolicyTable({ caption, rows }: { caption: string; rows: [string, string][] }) {
  return (
    <table>
      <caption className="sr-only">{caption}</caption>
      <tbody>
        {rows.map(([label, detail]) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            <td>{detail}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const sections = [
  {
    id: "ordering",
    heading: "Placing an order",
    body: (
      <>
        <p>
          Choose your gifts and send us your request on WhatsApp ({site.contact.phoneDisplay}).
          You can also message us on{" "}
          <a href={site.instagram.href} target="_blank" rel="noopener noreferrer">
            Instagram {site.instagram.handle}<span className="sr-only"> (opens in a new tab)</span>
          </a>.
        </p>
        <p>
          {policy.pricing} We confirm your order once we’ve agreed on the details with you.
          The website doesn’t take payment.
        </p>
        <WhatsAppLink className="mt-6">Ask for a quote</WhatsAppLink>
      </>
    ),
  },
  {
    id: "delivery",
    heading: "Delivery time",
    body: (
      <>
        <PolicyTable caption="Delivery time by region" rows={policy.turnaround.map(({ region, time }) => [region, time])} />
        <p>{policy.turnaroundNote}</p>
      </>
    ),
  },
  {
    id: "shipping",
    heading: "Shipping charges",
    body: (
      <PolicyTable caption="Shipping and free delivery" rows={policy.shipping.map(({ label, detail }) => [label, detail])} />
    ),
  },
  {
    id: "cancellations",
    heading: "Returns & cancellations",
    body: (
      <p>
        {policy.cancellation} Please check your photos, text and delivery details carefully
        before confirming a personalized gift.
      </p>
    ),
  },
];

export default function TermsPage() {
  return <PolicyPage title={<>Delivery <em>&amp; orders</em></>} sections={sections} />;
}
