# Yuva Skincare — End-to-End Test Plan

This document is the build contract for the production Yuva store. Development follows a closed loop:

1. Implement the smallest feature slice.
2. Run the relevant automated tests.
3. Inspect the failure and its root cause.
4. Fix the product or the test when the expectation is incorrect.
5. Rerun the affected tests and the regression suite.
6. Continue only when the required gate is green.

The developer fixes ordinary implementation failures without asking the product owner. Product-owner input is required only when a missing business fact cannot be derived safely, such as the legal business address or evidence supporting a medical/cosmetic claim.

## Test levels

- **Unit:** One function or rule in isolation.
- **Component:** One UI component with simulated user input.
- **Integration:** Multiple layers together, such as API + Supabase.
- **E2E:** A complete customer or seller journey in a real browser.
- **Smoke:** A short check that the deployed live system is reachable and its critical paths respond.
- **Manual:** Human review where automation is insufficient, especially visual quality and legal content.

## Priority and release policy

- **P0 — launch blocker:** All must pass before real customers can order.
- **P1 — required:** All must pass unless a written exception explains the impact and mitigation.
- **P2 — improvement:** May be deferred without breaking the core order journey.

Release gates:

- 100% of P0 tests pass.
- 100% of P1 automated tests pass.
- No critical or high-severity security finding remains open.
- No critical or serious automated accessibility violation remains open.
- Database migrations apply cleanly to an empty test database and the connected production project.
- Production smoke tests pass after deployment.
- Automated tests never create uncontrolled fake orders in production.

## Approved product invariants

- Product: Yuva Organic Moisturizer.
- SKUs: 250 ml at ₹500, 500 ml at ₹900, and 750 ml at ₹1,200.
- Prices include GST.
- Initial inventory is 100 units per SKU.
- Maximum quantity is five units per SKU; up to 15 total units is valid.
- India-only shipping to valid six-digit PIN codes.
- Shipping is free with no minimum order.
- Guest checkout only.
- Cash on delivery is the only enabled payment method.
- Tracking uses order number plus the checkout email or phone.
- Fulfilment flow: Confirmed → Packed → Shipped → Out for delivery → Delivered.
- Seller dashboard is protected and supports orders, inventory, and fulfilment updates.
- Frontend/backend: Next.js + TypeScript on Cloudflare Workers.
- Database: Supabase PostgreSQL.

## Automation approach

- Run fast TypeScript, unit, component, and Worker-runtime tests on every implementation loop.
- Run API/database integration tests against an isolated test database.
- Run browser E2E tests across desktop and mobile layouts before deployment.
- Run accessibility checks on every customer and seller page, including states revealed after interaction.
- Run a production build before deployment.
- After deployment, run read-only smoke tests plus one explicitly tagged COD test order only when production test-order cleanup is enabled.

Cloudflare recommends its Workers Vitest integration for unit and integration tests inside the Workers runtime. Browser journeys use Playwright, and accessibility automation uses axe-core. Automated accessibility checks are supplemented by keyboard and visual review.

## Test data

Use deterministic test customers that are clearly non-real:

- Name: `Yuva Test Customer`
- Email: `qa+yuva@example.com`
- Phone: `9999999999`
- Address: `Test Order — Do Not Fulfil, 1 Test Lane`
- City: `Gangtok`
- State: `Sikkim`
- PIN: `737101`

Every automated order must contain a test marker and must be removable without affecting genuine orders.

---

## A. Build, configuration, and deployment

| ID | Pri | Level | Test | Expected result |
|---|---|---|---|---|
| DEP-001 | P0 | Automated | Install dependencies from the committed lockfile | Installation completes without untracked lockfile changes |
| DEP-002 | P0 | Automated | Run TypeScript validation | No type errors |
| DEP-003 | P0 | Automated | Run production build for Cloudflare | Worker-compatible build succeeds |
| DEP-004 | P0 | Integration | Start app without required Supabase variables | Startup/request fails clearly without leaking secret values |
| DEP-005 | P0 | Integration | Start app with valid environment variables | Product and health endpoints respond successfully |
| DEP-006 | P0 | Integration | Apply migrations to an empty test database | All tables, constraints, functions, indexes, and policies are created |
| DEP-007 | P0 | Integration | Re-run already-applied migrations | No duplicate objects or destructive changes occur |
| DEP-008 | P0 | Smoke | Open deployed Cloudflare URL | HTTPS page loads with no certificate or redirect error |
| DEP-009 | P1 | Smoke | Request `/api/health` after deployment | Returns healthy app and database status without private details |
| DEP-010 | P1 | Automated | Scan repository and browser bundles for secrets | No service-role key, database password, token, or private credential appears |
| DEP-011 | P1 | Smoke | Request a nonexistent route | Branded 404 response is returned |
| DEP-012 | P1 | Smoke | Refresh cart, checkout, tracking, and seller routes | Routes load directly rather than returning Cloudflare 404 errors |

