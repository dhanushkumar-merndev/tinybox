import Image from "next/image";
import Link from "next/link";
import { ProductTile } from "@/components/commerce/product-tile";
import { WhatsAppLink } from "@/components/commerce/whatsapp-link";
import { Sparkle } from "@/components/editorial/brand-motif";
import { FaqList } from "@/components/editorial/faq-list";
import { InstagramStrip } from "@/components/editorial/instagram-strip";
import { OrderingSteps } from "@/components/editorial/ordering-steps";
import { Testimonials } from "@/components/editorial/testimonials";
import { Hero, Arrow } from "@/components/hero/hero";
import { Reveal } from "@/components/motion/reveal";
import { getProduct, shopOccasions, formatINR } from "@/lib/catalogue";
import { faqs } from "@/lib/faq";
import { site } from "@/lib/site";
import { instagramPosts, occasionPrints, testimonials } from "@/lib/social";

const categories = [
  ["prints", "Prints & strips", "polaroids"],
  ["books", "Photo magazines", "photo-magazine"],
  ["wall", "Frames & posters", "photo-frames"],
  ["paper", "Cards & calendars", "custom-playing-cards"],
  ["hampers", "Gift hampers", "mini-hamper"],
];
const featured = ["photo-booth-strips", "postcards", "sticker-polaroids", "wall-posters"];
const hamper = getProduct("mini-hamper")!;

export default function HomePage() {
  return (
    <>
      <Hero />
      <section className="container-page categories" id="gift-formats" aria-labelledby="category-heading">
        <div className="studio-heading">
          <h2 id="category-heading">Shop by <em>category</em></h2>
          <Link href="/shop" className="more-link">View all gifts <Arrow /></Link>
        </div>
        <ul className="category-grid">
          {categories.map(([format, name, slug]) => (
            <li key={slug}>
              <Link href={`/shop?format=${format}`}>
                <div className="category-art">
                  <Image src={getProduct(slug)!.image.src} alt="" fill sizes="(max-width: 760px) 45vw, 19vw" />
                </div>
                <h3>{name}</h3>
              </Link>
            </li>
          ))}
        </ul>
        <p className="sample-note">Category images are illustrative mockups.</p>
      </section>
      <section id="occasions" aria-labelledby="occasion-heading" className="moments">
        <div className="container-page moments-inside">
          <Reveal className="moments-art">
            {occasionPrints.map((print, i) => (
              <figure key={print.caption} className={`occasion-print occasion-print--${i + 1}`}>
                <div className="occasion-photo">
                  <Image src={print.src} alt={print.alt} fill sizes="(max-width: 760px) 42vw, 20vw" />
                </div>
                <figcaption>{print.caption}</figcaption>
              </figure>
            ))}
          </Reveal>
          <div>
            <p className="tiny-label"><Sparkle /> Shop by occasion</p>
            <h2 id="occasion-heading">What are you <em>celebrating?</em></h2>
            <ul>
              {shopOccasions.map(occasion =>
                <li key={occasion.slug}>
                  <Link href={`/shop?occasion=${occasion.slug}`}>{occasion.name} <Arrow /></Link>
                </li>)}
            </ul>
          </div>
        </div>
      </section>
      <section className="container-page section" aria-labelledby="picks-heading">
        <div className="studio-heading">
          <h2 id="picks-heading">Gifts under <em>₹100</em></h2>
          <Link href="/shop?max=99" className="more-link">View all <Arrow /></Link>
        </div>
        <div className="featured-grid">
          {featured.map((slug, i) => {
            const product = getProduct(slug)!;
            return <Reveal key={slug} delay={i * 60}><ProductTile product={product} variants={product.variants.filter(v => v.rupees < 100)} /></Reveal>;
          })}
        </div>
      </section>
      <section className="on-dark hamper-feature" aria-labelledby="hamper-heading">
        <div className="container-page hamper-inside">
          <div>
            <p className="tiny-label"><Sparkle /> The mini hamper</p>
            <h2 id="hamper-heading">A whole story <br /><em>in one box.</em></h2>
            <p>A pocket magazine, ten instant prints, two postcards and a pair of photo booth strips. All from your favourite moments together.</p>
            <Link className="studio-cta" href="/shop/mini-hamper">Shop the hamper · {formatINR(hamper.variants[0].rupees)} <Arrow /></Link>
          </div>
          <Reveal className="hamper-image">
            <Image src={hamper.image.src} alt={hamper.image.alt} fill sizes="(max-width: 760px) 100vw, 50vw" />
            <span>Mockup</span>
          </Reveal>
        </div>
      </section>
      <section className="insta-section" aria-labelledby="insta-heading">
        <div className="container-page">
          <div className="studio-heading">
            <div>
              <p className="tiny-label"><Sparkle /> {site.instagram.handle}</p>
              <h2 id="insta-heading" className="mt-3">Real gifts, <em>real people</em></h2>
            </div>
            <a href={site.instagram.href} target="_blank" rel="noopener noreferrer" className="more-link">
              Follow on Instagram <span aria-hidden="true">↗</span><span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>
        <InstagramStrip posts={instagramPosts} />
      </section>
      <section id="how-to-order" aria-labelledby="order-heading" className="container-page section">
        <div className="studio-heading"><h2 id="order-heading">How it <em>works</em></h2></div>
        <OrderingSteps />
      </section>
      <section id="faq" className="section faq-panel">
        <div className="container-page grid gap-10 md:grid-cols-2">
          <div>
            <p className="tiny-label"><Sparkle /> Good to know</p>
            <h2 className="mt-5 text-primary">Questions about <br /><em>your gift?</em></h2>
            <WhatsAppLink className="mt-8">Ask on WhatsApp</WhatsAppLink>
          </div>
          <FaqList items={faqs} />
        </div>
      </section>
      <section className="container-page section" aria-labelledby="kind-heading">
        <div className="studio-heading">
          <h2 id="kind-heading">From the people <em>who opened them.</em></h2>
          <Link href="/reviews" className="more-link">All reviews <Arrow /></Link>
        </div>
        <Testimonials items={testimonials.slice(0, 3)} />
      </section>
    </>
  );
}
