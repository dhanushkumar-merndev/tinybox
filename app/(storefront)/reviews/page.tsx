import type { Metadata } from "next";
import { PageIntro } from "@/components/editorial/page-intro";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { Testimonials } from "@/components/editorial/testimonials";
import { site } from "@/lib/site";
import { testimonials } from "@/lib/social";

export const metadata: Metadata = {
  title: "Reviews",
  description: `What customers said after opening their ${site.name} gifts, from the Customer reviews highlight on Instagram.`,
};

function Letter() {
  return (
    <div aria-hidden="true" className="paper-letter">
      <svg viewBox="0 0 400 310" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
        <g transform="rotate(-8 200 160)">
          <path d="M76 122 193 38Q200 33 207 38L324 122V272H76Z" />
          <path d="m86 129 114-80 114 80" strokeDasharray="3 5" />
          {/* Clip to the pocket so the rising letter never shows below the envelope. */}
          <clipPath id="letter-pocket"><path d="M76-60H324V272H76Z" /></clipPath>
          <g clipPath="url(#letter-pocket)">
          <g className="letter-rise">
          <g transform="rotate(14 202 142)" fill="var(--primary)">
            <path d="M119 70H297V215H119Z" />
            <path d="M145 96H223M145 108H190M145 136H269M145 148H252M145 160H270" />
            <rect x="248" y="84" width="30" height="34" strokeDasharray="2 2" />
            <path className="letter-twinkle letter-twinkle--stamp" d="M263 90Q263 101 253 101Q263 101 263 112Q263 101 273 101Q263 101 263 90Z" fill="currentColor" />
          </g>
          </g>
          </g>
          <path d="M76 122 200 209 324 122V272H76Z" fill="var(--primary)" />
          <path d="M76 272 192 187Q200 181 208 187L324 272Z" fill="var(--primary)" />
          <g className="letter-seal">
            <circle cx="200" cy="196" r="17" fill="var(--primary)" />
            <circle cx="200" cy="196" r="13" />
            <path d="M193 194Q193 189 200 192Q207 189 207 194Q207 198 200 203Q193 198 193 194Z" fill="currentColor" />
          </g>
        </g>
        <path className="letter-twinkle" d="M75 37Q75 58 58 58Q75 58 75 79Q75 58 92 58Q75 58 75 37Z" fill="currentColor" />
        <path className="letter-twinkle letter-twinkle--late" d="M339 23Q339 37 327 37Q339 37 339 51Q339 37 351 37Q339 37 339 23Z" fill="currentColor" />
        <path className="letter-twinkle letter-twinkle--soft" d="M310 71H324M317 64V78" />
        <path className="letter-twinkle letter-twinkle--soft letter-twinkle--late" d="M48 100H58M53 95V105" />
      </svg>
    </div>
  );
}

export default function ReviewsPage() {
  return (
    <div className="container-page paper-page">
      <div className="paper-spread paper-spread--reviews">
        <PageIntro eyebrow="Customer reviews" title={<>Kind <em>words</em></>}>
          <p>
            These are messages customers sent us after their gifts arrived. You can see the
            originals, with their photos, in the “Customer reviews” highlight on {site.instagram.handle}.
          </p>
          <div className="paper-actions">
            <a href={site.instagram.href} target="_blank" rel="noopener noreferrer" className={buttonClasses()}>
              View Instagram <span aria-hidden="true">↗</span>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
            <ButtonLink href="/shop" variant="secondary">Explore gifts</ButtonLink>
          </div>
        </PageIntro>
        <Letter />
      </div>
      <section className="section" aria-labelledby="words-heading">
        <div className="studio-heading">
          <h2 id="words-heading">In their <em>own words</em></h2>
        </div>
        <Testimonials items={testimonials} />
        <p className="sample-note">Quoted as written, without emoji. Names are left out for privacy.</p>
      </section>
    </div>
  );
}
