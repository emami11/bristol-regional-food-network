# i* Strategic Dependency (SD) Model

**Bristol Regional Food Network (BRFN) · Group 14 · Use Case 1: Producer Product Listing and Inventory Management**

![BRFN i* Strategic Dependency Model](brfn-strategic-dependency.png)

Editable model: [brfn-strategic-dependency.txt](brfn-strategic-dependency.txt). To open it, go to [piStar](https://www.cin.ufpe.br/~jhcp/pistar/tool/) and choose **File → Load Model**.

## 1. What the model shows

The SD model shows **who depends on whom, and for what**, when a producer lists a product and keeps its stock and seasonal availability up to date. It only shows dependencies *between* actors. How each actor meets its own goals internally belongs in the Strategic Rationale (SR) model and the operational BPMN.

## 2. Actors

| Actor | Role in Use Case 1 |
|---|---|
| **Food Producer** | Lists products, supplies product and certification details, corrects rejected listings, and keeps stock and seasons up to date |
| **Marketplace Platform** | Validates and publishes listings, checks organic claims, decides availability, notifies producers, and handles exceptions through its admin staff |
| **Customer** | Relies on the marketplace showing accurate, trustworthy and safe product information |
| **Organic Certification Verification Service** | External body that confirms whether an organic certificate is valid |

### Change after Sprint 2 feedback: Marketplace Admin merged into Marketplace Platform

The Sprint 2 model had a separate **Marketplace Admin** actor. Module feedback pointed out that the admin is not a separate organisation with its own goals. It is staff working *inside* the marketplace, pursuing the platform's goals. Admin work is therefore no longer modelled as dependencies between two actors. The tasks the admin used to own are internal to the Marketplace Platform:

| Former Admin dependency | Where it is now |
|---|---|
| Manual organic certification decision | F1a user task *Review certificate manually* (form `manual-cert-review`) |
| Stock discrepancy reconciliation | F2 user task *Reconcile stock discrepancy* (form `stock-reconciliation`) |
| Flagged listings / listings restricted pending review | F2 service task *Flag product for admin review* (`g14-flag-product-review`) |
| Traceable product and certification records | F1a service task *Record verification outcome* (`g14-record-verification-audit`) |

In the operational BPMN this work sits in an admin lane **inside the BRFN Marketplace pool**. That makes it a role within the platform, which is consistent with the merge.

## 3. Dependencies

There are 17 dependencies, covering all four i* types.

| # | Depender → Dependee | Dependum | Type |
|---|---|---|---|
| D1 | Food Producer → Marketplace Platform | Validation feedback | Resource |
| D2 | Food Producer → Marketplace Platform | Accurate stock and availability | Goal |
| D3 | Food Producer → Marketplace Platform | Ease of product listing | Softgoal |
| D4 | Food Producer → Marketplace Platform | Listing status notification | Task |
| D5 | Food Producer → Marketplace Platform | Producer data handled securely | Softgoal |
| D6 | Marketplace Platform → Food Producer | Complete product information | Resource |
| D7 | Marketplace Platform → Food Producer | Organic certification details | Resource |
| D8 | Marketplace Platform → Food Producer | Updated stock and seasonal information | Resource |
| D9 | Marketplace Platform → Food Producer | Correct Product Details | Task |
| D10 | Customer → Marketplace Platform | Accurate product information displayed | Goal |
| D11 | Customer → Marketplace Platform | Accurate product availability | Goal |
| D12 | Customer → Marketplace Platform | Trustworthy organic claims | Softgoal |
| D13 | Customer → Marketplace Platform | Allergen information declared | Goal |
| D14 | Marketplace Platform → Organic Certification Verification Service | Organic certification checked | Goal |
| D15 | Marketplace Platform → Organic Certification Verification Service | Certification verification result | Resource |
| D16 | Marketplace Platform → Organic Certification Verification Service | Timely verification response | Softgoal |
| D17 | Organic Certification Verification Service → Marketplace Platform | Certification request and evidence | Resource |

**Types:** a *goal* is an outcome the depender needs, a *softgoal* is a quality with no clear-cut test, a *task* is an activity the dependee performs in a specific way, and a *resource* is information or data the dependee provides.