## B. Landing page, catalogue, and content

| ID | Pri | Level | Test | Expected result |
|---|---|---|---|---|
| CAT-001 | P0 | Integration | Fetch active catalogue | Exactly three active SKUs are returned |
| CAT-002 | P0 | Automated | Validate catalogue prices | ₹500, ₹900, and ₹1,200 are returned as integer paise internally |
| CAT-003 | P0 | E2E | Open landing page | Hero, product catalogue, story, ingredients, testimonials, FAQs, and footer appear |
| CAT-004 | P0 | E2E | Inspect each product card | Correct size, price, photograph, and `Add to Cart` button appear |
| CAT-005 | P0 | E2E | Compare card image with SKU | 250/500/750 ml cards show their respective bottle photograph |
| CAT-006 | P0 | Integration | Change a price in Supabase | Store displays the new price without editing frontend code |
| CAT-007 | P0 | Integration | Mark a SKU inactive | SKU cannot be ordered and is hidden or clearly unavailable |
| CAT-008 | P1 | E2E | Use header navigation | Each link reaches the correct page or section |
| CAT-009 | P1 | E2E | Use footer links | Shipping, returns, privacy, and terms pages open correctly |
| CAT-010 | P1 | E2E | Load page with images disabled or failed | Useful alt text remains and layout does not break |
| CAT-011 | P1 | Automated | Inspect customer-facing CTA text | Product buttons say exactly `Add to Cart`; no size is repeated in the button |
| CAT-012 | P1 | Manual | Review landing copy | Sentences are concise, readable, and consistent with approved tone |
| CAT-013 | P1 | Manual | Review image quality | No stretched, pixelated, clipped-label, or mismatched SKU image appears |
| CAT-014 | P1 | E2E | Open on a slow network | A stable loading state appears without large layout shifts |

## C. Cart behaviour

| ID | Pri | Level | Test | Expected result |
|---|---|---|---|---|
| CART-001 | P0 | E2E | Add one 250 ml SKU | Cart count is one and line total is ₹500 |
| CART-002 | P0 | E2E | Add one of every SKU | Three lines appear and total is ₹2,600 |
| CART-003 | P0 | E2E | Add the same SKU repeatedly | Quantity increases rather than creating duplicate lines |
| CART-004 | P0 | Unit | Attempt quantity zero | Input is rejected or item is removed intentionally |
| CART-005 | P0 | Unit | Attempt negative quantity | Request is rejected |
| CART-006 | P0 | Unit | Attempt fractional quantity | Request is rejected |
| CART-007 | P0 | E2E | Set one SKU to five | Quantity five is accepted |
| CART-008 | P0 | E2E | Attempt six of one SKU | UI and server prevent quantity above five |
| CART-009 | P0 | Integration | Bypass UI and submit quantity six | Backend rejects the cart |
| CART-010 | P0 | E2E | Set all three SKUs to five | 15 units are accepted and total is ₹13,000 |
| CART-011 | P0 | E2E | Remove one line | Line, count, and totals update immediately |
| CART-012 | P0 | E2E | Remove final line | Empty-cart state appears and checkout is disabled |
| CART-013 | P0 | Automated | Calculate totals | Total equals sum of server-authoritative unit price × quantity |
| CART-014 | P0 | E2E | Review shipping and tax | Shipping shows Free; GST shows Included |
| CART-015 | P0 | Integration | Alter price in browser request | Backend ignores altered price and uses database price |
| CART-016 | P1 | E2E | Refresh page with non-empty cart | Cart is restored on the same device |
| CART-017 | P1 | E2E | Open new private-browser session | Previous customer cart is not exposed |
| CART-018 | P1 | Integration | SKU becomes unavailable after being added | Cart warns customer and blocks checkout for that SKU |

