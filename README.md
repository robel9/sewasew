# Sewasew Design — e-commerce storefront

Built from *Sewasew Design — E-Commerce Website Proposal* (6 Dec 2026), phase by phase.
See `docs/PHASES.md` for status, `docs/phase-1-discovery.md` for sitemap and scope, `/style-guide` for the design system.

## Run

```bash
npm install
cp .env.example .env.local   # optional keys, see below
npm run dev                  # http://localhost:3000
```

| Variable | Effect when set | Without it |
|---|---|---|
| `NEXT_PUBLIC_WHATSAPP_NUMBER` (digits with country code) | WhatsApp buttons open a chat with Sewasew | Buttons open WhatsApp without a recipient |
| `NEXT_PUBLIC_TELEGRAM_USERNAME` (no `@`) | Telegram buttons open Sewasew's chat | Buttons open Telegram's home page |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Contact links | Placeholder address |
| `GEMINI_API_KEY` | Chat assistant answers with Gemini (server-side only) | Built-in FAQ answers |
| `CHAPA_SECRET_KEY` | Checkout redirects to Chapa's hosted payment page | Demo provider completes orders without charging |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, sitemap, Chapa return URL | localhost |
| `NEXT_PUBLIC_GA_ID` | GA4 after cookie consent | No analytics |

`GET /api/status` reports which of these are configured (as on/off flags, never the values). The admin Settings page shows the same.

Test discount codes: `WELCOME10`, `MESKEL15`, `GIFT20`.

## Accounts and roles (no database yet)

Accounts, orders and custom designs are stored in the visitor's browser (`localStorage`), so each browser has its own data until a database is connected.

- **The first account created in a browser becomes the super admin.** Create it at `/sign-in?mode=up`.
- **Super admin**: everything an admin can do, plus Users & roles (promote, disable, delete, create staff accounts) and Settings (configuration status, export, remove sample data).
- **Admin**: `/admin` dashboard — orders (status, tracking number, mark paid), custom designs (send quote, production status, tracking), customers, catalogue.
- **Customer**: `/account` — orders, designs (accept or decline quotes), wishlist, profile and password.
- Passwords are salted and hashed (SHA-256, WebCrypto) before they are stored. This is a demo safeguard, not production security: real accounts need the database and server-side auth.
- In the admin, **Load sample data** adds example orders and designs so every screen can be tried.

## Pages added for the brand

- `/about` — who Sewasew is, the motto, four promises, how a piece is made, visit and contact
- `/story` — five chapters, the makers, craft carousel
- `/design` — design-your-own builder: garment, fabric, tibeb pattern and placement, embroidery, sleeves, measurements, then send for a quote (also by WhatsApp or Telegram)
- `/track` — delivery tracker for orders (`SW-…`) and designs (`SD-…`), with courier links
- `/sign-in`, `/account`, `/admin`

The motto ("You dream it. We weave it.") and brand lines live in `src/lib/brand.ts`.

## Where things live

- `src/lib/catalog.ts` — placeholder products, looks, crafts, collections (swap for commerce engine)
- `src/lib/commerce.ts` — currencies, shipping zones, discounts, totals (shared client/server)
- `src/lib/auth.tsx` — browser accounts, roles, sign in and out
- `src/lib/store.tsx` — cart, wishlist, orders, designs (persisted in the browser)
- `src/lib/design.ts` — builder options, prices and measurement checks
- `src/lib/payments/` — swappable payment providers (Chapa, demo)
- `src/lib/policies.ts` — FAQ, policy drafts and contact links; also grounds the chat assistant
- `src/app/api/chat` — Gemini assistant; `src/app/api/checkout` — server-recomputed totals + payment start; `src/app/api/checkout/verify` — payment status by reference
- `src/components/ProductArt.tsx` — illustrated stand-ins until product photography (Phase 4)
