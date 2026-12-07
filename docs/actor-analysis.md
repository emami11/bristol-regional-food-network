# Use Case 1 – Actor Identification and Analysis

**Project:** Bristol Regional Food Network (BRFN)  


## 1. Overview

This document identifies and analyses the main actors involved in Use Case 1: Producer Product Listing and Inventory Management within the Bristol Regional Food Network (BRFN).

The purpose of this analysis is to identify who takes part in product listing, organic certification and inventory management, understand their responsibilities and goals, and examine how they interact with one another.

The analysis focuses on the selected use case rather than the entire marketplace.

## 2. Actor Identification

Four main actors have been identified for Use Case 1.

| Actor | Actor Type | Description |
|---|---|---|
| **Food Producer** | Role | Any registered farmer or food business that lists products and keeps its stock and seasonal availability up to date. |
| **Marketplace Platform** | Agent | The BRFN marketplace, made up of its software system and the admin staff who work within it. It validates and publishes listings, decides product availability and handles exceptional cases. |
| **Customer** | Role | Anyone buying through the marketplace, including individual shoppers, restaurants and cafés, and community organisations. |
| **Organic Certification Verification Service** | Agent | An external (or simulated) service that confirms whether an organic certificate is valid. |

### 2.1 Changes since Sprint 2

The Sprint 2 analysis had five actors. Two changes were made after feedback:

- **Marketplace Admin is no longer a separate actor.** Admin staff work inside the marketplace and pursue the same goals as the platform. They are not an independent party with goals of their own. Their work (manual certificate review, stock discrepancy reconciliation and reviewing flagged listings) is therefore analysed as part of the Marketplace Platform in Section 3.2.
- **Names were aligned.** *Registered Producer* is now *Food Producer*, and *Certification Verification Service* is now *Organic Certification Verification Service*, so the same names are used across the group's work.

The three buyer groups remain one **Customer** actor, because they need the same things from the marketplace in this use case.

## 3. Actor Responsibilities and Goals

This section outlines the main responsibilities, goals and softgoals of the four actors involved in Use Case 1.

Responsibilities describe the activities performed by each actor, goals represent the outcomes they aim to achieve, and softgoals describe desirable qualities such as ease of use, trust and timeliness.

### 3.1 Food Producer

The Food Producer is responsible for creating and maintaining its product listings on the marketplace.

| Responsibilities | Goals | Softgoals |
|---|---|---|
| Submit new product listings with descriptions, prices, quantities and allergen information. | Keep product and stock information current. | Easy product listing. |
| Supply organic certificate evidence when claiming a product is organic. | Have valid products published. | Easy stock updates. |
| Correct product details when the marketplace returns validation feedback. | Understand the progress and status of each listing. | Producer data handled securely. |
| Update stock quantities and seasonal availability. | | |
| Review listing status messages. | | |

### 3.2 Marketplace Platform

The Marketplace Platform covers both the automated system and the admin staff who handle the cases it cannot decide on its own.

**Automated system**

| Responsibilities | Goals | Softgoals |
|---|---|---|
| Validate submitted product details and any organic claim. | Publish valid product listings. | Ease of product listing for producers. |
| Request organic certificate checks and record the verification outcome. | Display accurate product information, including declared allergens. | Trustworthy organic claims. |
| Publish validated listings and notify producers of their listing status. | Keep product availability accurate. | Prompt publication. |
| Apply stock and seasonal updates and evaluate each product's availability. | Close unavailable products to new orders. | Producer data handled securely. |
| Flag products for admin review when stock or certification evidence needs checking. | | |

**Admin staff role**

| Responsibilities | Goals | Softgoals |
|---|---|---|
| Review organic certificates manually when the automated check cannot give a reliable result. | Maintain listing standards. | Manageable review effort. |
| Reconcile stock discrepancies flagged by the system. | Resolve stock discrepancies. | Reliable, explainable decisions. |
| Use flagged evidence and certification records to make and justify decisions. | Keep product and certification records traceable. | |

There is a trade-off within the Platform's goals. Thorough validation makes organic claims more trustworthy and listings more accurate, but every check slows down publication. The Platform therefore aims to automate checks where possible and involve admin staff only for exceptions.

### 3.3 Customer

The Customer represents individuals and organisations that use the marketplace to find and buy locally produced food.

Customers do not manage listings, but they depend on the accuracy of the information the marketplace shows.

| Responsibilities | Goals | Softgoals |
|---|---|---|
| Browse the product catalogue and its availability. | Make informed purchasing decisions. | Confident purchasing. |
| Review product details, allergens and organic claims before buying. | Find products that are currently available. | Trustworthy organic claims. |
| | Obtain reliable allergen information. | |

### 3.4 Organic Certification Verification Service

The Organic Certification Verification Service is an external (or simulated) service responsible for checking organic certificates submitted through the marketplace.

| Responsibilities | Goals | Softgoals |
|---|---|---|
| Receive verification requests and the certificate evidence. | Check organic certifications. | Accurate verification. |
| Check the evidence and return a verification result. | Provide reliable verification results. | Timely verification response. |
| Report when a certificate cannot be verified. | | |

## 4. Actor Relationships

The actors interact with one another to support product listing, certification and inventory management.

| Actor Relationship | Description |
|---|---|
| **Food Producer → Marketplace Platform** | The Producer relies on the Platform for validation feedback, listing status notifications, accurate availability, an easy listing process and secure handling of its data. |
| **Marketplace Platform → Food Producer** | The Platform relies on the Producer for complete product information, organic certification details, stock and seasonal updates, and corrections to rejected details. |
| **Customer → Marketplace Platform** | The Customer relies on the Platform to show accurate product information and availability, declared allergens and trustworthy organic claims. |
| **Marketplace Platform → Organic Certification Verification Service** | The Platform relies on the Service to check certifications and return accurate, timely results. |
| **Organic Certification Verification Service → Marketplace Platform** | The Service relies on the Platform to send a complete verification request with the certificate evidence. |

The Food Producer and Marketplace Platform have the most central relationship, because submission, validation, publication and stock updates all depend on information passing between them in both directions.

The Organic Certification Verification Service supports the Platform's goal of trustworthy organic claims, and the Customer relies on the resulting product information.

Because admin staff are now part of the Platform, there are no longer separate Admin relationships. Exceptions are handled within the Platform itself.

## 5. Conclusion

This analysis identifies four main actors involved in Use Case 1: Food Producer, Marketplace Platform, Customer and Organic Certification Verification Service.

The Food Producer and Marketplace Platform are central to product submission, validation, publication and stock updates. The Organic Certification Verification Service supports the checking of organic claims, and the Customer depends on accurate product information and availability.

Merging the Marketplace Admin into the Marketplace Platform gives a clearer picture of the marketplace: admin staff handle exceptions as part of the marketplace's own work rather than as a separate party.
