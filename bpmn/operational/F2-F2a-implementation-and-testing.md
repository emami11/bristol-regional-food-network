# Sprint 3 – F2 and F2a Implementation and Testing

F2 *Inventory and Seasonal Availability* (`Process_0wi9dp0`) and F2a *Evaluate Product Availability* (`evaluate-product-availability`) run as executable processes on the module's Camunda 8 SaaS cluster. This document explains how they work together, how we tested every path, what we found and fixed, and where the evidence is.

## 1. How F2 and F2a work

F2 has three triggers:

| Trigger | Start event | What happens |
|---|---|---|
| **T1** Producer update | None start event *T1 Producer wants to update stock or season* (sets `trigger` = `"PRODUCER"`) | Product loaded → *Update stock and season* form → checked → F2a |
| **T2** Order | Message start event *T2 Stock reduced by an order*, message `g14-stock-reduced` (sets `trigger` = `"ORDER"` and keeps `productId`, `quantitySold`, `orderId`) | Product loaded → *Calculate new stock level* → F2a |
| **T3** Daily check | Timer start event, cron `0 5 0 * * *` (00:05 every day) | *Find season changes due today* → for each product whose stored status is out of date, *Re-evaluate each product* (multi-instance) calls F2a |

F2a is a reusable call activity. It runs the `availability-status` decision table (results `REJECTED`, `NOT_YET_IN_SEASON`, `OUT_OF_SEASON`, `OUT_OF_STOCK`, `AVAILABLE`):

- `REJECTED` (negative stock) ends in the error event `INVALID_STOCK`. In T1/T2 F2 catches it with *Stock below zero* → *Reconcile stock discrepancy* (admin form); in T3 with *Bad stock record* → *Flag product for admin review*.
- Otherwise stock and season dates are saved. If the status changed, F2a opens or closes the product to orders and notifies the producer; if not, it ends at *No status change*.

The order process belongs to Use Case 2. For testing, `npm run order -- <productId> <quantity>` publishes the same `g14-stock-reduced` message that the checkout process would send.

## 2. Workers and job types

| Model element | Job type | What it does |
|---|---|---|
| F2 *Load product listing* | `g14-load-product` | Loads the product, current stock and status into the process (fills the update form) |
| F2 *Find season changes due today* | `g14-find-season-changes` | Returns the products whose stored status no longer matches today's date |
| F2 *Flag product for admin review* | `g14-flag-product-review` | Puts a product with a bad stock record into the review queue and closes it to orders |
| F2a *Save stock and season dates* | `g14-save-stock-season` | Saves the new quantity and season dates |
| F2a *Open or close to new orders* | `g14-set-order-availability` | Stores the decided status and `ordersOpen` |
| F2a *Notify producer of new status* | `g14-notify-producer` | Simulated producer notification (`STATUS_CHANGED`) |

The product store is held in memory for Task 1; F1's *Publish product listing* adds each published product to it, so a product listed in F1 can be sold in F2. In Task 2 this becomes a database table.

## 3. How we tested

T1 runs were started from Tasklist (**Processes → F2 Inventory and Seasonal Availability → Start process**), T2 runs with `npm run order`, and T3 ran on its own schedule. For each run we checked the path and variables in Operate (one screenshot per scenario, plus the F2a called instance where it adds information, in [`screenshots/F2/`](screenshots/F2)) and confirmed in the workers terminal that our workers handled each step and saved the expected values, for example `save-stock-season LST-0009: 20 -> 15`.

## 4. Results

All tests were run on 6–7 December 2026 on F2 version 13 (T3 on version 12).

