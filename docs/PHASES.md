# Sewasew Design — build plan by phase

Source: *Sewasew Design — E-Commerce Website Proposal* (Robel Hindeya, 6 Dec 2026).
Each phase ends with a review; Sewasew's sign-off opens the next one.

| # | Phase | Proposal output | Status in this repo |
|---|-------|-----------------|---------------------|
| 1 | Discovery and planning | Sitemap and feature scope | Done: `docs/phase-1-discovery.md` |
| 2 | UX and visual design | Designs for home, collection, product, shop the look, cart, checkout (desktop and mobile) | Done: design tokens in `src/app/globals.css`, style guide in `docs/phase-2-design.md`, live page at `/style-guide` |
| 3 | Development | Storefront, commerce engine, admin, payment, shipping, email, Gemini assistant | Storefront, cart, checkout, Chapa module, Gemini assistant and admin preview built. Real database, auth and email still to do (see below) |
| 4 | Content and products | First product batch, story pages | Waiting on Sewasew photography and copy. Placeholder catalogue in `src/lib/catalog.ts` |
| 5 | Testing and refinement | Devices, test payments, chatbot language review, speed, security | Not started: needs Chapa test account and native Amharic / Afaan Oromoo reviewers |
| 6 | Launch | Domain, hosting, monitoring, training | Not started |
| 7 | Post-launch support | 30 days of fixes | Not started |

## Phase 3: what is built, what is left

Built:
- Storefront pages from the page map: home, collection with filters, product detail, shop the look, gifts, our story and craft, cart drawer, 3-step checkout, account (wishlist and orders), search, size guide, shipping and returns, FAQ, contact.
- Two-level header with mega menu (product / occasion / colour columns and two image tiles), currency selector, search, wishlist and bag.
- Multi-currency display from one USD base price (`src/lib/currency.ts`). Rates are fixed placeholders.
- Payment as a swappable module (`src/lib/payments/`): Chapa when `CHAPA_SECRET_KEY` is set, otherwise a demo provider that completes the order locally.
- Gemini chat assistant (`/api/chat`): server-side key, grounded in the catalogue and policies, English / Amharic / Afaan Oromoo selector, handoff links to WhatsApp, Telegram and email, simple rate limit. Without `GEMINI_API_KEY` it answers from a small built-in FAQ.
- Admin preview (`/admin`, password from `ADMIN_PASSWORD`): read-only dashboard, orders, products, collections, discounts, shipping zones and assistant chat logs.

Left for Phase 3 proper (needs decisions or accounts from Sewasew):
- Commerce engine and PostgreSQL (proposal recommends an open-source headless engine such as Medusa). The catalogue lives behind `src/lib/catalog.ts` so it can be swapped for API calls.
- Real customer accounts and hardened admin login.
- Transactional email (order confirmation, shipping, abandoned cart).
- Chapa webhook verification against a live test account.
- Editing in admin (products, FAQ, assistant content); bulk import; sales reports.
- Newsletter and contact forms show a confirmation but do not send anywhere yet (needs the email service).
- Orders, chat logs and the rate limiter live in server memory and reset on restart.
