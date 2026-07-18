# Yuva — Release Verification

Release date: 18 July 2026

Cloudflare Worker: `yuva-skincare`

Worker version: `67024fc2-1c00-424d-a640-416766a8c7f2`

## Green automated gates

- Clean `npm ci` from the lockfile
- TypeScript: pass
- ESLint: pass
- Unit/domain: 37 passed
- Local production browser/accessibility matrix: 42 passed
- Live Cloudflare browser/accessibility matrix: 42 passed
- Browsers: Chromium, Firefox, and mobile WebKit
- Automated axe scans: no critical or serious findings on covered routes
- Production build and OpenNext Worker bundle: pass
- Production dependency audit: zero vulnerabilities
- Secret scan: no private credential committed

## Live backend and security checks

- Health and database connectivity: 200
- Catalogue: three correct SKUs and JPG paths
- Full COD lifecycle: checkout, confirmation, tracking, seller login, Packed, Cancelled, logout
- Idempotent retry: same order returned
- Changed payload with reused key: 409 conflict
- Quantity six: rejected
- Unsupported order method: 405
- Cross-origin order: 403
- Wrong content type: 415
- Oversized body: 413
- Seller API without session: 401
- Wrong tracking contact: generic 404
- Invalid seller login burst: five 401 responses, then 429
- Tracking enumeration burst: 20 generic 404 responses, then 429
- Direct anonymous table read/write privileges: denied
- RLS enabled on every store/private table
- Required foreign keys, checks, and lookup indexes present

## Production state after test cleanup

- 250 ml inventory: 100
- 500 ml inventory: 100
- 750 ml inventory: 100
- Open tagged test orders: 0
- Negative inventory rows: 0
- Inventory-ledger net change: 0

## Mobile performance

- TTFB: 715 ms
- FCP: 976 ms
- LCP: 1,168 ms
- CLS: 0
- Horizontal overflow: 0 px
- Initial transfer: 576 KB, reduced from 3,148 KB after image optimization

## External business gates

Engineering cannot truthfully close the following without owner-provided facts or evidence: legal business name/address, support phone, grievance contact, final policy commitments, manufacturer-approved INCI, mandatory packaging declarations, claim certificates/studies, and brand clearance. Unverified claims and invented testimonials are intentionally absent from the release.