## D. Guest checkout validation

| ID | Pri | Level | Test | Expected result |
|---|---|---|---|---|
| CHK-001 | P0 | E2E | Checkout with valid cart and customer data | Address step advances to payment |
| CHK-002 | P0 | E2E | Submit empty required fields | Inline errors identify every required field |
| CHK-003 | P0 | Automated | Submit valid Indian mobile number | Accepted |
| CHK-004 | P0 | Automated | Submit short, long, alphabetic, or invalid-start phone | Rejected |
| CHK-005 | P0 | Automated | Submit valid email | Accepted and normalized safely |
| CHK-006 | P0 | Automated | Submit malformed email | Rejected |
| CHK-007 | P0 | Automated | Submit valid six-digit Indian PIN | Accepted |
| CHK-008 | P0 | Automated | Submit zero-leading, short, long, or alphabetic PIN | Rejected |
| CHK-009 | P0 | Integration | Submit excessively long field values | Rejected without database or Worker failure |
| CHK-010 | P0 | Security | Submit HTML/script/SQL-like strings | Stored and displayed as text; no execution or query manipulation occurs |
| CHK-011 | P0 | E2E | Review payment methods | COD is enabled; online methods are absent or disabled |
| CHK-012 | P0 | E2E | Submit without accepting policies | Order is not created and clear error appears |
| CHK-013 | P0 | E2E | Navigate back from payment | Address data remains available |
| CHK-014 | P1 | E2E | Submit form using keyboard only | Entire checkout works without a pointer |
| CHK-015 | P1 | E2E | Trigger a server validation error | Focus moves to or clearly announces the error |
| CHK-016 | P1 | E2E | Double-click Place order | Exactly one order is created |

## E. Order creation, pricing, and inventory

| ID | Pri | Level | Test | Expected result |
|---|---|---|---|---|
| ORD-001 | P0 | Integration | Create valid COD order | Order, address snapshot, items, and Confirmed history record are stored |
| ORD-002 | P0 | Integration | Inspect stored order number | It is unique, non-sequentially guessable, and customer-readable |
| ORD-003 | P0 | Integration | Inspect stored line items | Name, SKU, size, price, GST treatment, quantity, and totals are snapshotted |
| ORD-004 | P0 | Integration | Change catalogue price after purchase | Existing order retains original purchased price |
| ORD-005 | P0 | Integration | Create one-unit order | Correct SKU inventory decreases by one |
| ORD-006 | P0 | Integration | Create mixed order | Each SKU decreases by its ordered quantity |
| ORD-007 | P0 | Integration | Order final available unit | Order succeeds and SKU becomes unavailable |
| ORD-008 | P0 | Integration | Order when stock is zero | Order is rejected and inventory remains zero |
| ORD-009 | P0 | Concurrency | Two customers compete for final unit | Only one order succeeds; stock never becomes negative |
| ORD-010 | P0 | Integration | Force failure after inventory check | Transaction rolls back; no partial order or stock change remains |
| ORD-011 | P0 | Integration | Retry same idempotency key | Original order is returned; no duplicate or extra stock deduction occurs |
| ORD-012 | P0 | Integration | Reuse idempotency key with different cart | Request is rejected as a conflict |
| ORD-013 | P0 | Integration | Create order with nonexistent SKU | Request is rejected |
| ORD-014 | P0 | Integration | Create order with inactive SKU | Request is rejected |
| ORD-015 | P0 | E2E | Complete COD checkout | Confirmation shows order number, COD, free shipping, and correct total |
| ORD-016 | P1 | Integration | Seller cancels before shipment | Status becomes Cancelled and inventory is restored exactly once |
| ORD-017 | P1 | Integration | Cancel already-cancelled order | No duplicate inventory restoration occurs |
| ORD-018 | P1 | Integration | Delete product referenced by an order | Database prevents destructive loss or uses safe archival |

## F. Order tracking

