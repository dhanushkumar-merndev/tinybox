# Agent.md — Luxury Personalised Gifting Website

Status: Storefront implemented locally | Version: 1.1

## Approved storefront amendment · 18 December 2026

The owner requested implementation of the redesign. These decisions supersede the corresponding planning defaults in the original v1.0 specification below. Launch still requires separate approval.

- Use the supplied Tinybox artwork, deep maroon, ivory and champagne, with self-hosted Cormorant Garamond and Montserrat. Keep the public shop mobile-first.
- Limit the catalogue to the two supplied price sheets. The nine sections map to ten product pages by splitting sticker prints from regular prints. There are 29 options plus an optional ₹50 easel for the desk calendar. Start quantities at one item or one pack. The editable public data is in `lib/catalogue.ts`.
- Combine URL-based filters with a tab-scoped gift bag and quick order. Both WhatsApp paths open an editable draft to +91 7353779197. Final quotes and delivery are handled in conversation. No payment, automatic message, photo upload or shipping calculator.
- Run a skippable first-visit unboxing with replay and one light transition. Use Sculta geometry, Three.js and GSAP on desktop. Phones play a compact render of the same scene. Honour reduced motion and data saving.
- Use documented stock images and clearly identify generated catalogue mockups. Keep original photos without documented publication permission outside the public assets. See [ASSETS.md](ASSETS.md).
- Scope covers the public storefront and model exports. The Supabase enquiry endpoint, client and migration were removed on 18 December 2026; the site has no database or backend, and orders go through WhatsApp only. Sections 4–6 below are historical planning, not current architecture. No staff dashboard, live database changes, external messaging or production deployment are included in this release.

## Owner request · 19 December 2026

- Home and Reviews now use real Tinybox work from @tinybox.x, at the owner's request. Photos in `public/instagram/` are the owner's own product shots from `References/pRODUCTS`, the same ones posted on Instagram. Customer quotes come from the "Customer reviews" highlight, copied as written without emoji and without names. The data and its sources are in `lib/social.ts`; never add a quote that did not come from a customer.
- The occasions section shows three real prints (birthday, anniversary and wedding) in place of the stock photo.
- On a first Home visit an inline script in `app/layout.tsx` covers the page with the closed box before the first paint, so the unboxing always appears before the home page.

## Original planning specification · v1.0

## 0\. Agent operating contract

This document is the project specification for coding agents and human contributors. Do not implement the application, install dependencies, provision services, or deploy until the owner approves the plan and design system. Treat MUST as mandatory, SHOULD as a recommended default, and OPEN as a decision awaiting approval. Never invent testimonials, prices, delivery promises, brand assets, or business contact details. Record architectural decisions and update this document when scope changes. Preserve existing work; do not perform destructive database or production operations without approval.

## 1\. Product requirements

### Vision

Create a premium, editorial, mobile-first catalogue for personalised photographic gifts. The site should make tangible memories feel valuable, help visitors discover suitable products, and turn high-intent visits into qualified enquiries. It is an enquiry-first storefront, not a transactional checkout in v1.

### Audience

Gift buyers for birthdays, anniversaries, weddings, celebrations, friendships and personal keepsakes; customers who value presentation, customisation and quality. Design for people browsing on mobile and sharing product links with others.

### Product taxonomy

|Category|Possible variants / attributes (confirm with owner)|
|-|-|
|Polaroid-style photo prints|Size, pack count, border, finish|
|Photo frames|Frame size, orientation, material, finish|
|Photo magazines|Mini / standard format, pages, cover, binding|
|Wall posters|Size, orientation, paper, finish|
|Postcards|Size, pack count, message, finish|
|Photo booth strips|Strip size, layout, pack count|
|Photo calendars|Desk / wall, month range, size|
|Sticker Polaroid-style prints|Size, pack count, adhesive finish|
|Customised gift cards|Printed / digital format if supported, message, occasion|

Use generic terminology such as instant-style prints where necessary; confirm rights to any third-party trademark before using it as branding. Gift cards are assumed to be personalised greeting/keepsake cards, not stored-value vouchers.

