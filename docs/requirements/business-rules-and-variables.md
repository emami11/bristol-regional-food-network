# Business Rules and Process Variables – F1, F1a, F2, F2a

This document lists every business rule in Use Case 1 and every process variable the four Camunda processes use: what the rule is, where it is enforced, and which step sets and reads each variable. Names match the files in [bpmn/operational](../../bpmn/operational), [camunda/forms](../../camunda/forms), [camunda/dmn](../../camunda/dmn) and [services](../../services/README.md).

## 1. Where rules live

| Layer | What it does | Example |
|---|---|---|
| Camunda form | First check while the user types: required fields, minimum values, hiding fields that don't apply | `price` must be at least 0.01; certificate fields hidden unless `organicClaimed` is ticked |
| Job worker | The authoritative rule set, run by a service task. Returns every problem at once | `g14-validate-product` checks every BR-V rule in section 2 and returns `validationErrors` |
| Gateway condition | Routes the process on a variable set earlier | *Details valid* follows `isValid` |
| Decision table (DMN) | One readable table for the availability decision, used by F1 and F2a | `availability-status`, hit policy FIRST |
| Timer and error events | Deadlines and exception paths | 3-day reminder, 7-day archive, `CERT_SERVICE_UNAVAILABLE`, `INVALID_STOCK` |

Form checks can be bypassed (for example when a process is started through the API), so every form rule is repeated in the worker. The worker rules are in `services/src/rules/productRules.js` and are covered by `productRules.test.js`.

## 2. Business rules

### Product validation (F1 *Validate product details*, job type `g14-validate-product`)

| ID | Rule | Field(s) | Message shown to the producer |
|---|---|---|---|
| BR-V1 | Product name is required and 3 to 80 characters | `productName` | Product name must be 3 to 80 characters. |
| BR-V2 | Description is required, at most 1000 characters | `description` | Description must be 1000 characters or fewer. |
| BR-V3 | Category must be one from the list | `category` | Choose a category from the list. |
| BR-V4 | Price is above £0.00, with at most 2 decimal places | `price` | Price must be more than £0.00. / Price can have at most 2 decimal places. |
| BR-V5 | Unit must be one from the list | `unit` | Choose a unit from the list. |
| BR-V6 | Quantity is a whole number, 0 or more | `quantity` | Available quantity must be a whole number, 0 or more. |
| BR-V7 | Farm name is required | `farmOrigin` | Farm name is required. |
| BR-V8 | Farm postcode is a valid UK postcode | `farmPostcode` | Farm postcode must be a valid UK postcode. |
| BR-V9 | All four dates are real dates (YYYY-MM-DD) | `seasonStart`, `seasonEnd`, `harvestDate`, `bestBefore` | … must be a real date. |
| BR-V10 | The season ends on or after it starts | `seasonEnd` | Available until must be on or after Available from. |
| BR-V11 | Harvest date is not in the future | `harvestDate` | Harvest date cannot be in the future. |
| BR-V12 | Best-before has not passed and is after the harvest date | `bestBefore` | Best-before date has already passed. / Best-before date must be after the harvest date. |
| BR-V13 | The allergen question is answered | `containsAllergens` | Say whether the product contains any of the 14 major allergens. |
| BR-V14 | If allergens are present, at least one of the 14 is ticked, and only those 14 | `allergens` | You said the product contains allergens: tick which ones. |
| BR-V15 | If organic is claimed: certification body (from the list), certificate number and an unexpired expiry date are all given | `certBody`, `certNumber`, `certExpiry` | … is required for organic products. / This certificate has already expired. |
| BR-V16 | All failed rules are returned together, so the producer fixes everything in one go | `validationErrors` | Listed on the *Correct product details* form |

### Organic certification (F1a)

| ID | Rule | Where | Outcome |
|---|---|---|---|
| BR-C1 | Certification is only checked when organic is claimed | F1 gateway *organic claimed* (`organicClaimed = true`) | Non-organic products skip F1a |
| BR-C2 | The certificate must exist on the certification body's register | `g14-verify-certificate` | Not found: `certVerified` = false |
| BR-C3 | A revoked certificate is rejected | `g14-verify-certificate` | `certVerified` = false, reason names the body |
| BR-C4 | An expired certificate is rejected | `g14-verify-certificate` | `certVerified` = false, reason gives the expiry date |
| BR-C5 | The certificate must belong to the body the producer chose | `g14-verify-certificate` | `certVerified` = false (body mismatch) |
| BR-C6 | If the service doesn't answer after 3 attempts (3 s timeout, 1 s apart), a person decides | `g14-verify-certificate` throws `CERT_SERVICE_UNAVAILABLE`; F1a *Service Unavailable* → *Review certificate manually* | Administrator approves or rejects with a reason |
| BR-C7 | Every verification outcome is recorded with its method (AUTOMATIC or MANUAL) | `g14-record-verification-audit` | Audit entry; `certStatus` set |
| BR-C8 | A failed certificate sends the listing back for correction, with the reason shown | F1 *certificate verified* default (No) | *Correct product details* shows `certReason` |

