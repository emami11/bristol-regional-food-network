# Task 2 Readiness – Use Case 1 (F1 and F2)

Task 1 keeps every Use Case 1 business rule behind a small, named interface: a job type, a message, a decision or a store function. Task 2 can replace what sits behind each interface (simulated services, in-memory stores) without redrawing the processes.

## What carries over unchanged

| Task 1 component | Interface | Task 2 use |
|---|---|---|
| F1, F1a, F2, F2a BPMN | Process IDs, job types, message `g14-stock-reduced`, error codes `CERT_SERVICE_UNAVAILABLE` and `INVALID_STOCK` | Same models; the Django application starts F1 and F2 and publishes `g14-stock-reduced` after checkout |
| `availability-status` decision | Inputs `quantity`, `seasonStart`, `seasonEnd`; outputs `status`, `ordersOpen` | Same decision; the storefront shows `status` and blocks ordering when `ordersOpen` is false |
| Validation rules (`services/src/rules/productRules.js`) | `validateProduct(fields)` returns `isValid` and a list of errors | The same rules back the Django product form, so the web form and the process agree |
| Forms | Field keys (`productName`, `price`, `containsAllergens`, `certNumber`, …) | The same keys become the Django model fields and form fields |

## What gets replaced

| Task 1 (simulated) | Task 2 replacement | What changes |
|---|---|---|
| Listing store `services/src/store/listings.js` | `Listing` table in the marketplace database | Only the store file: the workers call `saveDraft`, `setStatus` and `getListing` |
| Product catalogue `services/src/workers/productStore.js` | `Product` table (stock, season dates, status, `ordersOpen`) | Only the store file: `getProduct`, `listProducts`, `saveProduct`, `addOrUpdateProduct` |
| Certification mock `services/src/cert-mock` | The certification body's register or API | `CERT_SERVICE_URL` in `.env`, and the response mapping in `interpretCertificate` |
| Simulated notifications (`g14-notify-producer`) | Email through the platform's mail service | Only the inside of `notifyProducer.js`; the templates stay |
| `npm run order` | The Use Case 2 checkout | Checkout publishes `g14-stock-reduced` with `productId`, `quantitySold`, `orderId` |
| Tasklist forms | Producer and administrator pages in the Django front end | Pages complete the same user tasks through the Camunda API, or call the same rules directly |

## Data model the processes already imply

| Entity | Fields (from the forms and workers) |
|---|---|
| Producer | farm name (`farmOrigin`), `farmPostcode`, contact email |
| Listing | `listingId`, status (DRAFT / PUBLISHED / ARCHIVED), all product fields, `createdAt`, `publishedAt`, `archivedAt` |
| Product | `productId`, `productName`, `currentQuantity`, `seasonStart`, `seasonEnd`, `currentStatus`, `ordersOpen` |
| Certificate check | `certBody`, `certNumber`, `certExpiry`, `certVerified`, `certReason`, `verificationMethod` (AUTOMATIC / MANUAL), checked at |
| Stock event | `productId`, `orderId`, `quantitySold`, old and new quantity, reconciliation note |

## Carried-forward actions

From the [legal, ethical, social and professional review](legal-ethical-social-professional.md): show allergens again at delivery, capture the food business registration number, set retention periods, add a privacy notice, use role-based access for producers and administrators, and check the front end against WCAG 2.2 AA.