### User journeys

1. Discover via search/social → homepage or product page → browse/filter → product details → choose options → WhatsApp or enquiry form.
2. Occasion-led shopper → collection/filter → compare items → enquire with prefilled context.
3. Returning visitor → search by product name → direct enquiry.
4. Administrator → authenticate → publish products, manage media and reviews → review and update enquiries.

### Functional acceptance criteria

* Guests can browse all published products without registration.
* Search matches product names, category and approved keywords; filters can be combined and cleared, and survive reload/back navigation through URL parameters.
* Product details clearly distinguish indicative prices from confirmed quotes, when prices are supplied; unavailable options cannot be selected.
* Enquiries can contain a product, variant, quantity, occasion, required date and customisation notes; general enquiries work without a product.
* Forms validate on client and server, persist an enquiry before displaying success, and provide actionable errors without losing user input.
* WhatsApp opens a business conversation with product context encoded safely; no automatic sending and no assertion that a click is a delivered message.
* Admin can create drafts, preview, publish, unpublish and archive products; unpublished content is inaccessible to guests.
* Reviews are curated, consented, moderated and never fabricated. Empty states are honest.
* All public pages work on keyboard, touch, reduced-motion settings and narrow screens.

### Success measures

Track catalogue views, product detail views, search/filter usage, form submission success, WhatsApp click intent, enquiry qualification and source attribution. Define qualified enquiry as a legitimate contact with sufficient product/occasion, quantity or timing context for sales follow-up. Track WhatsApp clicks separately from confirmed leads. Set targets after baseline measurement; no fabricated conversion projections.

### Out of scope for v1

Payments, checkout, shipping calculation, live inventory reservations, customer accounts, order tracking, automated WhatsApp messaging, photo design editor, AI photo processing and public customer photo uploads. Add only through a separately approved scope.

## 2\. Information architecture

|Route|Purpose / required content|Primary action|
|-|-|-|
|`/`|Editorial hero, category navigation, curated products, gifting occasions, how it works, approved reviews, FAQ, final CTA|Explore shop|
|`/shop`|Search, category/occasion/price filters when data exists, sorting, result count, product grid, pagination, no-results state|View product|
|`/shop/\\\[slug]`|Gallery, description, variants, size/finish details, customisation guidance, lead time if verified, related products, enquiry panel|Enquire / WhatsApp|
|`/reviews`|Approved customer feedback, optional consented images, product references|Explore gifts|
|`/about`|Brand story, craft process, materials and values; owner-approved facts only|Discover collection|
|`/contact`|Contact form, business details, WhatsApp, service hours only if supplied|Submit enquiry|
|`/privacy`|Data use, retention, sharing, contact and rights information|—|
|`/terms`|Enquiry/customisation terms, quote validity and fulfilment policies once approved|—|
|`/admin/login`|Staff authentication|Sign in|
|`/admin`|Enquiry overview, status counts, recent activity|Manage enquiries|
|`/admin/products`|Product CRUD, variants, media, publish status, SEO|Save/publish|
|`/admin/categories`|Category and occasion management, sort order|Save|
|`/admin/enquiries`|Search/filter leads, detail, notes, assignment, status, export (restricted)|Update lead|
|`/admin/reviews`|Moderation, consent and publication|Approve/publish|
|`/admin/settings`|Public contact details, site settings, staff role management (owner only)|Save|

Also provide accessible 404, error boundaries, loading states, empty states, and an authenticated admin product preview. Global header: logo placeholder, Home, Shop, Reviews, About, Contact, search and enquiry CTA. Mobile: compact header, accessible navigation drawer and unobtrusive product CTA; footer includes contact, categories, policies and social links once supplied.

Shop filter defaults: category, occasion, available options, and price range only for comparable published prices. Sort by featured, newest, and price when applicable. Do not present unknown prices as zero. Use canonical `/shop` for arbitrary filter combinations unless an approved SEO collection strategy exists. Product slugs must remain stable or redirect.

## 3\. Design system — approve before implementation

### Creative direction

