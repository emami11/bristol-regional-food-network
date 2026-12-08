# Sprint 3 – F1 and F1a Implementation and Testing

F1 *Product Listing and Validation* (`product-listing-validation`) and F1a *Verify Organic Certification* (`verify-organic-certification`) run as executable processes on the module's Camunda 8 SaaS cluster. This document explains how the processes run, how we tested every path, what we found and fixed, and where the evidence is.

## 1. What runs where

| Part | Where it runs | What it does |
|---|---|---|
| F1 and F1a process models | Camunda 8 SaaS (Zeebe) | Hold the process state, gateways, timers and the call from F1 to F1a |
| Forms `product-submission`, `product-correction`, `manual-cert-review` | Camunda Tasklist | The producer and administrator steps |
| Decision `availability-status` | Camunda (DMN) | *Determine initial availability* |
| Job workers (`npm run workers`) | A group member's laptop | Every service and send task (job types in section 2) |
| Simulated certification service (`npm run mock`) | Same laptop, `http://localhost:4010` | Answers certificate checks for the test certificates in `services/src/cert-mock/certificates.json`, and can be switched into an outage |

Setup and run instructions are in [services/README.md](../../services/README.md).

## 2. Job types

All job types carry the group prefix `g14-` (see section 5, issue 1).

| Model element | Job type |
|---|---|
| F1 *Save draft listing* | `g14-save-draft-listing` |
| F1 *Validate product details* | `g14-validate-product` |
| F1 *Publish product listing* | `g14-publish-product` |
| F1 *Archive draft listing* | `g14-archive-listing` |
| F1 *Notify producer product live*, *Send correction reminder*, *Notify producer listing archived* | `g14-notify-producer` (task header `template` selects the message) |
| F1a *Request certificate verification* | `g14-verify-certificate` |
| F1a *Record verification outcome* | `g14-record-verification-audit` |

## 3. How we tested

Each scenario was started in Tasklist (**Processes → F1 Product Listing and Validation → Start process**) and the forms were completed as a producer or administrator would. We then checked two things:

1. **Operate:** the highlighted path through the model and the process variables. One screenshot per scenario is in [`screenshots/F1/`](screenshots/F1).
2. **The workers terminal:** each worker logs the job it handled and its result, which confirmed that every step was handled by our own workers and showed the business outcome (for example the audit status). One example is [`screenshots/workers-terminal-example.png`](screenshots/workers-terminal-example.png); the worker list after the job type rename is [`screenshots/workers-registered-g14.png`](screenshots/workers-registered-g14.png).

Techniques used to reach each path:

| Path | How we triggered it |
|---|---|
| Invalid details | Data the form accepts but the business rules reject: *Available until* before *Available from*, harvest date in the future, best-before before harvest. (The form itself already blocks an invalid postcode or a £0 price, so validation happens in two layers.) |
| Certificate outcomes | Test certificates in the simulated service: `BOS-1001` valid (Soil Association), `BOS-2001` expired, and `BOS-1001` with the wrong certification body |
| Service outage | `curl -X POST http://localhost:4010/admin/outage -d '{"down": true}'` before submitting, switched off again afterwards |
| Reminder and archive timers | Timers temporarily set to `PT1M` and `PT2M` in Web Modeler, then restored to `P3D` and `P7D` and redeployed |

Standard test data: Organic Heritage Carrots, Vegetables, per kg, £2.50, 20 in stock, available 01/11/2026–28/02/2027, Avon Valley Farm BS1 6AD, harvested 27/11/2026, best before 20/12/2026, no allergens.

## 4. Results

All tests were run on 6 December 2026.

