/**
 * Tinybox's supplied 2027 price sheets. Keep these public product slugs and
 * option IDs stable. Prices are INR per selected item or pack, before delivery.
 */
export type ProductVariant = {
  id: string;
  label: string;
  rupees: number;
  from?: boolean;
  size?: string;
  pack?: number;
  addOn?: boolean;
  variantIds?: readonly string[];
};

export type ProductImage = { src: string; alt: string; mockup: boolean };

export const formats = [
  { slug: "books", name: "Photo magazines", arts: ["magazine"] },
  { slug: "prints", name: "Prints & strips", arts: ["polaroid", "sticker", "strip"] },
  { slug: "wall", name: "Frames & posters", arts: ["frame", "poster"] },
  { slug: "paper", name: "Cards & calendars", arts: ["postcard", "card", "calendar"] },
  { slug: "hampers", name: "Gift hampers", arts: ["hamper"] },
] as const;

export const shopOccasions = [
  { slug: "birthday", name: "Birthday" },
  { slug: "anniversary", name: "Anniversary" },
  { slug: "wedding", name: "Wedding" },
  { slug: "friendship", name: "Friendship" },
  { slug: "festival", name: "Festival" },
  { slug: "just-because", name: "Just because" },
] as const;

export type ProductArt = (typeof formats)[number]["arts"][number];
type Occasion = (typeof shopOccasions)[number]["slug"];

export type Product = {
  slug: string;
  name: string;
  short: string;
  description: string;
  keywords: readonly string[];
  art: ProductArt;
  format: string;
  image: ProductImage;
  gallery: readonly ProductImage[];
  occasions: readonly Occasion[];
  variants: readonly ProductVariant[];
  addOns: readonly ProductVariant[];
  pricingNote?: string;
  acceptsSheetCount?: boolean;
  prices: readonly ProductVariant[];
  sizes: readonly string[];
};

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(rupees: number) {
  return inr.format(rupees);
}

export function formatProductPrice(price: Pick<ProductVariant, "from" | "rupees">) {
  return `${price.from ? "From " : ""}${formatINR(price.rupees)}`;
}

export function productPriceSummary(prices?: readonly ProductVariant[]) {
  const options = prices?.filter((price) => !price.addOn);
  if (!options?.length) return undefined;
  const rupees = Math.min(...options.map((option) => option.rupees));
  const from = options.some((option) => option.from || option.rupees !== rupees);
  return formatProductPrice({ rupees, from });
}

type ProductSpec = Omit<Product, "image" | "gallery" | "format" | "prices" | "sizes" | "addOns"> & {
  alt: string;
  mockup?: boolean;
  examples?: readonly ProductImage[];
  addOns?: readonly ProductVariant[];
};

function defineProduct({ alt, mockup = true, examples = [], addOns = [], ...item }: ProductSpec): Product {
  const image = { src: `/products/${item.slug}.webp`, alt, mockup };
  const format = formats.find((group) => group.arts.some((art) => art === item.art))!;
  return {
    ...item,
    format: format.slug,
    image,
    gallery: [image, ...examples],
    addOns,
    prices: [...item.variants, ...addOns],
    sizes: [...new Set(item.variants.flatMap((option) => option.size ? [option.size] : []))],
  };
}