Working concept: a contemporary print atelier. Quiet luxury, tactile paper, art-directed photography, intentional whitespace, asymmetric editorial compositions, strong typography. Products are the visual focal point. No generic AI gradients, excessive glass, neon, ornamental shadows, or repetitive rounded-card walls. Use real product photography or explicitly labelled placeholders; never pass generated samples off as actual products.

### Proposed tokens (brand logo not yet supplied)

All colours are provisional, expressed as CSS custom properties and mapped to Tailwind/shadcn semantic tokens. Revalidate contrast after branding.

|Token|Value|Usage|
|-|-|-|
|`--background`|#F8F6F1|Warm paper canvas|
|`--surface`|#FFFFFF|Forms, neutral product surface|
|`--foreground`|#211F1C|Primary ink|
|`--muted-foreground`|#625E57|Secondary copy|
|`--primary`|#373F32|Deep olive CTA|
|`--primary-foreground`|#FFFFFF|CTA label|
|`--accent`|#A27B52|Decorative bronze only unless contrast verified|
|`--border`|#D8D3C9|Decorative separators|
|`--input-border`|#827C71|Visible form controls|
|`--focus`|#526744|Keyboard focus ring|
|`--destructive`|#A12626|Error text / destructive actions|
|`--success`|#326442|Success text|

Default light editorial theme; no dark mode requirement. Use semantic states and never colour alone to communicate meaning. Aim for WCAG 2.2 AA: 4.5:1 normal text, 3:1 large text and relevant non-text UI boundaries. Verify actual combinations.

### Typography

Proposed pairing: Cormorant Garamond (display) + Manrope (UI/body), subject to logo and legibility review. Use self-hosted licensed font assets via next/font; fallbacks Georgia and system sans-serif. At most two families; no thin body weights. Use serif sparingly for headlines, sans for labels, product metadata and forms.

|Role|Mobile → desktop size|Line height|
|-|-|-|
|Display|44 → 88px, fluid|1.02–1.10|
|H1|38 → 64px|1.10|
|H2|30 → 48px|1.15|
|H3|24 → 32px|1.25|
|Body|16 → 18px|1.60|
|Small|14px|1.50|
|Eyebrow|12px|1.50; restrained tracking|

Use fluid clamp sizing, semantic heading order, 45–75 character reading measure, avoid excessive uppercase and negative tracking. Text must remain usable at 200% zoom.

### Layout and spacing

* 4px base scale: 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 128px. Use semantic spacing aliases.
* Content max width 1440px; prose max 720px. Horizontal padding 16–24px mobile, 32px tablet, 48–64px desktop.
* Grid: 4 columns mobile, 8 tablet, 12 desktop; gaps 12–16, 24, 32px respectively. Breakpoints 640/768/1024/1280/1536px; adapt based on content.
* Section gaps 48–64px mobile, 80–120px desktop. Use consistent rhythm, intentional negative space and mixed editorial layouts.
* Radius 0–4px for imagery, 4–6px for controls, 8px for drawers/dialogs where appropriate; no universal pill styling. Use borders and spacing instead of heavy shadows.
* Shop grid: two columns on typical phones when content fits, one on very narrow screens, three tablet and up to four desktop. Product detail stacks on mobile, splits gallery/details on desktop.
* Product images use consistent 4:5 or 1:1 listing ratios with appropriate crop; detail images allow full view. Reserve dimensions to avoid layout shift.

### Components and states

Build branded primitives over shadcn/ui: Button, IconButton, Input, Textarea, Select, Checkbox, Dialog, Sheet, Accordion, Tabs, Toast, Skeleton, Pagination. Compose Header, Footer, ProductTile, ProductGallery, FilterBar/Sheet, SearchBox, EnquiryForm, WhatsAppLink, EditorialSection, ReviewQuote and admin tables/status controls. Each interactive component must define default, hover, focus-visible, active, disabled, loading, error and success states as applicable. Use visible labels, 44px preferred touch targets, focus management and accessible names. Avoid using icons as the only explanation of unfamiliar actions.

