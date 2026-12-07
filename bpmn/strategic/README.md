# Strategic BPMN Model

**Responsible Group Member:** Noyo Acogo Emami

![BRFN Strategic BPMN – Sprint 3](BRFN-Strategic-BPMN-Sprint3.png)

## Overview

This folder contains the strategic BPMN model for the Bristol Regional Food Network (BRFN), created using Camunda Web Modeler.

The model gives a high-level view of how the marketplace runs Use Case 1, from a producer submitting a listing to product availability being updated. It also shows how customer orders feed back into stock.

The Sprint 3 version is the final model. The Sprint 1 and Sprint 2 versions are kept for comparison.

## Model Structure

The model uses a single pool, **Bristol Regional Food Network Marketplace**, divided into two lanes:

1. **Marketplace Platform / Automated Services:** the work the system carries out, which covers product listings, availability, customer purchasing and payments.
2. **Marketplace Operations:** the work handled by marketplace staff, which covers producer inventory update requests and coordinating multi-vendor orders.

The main activities are collapsed subprocesses. Each one represents a business capability rather than individual steps.

## Process Flow

**Product listing**

1. *Producer Listing Request Received* (message start) starts the process.
2. *Manage Product Listings* checks the submitted listing.
3. *Listing approved?*
   - **Approved:** the listing moves on to availability management.
   - **Not corrected:** if the producer does not correct the listing, it ends at *Listing Archived*.

**Inventory and seasonal availability**

Three paths lead into a merge before *Manage Inventory and Seasonal Availability*:
- an approved new listing
- *Inventory Update Requested* (message start, Marketplace Operations lane), when a producer updates stock or seasons for an existing product
- *Stock reduced by order*, which comes from the purchasing flow

The process then ends at *Product Availability Updated*.

**Customer purchasing**

1. *Customer Purchase Request Received* (message start) leads to *Facilitate Customer Purchasing*.
2. *Coordinate Multi-Vendor Orders* (Marketplace Operations lane).
3. A parallel gateway splits the order into two branches that run at the same time:
   - *Manage Payments and Producer Settlements*, ending at *Marketplace Order Process Completed*
   - *Stock reduced by order*, which returns to availability management so that sold stock is taken off what customers can buy

## Sprint 3 Changes

The model was simplified and refined after the module leader's feedback at our stand-up. That feedback said the strategic BPMN should show the whole system as one simple, direct flow, using lanes rather than several pools.

### Structure

- I replaced the separate pools for external participants with a single marketplace pool and two lanes.
- I merged the previous three lanes into *Marketplace Platform / Automated Services* and *Marketplace Operations*.
- Admin work is now part of the marketplace, so there is no separate admin participant.
- I removed the Quality Assurance and Community Services lane, because it is outside Use Case 1.

### One connected flow

- The listing, availability and purchasing parts were previously separate. They are now connected: *Coordinate Multi-Vendor Orders* splits through a parallel gateway, and one branch (*Stock reduced by order*) feeds back into availability management.
- This shows that customer orders reduce stock. In Sprint 2 this was only discussed and not modelled.

### Smaller fixes

- The gateway was renamed to *Listing approved?*, with the outcomes *Approved* and *Not corrected*.
- The rejected end event was renamed to *Listing Archived*. Listings are sent back for correction and only archived if they are not corrected.
- The label was removed from the merging gateway, because a merge does not make a decision.
- All three start events are now message start events, since each one is triggered by a request from outside the marketplace.
- Labels were tidied up, for example the stray full stop in *Inventory Update Requested*. The layout was spaced out so each flow is easy to follow.

The model shows no errors in the Web Modeler Problems panel.

## Scope

The model focuses on F1 (product listing and validation) and F2 (inventory and seasonal availability). *Facilitate Customer Purchasing*, *Coordinate Multi-Vendor Orders* and *Manage Payments and Producer Settlements* are included only as context. They show where orders come from and how they affect stock, and they are not modelled in detail as part of Use Case 1. Detailed triggers such as the daily seasonal check are left to the operational level, to keep this model at a strategic level.

## Model Files

| File | Description |
| --- | --- |
| `BRFN-Strategic-BPMN-Sprint1.bpmn` | Original strategic BPMN |
| `BRFN-Strategic-BPMN-Sprint1.png` | Image of the Sprint 1 model |
| `BRFN-Strategic-BPMN-Sprint2-2.bpmn` | Strategic BPMN for Sprint 2 |
| `BRFN-Strategic-BPMN-Sprint3.bpmn` | Final strategic BPMN for Sprint 3 |
| `BRFN-Strategic-BPMN-Sprint3.png` | Image of the Sprint 3 model |