### Listing lifecycle (F1)

| ID | Rule | Where | Outcome |
|---|---|---|---|
| BR-L1 | Every submission is saved as a draft before it is validated; corrections update the same listing | `g14-save-draft-listing` | `listingId` stays the same across corrections |
| BR-L2 | A listing is only published once it is valid (and its certificate verified, if organic) | F1 gateways *Details valid*, *certificate verified* | *Publish product listing* |
| BR-L3 | After 3 days without a correction, the producer is reminded and the task stays open | Non-interrupting timer *3 days without correction* (`P3D`; `PT2M` for the demo) | *Send correction reminder* |
| BR-L4 | After 7 days without a correction, the draft is archived, not deleted | Interrupting timer *7 days without correction* (`P7D`; `PT5M` for the demo) | *Archive draft listing* → *Notify producer listing archived* |
| BR-L5 | A published product joins the catalogue F2 maintains | `g14-publish-product` | `productId` = `listingId` |
| BR-L6 | The producer is told the outcome at each stage | `g14-notify-producer` with template `PRODUCT_LIVE`, `CORRECTION_REMINDER` or `LISTING_ARCHIVED` | Simulated email |

### Availability (decision table `availability-status`, hit policy FIRST)

The season phase is worked out first: `BEFORE_SEASON` if today is before `seasonStart`, `AFTER_SEASON` if today is after `seasonEnd`, otherwise `IN_SEASON`. The first matching rule wins.

| ID | Rule | quantity | Season phase | status | ordersOpen |
|---|---|---|---|---|---|
| BR-A1 | Negative stock is never accepted | < 0 | any | `REJECTED` | false |
| BR-A2 | Closed until the season starts | any | `BEFORE_SEASON` | `NOT_YET_IN_SEASON` | false |
| BR-A3 | Closed after the season ends; restocking doesn't reopen it until new dates are set | any | `AFTER_SEASON` | `OUT_OF_SEASON` | false |
| BR-A4 | Sold out closes automatically | 0 | `IN_SEASON` | `OUT_OF_STOCK` | false |
| BR-A5 | In season with stock: open to orders | > 0 | `IN_SEASON` | `AVAILABLE` | true |

Used by F1 *Determine initial availability* and F2a *Decide availability status*; the result variable is `availability` (`{status, ordersOpen}`).

### Stock and season updates (F2 and F2a)

| ID | Rule | Where | Outcome |
|---|---|---|---|
| BR-S1 | Stock changes come from three triggers: the producer (T1), an order (T2), a daily check at 00:05 (T3) | F2 start events; `trigger` = `PRODUCER` or `ORDER` | Each trigger takes its own path |
| BR-S2 | A producer update needs quantity 0 or more and a season that ends on or after it starts; otherwise the form is shown again | F2 gateway *update valid* | Back to *Update stock and season* |
| BR-S3 | An order reduces stock by the quantity sold | F2 script task *Calculate new stock level*: `quantity = currentQuantity - quantitySold` | New `quantity` |
| BR-S4 | Every change is re-evaluated by the decision table before it is saved | F2a *Decide availability status* | `availability` |
| BR-S5 | Negative stock is never saved; it raises `INVALID_STOCK` | F2a *Stock Value Valid?* → error end *Invalid stock value* | T1/T2: *Reconcile stock discrepancy* (administrator). T3: *Flag product for admin review* |
| BR-S6 | A reconciled stock level must be 0 or more and comes with a note | Form `stock-reconciliation` | Re-evaluated by F2a |
| BR-S7 | The daily check only re-evaluates products whose stored status no longer matches their stock and dates | `g14-find-season-changes` | `productsToCheck` |
| BR-S8 | A flagged product is closed to orders until an administrator reviews it | `g14-flag-product-review` | `ordersOpen` = false |
| BR-S9 | Orders are only opened or closed, and the producer only notified, when the status actually changes | F2a gateway *Status changed?* (`availability.status != currentStatus`) | *Open or close to new orders* → *Notify producer of new status* (`STATUS_CHANGED`) |