### SVG and photography

Use lightweight, original line art (paper edges, print outlines, envelope folds) as decorative accents or meaningful process illustrations. Decorative SVG is aria-hidden; informative SVG has a text equivalent. Never inline arbitrary uploaded SVG; sanitise or disallow it. Use responsive next/image, meaningful alt text, approved imagery, and a minimal icon family. No autoplay background videos in v1.

### Motion rules

|Interaction|Timing / behaviour|
|-|-|
|Hover/focus|120–180ms, subtle colour or 1–2px movement|
|Drawer/dialog|200–280ms, opacity/translate with accessible focus|
|Section reveal|300–450ms, once, <=12px translation; content visible without JS|
|Gallery change|180–250ms crossfade; manual controls|
|SVG motif|Optional short reveal, no endless motion|

Motion is the default for React UI; CSS for simple transitions. GSAP only for an approved complex SVG timeline or art-directed sequence that cannot reasonably be handled otherwise; lazy-load and clean up timelines/ScrollTriggers. Never animate layout continuously, hijack scroll, block input, or require animation to read content. Honour prefers-reduced-motion; no parallax or entrance translation in reduced mode. Prefer transform/opacity, keep main-thread work low.

### Design deliverables and approval gate

Before coding, approve token sheet, typography specimens, button/form states, desktop/mobile wireframes for every public page and admin workflows, product photography direction, responsive grids, and motion storyboard. Logo will be inserted later using a reserved adaptable wordmark slot; do not create an invented logo. Revisit colours and type if supplied logo conflicts. The specifications here are a proposed design system, not a completed visual mockup.

## 4\. Data model — Supabase PostgreSQL

Use UUID primary keys, timestamptz in UTC, explicit foreign keys, check constraints and SQL migrations. All mutable tables include created\_at and updated\_at; add created\_by where relevant. Prices are integer minor units with ISO currency, nullable for quote-only items. Store contact data separately from public catalogue records.

|Table|Principal fields and constraints|
|-|-|
|`staff\\\_profiles`|id FK auth.users, display\_name, role (owner/editor/sales), active; roles writable only by authorised owner workflow|
|`categories`|id, name, unique slug, description, cover\_media\_id nullable, sort\_order, is\_active|
|`occasions`|id, name, unique slug, is\_active|
|`products`|id, category\_id FK, unique slug, name, short\_description, description, status (draft/published/archived), featured, sort\_order, pricing\_mode (quote/from/fixed), base\_price\_minor nullable, currency, customisation\_schema jsonb, lead\_time\_text nullable, seo\_title, seo\_description, published\_at|
|`product\\\_variants`|id, product\_id FK, unique SKU, label, option\_values jsonb, price\_minor nullable, is\_active, sort\_order|
|`product\\\_occasions`|product\_id, occasion\_id; composite PK|
|`media\\\_assets`|id, storage\_path unique, mime\_type, width, height, byte\_size, alt\_text, visibility, uploaded\_by|
|`product\\\_media`|product\_id, media\_id, sort\_order, is\_cover; composite PK; at most one cover per product|
|`enquiries`|id, public\_reference unique, name, phone nullable, email nullable, product\_id nullable, variant\_id nullable, product\_snapshot jsonb, quantity nullable, occasion nullable, required\_date nullable, message, consent\_at, privacy\_version, source, utm fields, status, assigned\_to nullable, idempotency\_key unique|
|`enquiry\\\_notes`|id, enquiry\_id, author\_id, note; staff-only|
|`enquiry\\\_status\\\_history`|id, enquiry\_id, old\_status, new\_status, changed\_by, changed\_at|
|`reviews`|id, product\_id nullable, display\_name, rating nullable (1–5), review\_text, media\_id nullable, consent\_at, status (pending/approved/rejected/archived), published\_at|
|`site\\\_settings`|singleton or validated key/value records for public contact and display settings; never secrets|
|`audit\\\_events`|id, actor\_id, action, resource\_type, resource\_id, redacted metadata, timestamp; append-only|
|`slug\\\_redirects`|unique old\_slug, target\_product\_id; prevent redirect loops|

