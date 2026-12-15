# Implementation Roadmap — Pauline Groceries

The roadmap is milestone-based. Each milestone should end with a working, reviewable increment and passing checks. Dates are intentionally not fixed until the delivery model, payment provider, and pilot operations are confirmed.

## M1 — Product and repository foundation
- [x] Establish repository and product README.
- [x] Define product requirements and MVP boundaries.
- [x] Document architecture and key domain risks.
- [x] Establish milestone roadmap.
- [x] Add workspace configuration and baseline engineering standards.

**Exit:** agreed product scope and a documented technical foundation.

## M2 — UX and interface design
- [ ] Define customer journeys: onboarding, browse, product detail, cart, checkout, orders.
- [ ] Define store staff journeys: catalogue, stock, order queue, picking/packing.
- [ ] Establish accessible design tokens and reusable components.
- [ ] Prototype key mobile and dashboard screens.
- [ ] Validate variable-weight and substitution interactions.

**Exit:** reviewed screen flows and design specifications for MVP.

## M3 — Backend foundation
- [ ] Set up TypeScript Express API and PostgreSQL connection.
- [ ] Configure Prisma schema and migrations.
- [ ] Add configuration validation, logging, error handling, and health endpoints.
- [ ] Implement authentication and role-based access.
- [ ] Add automated tests and GitHub Actions CI.

**Exit:** deployable API foundation with tested authentication and database migrations.

## M4 — Catalogue and inventory
- [ ] Implement categories and product management.
- [ ] Implement product units, pricing, images, and availability.
- [ ] Implement stock levels and auditable stock movements.
- [ ] Add admin product and inventory screens.
- [ ] Test concurrency-sensitive stock updates.

**Exit:** staff can maintain a catalogue and accurate stock.

## M5 — Customer shopping
- [ ] Scaffold Expo mobile application.
- [ ] Implement customer authentication and app navigation.
- [ ] Build home, categories, product listing, search, and product details.
- [ ] Implement cart and server-side price validation.
- [ ] Add address management.

**Exit:** customer can build and review a valid cart.

## M6 — Checkout and orders
- [ ] Implement checkout and order creation transactions.
- [ ] Add cash-on-delivery flow.
- [ ] Select and integrate a mobile-money provider after merchant requirements are confirmed.
- [ ] Implement payment callback verification and idempotency.
- [ ] Add order history and status timeline.
- [ ] Test cancellation, payment failure, and duplicate submissions.

**Exit:** customer can place and track an order using enabled payment methods.

## M7 — Store fulfilment and delivery
- [ ] Build order queue and order detail screens.
- [ ] Implement accept, pick, pack, and dispatch workflow.
- [ ] Record actual packed quantities and substitutions.
- [ ] Add manual rider assignment and delivery status updates.
- [ ] Add customer order notifications.

**Exit:** staff can fulfil an order end to end.

## M8 — Integration and release readiness
- [ ] End-to-end tests for core shopping and fulfilment journeys.
- [ ] Security and permission review.
- [ ] Payment reconciliation and operational failure handling.
- [ ] Logging, backups, monitoring, and recovery checklist.
- [ ] Pilot support and staff operating guide.

**Exit:** stable release candidate for a controlled pilot.

## M9 — Controlled pilot
- [ ] Confirm store operations, sourcing, delivery zone, and delivery pricing.
- [ ] Launch with a limited catalogue and one delivery zone.
- [ ] Manually monitor stock, picking, payments, and delivery.
- [ ] Measure fulfilment time, cancellation, delivery reliability, order value, and margin.
- [ ] Prioritise fixes from actual customer and staff feedback.

**Exit:** evidence-based decision to expand, adjust, or pause.

## Later improvements
- Favourites, reordering, scheduled delivery, promotions, loyalty, recurring orders.
- Dedicated rider experience and third-party delivery integrations.
- Demand forecasting and personalised recommendations.
- Advanced analytics and operational automation.

## Working rules
- Complete and verify one milestone before starting the next.
- Prefer small commits with clear messages.
- Never commit secrets or real customer/payment data.
- Update this roadmap when scope changes; distinguish completed work from planned work.
