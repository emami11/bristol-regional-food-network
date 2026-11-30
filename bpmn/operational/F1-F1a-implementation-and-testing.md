# Sprint 3 – F1 and F1a Implementation and Testing

## What runs where

| Part | Where it runs | What it does |
|---|---|---|
| F1 *Product Listing and Validation* (`product-listing-validation`) and F1a *Verify Organic Certification* (`verify-organic-certification`) | Camunda 8 SaaS | Holds the process state, gateways, timers and the call from F1 to F1a |
| Forms `product-submission`, `product-correction`, `manual-cert-review` | Camunda Tasklist | The producer and administrator steps |
| Decision `availability-status` | Camunda | *Determine initial availability* in F1 |
| Job workers (`npm run workers`) | A group member's laptop | The service and send tasks: `save-draft-listing`, `validate-product`, `verify-certificate`, `record-verification-audit`, `publish-product`, `archive-listing`, `notify-producer` |
| Simulated certification service (`npm run mock`) | Same laptop, `http://localhost:4010` | Answers certificate checks for the made-up certificates in `services/src/cert-mock/certificates.json` |

Setup is in [services/README.md](../../services/README.md).

## Changes made in Sprint 3

| Change | Why |
|---|---|
| Allergen question values fixed to `yes` / `no` on `product-submission` | The exported form saved `"No"` and `"value2"`, so every product failed validation |
| Certificate number hidden unless organic is ticked; `==` removed from the hide conditions | A non-organic product could not be submitted |
| The correction form lists `validationErrors` | Producers could not see why their listing failed |
| `manual-cert-review` shows the farm name (`farmOrigin`) | The field pointed at `producerName`, which no step sets |
| Producer and Marketplace Platform lanes added to F1 | Matches F1a and F2, and shows who does each step |
| `template` task headers on the three F1 send tasks; job type renamed `archive-listing` | Each notification is chosen explicitly; spelling fixed (the workers accept both spellings) |
| *Publish product listing* adds the product to F2's catalogue | A product listed in F1 can be restocked and sold in F2 |

## Test data

Use these values unless a scenario says otherwise:

| Field | Value |
|---|---|
| Product name / description | Heritage Carrots / Mixed heritage carrots, unwashed |
| Category / Sold per | Vegetables / Kilogram |
| Price / Available quantity | 2.50 / 20 |
| Available from / until | 2026-11-01 / 2027-02-28 |
| Farm name / postcode | Avon Valley Farm / BS1 6AD |
| Harvest date / Best-before | 2026-11-27 / 2026-12-20 |
| Allergens | No |
| Organic | Not ticked |

Test certificates: `BOS-1001` (Soil Association, valid), `BOS-2001` (Soil Association, expired), `WCO-3001` (Organic Food Federation, revoked).

## Test scenarios

For each run, record the Camunda process instance ID (Operate) and save two screenshots in `screenshots/F1/`: the Operate instance showing the path taken, and the workers terminal.

| ID | Scenario | Steps | Expected path and result | Result | Instance ID |
|---|---|---|---|---|---|
| F1-01 | Valid, non-organic | Submit the test data | *Save draft listing* → *Validate product details* (`isValid` = true) → *organic claimed* No → *Determine initial availability* (`AVAILABLE`) → *Publish product listing* → *Notify producer product live* → **Product Published** | Passed on the final model (F1 v4, 30 Nov 2026): completed at **Product Published**; screenshots `F1-01-*.png`. Also passed earlier on F1 v1 | `4503599683243330` (v4); `2251799869891706` (v1) |
| F1-02 | Valid organic certificate | Test data, organic ticked, Soil Association, `BOS-1001`, expiry 2027-12-31 | F1 calls F1a: *Request certificate verification* (`certVerified` = true) → *Record verification outcome* (`verificationMethod` = `AUTOMATIC`) → back in F1 → **Product Published** | | |
| F1-03 | Invalid details, then corrected | Postcode `XYZ`; *Available until* 01/10/2026 (before *Available from*). The form itself blocks a £0 price | *Details valid* No → *Correct product details* lists both errors → fix them → same `listingId` → **Product Published** | Partial (earlier data, F1 v2): reached *Correct product details*; correction and publication not yet verified | `4503599683029085` |
| F1-04 | Expired certificate | Organic, Soil Association, `BOS-2001` | `certVerified` = false → *Correct product details* shows the certificate reason | | |
| F1-05 | Wrong certification body | Organic, Organic Farmers & Growers, `BOS-1001` | `certVerified` = false, reason says the body doesn't match | | |
| F1-06 | Certification service down | Switch the mock off (see services README), then submit with `BOS-1001` | Terminal shows 3 attempts → `CERT_SERVICE_UNAVAILABLE` → *Review certificate manually* in Tasklist → approve → *Record verification outcome* (`MANUAL`) → **Product Published** | | |
| F1-07 | Correction reminder | Run F1-03 but leave the correction task open for 3 days | *3 days without correction* fires → *Send correction reminder* → **Reminder set**; the correction task is still open | | |
| F1-08 | Abandoned listing archived | Leave the correction task open for 7 days | *7 days without correction* fires → *Archive draft listing* → *Notify producer listing archived* → **Listing Archived** | | |
| F1-09 | Listed before its season | Available from 2027-03-01 | Published with availability `NOT_YET_IN_SEASON` and `ordersOpen` = false | | |

The F1 timers are configured as `P3D` (3 days) for the correction reminder and `P7D` (7 days) for automatic archival. The full-duration timer scenarios have not yet been verified through live execution. For the demonstration, the deployed copy can be set to `PT2M` and `PT5M` so F1-07 and F1-08 can be shown in minutes; the repository keeps `P3D` and `P7D`.

F1-01 was first observed on F1 version 1 and repeated on the final version 4. F1-03 was observed on F1 version 2 but has not yet completed its correction path. A separate F1a version 3 execution successfully verified an organic certificate; this does not by itself establish that the full F1-02 parent-to-child path passed.

## Automated tests

`npm test` in `services` runs 50 tests (29 November 2026: 50 passed, 0 failed). They cover every validation rule, every certificate outcome including the outage, the listing store, and the hand-over of a published product from F1 to F2 (`f1ToF2.test.js`).