Relationships: category 1:N products; products 1:N variants; products N:M occasions and media; product/variant 1:N enquiries (optional links); enquiry 1:N notes/history; product 1:N reviews. Keep historical enquiry snapshots when catalogue changes. Archive referenced products; avoid cascade deletion of leads. Enforce variant ownership with composite FK or equivalent constraint, quantity > 0, at least one valid contact method, consistent pricing mode, valid JSON schema and status transitions. Store only necessary customer data.

Enquiry lifecycle: new → contacted → qualified → quoted → converted; lost/spam may be selected when appropriate; reopening is recorded. A converted status reflects a manually confirmed sale, not an online payment. Restrict export to owner or explicitly authorised staff.

Index unique slugs, published category/status/sort, product variants by product, junction FKs, enquiry status/created\_at and assigned\_to. Use PostgreSQL full-text search on approved catalogue text with GIN index; consider pg\_trgm for typo tolerance only after measured need. Bound search lengths and result sizes. Use offset pagination initially; move to cursor pagination if scale demands it. Test query plans with realistic data.

### Access matrix and storage

* Anonymous: read published products, active categories/occasions, public product media, approved reviews and allowlisted public settings only. No direct read/write access to enquiries, notes, staff or audit tables.
* Enquiry intake: server-only validated endpoint using a narrowly privileged write path; if service-role credential is necessary, isolate it to that module and never expose it in client code.
* Owner: staff roles, settings, catalogue, reviews, all enquiries, permitted exports.
* Editor: catalogue and review moderation; no staff management or lead export.
* Sales: assigned enquiries and authorised updates, read catalogue; no publishing or role changes. Owner can assign leads.
* Enable RLS on every exposed table, test both USING and WITH CHECK policies, and deny by default. Validate staff membership and active role from trusted database records, not client-supplied metadata. Ensure views do not bypass RLS; restrict RPC grants and security-definer functions with fixed search\_path.
* Separate private draft media from public approved product assets. Publish only validated assets, remove public access on withdrawal where required, use short-lived signed URLs for private previews. No customer uploads in v1. Strip unnecessary image metadata; enforce MIME signature, file size and dimension limits. Storage policies mirror role boundaries.

## 5\. Application architecture

### Stack and boundaries

Next.js App Router, React, strict TypeScript, Tailwind CSS, shadcn/ui, Supabase PostgreSQL/Auth/Storage, Vercel hosting, Motion and selectively GSAP. Pin mutually compatible stable releases and lockfile after approval; confirm official docs at implementation rather than guessing latest versions. Use Node runtime for server integrations unless a measured reason supports Edge.

```text
Browser (public or authenticated staff)
  -> Vercel / Next.js App Router
      -> Server Components: catalogue reads, SEO, page rendering
      -> Client Components: filters, gallery, forms, motion
      -> Server Actions / Route Handlers: validated mutations
          -> Domain services: authorisation, enquiry intake, publishing
              -> Supabase Auth / Postgres RLS / Storage
          -> Optional notification and anti-abuse providers
  -> WhatsApp click-to-chat (external, user initiated)
```

Public catalogue: server render or cached static rendering with revalidation by product/category tags on publish/unpublish. Verify invalidation and stale-content behaviour; do not cache private staff data. Admin routes and authenticated data are dynamic and non-shared. Fetch public data on server where possible; keep client islands small. Use URL state for discovery, local React state for transient UI; no global state library by default. Use server actions for admin mutations and a POST route for public enquiry intake with shared schema validation. Do not treat middleware/proxy or hidden navigation as authorisation. Recheck permissions at every data mutation and protected read.

### Proposed repository layout