## 3. Gateway conditions

| Model | Gateway | Condition on the outgoing flow | Default flow |
|---|---|---|---|
| F1 | Details valid | yes: `isValid = true` | No → *Correct product details* |
| F1 | organic claimed | yes: `organicClaimed = true` → *Verify organic certification* | No → *Determine initial availability* |
| F1 | certificate verified | Yes: `certVerified = true` | No → *Correct product details* |
| F2 | What triggered the update? | order: `trigger = "ORDER"` → *Calculate new stock level* | producer → *Update stock and season* |
| F2 | update valid | yes: `quantity >= 0 and date(seasonEnd) >= date(seasonStart)` | No → *Update stock and season* again |
| F2 | Any product update | yes: `count(productsToCheck) > 0` | No → *Nothing to update* |
| F2a | Stock Value Valid? | No: `availability.status = "REJECTED"` → error end `INVALID_STOCK` | Yes → *Save stock and season dates* |
| F2a | Status changed? | Yes: `availability.status != currentStatus` | No → *No status change* |

Every exclusive gateway has a default flow, so no case can get stuck at a gateway.

## 4. Process variables

Dates are strings in the form `YYYY-MM-DD`.

### F1 Product Listing and Validation

| Variable | Type | Set by | Used by |
|---|---|---|---|
| `productName`, `description` | string | Form `product-submission` (and `product-correction`) | `g14-validate-product`, `g14-save-draft-listing`, notifications |
| `category`, `unit` | string (from a list) | Form | `g14-validate-product` |
| `price` | number | Form | `g14-validate-product` |
| `quantity` | whole number | Form | `g14-validate-product`, decision table, `g14-publish-product` |
| `seasonStart`, `seasonEnd` | date | Form | `g14-validate-product`, decision table |
| `farmOrigin`, `farmPostcode` | string | Form | `g14-validate-product`; `farmOrigin` shown on `manual-cert-review` |
| `harvestDate`, `bestBefore` | date | Form | `g14-validate-product` |
| `containsAllergens` | `"yes"` / `"no"` | Form | `g14-validate-product`; hides the allergen checklist |
| `allergens` | list of strings | Form (only when allergens are present) | `g14-validate-product` |
| `organicClaimed` | boolean | Form | `g14-validate-product`, gateway *organic claimed* |
| `certBody`, `certNumber`, `certExpiry` | string, string, date | Form (only when organic) | `g14-validate-product`, F1a |
| `listingId`, `listingStatus` | string | `g14-save-draft-listing` (`DRAFT`), `g14-publish-product` (`PUBLISHED`), `g14-archive-listing` (`ARCHIVED`) | Later tasks and notifications |
| `isValid` | boolean | `g14-validate-product` | Gateway *Details valid* |
| `validationErrors` | list of strings | `g14-validate-product` | Form `product-correction` |
| `validationFields` | list of strings | `g14-validate-product` | Which fields failed (for Task 2 screens) |
| `certVerified`, `certReason`, `verificationMethod` | boolean, string, string | F1a (returned to F1) | Gateway *certificate verified*; `certReason` shown on the correction form |
| `availability` | `{status, ordersOpen}` | Decision *Determine initial availability* | `g14-publish-product` |
| `productId`, `availabilityStatus`, `ordersOpen`, `publishedAt` | string, string, boolean, timestamp | `g14-publish-product` | F2 (the product catalogue) |
| `archivedAt` | timestamp | `g14-archive-listing` | Record |
| `notificationTemplate`, `notificationMessage`, `notificationSent`, `notificationSimulated` | string, string, boolean, boolean | `g14-notify-producer` | Evidence that the producer was told |

### F1a Verify Organic Certification

F1a receives all of F1's variables. Its *Request certificate verification* task passes back only `certVerified`, `certReason` and `verificationMethod` = `"AUTOMATIC"`; *Review certificate manually* passes back `certVerified` (`certDecision = "APPROVED"`), `certReason` (`certNotes`) and `verificationMethod` = `"MANUAL"`.

| Variable | Type | Set by | Used by |
|---|---|---|---|
| `certStatus`, `certCheckedAt` | string, timestamp | `g14-verify-certificate` (kept inside the task) | Logs |
| `certDecision` | `APPROVED` / `REJECTED` | Form `manual-cert-review` | Mapped to `certVerified` |
| `certNotes` | string | Form `manual-cert-review` | Mapped to `certReason` |
| `auditRecorded`, `auditRecordedAt`, `certValid`, `certStatus` | boolean, timestamp, boolean, string | `g14-record-verification-audit` | Audit evidence |