export const products: Product[] = [
  defineProduct({
    slug: "photo-magazine",
    name: "Photo magazine",
    short: "A pocket edition, A5 or A4.",
    description: "Give a favourite story a cover of its own. Choose a pocket edition, an A5 magazine or twelve A4 pages for your photographs and words.",
    keywords: ["magazine", "book", "album", "pages"],
    art: "magazine",
    alt: "Photo magazine titled Muse with a full-page portrait by the sea",
    occasions: ["birthday", "anniversary", "wedding", "friendship"],
    acceptsSheetCount: true,
    variants: [
      { id: "a5", label: "A5 magazine, 8 pages", rupees: 249, size: "A5" },
      { id: "a4", label: "A4 magazine, 12 pages", rupees: 579, size: "A4" },
      { id: "mini", label: "Mini pocket magazine, 8 pages", rupees: 119, size: "Mini" },
    ],
    pricingNote: "All themes can be customised. Ask us about extra pages on WhatsApp.",
  }),
  defineProduct({
    slug: "polaroids",
    examples: [{ src: "/studio/prints.webp", alt: "Illustrative arrangement of three white-bordered landscape prints", mockup: true }],
    name: "Instant prints",
    short: "White borders in three sizes.",
    description: "Turn your camera roll into a stack of white-bordered prints. Tuck a mini into a letter, fill a journal or put your favourites on the wall.",
    keywords: ["polaroid", "polaroids", "photos", "instant", "white border"],
    art: "polaroid",
    alt: "Five white-bordered prints of friends on a beach at sunset",
    occasions: ["birthday", "anniversary", "wedding", "friendship", "just-because"],
    variants: [
      { id: "mini", label: "Mini print", rupees: 5, size: "Mini" },
      { id: "standard", label: "Standard print", rupees: 10, size: "Standard" },
      { id: "large", label: "Large print", rupees: 13, size: "Large" },
    ],
  }),
  defineProduct({
    slug: "mini-hamper",
    name: "Mini hamper",
    short: "Four kinds of keepsakes in one gift.",
    description: "Pack a collection of shared moments into one gift. Each hamper includes a mini pocket magazine, 10 standard instant prints, 2 custom postcards and 2 photo booth strips in the four-image layout.",
    keywords: ["gift box", "bundle", "combo", "set", "polaroids", "magazine", "postcards", "strips"],
    art: "hamper",
    alt: "A pocket magazine, ribbon-tied prints, postcards and photo booth strips in a kraft gift box",
    occasions: ["birthday", "anniversary", "friendship", "festival", "just-because"],
    variants: [{ id: "hamper", label: "Custom mini hamper", rupees: 299 }],
  }),
  defineProduct({
    slug: "photo-frames",
    name: "Photo frames",
    short: "Single, customised or pop-out.",
    description: "Make room for a favourite photograph on a shelf or wall. Choose a single photo in A4 or 5×5, a customised A4 layout or a 5×5 pop-out design.",
    keywords: ["frame", "framed", "desk", "wall"],
    art: "frame",
    alt: "A black-and-white wedding portrait in a dark wooden frame",
    occasions: ["birthday", "anniversary", "wedding", "festival"],
    variants: [
      { id: "a4-single", label: "A4 single photo", rupees: 279, size: "A4" },
      { id: "a4-custom", label: "A4 customised frame", rupees: 339, size: "A4" },
      { id: "5x5-single", label: "5×5 single photo", rupees: 199, size: "5×5" },
      { id: "5x5-pop-out", label: "5×5 pop-out frame", rupees: 249, size: "5×5" },
    ],
  }),
  defineProduct({
    slug: "photo-booth-strips",
    examples: [{ src: "/products/photo-booth-strips-trio.webp", alt: "Two three-image strips showing friends laughing in a photo booth", mockup: true }],
    name: "Photo booth strips",
    short: "Three or four pictures in a strip.",
    description: "Put a group of candid shots in a photo booth sequence. Pick a pair of three- or four-image strips, or ask for a custom layout.",
    keywords: ["photobooth", "booth", "strip", "friends", "film"],
    art: "strip",
    alt: "Two four-image strips of a couple, one in colour and one in black and white",
    occasions: ["birthday", "anniversary", "wedding", "friendship", "just-because"],
    variants: [
      { id: "four-images", label: "Pack of 2, 4 images", rupees: 89, pack: 2 },
      { id: "three-images", label: "Pack of 2, 3 images", rupees: 79, pack: 2 },
      { id: "custom", label: "Custom strips", rupees: 89 },
    ],
    pricingNote: "All themes can be customised. Ask us about combos on WhatsApp.",
  }),
  defineProduct({
    slug: "wall-posters",
    examples: [{ src: "/products/wall-posters-single.webp", alt: "Single customised poster with a red car and flowering vines", mockup: true }],
    name: "Wall posters",
    short: "A3 and A4 prints or poster sets.",
    description: "Choose a single photograph to fill a blank space, or arrange a gallery wall with a set of 12 A4 or 5 A3 posters.",
    keywords: ["poster", "wall", "print", "collage", "decor"],
    art: "poster",
    alt: "Four travel posters featuring oranges, a seaside village, a red car and beach umbrellas",
    occasions: ["birthday", "friendship", "just-because"],
    variants: [
      { id: "a4", label: "Custom A4 poster", rupees: 39, size: "A4" },
      { id: "a3", label: "Custom A3 poster", rupees: 79, size: "A3" },
      { id: "a4-combo", label: "A4 combo, 12 posters", rupees: 399, size: "A4", pack: 12 },
      { id: "a3-combo", label: "A3 combo, 5 posters", rupees: 359, size: "A3", pack: 5 },
    ],
  }),
  defineProduct({
    slug: "postcards",
    name: "Postcards",
    short: "Seasonal greetings and photo notes.",
    description: "Say thank you, share a holiday greeting or send a favourite memory as a photo postcard. Personalise the message for the person opening it.",
    keywords: ["postcard", "post cards", "card", "message", "note", "greeting"],
    art: "postcard",
    alt: "Both sides of a postcard with a coastal photo and the message “wish you were here”",
    occasions: ["festival", "friendship", "wedding", "just-because"],
    variants: [
      { id: "new-year", label: "New Year postcard", rupees: 15 },
      { id: "christmas", label: "Christmas postcard", rupees: 15 },
      { id: "thank-you", label: "Thank-you postcard", rupees: 15 },
      { id: "photo", label: "Photo postcard", rupees: 20 },
    ],
  }),
  defineProduct({
    slug: "custom-playing-cards",
    name: "Custom playing cards",
    short: "A set of 25 personalised cards.",
    description: "Make a set of 25 cards for a birthday, a friendship or a love story. Choose one of the themes below or tell us about your own idea.",
    keywords: ["deck", "playing", "cards", "pack"],
    art: "card",
    alt: "Cream playing cards with black-and-white portraits fanned out on burgundy fabric",
    occasions: ["birthday", "anniversary", "friendship", "just-because"],
    variants: [
      { id: "birthday", label: "Birthday, 25 cards", rupees: 249, pack: 25 },
      { id: "love", label: "Love, 25 cards", rupees: 249, pack: 25 },
      { id: "friends", label: "Friends, 25 cards", rupees: 249, pack: 25 },
      { id: "custom", label: "Custom theme, 25 cards", rupees: 249, pack: 25 },
    ],
  }),
  defineProduct({
    slug: "photo-calendars",
    name: "2027 photo calendar",
    short: "Twelve months and a custom cover.",
    description: "Choose a photograph for each month of 2027 and one for the cover. Pick the desk format with an optional easel, or an A3 poster for the wall.",
    keywords: ["calendar", "calendars", "new year", "wall"],
    art: "calendar",
    alt: "A spiral-bound 2027 calendar with a mountain landscape cover on a small easel",
    occasions: ["festival", "anniversary", "just-because"],
    variants: [
      { id: "desk", label: "2027 desk calendar", rupees: 199 },
      { id: "a3", label: "2027 A3 poster calendar", rupees: 149, size: "A3" },
    ],
    addOns: [{ id: "easel", label: "Easel", rupees: 50, addOn: true, variantIds: ["desk"] }],
  }),
  defineProduct({
    slug: "sticker-polaroids",
    name: "Sticker prints",
    short: "Instant-style prints with a peel-off back.",
    description: "Peel and stick a favourite photo onto a journal, laptop or gift. We’ll confirm the final price for your selection on WhatsApp.",
    keywords: ["sticker", "polaroid", "polaroids", "adhesive", "journal", "instant"],
    art: "sticker",
    alt: "A sheet of puppy and kitten photo stickers with one corner peeled back",
    occasions: ["birthday", "friendship", "just-because"],
    variants: [{ id: "sticker", label: "Instant-style sticker print", rupees: 7, from: true }],
  }),
];

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getVariant(product: Product, id: string) {
  return product.variants.find((variant) => variant.id === id);
}