| ID | Scenario | Path shown in Operate | Result | Instance | Evidence |
|---|---|---|---|---|---|
| F1-01 | Valid, non-organic | Validate → *organic claimed* No → Determine availability → Publish → **Product Published** | Passed (30 Nov) | `4503599683243330` | `screenshots/F1/F1-01-*.png` |
| F1-02 | Valid organic certificate | F1 calls F1a; certificate verified by the service; **Product Published**, `AVAILABLE` | Passed | `4503599684522176` | [F1-02](screenshots/F1/F1-02-organic-certificate-verified.png) |
| F1-03 | Invalid details, then corrected | *Details valid* No → **Correct product details** listing all 3 errors at once → resubmitted → same listing (LST-0003) **published** | Passed | `6755399498218142` | [F1-03](screenshots/F1/F1-03-invalid-details-corrected.png) |
| F1-04 | Expired certificate, then corrected | F1a rejects `BOS-2001` ("expired on 2025-09-30") → *certificate verified* No → correction → `BOS-1001` accepted → **published** | Passed | `4503599684551205` | [F1-04](screenshots/F1/F1-04-expired-certificate-corrected.png) |
| F1-05 | Wrong certification body | F1a rejects: "issued by Soil Association Certification, not the certification body you chose"; audit status `BODY_MISMATCH` → waits at **Correct product details** | Passed | `6755399498290370` | [F1-05](screenshots/F1/F1-05-wrong-certification-body.png) |
| F1-06 | Certification service down | In F1a: 3 failed attempts → BPMN error `CERT_SERVICE_UNAVAILABLE` → **Service Unavailable** boundary → **Review certificate manually** → approved → audit `MANUAL_APPROVED` → F1 **published** | Passed | F1 `2251799872045142`, F1a `2251799872045717` | [F1](screenshots/F1/F1-06-service-outage-manual-review.png), [F1a](screenshots/F1/F1-06-F1a-service-unavailable-manual-review.png) |
| F1-07 | Correction reminder | Non-interrupting timer fires → *Send correction reminder* → **Reminder set**; correction task stays open | Passed | `6755399498310291` | [F1-07/08](screenshots/F1/F1-07-08-reminder-and-archive-timers.png) |
| F1-08 | Abandoned listing archived | Interrupting timer fires → correction task cancelled → *Archive draft listing* → *Notify producer listing archived* → **Listing Archived** | Passed (same instance as F1-07) | `6755399498310291` | as above |
| F1-09 | Listed before its season | Published with `NOT_YET_IN_SEASON`, `ordersOpen` = false | Passed | `2251799872044210` | [F1-09](screenshots/F1/F1-09-not-yet-in-season.png) |

F1-07 and F1-08 ran with shortened timers (`PT1M`, `PT2M`). The deployed model and this repository use `P3D` and `P7D`.

## 5. Issues found during testing and how we fixed them

Running the alternative paths found three problems that the happy path had not exposed.

1. **Jobs taken by another worker on the shared cluster.** During the first F1-03 run, only some steps appeared in our workers terminal. The module's Camunda cluster is shared by every group, and another worker subscribed to the same job type names (`g14-validate-product` and so on) was taking some of our jobs. We added the prefix `g14-` to every job type in the models and in `services/src/index.js`, and to the order message (`g14-stock-reduced`). After the change every step was handled by our workers. Lesson for Task 2: in a shared environment, service contracts need unique names.
2. **Expired certificates were published.** In F1-04 the certificate was correctly rejected (`certVerified` = false) but the listing was still published (instance `2251799871969668`). The *Yes* flow of the *certificate verified* gateway in the deployed model had been given the condition `organicClaimed = true` (copied from the previous gateway), which is always true at that point. It was changed to `certVerified = true` and the run repeated successfully. Before and after: [`model-fixes/`](screenshots/model-fixes).
3. **Audit status contradicted the result.** After a rejected then accepted certificate the audit recorded `status=NOT_VERIFIED, valid=true`, because F1a did not pass the new `certStatus` out of *Request certificate verification*, so the stale value from the first attempt was reused. An output mapping `certStatus` was added; the audit now records `EXPIRED`, `BODY_MISMATCH`, `VALID` or `MANUAL_APPROVED` correctly.

The final models were exported from Web Modeler into this folder after these fixes, so the repository matches what ran.

## 6. Automated tests

`npm test` in `services` runs 50 tests (6 December 2026: 50 passed, 0 failed). They cover every validation rule, every certificate outcome including the outage, the listing store, and the hand-over of a published product from F1 to F2. These check the JavaScript logic on its own; the Camunda runs above show the components working together.