### F2 Inventory and Seasonal Availability

| Variable | Type | Set by | Used by |
|---|---|---|---|
| `trigger` | `"PRODUCER"` / `"ORDER"` | T1 and T2 start events | Gateway *What triggered the update?* |
| `productId` | string | T2 message, or the variables when T1 is started; defaults to `BRFN-DEMO-001` | `g14-load-product` |
| `quantitySold`, `orderId` | number, string | T2 message `g14-stock-reduced` | Script task; `stock-reconciliation` form |
| `productName`, `currentQuantity`, `currentStatus`, `seasonStart`, `seasonEnd`, `ordersOpen` | string, number, string, date, date, boolean | `g14-load-product` | Forms, script task, F2a |
| `quantity` | number | `g14-load-product` (current stock), then form `stock-season-update`, the script task, or form `stock-reconciliation` | F2a |
| `reconcileNote` | string | Form `stock-reconciliation` | Record of the discrepancy |
| `productsToCheck` | list of products | `g14-find-season-changes` | Gateway *Any product update*; multi-instance input collection |
| `checkDate`, `seasonalCheckDate`, `seasonalCheckCount` | date, date, number | `g14-find-season-changes` | Logs |
| `product` | one product | Multi-instance element of *Re-evaluate each product* | Input mappings to F2a; `g14-flag-product-review` |
| `flaggedForReview`, `flaggedProductId`, `reviewReason`, `flaggedAt` | boolean, string, string, timestamp | `g14-flag-product-review` | Admin review queue |

### F2a Evaluate Product Availability

F2a receives `productId`, `quantity`, `seasonStart`, `seasonEnd` and `currentStatus` from F2. Nothing is passed back to F2 (`propagateAllChildVariables` = false); F2a saves its results to the catalogue itself.

| Variable | Type | Set by | Used by |
|---|---|---|---|
| `availability` | `{status, ordersOpen}` | *Decide availability status* | Gateways; `g14-set-order-availability` |
| `saved` | boolean | `g14-save-stock-season` | Evidence |
| `orderAvailabilityUpdated`, `updatedStatus` | boolean, string | `g14-set-order-availability` | Notification |
| `notificationTemplate` … | as in F1 | `g14-notify-producer` (`STATUS_CHANGED`) | Evidence |

## 5. Errors and incidents

| Kind | Code or message | Raised by | Handled by |
|---|---|---|---|
| BPMN error (business exception) | `CERT_SERVICE_UNAVAILABLE` | `g14-verify-certificate` after 3 failed attempts | F1a error boundary *Service Unavailable* → *Review certificate manually* |
| BPMN error (business exception) | `INVALID_STOCK` | F2a error end *Invalid stock value* | F2 boundaries *Stock below zero* (→ *Reconcile stock discrepancy*) and *Bad stock record* (→ *Flag product for admin review*) |
| Incident (data or system problem) | e.g. `Product not found`, `No listing … to publish`, `Invalid availability decision` | Workers, with 0 retries | Shown in Operate for a person to fix and retry |

Business exceptions are modelled as paths in the process. Data problems that shouldn't happen become incidents, so they are visible rather than silently ignored.

## 6. Reference values

| List | Values |
|---|---|
| Category | `vegetables`, `fruit`, `dairy`, `bakery`, `preserves`, `meat`, `seasonal` |
| Sold per | `kg`, `each`, `500g`, `bunch`, `jar`, `loaf`, `dozen`, `litre` |
| Allergens (the 14 regulated in the UK) | `celery`, `gluten`, `crustaceans`, `eggs`, `fish`, `lupin`, `milk`, `molluscs`, `mustard`, `peanuts`, `nuts`, `sesame`, `soya`, `sulphites` |
| Certification body | `soil-association`, `ofg`, `off`, `other` |
| Availability status | `AVAILABLE`, `OUT_OF_STOCK`, `NOT_YET_IN_SEASON`, `OUT_OF_SEASON`, `REJECTED` |
| Listing status | `DRAFT`, `PUBLISHED`, `ARCHIVED` |
| Notification template | `PRODUCT_LIVE`, `CORRECTION_REMINDER`, `LISTING_ARCHIVED`, `STATUS_CHANGED` |

## 7. Use of generative AI

This document was drafted with AI assistance (Claude) from the group's forms, decision table, BPMN models and worker code, then checked against those files.
