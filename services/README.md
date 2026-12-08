# BRFN Services

Job workers and a simulated organic certification service for F1 (Product Listing and Validation), F1a (Verify Organic Certification) and F2 (Inventory and Seasonal Availability).

| Part | File | What it does |
|---|---|---|
| Rules | `src/rules/productRules.js` | F1 validation rules and how certificate answers are read (no Camunda code) |
| Check workers | `src/workers/handlers.js` | `g14-validate-product` and `g14-verify-certificate` |
| Listing workers | `src/workers/listingWorkers.js` | `g14-save-draft-listing`, `g14-publish-product`, `g14-archieve-listing` |
| Listing store | `src/store/listings.js` | Simulated in-memory store of listings (DRAFT, PUBLISHED, ARCHIVED); replaced by a database in Task 2 |
| F2/F2a workers | `src/workers/loadProduct.js`, `findSeasonChanges.js`, `saveStockSeason.js`, `setOrderAvailability.js`, `flagProductReview.js`, `productStore.js` | F2 and F2a job types, with a simulated product store |
| Shared workers | `src/workers/notifyProducer.js`, `recordVerificationAudit.js` | Simulated notifications (F1, F2a) and the certification audit (F1a) |
| Worker runner | `src/index.js` | Connects to Camunda 8 and starts the workers |
| Simulated service | `src/cert-mock/server.js` | Small web service with five made-up certificates and an outage switch |
| Tests | `test/` | `npm test` runs them all |

## Run it

Needs Node.js 20 or newer (`node --version`).

```powershell
cd services
npm install
copy .env.example .env      # then fill in .env (see below)
npm test                    # every test should pass
```

Then, in two terminals:

```powershell
npm run mock       # terminal 1: simulated certification service on http://localhost:4010
npm run workers    # terminal 2: connects to Camunda and waits for jobs
```

### Filling in .env

- **Camunda 8 SaaS:** in Camunda Console, open your cluster → **API** → **Create new client**, tick **Zeebe**, and copy the values it shows into `.env`.
- **Camunda 8 Run on your laptop:** use the commented-out local block in `.env.example` instead.

Never commit `.env`; it holds your client secret. It's in `.gitignore`.

## What the model and workers agree on

### Job types

Every job type, and the `g14-stock-reduced` message, starts with our group prefix `g14-`. The Camunda cluster is shared by all groups on the module; without the prefix, another group's worker subscribed to the same job type (e.g. `validate-product`) could take and complete our jobs. The workers add the prefix in `src/index.js` (`JOB_TYPE_PREFIX`, default `g14-`), and the BPMN task definitions use the same names.

| Job type | Model element | Reads | Writes |
|---|---|---|---|
| `g14-save-draft-listing` | F1 *Save draft listing* | the submission form fields, `listingId` on a resubmission | `listingId`, `listingStatus` = `DRAFT` |
| `g14-validate-product` | F1 *Validate product details* | the submission form fields | `isValid`, `validationErrors` (list of messages), `validationFields` |
| `g14-verify-certificate` | F1a *Request certificate verification* | `organicClaimed`, `certNumber`, `certBody` | `certVerified`, `certReason`, `certStatus`, `certCheckedAt` |
| `g14-publish-product` | F1 *Publish product listing* | `listingId`, `availability` (from the DMN) | `listingStatus` = `PUBLISHED`, `productId`, `availabilityStatus`, `ordersOpen`, `publishedAt` |
| `g14-archieve-listing` | F1 *Archive draft listing* | `listingId` | `listingStatus` = `ARCHIVED`, `archivedAt` |
| `g14-load-product` | F2 *Load product listing* | `productId` | product fields, `quantity` |
| `g14-find-season-changes` | F2 *Find season changes due today* | the product store | `productsToCheck`, `seasonalCheckCount` |
| `g14-save-stock-season` | F2a *Save stock and season dates* | `productId`, `quantity`, `seasonStart`, `seasonEnd` | the saved `quantity` and season dates |
| `g14-set-order-availability` | F2a *Open or close to new orders* | `productId`, `availability` | `ordersOpen`, `updatedStatus` |
| `g14-notify-producer` | F1 *Notify producer product live*, *Send correction reminder*, *Notify producer listing archieved*; F2a *Notify producer of new status* | task header `template`, `listingId` (F1) or `productId` + `availability` (F2a) | `notificationTemplate`, `notificationMessage` (simulated, no email sent) |
| `g14-record-verification-audit` | F1a *Record verification outcome* | `certVerified`, `certReason`, `verificationMethod` | `auditRecorded`, `certStatus` |
| `g14-flag-product-review` | F2 *Flag product for admin review* (after *Bad stock record* catches `INVALID_STOCK` from F2a) | `product.productId` (multi-instance element) or `productId` | `flaggedForReview`, `flaggedProductId`, `reviewReason`, `flaggedAt`; the stored product gets `ordersOpen` = false |

