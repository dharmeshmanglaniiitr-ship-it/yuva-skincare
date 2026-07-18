# Yuva — Phased Implementation Plan

## Phase 0 — Contract and foundations

Freeze the product invariants, acceptance tests, architecture, environments, and secret-handling rules.

## Phase 1 — Storefront

Build the responsive landing page, brand story, three-SKU catalogue, concise copy, real product images, FAQs, policies, and accessible navigation.

## Phase 2 — Cart

Add persistent cart state, five-per-SKU limits, totals, free shipping/GST display, removal, restoration, and empty states.

## Phase 3 — Checkout

Add guest address validation, COD-only payment review, policy acceptance, idempotent submission, confirmation, and error recovery.

## Phase 4 — Transactional backend

Create Supabase migrations, server-authoritative pricing, row-locked inventory, order snapshots, idempotency, append-only history, RLS, and narrow RPCs.

## Phase 5 — Tracking

Add order-number plus contact lookup, masked results, purchased items, totals, and a chronological fulfilment timeline.

## Phase 6 — Seller operations

Add password login, hashed expiring sessions, order search/filtering, valid status transitions, concurrency protection, cancellation restock, inventory editing, and logout.

## Phase 7 — Hardening

Add request bounds, origin/content-type checks, rate limits, security headers, sanitized errors/logs, accessibility coverage, performance measurement, and dependency/secret audits.

## Phase 8 — Closed-loop verification

Run unit, build, API, database, browser, mobile, accessibility, security, and performance suites. For every failure, record the root cause, correct the product, and rerun the affected and regression tests.

## Phase 9 — Release

Deploy Supabase migrations and Cloudflare secrets, publish the Worker, run the complete suite against production, clean tagged test orders, verify inventory/ledger balance, record the release, and publish the source branch.
