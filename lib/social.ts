import { site } from "@/lib/site";

/**
 * Real Tinybox work and customer words, taken from @tinybox.x on 19 December 2026.
 * Photos are the owner's own product shots (References/pRODUCTS), the same ones
 * posted on Instagram; the owner asked for them to be used on the site.
 * Quotes are copied as customers wrote them in the "Customer reviews" highlight,
 * with emoji left out and names withheld. Never edit the wording or add new ones
 * that did not come from a customer.
 */

export type InstagramPost = {
  src: string;
  width: number;
  height: number;
  alt: string;
  label: string;
  href: string;
};

const profile = site.instagram.href;

export const instagramPosts: readonly InstagramPost[] = [
  {
    src: "/instagram/ig-magazine.webp", width: 760, height: 1013, label: "Photo magazine",
    alt: "An open Tinybox photo magazine full of friends' photos beside a cake and a bouquet",
    href: "https://www.instagram.com/p/Dg1xXtAEbir/",
  },
  {
    src: "/instagram/ig-posters.webp", width: 760, height: 1013, label: "Wall posters",
    alt: "Printed car posters of a Porsche, Mustang, Dodge and BMW spread on a lace cloth",
    href: "https://www.instagram.com/p/DS2wKmjjK7S/",
  },
  {
    src: "/instagram/ig-postcards.webp", width: 760, height: 1013, label: "Postcards",
    alt: "A hand holding three movie-style postcards made from a couple's photos",
    href: "https://www.instagram.com/p/DUFYwhwEQOb/",
  },
  {
    src: "/instagram/ig-strips.webp", width: 760, height: 1013, label: "Photo booth strips",
    alt: "Two photo booth strips held next to a Tinybox thank-you card",
    href: profile,
  },
  {
    src: "/instagram/ig-prints.webp", width: 760, height: 1351, label: "Instant prints",
    alt: "A spread of instant-style prints and mini photo strips on marble",
    href: profile,
  },
  {
    src: "/instagram/ig-frame.webp", width: 760, height: 1010, label: "Mini frame",
    alt: "A small black frame holding a close-up print of two pairs of eyes",
    href: profile,
  },
];

export const occasionPrints = [
  { src: "/instagram/occasion-birthday.webp", width: 760, height: 1013, caption: "Birthday", alt: "A Happy Birthday photo magazine cover made for two sisters" },
  { src: "/instagram/occasion-anniversary.webp", width: 760, height: 1013, caption: "Anniversary", alt: "A Happy Anniversary photo magazine cover with a couple in wedding clothes" },
  { src: "/instagram/occasion-wedding.webp", width: 577, height: 721, caption: "Wedding", alt: "A framed three-photo wedding collage with a handwritten line beneath" },
] as const;

export type Testimonial = { quote: string; product: string; channel: string };

export const testimonials: readonly Testimonial[] = [
  {
    quote: "I never expected the overall outcome this good and I was bit nervous whether the order will reach on time or not but u did a great job.",
    product: "Photo prints", channel: "Instagram message",
  },
  {
    quote: "I just really really loved the quality of both posters and polaroids. Even my husband loves the way u sended complementary photos extra.",
    product: "Posters and instant prints", channel: "WhatsApp",
  },
  {
    quote: "Love how these turned out — thank you for making my memories last.",
    product: "Instant prints", channel: "Instagram story",
  },
  {
    quote: "They are too good, i liked it alot.",
    product: "Instant prints", channel: "Instagram message",
  },
  {
    quote: "Thanks for this beautiful frames.",
    product: "Photo frames", channel: "Instagram story",
  },
  {
    quote: "Thank you @tinybox.x, loved it.",
    product: "Instant prints", channel: "Instagram story",
  },
];
