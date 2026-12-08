# Sprint 3 Demonstration – Run Sheet

**Group 14 · Use Case 1 · about 15 minutes plus questions.** Change the timings if the slot is a different length.

The demo shows each Sprint 3 criterion live, in the order a product moves through the marketplace: a producer lists it (F1), the certificate is checked (F1a), it sells (F2), and stock and availability are kept right (F2a). Anything that fails live has a screenshot in `bpmn/operational/screenshots/` and an instance ID in the testing docs.

## 1. Setup (30 minutes before)

| ✓ | Step |
|---|---|
| ☐ | `git pull`, then in `services`: `npm test` (49 pass) |
| ☐ | **Restart** both terminals so the product store starts empty: terminal 1 `npm run mock`, terminal 2 `npm run workers` (13 job types). Open a third terminal in `services` for orders |
| ☐ | **Pre-start the archive example:** start F1 (Web Modeler → *Run*), submit the run B data, and leave the correction task alone. In 5 minutes it reaches **Listing Archived**, ready to show |
| ☐ | Browser tabs open and logged in: Web Modeler (F1, F2), Tasklist, Operate, the GitHub repo |
| ☐ | Test data copied into a text file (section 4) for pasting |
| ☐ | Screen zoom 125% or more so the room can read the diagram and terminal |
| ☐ | Backup screenshots folder open in File Explorer |

## 2. Running order

