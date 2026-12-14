# Sewasew Design — e-commerce storefront

Built from *Sewasew Design — E-Commerce Website Proposal* (6 Dec 2026), phase by phase.
See `docs/PHASES.md` for status, `docs/phase-1-discovery.md` for sitemap and scope, `/style-guide` for the Phase 2 design system.

## Run

```bash
npm install
cp .env.example .env.local   # optional keys, see below
npm run dev                  # http://localhost:3000
```

| Variable | Effect when set | Without it |
|---|---|---|
| `GEMINI_API_KEY` | Chat assistant answers with Gemini (server-side only) | Built-in FAQ answers |
| `CHAPA_SECRET_KEY` | Checkout redirects to Chapa's hosted payment page | Demo provider completes orders without charging |
| `ADMIN_PASSWORD` (8+ chars) | Enables `/admin` | Admin locked |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, sitemap, Chapa return URL | localhost |
| `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_TELEGRAM_USERNAME`, `NEXT_PUBLIC_CONTACT_EMAIL` | Handoff and contact links | Placeholders |
| `NEXT_PUBLIC_GA_ID` | GA4 after cookie consent | No analytics |

Test discount codes: `WELCOME10`, `MESKEL15`, `GIFT20`.

## Where things live

- `src/lib/catalog.ts` — placeholder products, looks, crafts, collections (swap for commerce engine)
- `src/lib/commerce.ts` — currencies, shipping zones, discounts, totals (shared client/server)
- `src/lib/payments/` — swappable payment providers (Chapa, demo)
- `src/lib/policies.ts` — FAQ and policy drafts; also grounds the chat assistant
- `src/app/api/chat` — Gemini assistant; `src/app/api/checkout` — server-recomputed totals + payment start
- `src/components/ProductArt.tsx` — illustrated stand-ins until product photography (Phase 4)