`g14-archive-listing` is also registered, so correcting the spelling in the model doesn't break anything.

`g14-notify-producer` templates: `PRODUCT_LIVE`, `CORRECTION_REMINDER`, `LISTING_ARCHIVED` (F1) and `STATUS_CHANGED` (F2a). Without a `template` header, F1 messages are chosen from `listingStatus`.

### Errors

| Error code | Thrown by | Caught by |
|---|---|---|
| `CERT_SERVICE_UNAVAILABLE` | `g14-verify-certificate`, after 3 failed attempts | F1a *Service Unavailable* → *Review certificate manually* |
| `INVALID_STOCK` | F2a error end event (negative stock) | F2 *Reconcile stock discrepancy* (T1/T2) or *Bad stock record* → `g14-flag-product-review` (T3) |

### Form field keys

`g14-validate-product` reads the keys of `camunda/forms/product-submission.form`: `productName`, `description`, `category`, `price`, `unit`, `quantity`, `seasonStart`, `seasonEnd`, `farmOrigin`, `farmPostcode`, `harvestDate`, `bestBefore`, `containsAllergens`, `allergens`, `organicClaimed`, `certBody`, `certNumber`, `certExpiry`. The correction form shows `validationErrors` and `certReason`.

## Validation rules (`g14-validate-product`)

All problems are reported at once, so the producer can fix everything in one go.

- Product name 3–80 characters; description up to 1000 characters.
- Category, unit and certification body must be one of the form's options.
- Price above £0.00 with at most 2 decimal places; quantity a whole number, 0 or more.
- Farm name required; farm postcode must be a valid UK postcode.
- All four dates must be real dates. Season end on or after season start. Harvest date not in the future. Best-before after the harvest date and not already passed.
- If the product contains allergens, at least one of the 14 must be ticked.
- If organic is claimed: certification body, certificate number and an unexpired certificate expiry date are required.

## Simulate an order (F2 trigger T2)

With the workers running, in a third terminal:

```powershell
npm run order -- BRFN-DEMO-001 5     # stock 25 -> 20, stays AVAILABLE
npm run order -- BRFN-DEMO-001 40    # stock below zero -> INVALID_STOCK -> Reconcile stock discrepancy
```

This publishes the `g14-stock-reduced` message (`productId`, `quantitySold`, `orderId`) that the Use Case 2 order process would send. F2's message start event catches it.

## Test the outage path

Start the mock already down: set `CERT_MOCK_DOWN=true` in `.env` and restart `npm run mock`. Or switch it while running:

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:4010/admin/outage -ContentType 'application/json' -Body '{"down": true}'
```

The worker tries 3 times, 1 second apart, then throws `CERT_SERVICE_UNAVAILABLE`.

## Test certificates (made up)

| `certNumber` | Certification body on the form | Result |
|---|---|---|
| `BOS-1001` | Soil Association | Valid |
| `BOS-1002` | Organic Farmers & Growers | Valid |
| `WCO-3002` | Organic Food Federation | Valid |
| `BOS-2001` | Soil Association | Expired |
| `WCO-3001` | Organic Food Federation | Revoked |
| any valid number with a different body | | Body mismatch |
| anything else | | Not found |

## Use of generative AI

This code was written with AI assistance (Claude), then reviewed and tested by the group. Every function is commented so any group member can explain it.
