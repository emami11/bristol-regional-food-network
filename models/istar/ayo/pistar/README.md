# i* Strategic Rationale (SR) Model

**Bristol Regional Food Network (BRFN) · Group 14 · Use Case 1: Producer Product Listing and Inventory Management**

**Responsible Group Member:** Ayobamidele Esho (Ayo)

![BRFN i* Strategic Rationale Model](BRFN-Ayo-SR-Core.png)

[Editable piStar model](BRFN-Ayo-SR-Core.txt) · [Full-resolution PNG](BRFN-Ayo-SR-Core.png) · [Zoomable SVG](BRFN-Ayo-SR-Core.svg)

## 1. What the model shows

The SR explains **why actors need things and how they pursue their goals**. It expands the [Strategic Dependency (SD) model](../../README.md) with internal tasks, information and qualities: **4 actors, 45 internal elements, 17 external dependencies and 82 links**.

## 2. Actors

| Actor | Role in the SR |
|---|---|
| **Food Producer** | Submits and corrects product details, supplies applicable certificate evidence, updates stock and seasons, and reviews listing status. |
| **Marketplace Platform** | Validates and publishes listings, manages availability, notifies producers and handles exceptional cases through its staff. |
| **Customer** | Reviews available products and information to make an informed, confident purchasing decision. |
| **Organic Certification Verification Service** | Checks evidence and returns results. Accuracy and timeliness are desired qualities; the demonstration uses a simulated service. |

Following project feedback, **Marketplace Platform represents BRFN staff and software together**. **Review certificate manually** and **Reconcile stock discrepancy** are internal human user tasks. Manual review, reconciliation and product flagging apply to the relevant exception paths.

## 3. Reading the diagram

| Element | Meaning | Example |
|---|---|---|
| **Goal** — oval | An outcome the actor wants. | Accurate product availability |
| **Task** — hexagon | An activity used to achieve an outcome. | Update stock and season |
| **Resource** — rectangle | Information needed or maintained by a task. | Organic certificate evidence |
| **Quality** — cloud shape | A desired quality whose satisfaction may vary. | Trustworthy organic claims |

- **AND refinement:** all child elements are needed. Applying stock/season updates and evaluating availability support accurate availability together.
- **OR refinement:** at least one child provides a sufficient means of achieving the parent. Validation supports **Allergen information declared**.
- **NeededBy:** connects a resource to a task that reads, creates or updates it. Producer validation messages support correcting product details.
- **Qualification:** states a quality desired of an element, such as timely verification.
- **Help / Hurt contributions:** show positive or negative effects on qualities. Validation helps trustworthy organic claims and ease of listing, but can hurt prompt publication.

The BPMN defines execution order. Security and timeliness are desired qualities; the diagram alone does not prove implementation.

## 4. How the SR relates to the SD and BPMN

The SR retains all **17 SD dependencies**: **9 between Producer and Platform** (D1–D9), **4 between Customer and Platform** (D10–D13), and **4 between Platform and Verification Service** (D14–D17). They connect internal elements on both sides. Admin work remains internal. D9, **Correct product details**, uses sentence case without changing its meaning.

For example, feedback becomes validation messages used during correction. Stock updates and evaluation support the customer's availability needs. Certification evidence and results connect product validation to the verification service.

| Operational model | How it develops the SR reasoning |
|---|---|
| [F1 — Product Listing and Validation](../../../../bpmn/operational/F1-Product-Listing-Validation.bpmn) | Submission, correction, validation, publication and notifications. |
| [F1a — Verify Organic Certification](../../../../bpmn/operational/F1a-Verify-Organic-Certification.bpmn) | Applicable checks, conditional manual fallback and verification records. |
| [F2 — Inventory and Seasonal Availability](../../../../bpmn/operational/F2-Inventory-Seasonal-Availability.bpmn) | Stock updates, seasonal checks and exceptional stock reconciliation. |
| [F2a — Evaluate Product Availability](../../../../bpmn/operational/F2a-Evaluate-Product-Availability.bpmn) | Availability decisions and opening or closing products to new orders. |

## 5. Open the model

Download the [editable `.txt` file](BRFN-Ayo-SR-Core.txt) using GitHub's **Download raw file** button. In [piStar](https://www.cin.ufpe.br/~jhcp/pistar/tool/), choose **File → Load Model**, select the file, then **Load model**. Use **File → Save Model** to save edits.

Imported, saved, exported and structurally checked through piStar 2.1.0 on **7 December 2026**. The **7680 × 4760** PNG and SVG enlarge contribution labels; the editable model retains piStar's default font.