export const shopFacets = {
  category: products.map(({ slug, name }) => ({ slug, name })),
  occasion: shopOccasions,
  size: ["Mini", "Standard", "Large", "5×5", "A5", "A4", "A3"].map((name) => ({
    slug: name.toLowerCase().replace("×", "x"), name,
  })),
  pack: [2, 5, 12, 25].map((count) => ({ slug: String(count), name: `Pack of ${count}` })),
};

export const shopSorts = [
  { slug: "featured", name: "Featured" },
  { slug: "price-asc", name: "Price, low to high" },
  { slug: "price-desc", name: "Price, high to low" },
  { slug: "name", name: "Name, A to Z" },
] as const;

export type ShopFacet = keyof typeof shopFacets;
export const facetKeys = Object.keys(shopFacets) as ShopFacet[];
export type ShopFilters = Record<ShopFacet, string[]> & {
  q: string;
  format: string;
  min?: number;
  max?: number;
  sort: (typeof shopSorts)[number]["slug"];
  page: number;
};

function parseAmount(value: string | null) {
  return value && /^\d{1,6}$/.test(value) ? Number(value) : undefined;
}

export function readShopFilters(params: Pick<URLSearchParams, "get" | "getAll">): ShopFilters {
  function checkedValues(key: ShopFacet) {
    const selected = new Set(params.getAll(key));
    return shopFacets[key].filter(({ slug }) => selected.has(slug)).map(({ slug }) => slug);
  }

  return {
    q: (params.get("q") ?? "").trim().slice(0, 80),
    format: formats.find((item) => item.slug === params.get("format"))?.slug ?? "",
    category: checkedValues("category"),
    occasion: checkedValues("occasion"),
    size: checkedValues("size"),
    pack: checkedValues("pack"),
    min: parseAmount(params.get("min")),
    max: parseAmount(params.get("max")),
    sort: shopSorts.find((item) => item.slug === params.get("sort"))?.slug ?? "featured",
    page: parseAmount(params.get("page")) || 1,
  };
}

