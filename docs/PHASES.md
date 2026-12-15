# Sewasew Design — build plan by phase

Source: *Sewasew Design — E-Commerce Website Proposal* (Robel Hindeya, 6 Dec 2026).
Each phase ends with a review; Sewasew's sign-off opens the next one.

| # | Phase | Proposal output | Status in this repo |
|---|-------|-----------------|---------------------|
| 1 | Discovery and planning | Sitemap and feature scope | Done: `docs/phase-1-discovery.md` |
| 2 | UX and visual design | Designs for home, collection, product, shop the look, cart, checkout (desktop and mobile) | Done: design tokens in `src/app/globals.css`, live style guide at `/style-guide`. Sewasew's logo in place (15 Dec 2026): header, footer, admin, tab icons and link previews |
| 3 | Development | Storefront, commerce engine, admin, payment, shipping, email, Gemini assistant | Storefront, cart, checkout, Chapa module, Gemini assistant, accounts with roles, admin dashboard, design-your-own builder and delivery tracker built (browser storage). Database, server auth and email still to do (see below) |
| 4 | Content and products | First product batch, story pages | Brand photography in place (15 Dec 2026): home, About, Our story, collections, craft pages, sign-in and link previews use Sewasew's 12 photos. Still waiting on per-product photos (cards use illustrations), confirmed photo rights and final copy. Placeholder catalogue in `src/lib/catalog.ts` |
| 5 | Testing and refinement | Devices, test payments, chatbot language review, speed, security | Automated pass done (14 Dec 2026): all 111 internal pages load, browser tests on desktop and phone pass, Lighthouse 90–99 performance and 100 accessibility / best practices / SEO on key pages, security headers set. Still needs a Chapa test account, real-device checks and native Amharic / Afaan Oromoo reviewers |
| 6 | Launch | Domain, hosting, monitoring, training | Not started |
| 7 | Post-launch support | 30 days of fixes | Not started |

## Phase 3: what is built, what is left

Built:
- Storefront pages from the page map: home, collection with filters, product detail, shop the look, gifts, our story and craft, cart drawer, 3-step checkout, search, size guide, shipping and returns, FAQ, contact, branded 404.
- Brand pages: About (`/about`), Our story (`/story`), and the motto "You dream it. We weave it." (`src/lib/brand.ts`).
- Design your own (`/design`): six-step builder with a live preview (front, back, close-up), estimate in the chosen currency, measurement checks, and sending the design to WhatsApp or Telegram.
- Delivery tracker (`/track`): timeline for orders and designs, courier and tracking number with links for DHL, FedEx and UPS.
- Accounts: sign in, create account, sign out. Roles: customer, admin, super admin (the first account in a browser). Customer account with orders, designs and quote acceptance, wishlist and profile.
- Admin (`/admin`): overview, orders (status, tracking, mark paid), custom designs (quotes and production), customers, catalogue. Super admin adds users and roles, and settings.
- Floating WhatsApp and Telegram buttons on every page, plus the Gemini assistant (`/api/chat`): server-side key, grounded in the catalogue and policies, English / Amharic / Afaan Oromoo, handoff links. Without `GEMINI_API_KEY` it answers from a built-in FAQ.
- Two-level header with mega menu, currency selector, search, account menu, wishlist and bag.
- Multi-currency display from one USD base price. Rates are fixed placeholders.
- Payment as a swappable module (`src/lib/payments/`): Chapa when `CHAPA_SECRET_KEY` is set, otherwise a demo provider. The server recomputes every total and verifies payment status by reference.

Left for Phase 3 proper (needs decisions or accounts from Sewasew):
- Database (proposal: PostgreSQL behind an open-source headless engine such as Medusa). Until then accounts, orders and designs live in each visitor's browser, so admins only see what was created in their own browser.
- Server-side auth with password reset and email verification.
- Transactional email (order confirmation, quote ready, shipping, abandoned cart).
- Chapa webhook verification against a live test account.
- Editing products, FAQ and assistant content in admin; bulk import; sales reports.
- Newsletter and contact forms show a confirmation but do not send anywhere yet (needs the email service).
- Sewasew's real WhatsApp number and Telegram username (set `NEXT_PUBLIC_WHATSAPP_NUMBER` and `NEXT_PUBLIC_TELEGRAM_USERNAME`).