| ID | Pri | Level | Test | Expected result |
|---|---|---|---|---|
| TRK-001 | P0 | E2E | Look up order with correct order number + email | Correct order appears |
| TRK-002 | P0 | E2E | Look up order with correct order number + phone | Correct order appears |
| TRK-003 | P0 | Integration | Use wrong contact information | Generic not-found response; no order details leak |
| TRK-004 | P0 | Integration | Use nonexistent order number | Generic not-found response |
| TRK-005 | P0 | Security | Repeatedly guess order numbers | Rate limit activates without revealing valid IDs |
| TRK-006 | P0 | E2E | View tracked order | Purchased SKUs, quantities, amounts, COD, and current status are correct |
| TRK-007 | P0 | E2E | View status history | Confirmed → Packed → Shipped → Out for delivery → Delivered appears in order |
| TRK-008 | P0 | Integration | Seller adds status update | Tracking reflects it after refresh |
| TRK-009 | P0 | Security | View tracking details | Email, phone, and address are masked or minimized |
| TRK-010 | P1 | E2E | Enter values with spaces/case differences | Safe normalization allows legitimate lookup |

## G. Seller authentication and dashboard

| ID | Pri | Level | Test | Expected result |
|---|---|---|---|---|
| ADM-001 | P0 | E2E | Open seller route while signed out | Redirected to seller login; no business/customer data appears |
| ADM-002 | P0 | Security | Login with invalid credentials | Access denied with generic error |
| ADM-003 | P0 | Security | Repeated invalid login | Rate limit or lockout activates |
| ADM-004 | P0 | E2E | Login with valid seller credentials | Dashboard opens securely |
| ADM-005 | P0 | Security | Inspect browser storage and URL | Password and sensitive session material are not exposed |
| ADM-006 | P0 | Security | Use expired or altered session | Access denied and user returns to login |
| ADM-007 | P0 | E2E | Log out | Session is invalidated; back navigation cannot reopen protected data |
| ADM-008 | P0 | E2E | View order list | Newest orders, number, customer, total, COD, and status are visible |
| ADM-009 | P0 | E2E | Open order detail | Items, address, contact, totals, and history are accurate |
| ADM-010 | P0 | Integration | Move Confirmed → Packed | Allowed and history entry is added |
| ADM-011 | P0 | Integration | Move Packed → Shipped → Out for delivery → Delivered | Each valid transition succeeds and is recorded |
| ADM-012 | P0 | Integration | Attempt Delivered → Packed | Rejected as invalid transition |
| ADM-013 | P0 | Integration | Attempt Cancelled → Shipped | Rejected |
| ADM-014 | P0 | E2E | Update inventory with valid nonnegative quantity | Inventory updates and catalogue availability follows |
| ADM-015 | P0 | Integration | Set inventory negative or non-integer | Rejected by UI and database constraint |
| ADM-016 | P1 | Integration | Two seller sessions edit same order | Conflict is detected or later write cannot silently corrupt history |
| ADM-017 | P1 | E2E | Filter orders by number/status/contact | Correct matching orders appear without leaking unrelated data |
| ADM-018 | P1 | E2E | Use dashboard on narrow screen | Essential seller actions remain usable |

## H. Database integrity and authorization

| ID | Pri | Level | Test | Expected result |
|---|---|---|---|---|
| DB-001 | P0 | Integration | Inspect primary and foreign keys | Every order relationship is enforced |
| DB-002 | P0 | Integration | Insert duplicate SKU | Rejected |
| DB-003 | P0 | Integration | Insert duplicate order number | Rejected |
| DB-004 | P0 | Integration | Insert quantity outside 1–5 | Rejected by database constraint |
| DB-005 | P0 | Integration | Insert negative price, total, or stock | Rejected |
| DB-006 | P0 | Security | Query orders using public/anonymous Supabase credentials | Direct read is denied |
| DB-007 | P0 | Security | Insert/update orders using public/anonymous credentials | Direct write is denied |
| DB-008 | P0 | Security | Query seller data without seller authorization | Denied |
| DB-009 | P0 | Integration | Delete order with items/history | Restricted or handled without orphaned rows |
| DB-010 | P0 | Integration | Update fulfilment status | Matching append-only history record is required |
| DB-011 | P1 | Integration | Inspect indexes for lookup fields | Order number, normalized email/phone, status, and SKU queries are indexed appropriately |
| DB-012 | P1 | Recovery | Restore test backup | Products, orders, items, inventory, and history remain consistent |

