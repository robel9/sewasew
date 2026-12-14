# Phase 1 — Discovery and planning

Approves: **sitemap and feature scope**. Category names are placeholders until the kickoff workshop.

## Sitemap

```
/                          Home: campaign hero, shop by occasion, new arrivals, shop the look, craft teaser, gifting, newsletter
/collections/[slug]        Collection: category tiles, filter bar with live count, product grid
  women, men, kids, sale, new, wedding, holiday, everyday
/products/[slug]           Product detail: gallery, colour + size, fabric and care, size guide, delivery estimate, complete the look, reviews
/looks                     All outfits
/looks/[slug]              Shop the look: photo hotspots, items list, bundle price, add all, wishlist all
/gifts                     Shop by recipient and by price, gift message, gift card
/story                     Our story, figures supplied by Sewasew
/craft/[slug]              One page per craft (tibeb, shemma weaving, embroidery, netela)
/search?q=                 Instant search with filters and sort
/checkout                  Details → shipping → payment (3 steps, guest allowed)
/checkout/success          Order confirmation
/account                   Orders, addresses, wishlist
/size-guide  /shipping-returns  /faq  /contact  /appointments  /legal/privacy  /legal/terms
/admin                     Admin dashboard
/api/chat                  Gemini assistant (server)
/api/checkout              Payment initialisation (server)
```

## Mega menu

Top level: Women, Men, Kids, Gifting, Sale. Each opens three columns (By product, By occasion, By colour) beside two editorial tiles that change with campaigns.

## Feature scope (launch)

| Area | In scope |
|------|----------|
| Catalogue | Size and colour variants, SKUs, stock, collections, sale prices, bundles, New / Sale badges |
| Browsing | Mega menu, category tiles, filters (size, colour, fabric, price, occasion), sort, count, instant search |
| Product | Gallery with zoom, fabric and care, size guide cm/in, delivery estimate, complete the look, reviews |
| Shop the look | Hotspots, items list, combined price, add all to bag, wishlist all |
| Cart | Slide-out mini cart, quantity, discount codes, gift message, order note |
| Checkout | Guest checkout, address, shipping zones, duty notice, summary, payment |
| International | Currency selector, shipping zones, duties payable on delivery, size guide |
| Payments | Chapa at launch (cards, PayPal, telebirr, CBE Birr); module can be swapped |
| AI assistant | Gemini, EN / AM / OM, grounded answers, human handoff |
| Contact | WhatsApp and Telegram buttons, contact form, FAQ |
| Admin | Products, collections, orders, customers, discounts, shipping zones, banners |

Out of scope: extra languages for the site pages, mobile app, new integrations (quoted separately).

## Data model (for the commerce engine)

- **Product**: id, slug, name, description, category (women/men/kids/unisex), fabric, craft, occasions[], badges[], price (USD base), compareAt, images[], fitNotes, care, colours[] → **Variant** (sku, colour, size, stock)
- **Collection**: slug, title, description, rule (category / occasion / tag)
- **Look**: slug, title, image, hotspots[{productId, x, y}], bundleDiscount
- **Craft**: slug, title, body, image, productIds
- **Order**: number, email, items[], shippingAddress, shippingZone, currency, totals, payment {provider, reference, status}, giftMessage, note, status
- **ShippingZone**: name, countries[], flat rate, free-shipping threshold, delivery estimate
- **Discount**: code, type (percent/fixed), value, minimum

## Open questions for Sewasew (kickoff)

1. Final category names and the first 100 products / 8 collections.
2. Chapa account: settlement currency, international card limits.
3. Does Sewasew offer made-to-measure or an Addis Ababa showroom?
4. Figures for the Our Story section that Sewasew can state accurately.
5. Shipping zones and rates; courier choice.
6. Native reviewers for Amharic and Afaan Oromoo chat answers.