```text
Agent.md
app/
  (storefront)/
    page.tsx
    shop/page.tsx
    shop/\\\[slug]/page.tsx
    reviews/page.tsx
    about/page.tsx
    contact/page.tsx
    privacy/page.tsx
    terms/page.tsx
  admin/
    login/page.tsx
    (protected)/layout.tsx
    (protected)/page.tsx
    (protected)/products/
    (protected)/categories/
    (protected)/enquiries/
    (protected)/reviews/
    (protected)/settings/
  api/enquiries/route.ts
  layout.tsx
  sitemap.ts
  robots.ts
  globals.css
components/{ui,layout,commerce,editorial,forms,admin,motion}/
features/{catalogue,enquiries,reviews,staff}/
lib/{supabase,auth,validation,seo,security,analytics}/
styles/tokens.css
public/{brand,icons,illustrations}/
supabase/{migrations,seed.sql}/
tests/{unit,integration,e2e}/
.env.example
```

Generate database TypeScript types from migrations. Use Zod or equivalent schemas for inputs, shared domain types and server-only modules for privileged clients. Keep UI primitives separate from data access. Explicit error contracts: validation, rate limited, unauthorised, not found and unexpected error. Enquiry submission is idempotent and transactional; persist before optional notification, and never lose a lead because email fails. Use structured logs with request IDs and PII redaction. Use separate dev/staging/production Supabase projects and Vercel environment variables. Preview deployments must not access production customer data.

## 6\. External APIs and integrations

|Service|Purpose|Requirement|
|-|-|-|
|Supabase Auth|Invite-only staff sign-in, sessions, MFA|Required|
|Supabase Postgres / Storage|Catalogue, leads, reviews, assets|Required|
|WhatsApp click-to-chat|User-initiated enquiry via `https://wa.me/<international-number>?text=<encoded-message>`|Required; business number pending|
|Vercel|Hosting, deployments, HTTPS, observability|Required|
|Transactional email provider (e.g. Resend)|Staff lead notification, optional acknowledgement|Optional; approve provider/domain, retries and consent|
|Bot challenge / distributed rate-limit store|Protect public forms from abuse|Choose based on threat model; server-side verification required if used|
|Analytics (e.g. Vercel Web Analytics)|Privacy-conscious funnel measurement|Optional; approve privacy and consent handling|

No WhatsApp Business Cloud API needed for click-to-chat. No payment, shipping, maps or AI API required in v1. Do not put private form details, customer photos or sensitive notes into WhatsApp URLs or analytics. For links use selected product, options, quantity if appropriate, and canonical product URL. Confirm all vendor terms, data regions, limits, pricing and credentials before enabling. Example environment keys: NEXT\_PUBLIC\_SUPABASE\_URL, NEXT\_PUBLIC\_SUPABASE\_PUBLISHABLE\_KEY, SUPABASE\_SERVICE\_ROLE\_KEY (only if needed, server only), NEXT\_PUBLIC\_SITE\_URL; optional email, rate-limit and bot verification secrets. Never commit real values.

## 7\. Security, privacy and operational risks

|Risk|Required mitigation|
|-|-|
|Unauthorised admin / IDOR|Invite-only auth, owner-provisioned roles, MFA, server checks and RLS, object-level tests|
|Service-role key leakage|Server-only modules, secret scanning, least privilege, rotation plan|
|Spam and resource exhaustion|Distributed rate limits, bounded inputs, honeypot, challenge if needed, request limits and idempotency|
|XSS / unsafe rich text|React escaping, sanitised allowlist if rich text is enabled, no arbitrary HTML/SVG, CSP|
|CSRF / session abuse|Secure cookie-based sessions, appropriate SameSite/Secure settings, origin validation and CSRF protection where required|
|SQL injection|Parameterised database calls, allowlisted sort/filter keys, validate RPC inputs|
|Malicious media / SSRF|Restrict upload types and image sources, validate signatures, dimensions, sizes, avoid arbitrary remote URL fetching|
|Customer data leakage|RLS, no public lead access, redact logs/analytics, restricted exports, secure retention/deletion|
|CSV formula injection|Escape spreadsheet formula prefixes on exports; authorise and audit exports|
|Supply chain|Lockfile, dependency review, automated vulnerability checks, minimal packages|
|Accidental data loss|Tested backups/restores, migration reviews, staging, rollback plan|
|Misleading claims / copyright|Owner-approved copy, consented reviews, licensed photography/fonts, accurate quote and timing disclosures|

