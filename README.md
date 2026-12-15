# Pauline Groceries

An affordable, single-store grocery shopping and delivery platform for Uganda.

Pauline Groceries is designed around a store that owns and manages its inventory directly. The initial product will focus on a reliable customer shopping experience and practical store fulfilment operations, starting with a limited delivery zone.

## Product scope

- **Customer app:** browse groceries, search, manage a cart and addresses, check out, and track orders.
- **Store dashboard:** manage products, prices, stock, and incoming orders.
- **Fulfilment operations:** pick and pack orders, assign delivery, and update delivery status.

## Planned technology

| Area | Technology |
|---|---|
| Customer mobile app | React Native, Expo, TypeScript |
| Store dashboard | React, Vite, TypeScript |
| API | Node.js, Express, TypeScript |
| Database | PostgreSQL |
| ORM and migrations | Prisma |
| Architecture | Modular monolith |

The backend will be self-managed; this project does not use Supabase as its backend.

## Repository structure

```text
apps/
  mobile/       Customer mobile application
  admin/        Store management dashboard
services/
  api/          Backend API
packages/
  shared/       Shared types and validation schemas
docs/
  PRD.md
  ARCHITECTURE.md
  ROADMAP.md
.github/
  workflows/    CI workflows
```

## Delivery and payments

The design will allow the business to start with manual rider assignment and later support its own riders, third-party delivery, or a hybrid model. Checkout is planned to support mobile money and cash on delivery, subject to provider integration and operational validation.

## Development principles

1. Prioritise accurate stock, clear pricing, reliable checkout, and order fulfilment.
2. Support variable grocery units and weights, including estimated versus packed quantities.
3. Make out-of-stock substitution preferences explicit.
4. Keep the first release focused; defer AI, loyalty, and advanced recommendations.
5. Protect customer and payment data and test critical order flows.

## Project status

The repository foundation and product documentation are being established. Implementation will proceed in milestones, beginning with product requirements and architecture before application code.

See [Product Requirements](docs/PRD.md), [Architecture](docs/ARCHITECTURE.md), and [Roadmap](docs/ROADMAP.md).