export function shopHref(filters: ShopFilters) {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set("q", filters.q.trim().slice(0, 80));
  if (filters.format) params.set("format", filters.format);
  for (const key of facetKeys) {
    for (const value of filters[key]) params.append(key, value);
  }
  if (filters.min !== undefined) params.set("min", String(filters.min));
  if (filters.max !== undefined) params.set("max", String(filters.max));
  if (filters.sort !== "featured") params.set("sort", filters.sort);
  if (filters.page > 1) params.set("page", String(filters.page));
  return params.size ? `/shop?${params}` : "/shop";
}

function normalise(value: string) {
  return value.toLowerCase().replace(/[×*]/g, "x").replace(/[-&]/g, " ").trim();
}

function matchingVariants(product: Product, filters: ShopFilters) {
  if (filters.format && product.format !== filters.format) return [];
  if (filters.category.length && !filters.category.includes(product.slug)) return [];
  if (filters.occasion.length && !product.occasions.some((slug) => filters.occasion.includes(slug))) return [];

  const query = normalise(filters.q);
  const terms = query.split(/\s+/);
  const format = formats.find((item) => item.slug === product.format)!;
  const matchesFormat = query === normalise(format.name) || query === format.slug;
  const common = [product.name, ...product.keywords, ...product.occasions].join(" ");

  // Match every option-specific condition on the SAME purchasable item.
  // A cheap A4 poster must never cause an A4 twelve-pack to fit a ₹50 budget.
  return product.variants.filter((variant) => {
    if (filters.size.length && (!variant.size || !filters.size.includes(normalise(variant.size)))) return false;
    if (filters.pack.length && !filters.pack.includes(String(variant.pack))) return false;
    if (filters.min !== undefined && variant.rupees < filters.min) return false;
    if (filters.max !== undefined && variant.rupees > filters.max) return false;
    if (!query || matchesFormat) return true;
    const pack = variant.pack ? `pack of ${variant.pack}` : "";
    const extras = product.addOns.filter((extra) => !extra.variantIds || extra.variantIds.includes(variant.id));
    const text = normalise([common, variant.label, variant.label.replaceAll("-", ""), pack, ...extras.map((extra) => extra.label)].join(" "));
    return terms.every((term) => text.includes(term));
  });
}

export function searchProducts(query: string) {
  const filters = readShopFilters(new URLSearchParams({ q: query }));
  return products.filter((product) => matchingVariants(product, filters).length > 0);
}

export function shopResults(filters: ShopFilters) {
  const matches = products.flatMap((product) => {
    const variants = matchingVariants(product, filters);
    if (!variants.length) return [];
    const lowest = Math.min(...variants.map((variant) => variant.rupees));
    return [{ product, variants, lowest }];
  });
  if (filters.sort === "price-asc") matches.sort((a, b) => a.lowest - b.lowest);
  if (filters.sort === "price-desc") matches.sort((a, b) => b.lowest - a.lowest);
  if (filters.sort === "name") matches.sort((a, b) => a.product.name.localeCompare(b.product.name, "en"));

  const perPage = 12;
  const pageCount = Math.max(1, Math.ceil(matches.length / perPage));
  const page = Math.min(pageCount, filters.page);
  return {
    results: matches.slice((page - 1) * perPage, page * perPage),
    total: matches.length,
    page,
    pageCount,
  };
}
