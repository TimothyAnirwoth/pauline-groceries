# Visual Design Foundations — Pauline Groceries

## Design intent

**Fresh, accessible, modern, and practical.** The interface should feel like a trusted local grocery business: approachable and bright, with strong product photography and clear information hierarchy. Avoid a luxury grocery aesthetic, noisy discount marketplace patterns, and excessive rounded cards.

## Colour tokens

| Token | Hex | Use |
|---|---|---|
| Forest | #245C40 | Primary actions, navigation emphasis |
| Cream | #F7F5ED | Main warm background |
| Harvest | #E7A83E | Small highlights and promotional accents |
| Sage | #E7EDE4 | Soft surfaces and category backgrounds |
| Charcoal | #292D29 | Primary text |
| Muted | #6B756D | Secondary text |
| White | #FFFFFF | Product surfaces and form controls |
| Border | #E2E6DF | Dividers and outlines |
| Success | #26734D | Positive status |
| Warning | #A96312 | Caution and stock warnings |
| Danger | #B33B32 | Errors and destructive actions |

Use Forest for the primary CTA with sufficient contrast. Harvest is an accent, not a second primary action colour. Do not rely on colour alone to communicate status.

## Typography

- Use a highly legible sans-serif family available across mobile and web (e.g. Inter).
- Use clear hierarchy: page title, section title, product name, price, supporting metadata.
- Product prices and totals should be visually prominent.
- Avoid overly small text for units, weights, delivery details, and disclaimers.
- Use tabular numerals for prices and quantities where supported.

## Shape and spacing

- Use a consistent 4-point spacing base.
- Prefer 8–16 px corner radii for cards and controls; reserve larger radii for prominent promotional surfaces.
- Use subtle borders and restrained shadows.
- Maintain generous separation between sections without wasting mobile screen space.
- Touch targets should be at least 44 × 44 pt where practical.

## Product imagery

- Use bright, natural-light photography with simple backgrounds.
- Show the actual product and realistic portion/packaging.
- Use consistent image aspect ratios within each product collection.
- Avoid generic stock images that misrepresent the product or quantity.

## Product card anatomy

1. Product image.
2. Product name.
3. Unit / pack size.
4. Price (with per-unit basis where relevant).
5. Availability label when needed.
6. Add button or quantity stepper.

Never hide the unit basis. For example, distinguish a price per kg from a price per bunch or per pack.

## Buttons and controls

- Primary: Forest fill, white text.
- Secondary: white or Sage surface with Forest text and border.
- Destructive: Danger styling and explicit confirmation.
- Disabled: visibly disabled and not communicated by opacity alone.
- Quantity stepper: clear decrement, quantity, increment controls with accessible labels.

## Status language

Use customer-friendly labels: Order received, Preparing your order, Packed, On the way, Delivered. Internal staff may see operational terms such as Picking and Ready for dispatch.

## Mobile layout

- Design customer screens for a 360–390 pt baseline, with responsive behaviour for larger phones.
- Keep primary actions reachable near the bottom when appropriate.
- Use bottom navigation for the five primary customer destinations.
- Respect safe areas and keyboard visibility.

## Admin layout

- Responsive web dashboard, optimised for laptop widths.
- Persistent navigation rail/sidebar on desktop.
- Use tables or dense lists for operational work, with strong row hierarchy and clear status labels.
- On narrower screens, collapse navigation and allow cards or stacked rows rather than forcing wide tables.

## Accessibility and content

- Meet WCAG AA contrast where applicable.
- Use descriptive labels and accessible focus states.
- Do not communicate stock or payment state by colour alone.
- Use concise, plain-language microcopy.
- Format money consistently in UGX and show the currency label where ambiguity is possible.
- Keep delivery fees and variable-weight estimates explicit.
