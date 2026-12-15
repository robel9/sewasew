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

## Photos

The brand photos live in `src/assets/photos/` (WebP, converted from the originals Sewasew sent; small originals were enlarged 2x so they stay sharp on large screens). `src/lib/photos.ts` names each photo, gives it alt text and a focus point, and lists the close-ups, collection headers and craft pictures. `src/components/Photo.tsx` shows a photo with Next.js image optimisation.

| File | Used on |
|------|---------|
| `taupe-tibeb-dress` | Home hero, About hero, Women collection, sign-in, embroidery close-up |
| `charcoal-tibeb-dress` | Home hero, Holidays tile and collection, About motto, tibeb close-up and page |
| `white-embroidered-kemis` | Home hero, Women tile, About hero, New in, netela craft, neckline close-up |
| `white-gabi-crosses` | Home hero, Church tile, Netela & accessories collection |
| `wedding-couple` | Wedding tile and collection, made-to-measure page, Women menu |
| `tibeb-jacket-family` | Men tile and collection |
| `tibeb-bomber-sewasew`, `tibeb-hoodies` | Home "Tibeb, every day", Our story |
| `hand-spinning-cotton`, `cotton-gabi-water-jar`, `cotton-gabi-herder`, `elder-shemma-gabi` | Our story, About, home story section, shemma craft |

Before launch, confirm Sewasew may use each photo. `white-gabi-crosses` carries a photographer's watermark ("Sam Studio" with a phone number); ask the photographer for permission and a clean copy rather than cropping it out. The documentary photos (spinning, gabi, elder) are captioned as craft context, not as Sewasew's own artisans. Product cards still use the illustrated stand-ins until each product is photographed.

The link preview image is `src/app/opengraph-image.jpg` (the logo between two photos).

## Logo

Sewasew's logo (`src/assets/brand/sewasew-logo-original.png`) is redrawn as vector files so it stays sharp at any size:

| File | What | Used on |
|------|------|---------|
| `sewasew-logo.svg` | The full logo as drawn: netela symbol, SEWASEW, DESIGN | Footer, link preview, style guide |
| `sewasew-lockup.svg` | The same parts side by side | Header, phone menu, admin |
| `sewasew-symbol.svg` | The netela symbol alone | Style guide; the tab icons use it too |

The files are in `src/assets/brand/` (used by `src/components/Logo.tsx`) and copied to `public/brand/` for anyone who needs a link, along with a 1000px PNG: `/brand/sewasew-logo.svg`, `/brand/sewasew-logo.png`, `/brand/sewasew-lockup.svg`, `/brand/sewasew-symbol.svg`. The tab icons are `src/app/icon.svg` (brighter in dark mode), `src/app/favicon.ico` and `src/app/apple-icon.png` (iPhone home screen). The symbol was rebuilt from straight lines and the wordmark traced from the logo image; "DESIGN" is set in Lato Light, which matches the original. If Sewasew has the designer's vector file (AI, EPS, SVG or PDF), replace these with it.

Colours: crimson `#b71f4f` (`--brand`), crossbar `#8a2246` (`--brand-deep`), DESIGN grey `#9b9b9b`.

## Look and type

The design is taken from the logo rather than from a template:

- **Type.** Headings, menus, buttons, labels and prices use **Sewasew**, a font drawn from the logo's own letters (the E without a stem, the open A, the split W). Reading text uses **Lato**, the face of "DESIGN" in the logo, because long paragraphs in wide capitals are hard to read. Amharic uses Noto Sans Ethiopic.
- **Colour.** Cotton white pages, warm ink text, and the logo's crimson for every action (buttons, links, the announcement bar, selected states).
- **Shape.** The 45° cut at the top of the netela symbol is on buttons and photographs. The netela's fringe marks section labels and active menu items, and runs along the foot of every page.
- **Pattern.** A woven tibeb band (`.weave`) sits between the hero photo and its words, above the newsletter, and at the top of the phone menu.

The font files are `public/fonts/Sewasew-Regular.woff2` and `Sewasew-Medium.woff2` (about 6 KB each). They are built by `scripts/build-font.py`, which has the letter drawings, spacing and kerning:

```
pip install shapely fonttools brotli
python3 scripts/build-font.py public/fonts
```

The font has capitals only, like the logo (lowercase shows as capitals), plus figures and common punctuation. If the designer used a commercial font for the logo and Sewasew has a licence for it, it can replace this one: change the `@font-face` rules at the top of `src/app/globals.css`.

The tokens (colours, cut size, fonts) are at the top of `src/app/globals.css`; `/style-guide` shows them.

## Where things live

- `src/lib/catalog.ts` — placeholder products, looks, crafts, collections (swap for commerce engine)
- `src/lib/commerce.ts` — currencies, shipping zones, discounts, totals (shared client/server)
- `src/lib/auth.tsx` — browser accounts, roles, sign in and out
- `src/lib/store.tsx` — cart, wishlist, orders, designs (persisted in the browser)
- `src/lib/design.ts` — builder options, prices and measurement checks
- `src/lib/payments/` — swappable payment providers (Chapa, demo)
- `src/lib/policies.ts` — FAQ, policy drafts and contact links; also grounds the chat assistant
- `src/app/api/chat` — Gemini assistant; `src/app/api/checkout` — server-recomputed totals + payment start; `src/app/api/checkout/verify` — payment status by reference
- `src/components/ProductArt.tsx` — illustrated product stand-ins until each product is photographed (Phase 4)
- `src/lib/photos.ts`, `src/components/Photo.tsx` — brand photography (see Photos)
- `src/assets/brand/`, `src/components/Logo.tsx` — the logo (see Logo)
- `public/fonts/`, `scripts/build-font.py` — the Sewasew font (see Look and type)
- `src/lib/site.ts` — the public site address (`NEXT_PUBLIC_SITE_URL`, or the Vercel production domain)