Set HSTS after HTTPS verification, CSP appropriate to actual providers, Referrer-Policy, X-Content-Type-Options and frame-ancestors. Avoid broad CSP exceptions. Rate limits must work across serverless instances; do not rely on process memory. Validate required dates and phone/email server-side without excluding valid international numbers unnecessarily. Consent for contact is separate from optional marketing consent; no prechecked marketing box. Establish retention policy, access/deletion workflow and incident response owner before launch. If operating in India, confirm applicable privacy, consumer and ecommerce obligations with qualified counsel before publishing policies; this plan is not legal advice.

## 8\. SEO, performance and accessibility

* Unique titles, descriptions, canonical URLs, Open Graph images, semantic landmarks and headings. Metadata from approved database values, never arbitrary raw HTML.
* Generate sitemap only for indexable published canonical pages; exclude admin, preview and arbitrary search/filter URLs. Use noindex for admin/preview, but never rely on robots for security. Redirect renamed products; handle archived products intentionally.
* Add truthful Organization, WebSite, BreadcrumbList and appropriate Product structured data. Only emit offers, ratings and availability when accurate and supported; quote-only pages must not fabricate prices or review stars. Validate structured data before release.
* Optimize images with responsive sizes, AVIF/WebP where supported, dimensions and selective hero preload. Lazy-load below-fold media. Self-host subset fonts; avoid unnecessary variants and client bundles. Use pagination rather than unbounded catalogue loads.
* Targets at 75th percentile mobile and desktop: LCP <= 2.5s, INP <= 200ms, CLS <= 0.1. These are goals, not guaranteed results. Prelaunch lab budget: mobile Lighthouse performance >=90 on representative pages under documented conditions; investigate regressions rather than gaming scores. Track real-user metrics after launch.
* WCAG 2.2 AA target: keyboard navigation, skip link, landmarks, accessible dialogs, visible focus, labelled inputs, error association, screen reader announcements for results, sufficient contrast, zoom/reflow at 320 CSS px and reduced motion. Test with VoiceOver/TalkBack or NVDA and real phones.
* Test widths 320, 375, 390, 768, 1024, 1440 and 1920px. Avoid sticky CTAs covering content or virtual keyboard; respect safe-area insets. No hover-only functionality.

## 9\. Phased implementation plan (after approval)

|Phase|Work|Exit gate|
|-|-|-|
|0. Discovery|Confirm business inputs, product attributes, content, enquiry workflow, brand logo and ownership|Scope and assumptions approved|
|1. Design system|Finalise tokens, visual direction, component states, responsive wireframes and accessibility/motion spec|Owner approves design before feature coding|
|2. Foundation|Scaffold stack, lint/typecheck/test CI, environments, migrations, RLS, staff auth|Reproducible build and negative access tests pass|
|3. Storefront|Home, shop, details, reviews, about, contact, navigation, SEO, responsive images|Published catalogue and browse journeys pass|
|4. Enquiry pipeline|Forms, WhatsApp, validation, attribution, anti-abuse, notifications if approved|End-to-end submission and duplicate/error paths pass|
|5. Admin|Product/media/variant management, moderation, lead workflow, permissions and audit|Each staff role passes acceptance tests|
|6. QA and hardening|Security tests, accessibility, performance, content, mobile/browser regression|No unresolved critical/high risk defects|
|7. Launch|Domain, production migration, DNS, HTTPS, backup, monitoring, smoke tests|Owner sign-off and rollback readiness|
|8. Optimisation|Analyse real enquiries, search gaps, mobile UX and CWV|Prioritised backlog based on evidence|

No calendar estimate is asserted without team capacity, content readiness and scope approval. Keep each phase independently reviewable. Unit-test schemas, URL generation and status transitions; integration-test RLS and storage policies using anonymous and role-specific clients; Playwright E2E for browse, filter, forms, WhatsApp link, admin sign-in/publish and unauthorised access. Add automated accessibility checks plus manual testing. CI gates: lint, TypeScript, tests and production build. Do not deploy on failing gates.

