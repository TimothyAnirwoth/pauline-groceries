# Product Requirements — Pauline Groceries

## 1. Product summary

Pauline Groceries is a single-store grocery ordering and delivery platform for Uganda. The business owns and manages its inventory; customers order through a mobile app, while staff manage catalogue, stock, orders, and fulfilment through a web dashboard.

**Product positioning:** affordable everyday groceries with clear pricing and dependable fulfilment.

## 2. Problem and opportunity

Customers need a convenient way to buy everyday groceries without visiting the store. A useful product must do more than display products: it must reflect real stock, handle grocery quantities correctly, communicate the final price clearly, and provide dependable order updates.

## 3. Goals

- Make everyday grocery shopping convenient on Android and iOS.
- Give customers a clear catalogue, prices, cart, checkout, and order status.
- Give store staff practical tools to maintain stock and process orders.
- Support grocery-specific units, variable weights, and substitutions.
- Build a foundation that can scale operationally without premature microservices.

## 4. Non-goals for the MVP

- Multi-vendor marketplace.
- AI shopping assistant or recommendation engine.
- Loyalty programme or subscriptions.
- Automated route optimisation.
- Complex warehouse management.
- Multi-country or multi-currency operations.

## 5. Users and roles

### Customer
Browses products, maintains a cart and delivery addresses, places orders, selects a payment method, and follows order progress.

### Store administrator
Maintains products, categories, prices, stock, promotions, and customer orders.

### Store fulfilment staff
Reviews assigned orders, picks and packs items, records actual quantities, and marks fulfilment stages.

### Delivery operator / rider
Receives delivery details, updates delivery status, and records proof of delivery when supported.

Role permissions must prevent customers from accessing store operations and restrict staff actions according to their assigned role.

## 6. Customer application

Primary navigation: **Home, Shop, Cart, Orders, Account**.

### MVP capabilities
- Sign up, sign in, and sign out.
- Home screen with categories and selected products.
- Browse categories and product listings.
- Search products.
- Product detail with price, unit, availability, and quantity controls.
- Add, update, and remove cart items.
- Save and select delivery addresses.
- Checkout with order summary and delivery fee.
- Payment selection: cash on delivery and supported mobile-money flow.
- Order confirmation and order status timeline.
- Order history and customer profile.

### Grocery-specific behaviour
- Support units such as item, pack, bundle, gram, kilogram, and litre where relevant.
- Clearly label fixed-price items versus items priced by actual packed weight.
- For variable-weight products, show an estimate before checkout and explain how the final packed amount is calculated.
- Let customers set substitution preferences for unavailable items (MVP may use a simple per-order preference).
- Show subtotal, discounts if any, delivery fee, and total separately.
- Do not silently replace products or increase the order total.

## 7. Initial catalogue

Initial categories:
- Fresh produce
- Fruits
- Meat & poultry
- Dairy & eggs
- Bakery
- Pantry
- Beverages
- Household

The catalogue should start with a manageable range of products and expand based on actual sourcing and fulfilment capacity.

## 8. Store dashboard

### MVP capabilities
- Staff authentication and role-aware access.
- Create, edit, archive, and view products.
- Manage categories, prices, units, and product images.
- Update stock and availability.
- View incoming orders and order details.
- Move orders through accepted, picking, packed, dispatched, and delivered/cancelled states as applicable.
- Record picked quantities and substitutions.
- View basic order and sales summaries.

## 9. Delivery operations

The MVP should support manual delivery assignment. The system should not assume whether the business uses its own riders, third-party couriers, or a hybrid arrangement.

A delivery record should support assignment details, status updates, timestamps, and delivery notes/proof where appropriate. The data model should allow delivery partners to be added later without redesigning orders.

## 10. Checkout and payments

- Customers must see the order total and delivery fee before placing an order.
- Cash on delivery is the fallback payment method for the pilot, subject to business policy.
- Mobile money integration should be implemented through a provider-supported payment flow.
- Store payment references and statuses; never store mobile-money PINs or sensitive payment credentials.
- Payment confirmation must be verified server-side before an order is marked paid.

Provider choice, merchant onboarding, callback verification, refunds, and reconciliation require validation before production launch.

## 11. MVP acceptance criteria

- A customer can register, browse available products, and create a cart.
- The server validates current product availability and prices at checkout.
- A customer can select an address and place an order using an enabled payment method.
- Duplicate checkout submissions do not create duplicate paid orders.
- Staff can update product stock and process an order through fulfilment.
- Stock changes are recorded safely and cannot become negative through concurrent checkouts.
- Customers can see accurate order status and a clear price breakdown.
- Protected API routes enforce authentication and role permissions.
- Critical business logic has automated tests.

## 12. Success measures for the pilot

Track:
- Orders placed and successfully fulfilled.
- Order cancellation and out-of-stock rates.
- Average time from order placement to dispatch.
- On-time delivery rate.
- Average order value.
- Gross margin after product, packaging, payment, and delivery costs.
- Repeat purchase rate and customer-reported issues.

Set numerical targets only after the pilot baseline is measured.

## 13. Assumptions requiring validation

- Initial delivery zone and service radius.
- Store location, sourcing, and stock update process.
- Catalogue size and product availability.
- Picking and packing responsibilities.
- Delivery pricing and rider model.
- Mobile-money provider and merchant account availability.
- Refund, cancellation, and substitution policy.

These are business decisions, not assumptions the software should hard-code.