## I. Security and privacy

| ID | Pri | Level | Test | Expected result |
|---|---|---|---|---|
| SEC-001 | P0 | Automated | Run dependency vulnerability scan | No known critical/high exploitable production vulnerability |
| SEC-002 | P0 | Security | Send unsupported HTTP methods | Rejected with correct status |
| SEC-003 | P0 | Security | Submit cross-origin order request | Rejected unless origin is explicitly trusted |
| SEC-004 | P0 | Security | Submit request without expected content type | Rejected safely |
| SEC-005 | P0 | Security | Send oversized request body | Rejected before expensive processing |
| SEC-006 | P0 | Security | Attempt XSS in all customer fields | No script executes in customer or seller pages |
| SEC-007 | P0 | Security | Attempt SQL injection strings | No query manipulation or data leak occurs |
| SEC-008 | P0 | Security | Attempt order lookup enumeration | Generic responses and throttling prevent discovery |
| SEC-009 | P0 | Security | Inspect production response headers | HTTPS, content-type protection, referrer, framing, and CSP policies are appropriate |
| SEC-010 | P0 | Security | Inspect logs after checkout | Full address, secrets, and unnecessary PII are absent |
| SEC-011 | P0 | Security | Access seller API without session | Denied |
| SEC-012 | P0 | Security | Change order ID in seller/customer request | Access control prevents unauthorized record access |
| SEC-013 | P0 | Security | Replay logout/expired session | Session remains invalid |
| SEC-014 | P1 | Manual | Review collected personal data | Only data required for fulfilment and support is collected |
| SEC-015 | P1 | Manual | Review retention/deletion procedure | Documented process exists for legitimate customer requests |

## J. Accessibility, responsiveness, and browser support

| ID | Pri | Level | Test | Expected result |
|---|---|---|---|---|
| A11Y-001 | P0 | Automated | Run accessibility scan on landing page | No critical/serious violation |
| A11Y-002 | P0 | Automated | Scan cart, each checkout step, confirmation, tracking, login, and seller dashboard | No critical/serious violation in any visible state |
| A11Y-003 | P0 | E2E | Navigate entire customer journey by keyboard | Logical focus order and visible focus throughout |
| A11Y-004 | P0 | E2E | Navigate seller journey by keyboard | All seller controls are operable |
| A11Y-005 | P0 | Automated | Inspect images | Informative images have meaningful alt text; decorative images are ignored |
| A11Y-006 | P0 | Automated | Inspect form controls | Every input has a programmatic label and error relationship |
| A11Y-007 | P0 | Manual | Test at 200% zoom | Content remains usable without overlapping or lost controls |
| A11Y-008 | P0 | Manual | Review color contrast | Text and essential controls meet WCAG AA contrast |
| A11Y-009 | P1 | E2E | Enable reduced-motion preference | Nonessential motion is removed |
| A11Y-010 | P1 | E2E | Test screen widths 320, 375, 768, 1024, and 1440 px | No horizontal page overflow or clipped action |
| A11Y-011 | P1 | E2E | Test current Chromium, Firefox, and WebKit | Critical customer and seller journeys pass |
| A11Y-012 | P1 | Manual | Test touch controls on mobile layout | Targets are usable without accidental activation |

## K. Reliability, failure handling, and performance

| ID | Pri | Level | Test | Expected result |
|---|---|---|---|---|
| REL-001 | P0 | Integration | Supabase is temporarily unavailable during checkout | No order confirmation appears and no false stock change is shown |
| REL-002 | P0 | Integration | Network drops after order request is sent | Retry returns original order through idempotency |
| REL-003 | P0 | Integration | Product request fails | Clear retry/error state appears; page does not silently show wrong prices |
| REL-004 | P0 | Integration | Seller status update fails | UI shows failure and previous status remains truthful |
| REL-005 | P0 | Smoke | Inspect Cloudflare and app errors after critical journey | No unhandled exception occurs |
| REL-006 | P1 | Automated | Measure initial landing load on mobile profile | Largest contentful element loads within agreed launch budget |
| REL-007 | P1 | Automated | Measure layout stability | Product images and fonts do not cause disruptive shifts |
| REL-008 | P1 | Automated | Inspect image delivery | Images are responsive, compressed, and not embedded as oversized base64 in production bundles |
| REL-009 | P1 | Load | Send expected burst to product endpoint | Responses remain successful without database connection exhaustion |
| REL-010 | P1 | Load | Submit concurrent valid test orders | No duplicate order or negative inventory occurs |
| REL-011 | P1 | Recovery | Roll back failed deployment | Previous healthy Cloudflare version can be restored |
| REL-012 | P1 | Recovery | Reconcile orders against inventory ledger | Every stock movement is explainable and totals balance |

