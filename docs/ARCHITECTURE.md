# System Architecture — Pauline Groceries

## 1. Architecture decision

Use a **modular monolith** for the initial product. One API application owns the business rules and PostgreSQL database, with clear internal modules. This is simpler to develop, test, deploy, and operate than microservices for an early-stage single-store business.

## 2. Applications

```text
Customer (Expo mobile app) ─────┐
                                ├── HTTPS / REST ── Express API ── PostgreSQL
Store staff (React web app) ────┘                       │
                                                       ├── Image storage
                                                       ├── Payment provider
                                                       ├── Push notification provider
                                                       └── Optional delivery partner
```

External integrations are accessed through backend adapters. The mobile app and admin dashboard must not contain provider secrets.

## 3. Technology choices

| Layer | Choice |
|---|---|
| Customer app | React Native + Expo + TypeScript |
| Admin dashboard | React + Vite + TypeScript |
| API | Node.js + Express + TypeScript |
| Database | PostgreSQL |
| ORM / migrations | Prisma |
| API contract | REST, documented with OpenAPI |
| Validation | Shared schemas where practical |
| Tests | Unit and integration tests |
| CI | GitHub Actions |

The backend is self-managed and does not rely on Supabase.

## 4. Repository layout

```text
apps/
  mobile/
  admin/
services/
  api/
packages/
  shared/
docs/
.github/
  workflows/
```

Use npm workspaces at the repository root. Keep shared code limited to platform-neutral types, schemas, and utilities; do not share UI components between React Native and web unless there is a clear benefit.

## 5. API modules

- **Auth and users:** customer/staff identities, sessions or tokens, roles.
- **Catalogue:** categories, products, images, units, product status.
- **Inventory:** stock levels, stock movements, reservations, adjustments.
- **Cart:** customer cart and cart items.
- **Checkout:** price calculation, address validation, order submission.
- **Payments:** payment intents/references, provider callbacks, reconciliation.
- **Orders:** order lifecycle, line items, cancellations, status history.
- **Fulfilment:** picking, packing, actual quantities, substitutions.
- **Delivery:** assignments, delivery status, proof/notes.
- **Notifications:** order updates and operational notifications.
- **Admin and reporting:** staff operations and basic summaries.

Modules should call each other through service boundaries rather than directly manipulating another module's internal implementation.

## 6. Core data concepts

Initial entities:
- User, CustomerProfile, StaffProfile, Role
- Address
- Category, Product, ProductImage
- InventoryItem or ProductStock, StockMovement
- Cart, CartItem
- Order, OrderItem, OrderStatusHistory
- Payment, PaymentEvent
- Fulfilment, FulfilmentItem, Substitution
- Delivery, DeliveryAssignment
- Promotion (later if excluded from MVP)

Use immutable order-line snapshots for product name, unit, unit price, and quantity at the time of purchase. Historical orders must not change when a product is renamed or repriced.

## 7. Inventory and variable quantities

Represent product selling rules explicitly. A product may be sold by a discrete unit (item/pack/bundle) or by a measured unit (g/kg/ml/litre).

For variable-weight products:
- Store the requested quantity and unit.
- Store the estimated price used at checkout.
- Record the actual packed quantity and final line amount.
- Define whether the customer must approve a material price difference before dispatch.
- Keep an auditable stock movement for each adjustment.

Do not use floating-point arithmetic for money. Store monetary amounts as integer minor units or PostgreSQL numeric values with a deliberate currency policy. Store currency explicitly (initially UGX).

## 8. Order and stock consistency

Checkout must run server-side in a database transaction:
1. Re-read product prices and availability.
2. Validate quantities, minimums, and delivery eligibility.
3. Reserve or decrement available stock using concurrency-safe updates.
4. Create order and immutable order items.
5. Create payment state/intent as appropriate.
6. Commit and return the order summary.

Use idempotency keys for checkout and payment callback processing. Define reservation expiry and release behaviour before enabling online payments. Avoid trusting client-calculated totals.

## 9. Security

- Hash passwords using a modern password hashing algorithm.
- Enforce authentication and role-based authorisation on the API.
- Validate and normalise all incoming data.
- Rate-limit sensitive endpoints.
- Use secure, HttpOnly cookies for web sessions where applicable, or carefully managed short-lived access tokens and refresh-token rotation.
- Keep secrets in environment variables / deployment secret storage.
- Verify payment provider signatures and callback authenticity.
- Do not log passwords, tokens, PINs, or sensitive payment data.
- Use HTTPS in deployed environments.
- Maintain audit records for stock, order, and staff actions.

## 10. External service boundaries

Define interfaces for:
- Payment provider.
- Image/object storage.
- Push notifications.
- Delivery provider.

Start with manual delivery assignment. A future adapter can connect a third-party courier or internal rider app without changing the order domain model.

## 11. Environments and operations

Maintain separate development, test, and production configuration. Use database migrations, structured logs, health/readiness endpoints, backups, and documented restore procedures. CI should run formatting, linting, type checks, tests, and build checks.

## 12. Key architectural risks

- Inventory overselling under concurrent orders.
- Variable-weight price changes after packing.
- Payment callback duplication or delayed confirmation.
- Delivery costs eroding grocery margins.
- Staff not updating stock promptly.

Address these through transaction design, explicit customer policies, idempotency, operational dashboards, and pilot measurement.
