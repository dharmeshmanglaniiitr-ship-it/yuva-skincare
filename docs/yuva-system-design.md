# Yuva — High-Level System Design

## Request flow

1. A customer opens the Next.js storefront on Cloudflare Workers.
2. The browser calls same-origin Next.js route handlers; it never receives a privileged database key.
3. The Worker validates and bounds the request, hashes the request fingerprint, and calls a narrow Supabase RPC with a server-only shared secret.
4. PostgreSQL validates price, stock, quantity, and customer fields again inside one transaction.
5. The database writes the order, snapshots purchased items, deducts stock, records the inventory movement, and appends the initial status history.

## Data model

- `products` and `variants`: catalogue identity, size, price, image, and active state.
- `inventory`: available quantity and optimistic-lock version per variant.
- `orders`: customer/delivery snapshot, total, status, idempotency key, and version.
- `order_items`: immutable SKU, size, unit-price, quantity, and line-total snapshots.
- `order_status_history`: append-only fulfilment events.
- `stock_movements`: append-only inventory ledger.
- `private.app_configuration`: hashed Worker secret and seller password.
- `private.admin_sessions`: hashed, expiring, revocable seller sessions.
- `private.rate_limits`: server-side abuse counters.

## Integrity decisions

- Money uses integer paise, avoiding floating-point rounding.
- Inventory rows are locked while an order is created, preventing overselling.
- An idempotency key returns the original order on a safe retry and rejects a changed payload.
- Cancelling restores inventory exactly once through permitted state transitions.
- Catalogue changes do not rewrite historical order-item snapshots.
- Seller edits use version checks to detect stale concurrent updates.

## Security boundary

- RLS is enabled on every store table and direct anonymous table privileges are revoked.
- Public RPCs expose only required operations; sensitive RPCs require the hashed Cloudflare-only secret.
- Seller sessions are random, stored only as hashes, sent in `HttpOnly`, `SameSite=Strict`, HTTPS-secure cookies, and revoked on logout.
- Tracking needs both the non-sequential order number and checkout contact, then returns masked contact details and no address lines.
- CSP, framing protection, content-type checks, body limits, same-origin checks, throttling, and generic errors reduce common web risks.

## Scaling path

The transactional schema already supports more products, payment events, courier webhooks, and customer accounts without replacing order or inventory tables. Add those capabilities as separate adapters and event records. Keep financial, fulfilment, and inventory history append-only, and use a queue for retryable email/courier work when order volume grows.