## L. Legal, commercial, and launch-content gates

These tests require real business facts and evidence. They cannot be passed by inventing placeholder content.

| ID | Pri | Level | Test | Expected result |
|---|---|---|---|---|
| COM-001 | P0 | Manual | Inspect footer and policy pages | Legal business name and physical/business address are real and complete |
| COM-002 | P0 | Manual | Inspect support information | Working support email and phone are present |
| COM-003 | P0 | Manual | Inspect grievance information | Named grievance contact and contact method are present where required |
| COM-004 | P0 | Manual | Inspect shipping policy | India coverage, free shipping, processing time, and delivery estimate are accurate |
| COM-005 | P0 | Manual | Inspect cancellation/return/refund policy | Rules, time windows, conditions, evidence, and refund handling are unambiguous |
| COM-006 | P0 | Manual | Inspect privacy policy | Collected data, purposes, processors, retention, rights, and contact are accurate |
| COM-007 | P0 | Manual | Inspect terms | COD ordering, pricing, availability, liability, and dispute terms match the business |
| COM-008 | P0 | Manual | Verify `organic` and `certified organic` claims | Valid certification evidence exists and matches the displayed wording |
| COM-009 | P0 | Manual | Verify `clinically tested` claim | Relevant test evidence exists and supports the exact claim |
| COM-010 | P0 | Manual | Verify `dermatologist tested/recommended` claim | Evidence and permission exist for the exact displayed wording |
| COM-011 | P0 | Manual | Verify `vegan` and `cruelty-free` claims | Supplier/process evidence supports both claims |
| COM-012 | P0 | Manual | Verify ingredient list | Website matches the manufacturer-approved INCI list and packaging |
| COM-013 | P0 | Manual | Verify price and tax display | MRP/price, GST treatment, quantity, and mandatory declarations are accurate |
| COM-014 | P0 | Manual | Review testimonials | Every published testimonial is genuine or the section is removed |
| COM-015 | P0 | Manual | Review brand name | Commercial use of Yuva has received appropriate clearance |
| COM-016 | P1 | Manual | Review product photography | Images accurately represent the delivered packaging and size |

## M. Production release sequence

1. Run format, lint, TypeScript, unit, component, and Worker-runtime tests.
2. Apply migrations to the isolated test database.
3. Run API/database integration tests.
4. Run browser E2E tests for customer and seller journeys.
5. Run accessibility and responsive-browser suites.
6. Run security checks and secret scan.
7. Create the production build.
8. Confirm all commercial-content P0 gates manually.
9. Apply reviewed migrations to production Supabase.
10. Deploy the immutable build to Cloudflare.
11. Run production read-only smoke tests.
12. Create one tagged COD production test order only if cleanup is enabled.
13. Verify inventory, seller dashboard, tracking, logs, and cleanup.
14. Record the deployed revision and rollback target.

## N. Definition of done

The product is done for launch only when:

- A customer can discover the three SKUs, add up to five of each, submit a valid Indian address, place one COD order, receive a confirmation number, and track the order.
- The order is stored once with correct historical prices and inventory is reduced atomically.
- A seller can securely sign in, view the order, update valid fulfilment states, and manage inventory.
- Unauthorized users cannot access order, customer, inventory, or seller data.
- The deployed Cloudflare application passes production smoke tests.
- Every P0 commercial fact and skincare claim is backed by real information or removed.
- The repository contains repeatable tests and commands that reproduce the green result.

## References

- [Cloudflare Workers Vitest integration](https://developers.cloudflare.com/workers/testing/vitest-integration/)
- [Playwright end-to-end testing](https://playwright.dev/docs/intro)
- [axe-core accessibility testing](https://github.com/dequelabs/axe-core)
