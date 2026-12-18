import type { Metadata } from "next";
import { WhatsAppLink } from "@/components/commerce/whatsapp-link";
import { PageIntro, StudioPhoto } from "@/components/editorial/page-intro";
import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Our story",
  description: `${site.name} is a personalized photo gift studio in ${site.location}, established in ${site.established}.`,
};

const values = [
  {
    title: "Your photographs",
    body: "A favourite holiday, a blurry birthday photo, a Tuesday with your best friend. Each piece starts with a memory you choose.",
  },
  {
    title: "The right format",
    body: "Give one photograph a frame, put a whole year on a calendar or tell a longer story in the pages of a photo magazine.",
  },
  {
    title: "The little details",
    body: "We plan each gift with you and check the photos, text and details together before we begin.",
  },
];

export default function AboutPage() {
  return (
    <div className="container-page paper-page">
      <div className="paper-spread">
        <PageIntro eyebrow="Our story" title={<>A photograph <em>you can hold.</em></>}>
          <p>
            In {site.established}, we started {site.name} in {site.location}. We wanted to take the
            photos we kept scrolling back to and put them where we could see them every day.
          </p>
          <p>
            Today we turn your photographs into instant prints, posters, cards and other keepsakes,
            one conversation at a time.
          </p>
          <p className="paper-signature">With love, {site.monogram}</p>
        </PageIntro>
        <StudioPhoto
          src="/studio/prints.webp"
          alt="Three instant prints of a wooded landscape, a field of flowers and a tennis court."
          caption={<><span>{site.claims.orders}</span><span>{site.claims.shipping}</span></>}
        />
      </div>

      <section className="paper-notes" aria-labelledby="values">
        <div>
          <h2 id="values">Inside <em>the studio</em></h2>
          <div className="paper-actions">
            <ButtonLink href="/shop">Shop gifts</ButtonLink>
            <WhatsAppLink variant="secondary">Say hello</WhatsAppLink>
          </div>
        </div>
        <ol>
          {values.map(({ title, body }, i) => (
            <Reveal as="li" key={title} delay={i * 70}>
              <span aria-hidden="true">0{i + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </section>
    </div>
  );
}
