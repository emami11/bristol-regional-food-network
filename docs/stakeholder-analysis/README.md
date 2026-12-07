# Stakeholder Analysis

**Responsible Group Member:** Ayobamidele Esho (Ayo)

**Updated:** Sprint 3, to match the revised i* SD and SR models

## Overview

This analysis identifies the main stakeholders in the Bristol Regional Food Network (BRFN), their roles, goals and needs, and how they are represented in our models. It covers Use Case 1: producer product listing, inventory and seasonal availability, and organic certification.

Some stakeholder groups share a single actor, while others fall outside the selected use-case scope. The table and modelling decisions below explain this grouping. Related role descriptions are in the [Actor Analysis](../actor-analysis.md).

## 1. Stakeholders and how they are modelled

| Stakeholder | Role | Main goal | Main needs | Modelled as |
|---|---|---|---|---|
| Local food producers | List products, supply certification evidence, update stock and seasons | Publish valid listings and keep availability accurate | Simple updates, clear validation feedback, listing status and secure handling of their data | **Food Producer** actor |
| Individual customers | Browse and buy local food | Find suitable, available products | Accurate product details, allergen information, trustworthy organic claims and current availability | **Customer** actor |
| Restaurants and cafés | Buy ingredients for their businesses | Source local ingredients reliably | Reliable availability and accurate product details | **Customer** actor for the shared information needs in this use case |
| Community organisations | Buy food for their groups | Obtain suitable food for their members | Allergen and dietary information and dependable availability | **Customer** actor for the shared information needs in this use case |
| Marketplace administrators | Review exceptional certification and stock cases, including flagged listings | Keep listings compliant and records accurate | Flagged evidence, verification records and a manageable review workload | Internal role of **Marketplace Platform**, represented through human user tasks in the BPMN |
| Marketplace Platform (BRFN staff and software) | Validate, publish and notify; maintain availability and handle exceptions | Publish valid listings and show current availability | Complete product details, stock updates, verification results and applicable human review outcomes | **Marketplace Platform** actor |
| Organic certification verification service | Check organic certificate information and return results | Return accurate verification results | Complete certification requests and evidence | **Organic Certification Verification Service** actor |
| Payment service provider | Process payments and producer settlements in the wider marketplace | Process valid payment requests | Correct transaction information | Outside this SD/SR; included in the strategic BPMN context under *Manage Payments and Producer Settlements* |

The certification service represents an external service role; the prototype uses a simulated service for certificate checks.

### Modelling decisions

- **Four actors.** The SD and SR use Food Producer, Marketplace Platform, Customer and Organic Certification Verification Service.
- **Admin inside Marketplace Platform.** Following module feedback, this model uses one marketplace organisational boundary covering its staff and software. Admin remains a stakeholder role with distinct responsibilities. The SR includes the human tasks *Review certificate manually* and *Reconcile stock discrepancy*, alongside automated work such as *Flag product for admin review* and *Record verification outcome*. Administrative work is performed through human user tasks inside the marketplace process; it does not require a separate Admin actor or an Admin lane.
- **One Customer actor.** Individual customers, restaurants and cafés, and community organisations share the relevant information and availability needs in this use case. One actor avoids repeating those dependencies while retaining the stakeholder groups in this analysis.
- **Payments outside the selected scope.** Payment processing is outside the selected F1/F2 scope and is therefore excluded from this SD/SR. Wider ordering and checkout activity can still trigger inventory updates.

## 2. Stakeholder dependencies

- Producers need validation feedback, an easy listing process, status updates, secure data handling and accurate stock and availability. The marketplace needs complete product information, applicable certification details, stock and seasonal updates, and corrections when details are invalid.
- All three buyer groups need accurate product details, allergen information, trustworthy organic claims and current availability.
- The marketplace relies on the certification service for checks, results and timely responses. The service needs complete requests and evidence.
- Within the marketplace, administrators need flagged evidence and verification records to review exceptional cases. Manual certificate review applies when the automated path is unavailable or inconclusive and the fallback is used; stock reconciliation handles exceptional inventory cases.

The external actor dependencies are represented as **D1–D17** in the [SD model](../../models/istar/README.md). Administrative evidence, records and review responsibilities are represented internally within Marketplace Platform in the [SR model](../../models/istar/ayo/pistar/README.md). The operational BPMN describes the task order and exception paths.
