# Yuva Skincare

Yuva Skincare is a mobile-friendly storefront prototype for a premium organic moisturizer brand inspired by Sikkim, India.

The experience is designed around one moisturizer offered in three sizes:

- 250 ml — ₹500
- 500 ml — ₹900
- 750 ml — ₹1,200

## Product context

The website introduces Yuva's nature-led brand story and gives customers a short path from product discovery to a cash-on-delivery order. It is intended as the design and interaction foundation for a future full-stack D2C skincare store.

## Current experience

- Responsive landing page
- SKU-specific product photography
- Product and ingredient storytelling
- Testimonials and FAQs
- Cart with a five-unit limit per SKU
- Guest address form
- Cash-on-delivery checkout
- Order confirmation
- Prototype order tracking
- Free India-wide shipping messaging

## Current status

This repository contains a frontend prototype. Cart, checkout, confirmation, and tracking interactions run in the browser; no production database, live payment gateway, courier integration, customer authentication, or seller dashboard is connected yet.

Product claims, ingredients, testimonials, policies, inventory, and fulfilment data remain provisional and must be verified before a commercial launch.

## Preview locally

Open `index.html` in a browser. No installation or build step is required.

## Planned production architecture

The approved direction is Next.js with TypeScript, Cloudflare Workers for hosting, and Supabase/PostgreSQL for products, inventory, orders, and status history. The initial public payment method will be cash on delivery.
