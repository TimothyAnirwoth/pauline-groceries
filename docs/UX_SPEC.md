# UX Specification — Pauline Groceries

## Design goals

1. Make essential groceries quick to find and reorder.
2. Keep prices, units, stock status, and delivery costs understandable.
3. Make variable-weight pricing transparent before and after packing.
4. Keep checkout short and trustworthy.
5. Give store staff an operational interface optimised for scanning and action.

## Customer app information architecture

Bottom navigation:
- **Home:** search, category shortcuts, useful everyday picks, offers when available.
- **Shop:** category browsing, filters, product results.
- **Cart:** selected items, quantities, substitution preference, price estimate.
- **Orders:** active order status and order history.
- **Account:** profile, saved addresses, support, preferences.

### C01 — Home
Purpose: start shopping quickly.
- Greeting and delivery-location summary.
- Prominent search field.
- Category shortcut grid/list.
- Curated everyday essentials section.
- Product cards show image, name, unit, price, availability, and add action.
- Avoid invented urgency, fake ratings, and excessive promotional banners.

Primary actions: search, open category, open product, add item, change delivery address.

### C02 — Shop / category
Purpose: browse the catalogue.
- Category title and optional category description.
- Search within catalogue.
- Sort and practical filters (availability, category, price range where useful).
- Compact product cards with clear unit price.
- Loading, empty, and unavailable states.

Primary actions: filter, sort, open product, add item.

### C03 — Search
Purpose: locate a known item.
- Search input with clear button.
- Recent searches can be added later.
- Results update with a deliberate debounce.
- Empty state suggests categories rather than fabricated matches.

Primary actions: submit query, clear query, open product.

### C04 — Product detail
Purpose: explain exactly what the customer is buying.
- Product image, name, description, availability.
- Selling unit and unit price.
- Quantity selector.
- For variable-weight products: estimated quantity/price, clear final-weight explanation, and note that final total may change after packing.
- Add-to-cart action and confirmation feedback.

Primary actions: change quantity, add to cart.

### C05 — Cart
Purpose: review items before checkout.
- Each line shows product, selected unit, quantity, unit price, and line estimate.
- Edit quantity or remove item.
- Out-of-stock state is explicit.
- Substitution preference: no substitutions / contact me / allow suitable replacement (final policy to be confirmed).
- Price summary: subtotal, discount if applicable, delivery fee estimate, total estimate.
- Variable-weight disclaimer visible near total.

Primary action: continue to checkout.

### C06 — Delivery address
Purpose: select where the order should go.
- Saved address list and add-address action.
- Capture recipient, phone, area/neighbourhood, and directions/landmark.
- Confirm delivery zone eligibility before payment.
- Do not require map pin if a clear address and landmark are sufficient for the pilot.

### C07 — Checkout
Purpose: confirm details and place the order.
- Selected address and edit action.
- Order summary.
- Delivery fee and estimated total.
- Payment methods enabled for the pilot.
- Clear confirmation of cash on delivery or mobile-money payment flow.
- Final place-order action with loading and duplicate-submit protection.

### C08 — Order confirmation and tracking
Purpose: reassure the customer and explain what happens next.
- Order reference and summary.
- Status timeline: placed, accepted, picking, packed, dispatched, delivered.
- Show actual packed quantity/final amount when available.
- Show rider/contact details only when operationally appropriate.
- Support/cancellation action according to policy.

### C09 — Orders
Purpose: access current and past orders.
- Active order at top.
- Previous orders with date, amount, status.
- Reorder can be a later enhancement, not required for MVP.

### C10 — Account
Purpose: manage customer details.
- Profile and phone number.
- Saved addresses.
- Help/support.
- Sign out.

## Store dashboard information architecture

Desktop-first responsive web app with persistent left navigation:
- Overview
- Orders
- Products
- Inventory
- Deliveries
- Customers (basic lookup)
- Reports (basic pilot metrics)
- Settings

### A01 — Overview
- New orders requiring action.
- Orders in picking/packing.
- Low-stock alerts.
- Today's order count and sales summary.
- Quick links to order queue and stock adjustments.

### A02 — Orders queue
- Filter by status and date.
- Search order reference/customer.
- Clearly labelled status and age.
- Prioritise new and delayed orders.
- Open order detail.

### A03 — Order detail / fulfilment
- Customer and delivery information.
- Ordered items, requested quantities, and substitution preferences.
- Picked quantity and actual weight.
- Record unavailable items and approved substitutions.
- Update accepted, picking, packed, dispatched, and delivered states.
- Maintain a visible activity history.

### A04 — Products
- Searchable product table/list.
- Product name, category, unit, price, stock/availability.
- Create/edit/archive product.
- Image and unit configuration.

### A05 — Inventory
- Current stock and low-stock indicators.
- Stock adjustment with reason.
- Stock movement history.
- Prevent negative stock and record who made each adjustment.

### A06 — Delivery operations
- Orders ready for dispatch.
- Manual rider assignment.
- Rider/contact and delivery notes.
- Delivery status and completion record.

### A07 — Reports
- Basic order count, sales, average order value, cancellations, and fulfilment time.
- Clearly distinguish paid sales from cash-on-delivery orders not yet reconciled.

## Shared interaction rules

- Every action has loading, success, failure, and empty states where applicable.
- Confirm destructive actions such as removing a product or cancelling an order.
- Preserve cart state when the app is closed and reopened.
- Server prices and stock are authoritative.
- Do not show a payment as successful until the backend verifies the provider result.
- Use plain language; avoid internal fulfilment terminology in customer-facing copy.
- Support accessible touch targets, readable text, and strong contrast.

## Prototype priority

Build high-fidelity customer screens first: Home, Shop, Product Detail, Cart, Checkout, and Order Tracking. Then prototype the staff order queue and fulfilment detail. Lower-priority account and reporting screens can follow.