| ID | Scenario | Path shown in Operate | Result | Instance | Evidence |
|---|---|---|---|---|---|
| T3 | Daily check | Timer fired at 00:05 → *Find season changes due today* (`productsToCheck` = []) → **Nothing to update**. The timer has fired every day since deployment (4, 5, 6 and 7 Dec) | Passed | `2251799872093318` | [T3](screenshots/F2/F2-T3-daily-check-nothing-to-update.png) |
| F2-07 | Order for a product published in F1 | `npm run order -- LST-0009 5`: T2 → load → *Calculate new stock level* (20 → 15) → F2a: still `AVAILABLE` → **No status change** → **Availability up to date** | Passed | F2 `6755399498339822`, F2a `6755399498339856` | [F2](screenshots/F2/F2-07-order-from-F1-product.png), [F2a](screenshots/F2/F2-07-F2a-no-status-change.png) |
| F2-04 | Order larger than stock | `npm run order -- LST-0009 40` (stock 15 → −25): F2a `REJECTED` → `INVALID_STOCK` → **Stock below zero** → **Reconcile stock discrepancy** (form shows order, stock before and quantity ordered) → admin confirms 15 → re-evaluated → **Availability up to date**. Negative stock is never saved | Passed | F2 `4503599684661736`, F2a after reconcile `4503599684663220` | [F2](screenshots/F2/F2-04-order-exceeds-stock-reconcile.png), [F2a](screenshots/F2/F2-04-F2a-reevaluated-after-reconcile.png) |
| F2-02a | Producer sets stock to 0 | T1 → *Update stock and season* (25 → 0) → F2a `OUT_OF_STOCK` → *Open or close to new orders* (`ordersOpen` = false) → *Notify producer* → **Availability updated** | Passed | `2251799872101712` | [F2-02a](screenshots/F2/F2-02a-stock-set-to-zero.png) |
| F2-02b | Producer restocks within the season | T1 → form shows "currently 0 in stock, status OUT_OF_STOCK" → 0 → 10 → F2a `AVAILABLE` → `ordersOpen` = true → producer notified "now AVAILABLE" | Passed | F2 `2251799872102369`, F2a `2251799872102477` | [F2](screenshots/F2/F2-02b-restocked.png), [F2a](screenshots/F2/F2-02b-F2a-back-to-available.png) |

F2-02a and F2-02b together show the use case rule: when stock reaches zero the product closes to new orders, and when it is restocked within its season it becomes available again.

Earlier runs (24–25 November, F2 `Process_0g8kz9d` and early versions of `Process_0wi9dp0`) tested the T1, T2 and T3 seasonal-change paths before the Sprint 3 fixes; the table above records the final versions.

## 5. Issues found during testing and how we fixed them

1. **Shared cluster job types.** As with F1, every job type was given the prefix `g14-` and the order message renamed `g14-stock-reduced`, so no other group's workers or processes can pick up or start ours.
2. **Every order caused an incident.** The first F2-07 run stopped with an incident at *What triggered the update?*: "Expected at least one condition to evaluate to true, or to have a default flow" (instance `2251799872088964`, version 12). The start events in the deployed model had no output mappings, so `trigger` was never set. We added `trigger` = `"ORDER"` plus `productId`, `quantitySold` and `orderId` to T2, and `trigger` = `"PRODUCER"` to T1; each gateway arrow now tests its own trigger value. Evidence in [`model-fixes/`](screenshots/model-fixes).
3. **Daily timer would fire at the wrong time.** Web Modeler warned that the T3 timer used a repeating cycle with a start date in the past, which fires immediately on every deployment and then every 24 hours from the deployment time, not at 00:05. It was replaced with the cron expression `0 5 0 * * *`; the timer then fired at 00:05 as intended.

The final models were exported from Web Modeler into this folder after these fixes, so the repository matches what ran.

## 6. Automated tests

`npm test` in `services` runs 50 tests (6 December 2026: 50 passed, 0 failed), including the F2/F2a workers, the season-change rules and the F1-to-F2 hand-over. They test the JavaScript logic on its own; the Camunda runs above show the processes, workers and decision table working together.

## 7. Limitations carried into Task 2

- The product store, audit log and review queue are in memory and reset when the workers restart; in Task 2 they become database tables.
- Notifications are simulated (logged, not emailed).
- `npm run order` stands in for the Use Case 2 checkout, which will publish the same message.