| Time | Presenter | Show | Say (short version) | Criteria covered |
|---|---|---|---|---|
| 0:00–1:00 | | Repo README | "Use Case 1: producers list products (F1) and keep stock and seasons up to date (F2). Everything we show is in this repo." | Repository |
| 1:00–2:30 | | i\* SD, then SR image | "The producer depends on the platform for a valid listing; customers depend on it for accurate availability. Those dependencies became the tasks you'll see run." Point to *Validate details and applicable certification*. | Consistency (i\*) |
| 2:30–3:30 | | Strategic BPMN | "F1 is *Manage product listings*, F2 is *Manage inventory and seasonal availability*. The operational models are those two boxes in detail." | Consistency (strategic) |
| 3:30–4:30 | | F1 in Web Modeler | "Who does each step: user tasks are people in Tasklist, service tasks are our Node.js workers, gateways, timers and the decision table run in Camunda itself." Show the two terminals. | Service tasks, integration |
| 4:30–8:00 | | **Live F1 + F1a** (run A) | See run A below | End-to-end, forms, service tasks, integration, variables, external service |
| 8:00–9:30 | | **Live F1 correction** (run B) | See run B | Exception flow, forms |
| 9:30–11:30 | | **Live F2 + F2a** (runs C and D) | See runs C and D | End-to-end F2, process integration, exception flow |
| 11:30–12:00 | | Operate: the pre-started archive instance | "Abandoned drafts are archived by the interrupting timer, not deleted. The timers are 2 and 5 minutes for the demo; in production they're 3 and 7 days." | Alternative flow (timers) |
| 12:00–13:30 | | `docs/legal-ethical-social-professional.md` | Allergens and the 14-allergen checklist (FIR 2014); organic certification; GDPR (only what's needed, drafts archived); human review when the certification service is down; BCS Code. | LESP |
| 13:30–14:30 | | `docs/task2-readiness.md` | "Each component only depends on an interface: a job type, a message, a decision. In Task 2 the in-memory stores become Django models and `npm run order` becomes the real checkout, without redrawing the processes." | Task 2 readiness |
| 14:30–15:00 | | Repo: `services`, testing docs, contribution matrix | "49 automated tests, test records with instance IDs, and a signed contribution matrix." | Repository |

**If there's spare time:** run E (certification service down). **If short of time:** drop run B and show its screenshot instead.

## 3. The live runs

### Run A – F1 with organic certification (F1-02)
1. Web Modeler → F1 → **Run** (no variables).
2. Tasklist → newest *Submit product details* → **Assign to me** → paste the run A data → tick organic → **Complete task**.
3. **Point at the workers terminal:** `g14-save-draft-listing` → `g14-validate-product` → `g14-verify-certificate` → `g14-record-verification-audit` → `g14-publish-product` → `notify-producer … PRODUCT_LIVE … (LST-000n)`. **Write down the LST number.**
4. Operate → the instance → highlighted path to **Product Published**. Variables: `isValid` true, `certVerified` true, `verificationMethod` "AUTOMATIC", `availability` AVAILABLE.
5. *Called Instances → View All* → open **F1a** → its path.

Say: "The form checks the obvious things as you type; the worker re-checks every rule and returns all the errors at once. Because it's organic, F1 calls F1a, which asks the certification body — simulated here — and records the outcome for audit."

### Run B – invalid details and correction (F1-03)
1. Start F1 again; submit the run B data (postcode `XYZ`, season ending before it starts).
2. Tasklist → **Correct product details** shows both errors at the top.
3. Fix the postcode to `BS1 6AD` and *Available until* to 31/03/2027 → **Complete task** → it loops back and publishes, with the **same LST number**.

Say: "Invalid listings go back to the producer with every problem listed. If they don't respond, a reminder goes out after 3 days and the draft is archived after 7."

### Run C – an order sells the F1 product (F2-07)
1. Third terminal: `npm run order -- LST-000n 5` (the number from run A).
2. Operate → **F2** → newest instance: T2 message start → *Load product listing* → order path → *Calculate new stock level* → F2a → **Availability up to date**.
3. Variables: `trigger` "ORDER", `quantitySold` 5, `quantity` 15.

Say: "This message is what the Use Case 2 checkout would send. F2 loads the product F1 just published, takes 5 off the stock, and F2a re-decides availability with the same decision table F1 used."

### Run D – order larger than stock (F2-04)
1. `npm run order -- LST-000n 40`
2. Operate: F2a decides `REJECTED` → error `INVALID_STOCK` → F2 boundary *Stock below zero* → **Reconcile stock discrepancy**.
3. Tasklist → *Reconcile stock discrepancy* → corrected stock `15`, note "Order exceeded stock; confirmed 15 with producer" → **Complete task** → re-evaluated → **Availability up to date**.

Say: "Negative stock is never saved or silently zeroed. An administrator confirms the real figure with the producer."

### Run E (optional) – certification service down (F1-06)
1. Press Ctrl+C in the mock terminal.
2. Run A again with the same certificate. The terminal shows 3 failed attempts → `CERT_SERVICE_UNAVAILABLE`.
3. Tasklist → **Review certificate manually** → approve with a note → published, `verificationMethod` "MANUAL".
4. Restart the mock (`npm run mock`).

Say: "An outage of an external service doesn't reject a genuine producer — a person takes over."

## 4. Test data

| Field | Run A | Run B |
|---|---|---|
| Product name | Organic Heritage Carrots | Purple Sprouting Broccoli |
| Description | Mixed heritage carrots, unwashed | Fresh-cut purple sprouting broccoli |
| Category / Sold per | Vegetables / Kilogram | Vegetables / Bunch |
| Price / Quantity | 2.50 / 20 | 1.80 / 15 |
| Available from / until | 01/11/2026 / 28/02/2027 | 01/11/2026 / **01/10/2026** (ends before it starts) |
| Farm / postcode | Avon Valley Farm / BS1 6AD | Avon Valley Farm / **XYZ** |
| Harvest / best-before | 27/11/2026 / 20/12/2026 | 28/11/2026 / 15/12/2026 |
| Allergens | No | No |
| Organic | ✔ Soil Association Certification, `BOS-1001`, expiry 31/12/2027 | not ticked |

Use the date pickers: Tasklist shows dates as month/day/year. The form itself blocks a £0 price or missing fields, so run B uses mistakes only the worker catches. Best-before dates must be in the future on the day: if the demo is after 15 December, move them later.

## 5. If something goes wrong

| Problem | Quick fix | Fallback |
|---|---|---|
| Token sits on a service task | Check the workers terminal is running; restart it (`npm run workers`) | Show that run's screenshots |
| No task in Tasklist | Refresh; check the filter shows all open tasks | Show the form in Web Modeler, then the screenshot |
| Red incident in Operate | Read the message aloud. A wrong `LST` number means `Product not found`: rerun with the right one | Explain it's a data problem raised as an incident on purpose |
| `npm run order` errors | Check you're in the `services` folder and `.env` is present | Show the F2 screenshots |
| Wi-Fi or Camunda down | — | Walk through the screenshots and instance IDs in the testing docs |

## 6. Likely questions

| Question | Answer |
|---|---|
| Why call activities for F1a and F2a? | Each is reused or replaceable on its own: F2a is called from three places in F2, and F1a can change when the real certification body is connected without touching F1. |
| Why a decision table instead of gateways? | Five availability rules in one readable table, used by both F1 and F2a, so the rule lives in one place and anyone can trace a status to one row. |
| What's the difference between a BPMN error and an incident? | Errors are expected business exceptions with a modelled path (`CERT_SERVICE_UNAVAILABLE`, `INVALID_STOCK`). Incidents are data or system problems that shouldn't happen, shown in Operate for a person to fix. |
| Why a non-interrupting reminder but an interrupting archive? | The reminder nudges the producer while the task stays open; the archive ends the wait. |
| How do you know the models match the i\*? | `docs/requirements/model-traceability.md` traces every requirement from i\* to strategic BPMN to the operational element, job type, worker and test, and lists the remaining gaps. |
| What's simulated? | The certification body, the email notifications, the order (via `npm run order`) and the data stores. Each sits behind an interface listed in `docs/task2-readiness.md`. |
| Who did what? | `docs/contribution-matrix.md`, signed by everyone. |

## 7. Criteria checklist

| Sprint 3 criterion | Shown in |
|---|---|
| End-to-end execution of both processes | Runs A and C |
| Camunda Forms and user interaction | Runs A, B, D (submission, correction, reconciliation) |
| Service tasks and automated business logic | Workers terminal in every run; decision table in runs A and C |
| Service, interface and process integration | F1 → F1a, F1 → F2 (same product), F2 → F2a, `g14-stock-reduced` message |
| Process variables and data flow | Operate variables in runs A and C |
| Alternative and exception flows | Runs B and D, the archive instance, run E |
| Users, components and external services | Producer and administrator in Tasklist, workers, certification service |
| Consistency i\* → strategic → operational → implementation | 1:00–4:30 and the traceability doc |
| Task 2 readiness | 13:30–14:30 |
| Legal, ethical, social and professional | 12:00–13:30 |
| Complete and auditable repository | 0:00–1:00 and 14:30–15:00 |