## 10\. Assumptions and open decisions

|Item|Working assumption / owner decision required|
|-|-|
|Brand|Name, logo, tagline, colour preference and domain pending. No fabricated identity.|
|Market|India-first, English, INR if prices displayed; confirm service areas and additional languages.|
|Commerce|Enquiry-first, no cart or checkout. Confirm if direct purchase is required later.|
|Pricing|Quote-only or indicative prices; owner supplies approved amounts, taxes and minimum quantities.|
|Customisation|Options/notes only; personal photo files exchanged through an approved fulfilment channel after enquiry. Confirm process.|
|Fulfilment|Delivery areas, turnaround, shipping, returns and cancellation terms unknown; do not promise.|
|Content|Owner provides genuine product photos, specifications, reviews with consent and business contact information.|
|WhatsApp|One business number assumed; confirm country code, hours and lead ownership.|
|Admin|Small team, invite-only access, owner/editor/sales roles; confirm assignment rules and exports.|
|Integrations|Email notifications, analytics, bot provider and rate-limit provider not selected.|
|Data|Retention period, privacy contact, consent wording and hosting region require approval.|
|Design|Proposed warm ivory/olive palette and serif/sans pairing are reversible after logo arrives.|

## 11\. Production-readiness checklist

### Brand and content

* \[ ] Logo, favicon, business name, domain, approved typography and palette supplied.
* \[ ] All products have accurate descriptions, variants, real images, alt text and approved pricing/quote rules.
* \[ ] Contact number, email, WhatsApp link and policy pages verified; no placeholder or fabricated review visible.
* \[ ] Desktop and mobile design system approved with all component states.

### Functionality and UX

* \[ ] Search, combined filters, sorting, URL state, pagination and empty states verified.
* \[ ] Product gallery, option selection and enquiry context work on touch and keyboard.
* \[ ] Form validation, duplicate submission, network failure, persistence and success states tested.
* \[ ] WhatsApp link opens correct number and prefilled product context without automatic sending.
* \[ ] Admin CRUD, draft preview, publish/unpublish, media management, review moderation and lead lifecycle tested.
* \[ ] 404, errors, loading, navigation and all viewport sizes checked.

### Security and privacy

* \[ ] Staff access invite-only, MFA configured, role and RLS negative tests passed.
* \[ ] No secrets in client bundles, repository, logs or preview environments.
* \[ ] Storage access, upload validation, anti-abuse, security headers, origin checks and input validation tested.
* \[ ] PII redaction, consent, retention, deletion, export and incident response procedures approved.
* \[ ] Dependency scan and access audit completed; no unresolved critical/high issues.

### SEO, accessibility and performance

* \[ ] Titles, canonicals, OG, sitemap, robots, redirects and structured data validated.
* \[ ] Keyboard, screen readers, contrast, zoom, reduced motion and mobile safe areas verified.
* \[ ] Representative Lighthouse runs recorded; image and JavaScript budgets reviewed.
* \[ ] Real-user performance monitoring configured where approved.

### Operations

* \[ ] Dev/staging/production separated; migrations tested and backups/restores verified.
* \[ ] CI passes lint, types, unit/integration/E2E and build.
* \[ ] HTTPS/domain configured; production environment variables reviewed.
* \[ ] Error alerts, form monitoring, rate-limit metrics and responsible staff assigned.
* \[ ] Production smoke test, rollback procedure and handover documentation complete.
* \[ ] Owner approves launch.

## 12\. Definition of done

A feature is done only when it satisfies its acceptance criteria, uses the approved design tokens, works on mobile and keyboard, handles errors and empty states, preserves security boundaries, has relevant tests and documentation, and passes CI. The site is ready only after the production checklist is signed off. This file does not authorise implementation; the next action is owner review of the requirements and proposed design system.

Agent discovery note: this file is named Agent.md as requested. Some coding agents discover AGENTS.md automatically instead; if the selected agent requires that convention, rename or copy this specification to AGENTS.md at the repository root without diverging the two versions.


<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
