# Yuva Skincare

Yuva is a full-stack, mobile-first D2C storefront for one moisturizer in three sizes. It supports guest shopping, persistent cart, cash-on-delivery checkout, private order tracking, inventory-safe order creation, and a protected seller dashboard.

Live store: [yuva-skincare.dharmesh-manglani-iitr.workers.dev](https://yuva-skincare.dharmesh-manglani-iitr.workers.dev)

## Catalogue

- 250 ml — ₹500
- 500 ml — ₹900
- 750 ml — ₹1,200
- Free shipping across India
- Five-unit maximum per SKU
- Cash on delivery for the MVP

Prices are stored as integer paise and recalculated by the server. Initial inventory is 100 units per SKU.

## What is included

- Responsive Sikkim-inspired landing page with SKU-specific photography
- Persistent cart with server-enforced quantity and pricing rules
- Two-step guest checkout with Indian phone, email, address, and PIN validation
- Idempotent COD order creation and atomic inventory deduction
- Order confirmation and private tracking by order number plus email or phone
- Masked customer details in the tracking response
- Password-protected seller dashboard for orders, status transitions, and inventory
- Append-only order history and inventory ledger
- Shipping, returns, privacy, and terms pages
- CSP, security headers, bounded JSON, same-origin protection, throttling, and sanitized logs
- Unit, browser, mobile, accessibility, API-security, and performance checks

## Architecture

- **Frontend and API:** Next.js 16, React 19, and TypeScript
- **Hosting:** Cloudflare Workers through OpenNext
- **Database:** Supabase PostgreSQL
- **Authorization:** locked tables with RLS plus narrow security-definer RPCs protected by a Cloudflare-only secret
- **Payments:** COD only; no online gateway is enabled

See [Yuva system design](docs/yuva-system-design.md), [phased implementation plan](docs/yuva-implementation-plan.md), [test plan](docs/test-plan.md), and [release results](docs/yuva-release-results.md).

## Local setup

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Required server configuration:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `YUVA_API_SECRET`
- `YUVA_TEST_ADMIN_PASSWORD` for the seller E2E flow only

Never commit `.env.local`, Cloudflare secrets, or seller credentials.

## Verification

```bash
npm run typecheck
npm run lint
npm run test
npm run test:e2e
npm run build
PLAYWRIGHT_BASE_URL=https://your-release.example npm run test:perf
```

The July 18, 2026 release passed 37 unit/domain tests and 42 production browser/accessibility tests across Chromium, Firefox, and mobile WebKit. `npm audit --omit=dev` reported zero vulnerabilities.

## Deployment

Apply the reviewed SQL migrations in `supabase/migrations`, configure the three server bindings as Cloudflare secrets, then run:

```bash
npm run deploy
```

The seller password is not stored in source. On the original development Mac it is saved in Keychain under `Yuva Seller Dashboard`.

## Commercial-content gate

The application deliberately does not publish certification, clinical, dermatologist, vegan, cruelty-free, ingredient, or customer-review claims without evidence. Before fulfilling commercial orders, provide and review the legal business identity/address, support and grievance contacts, final policy terms, manufacturer-approved INCI list, packaging declarations, and evidence for every product claim.
