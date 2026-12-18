# Tinybox

A personalised gift catalogue for Tinybox in Bengaluru. Visitors can search by product, combine filters, choose a variant and quantity, and start a WhatsApp conversation for one item or a whole gift bag. Customers review and send the draft themselves. The bag is stored in the current browser tab.

## Run locally

Use Node.js with the pnpm release in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the homepage](http://localhost:3000) or go directly to [the shop](http://localhost:3000/shop). Select **Replay unboxing** on the homepage to view the animation again. Reduced motion skips the sequence.

The catalogue and WhatsApp links work without credentials. Keep `NEXT_PUBLIC_SITE_URL` unset until an approved HTTPS domain exists. Preview builds exclude local product URLs from WhatsApp drafts and request no indexing. The existing Supabase enquiry endpoint needs separate configuration. No database migration or deployment is needed for this preview.

## Maintain the storefront

- [Catalogue](lib/catalogue.ts) contains the ten listings, variants, INR prices, occasions, images and search terms. Preserve slugs and option IDs when making edits.
- [Business information](lib/site.ts) contains contact details and delivery policies. [WhatsApp](lib/whatsapp.ts) formats the drafts.
- [Design tokens](styles/tokens.css) and [storefront styles](styles/studio.css) define the visual system.
- [Asset records](ASSETS.md) identify stock photographs and AI mockups. Replace samples with approved photographs before removing mockup labels.
- [Unboxing](components/hero/README.md) describes the animation. [Gift box](models/tinybox-gift-box/README.md) documents CAD files, dimensions and printing.

## Verify

```sh
pnpm check
pnpm test:e2e
```

The first command runs ESLint, TypeScript, Vitest and the Next.js production build. The second uses Playwright Chromium. If needed, obtain that browser with `pnpm exec playwright install chromium`. For an existing production preview, use `TEST_BASE_URL=http://localhost:3230 pnpm test:e2e`. The browser tests intercept WhatsApp navigation.

The local checks on 18 December 2026 passed 30 unit tests and 9 browser tests. Lighthouse mobile lab performance scores were 91 on Home, 97 on Shop and 95 on Photo Frames. Automated accessibility scored 100 on those three pages. Largest contentful paint was 3.5, 2.6 and 3.0 seconds respectively, above the 2.5-second target. Real phone and screen reader testing, live service verification and launch approval remain outstanding.
