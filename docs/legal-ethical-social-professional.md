# Legal, Ethical, Social and Professional Issues (F1 and F2)

**Use Case 1:** F1 Product Listing and Validation (with F1a Verify Organic Certification) and F2 Inventory and Seasonal Availability (with F2a Evaluate Product Availability).

## Purpose and scope

Each legal, ethical, social and professional (LESP) issue below is tied to an element in our Camunda models, forms, decision table or job types, not just discussed. Element names are quoted exactly as they appear in the files in [bpmn/operational](../bpmn/operational), [camunda/forms](../camunda/forms) and [camunda/dmn](../camunda/dmn), so each one can be found.

## Legal

Five areas of UK law shape F1 and F2. In each case a gateway, form field, decision or job type stops the platform from publishing or selling something it shouldn't.

| Law | What it requires of BRFN | Where F1/F2 enforces it |
|---|---|---|
| Food Information Regulations 2014 (retained Regulation (EU) No 1169/2011, Article 14, distance selling) | Online sellers must give allergen information before the purchase is completed and when the food is delivered (The Food Information Regulations 2014; Regulation (EU) No 1169/2011; Food Standards Agency, no date; Food Standards Agency, 2025). | **Submit product details** form: `containsAllergens` (Yes/No) and the `allergens` checklist of the 14 regulated allergens. `g14-validate-product` rejects "Yes" with nothing ticked, and the **Details valid** gateway stops the listing reaching **Publish product listing** until it passes. Showing allergens again on delivery is a Task 2 item. |
| GB organic regulations (retained Council Regulation (EC) No 834/2007; Organic Products Regulations 2009) | Anyone who markets or sells organic food must be certified by an approved UK control body, and labels carry its GB-ORG-XX code (Council Regulation (EC) No 834/2007; The Organic Products Regulations 2009; Department for Environment, Food & Rural Affairs, 2025). | The **organic claimed** gateway calls **Verify organic certification** (F1a). The form takes `certBody`, `certNumber` and `certExpiry`; `g14-verify-certificate` checks them, and expired or unknown certificates go back to the producer. A listing can only be published as organic once the **certificate verified** gateway passes. |
| Food Safety Act 1990, s.15 (falsely describing food), and food business registration | Food must not be described in a misleading way, and food businesses register with their local authority (Food Safety Act 1990; Food Standards Agency, no date). | `g14-validate-product` checks that the harvest date is not in the future and that best-before is after harvest. Capturing a producer's food business registration number is a Task 2 item. |
| Digital Markets, Competition and Consumers Act 2024, Part 4 (replaced the Consumer Protection from Unfair Trading Regulations 2008 from 6 April 2025) | Giving false or misleading information that affects a decision to buy is an unfair commercial practice (Digital Markets, Competition and Consumers Act 2024; Taylor Wessing, 2024). | F2 doesn't let an item look buyable when it isn't. The `availability-status` decision closes orders at zero stock or outside the season, `g14-set-order-availability` applies it, and the `g14-stock-reduced` message (**T2 Stock reduced by an order**) keeps stock current after each sale. |
| UK GDPR and Data Protection Act 2018 (as amended by the Data (Use and Access) Act 2025) | Personal data is handled under the seven principles, including minimisation, storage limitation, security and accountability (Regulation (EU) 2016/679; Data Protection Act 2018; Data (Use and Access) Act 2025; Information Commissioner's Office, no date). | The forms collect listing data plus the farm name and `farmPostcode` only. The **7 days without correction** timer archives abandoned drafts instead of leaving them open. Camunda client credentials are kept in a git-ignored `.env` file. `g14-record-verification-audit` records each certification outcome and who decided it (accountability). |

## Ethical

The automated checks are fixed, readable rules, and a person decides wherever a rule can't. No producer is rejected by a check they can't see or challenge.

| Issue | Risk | Design response |
|---|---|---|
| Human oversight | An outage of the certification service, or an unclear certificate, wrongly blocks a genuine organic producer. | The **Service Unavailable** error boundary (`CERT_SERVICE_UNAVAILABLE`) routes to **Review certificate manually**, where an administrator records `certDecision` and `certNotes`. The listing waits for a person instead of being rejected. |
| Transparency | Producers don't know why a listing failed and give up. | `g14-validate-product` returns every failed rule at once, and the **Correct product details** form shows them. Producers are told at each step: **Notify producer product live**, **Send correction reminder**, **Notify producer listing archived**. |
| Fair deadlines | A short deadline punishes producers who are busy harvesting. | **3 days without correction** is non-interrupting, so the task stays open and the producer gets a reminder. **7 days without correction** then archives the draft. The draft is archived, not deleted, so the producer can resubmit. |
| Honest data | Stock errors are "fixed" silently, hiding a real problem. | Negative stock returns `REJECTED` from the decision and throws `INVALID_STOCK` to **Reconcile stock discrepancy**, where a person investigates. In the daily check, **Flag product for admin review** closes the product to orders and queues it for an administrator. Nothing is zeroed automatically. |
| Explainable decisions | Availability looks arbitrary to producers and customers. | The `availability-status` decision table has five visible rules (hit policy FIRST), so any status can be traced to one rule and its inputs. |

## Social

BRFN exists to keep money and food in the Bristol region, so F1 and F2 are designed around small producers with little time or IT support.

- **Low barrier to selling.** **Save draft listing** stores the submission before validation, so nothing is lost if a producer's connection drops. Errors come back in plain English, and certification details are only asked for when `organicClaimed` is ticked.
- **Seasonal, local food.** Season start and end dates, the daily **T3 everyday at 00:05** timer and `g14-find-season-changes` open and close products on time. Customers only see what's actually in season, and producers aren't sent orders for produce they haven't harvested, which cuts waste.
- **Local supply chain.** Every listing records the farm name and `farmPostcode`, so the Task 2 storefront can let customers favour nearby producers.
- **Digital inclusion.** The Camunda forms are short, single-column screens with labelled fields. The Equality Act 2010 expects service providers to make reasonable adjustments (Equality Act 2010), so the Task 2 front end will target WCAG 2.2 level AA: keyboard use, contrast and screen-reader labels (W3C, 2023).
- **Trust in the network.** Verified organic claims and accurate stock protect honest producers from being undercut by false claims, and protect customers with allergies.

## Professional

We used the four principles of the BCS Code of Conduct as our checklist (BCS, The Chartered Institute for IT, no date).

| BCS principle | What it asks | How we meet it |
|---|---|---|
| Public interest | Due regard for public health, privacy, security and wellbeing. | Allergen and organic checks in F1, honest availability in F2, and the GDPR measures above. |
| Professional competence and integrity | Only claim what you can do, and keep work to recognised standards. | Models use BPMN 2.0, DMN and Camunda Forms for Camunda 8 and pass the Camunda 8.10 deployment checks. Every service task has a job worker, and the workers have 50 automated tests. Test runs in Camunda are recorded in [F1-F1a-implementation-and-testing.md](../bpmn/operational/F1-F1a-implementation-and-testing.md) and [F2-F2a-implementation-and-testing.md](../bpmn/operational/F2-F2a-implementation-and-testing.md). Simulated services are named as simulated (**Certification Body Service (Simulated)**, **Notification service (Simulated email)**), not presented as real integrations. |
| Duty to relevant authority | Work with due care and diligence to the client's requirements. | Every requirement traces back to the case study and our i\* SD/SR models (see [model-traceability.md](requirements/model-traceability.md)). Exception paths (`INVALID_STOCK`, `CERT_SERVICE_UNAVAILABLE`, timers) are modelled rather than ignored. |
| Duty to the profession | Uphold the profession's reputation and support colleagues. | Full GitHub history, a README so the demo can be rerun, no secrets committed, and a signed Contribution Matrix that credits each member honestly. AI-tool use is declared under UWE's academic integrity policy. |

## Limitations and Task 2 actions

The Sprint 3 build uses a file-based listing store, an in-memory product catalogue for F2, and simulated certification and notification services. These gaps are carried into Task 2:

- [ ] Show allergen information again at delivery (order confirmation and packing label), not only on the listing.
- [ ] Add the producer's food business registration number to **Submit product details**.
- [ ] Set a retention period for archived listings and the verification audit (storage limitation). Open question: how long?
- [ ] Show producers a privacy notice before their first submission.
- [ ] Replace the in-memory store with the Task 2 database, with role-based access (producer, administrator).
- [ ] Check the Task 2 front end against WCAG 2.2 AA.
- [ ] Keep the F1 timers at `P3D` and `P7D` in the repository; if they are shortened to `PT2M` and `PT5M` for the demonstration, redeploy the repository version afterwards.

## References

All web sources accessed 1 December 2026. Referenced in Harvard style (Cite Them Right).

BCS, The Chartered Institute for IT (no date) *BCS Code of Conduct*. Available at: https://www.bcs.org/membership-and-registrations/become-a-member/bcs-code-of-conduct/ (Accessed: 1 December 2026).

Council Regulation (EC) No 834/2007 of 28 June 2007 on organic production and labelling of organic products (retained EU law). Available at: https://www.legislation.gov.uk/eur/2007/834/contents (Accessed: 1 December 2026).

Data (Use and Access) Act 2025, c. 18. Available at: https://www.legislation.gov.uk/ukpga/2025/18/contents (Accessed: 1 December 2026).

Data Protection Act 2018, c. 12. Available at: https://www.legislation.gov.uk/ukpga/2018/12/contents (Accessed: 1 December 2026).

Department for Environment, Food & Rural Affairs (2025) *Organic food: labelling and advertising rules*. Available at: https://www.gov.uk/guidance/organic-food-labelling-rules (Accessed: 1 December 2026).

Digital Markets, Competition and Consumers Act 2024, c. 13. Available at: https://www.legislation.gov.uk/ukpga/2024/13/contents (Accessed: 1 December 2026).

Equality Act 2010, c. 15. Available at: https://www.legislation.gov.uk/ukpga/2010/15/contents (Accessed: 1 December 2026).

Food Safety Act 1990, c. 16. Available at: https://www.legislation.gov.uk/ukpga/1990/16/contents (Accessed: 1 December 2026).

Food Standards Agency (no date) *Food sold online*. Available at: https://www.food.gov.uk/business-industry/guidancenotes/food-sold-online (Accessed: 1 December 2026).

Food Standards Agency (2025) *Allergen guidance for food businesses*. Available at: https://www.food.gov.uk/business-guidance/allergen-guidance-for-food-businesses (Accessed: 1 December 2026).

Information Commissioner's Office (no date) *A guide to the data protection principles*. Available at: https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-protection-principles/a-guide-to-the-data-protection-principles/ (Accessed: 1 December 2026).

Regulation (EU) No 1169/2011 of the European Parliament and of the Council of 25 October 2011 on the provision of food information to consumers (retained EU law). Available at: https://www.legislation.gov.uk/eur/2011/1169/contents (Accessed: 1 December 2026).

Regulation (EU) 2016/679 of the European Parliament and of the Council of 27 April 2016 (United Kingdom General Data Protection Regulation, retained EU law). Available at: https://www.legislation.gov.uk/eur/2016/679/contents (Accessed: 1 December 2026).

Taylor Wessing (2024) *What's changed as regards unfair commercial practices?* Available at: https://www.taylorwessing.com/de/insights-and-events/insights/2024/09/aq-whats-changed-as-regards-unfair-commercial-practices (Accessed: 1 December 2026).

The Consumer Protection from Unfair Trading Regulations 2008, SI 2008/1277. Available at: https://www.legislation.gov.uk/uksi/2008/1277/contents (Accessed: 1 December 2026).

The Food Information Regulations 2014, SI 2014/1855. Available at: https://www.legislation.gov.uk/uksi/2014/1855/contents (Accessed: 1 December 2026).

The Organic Products Regulations 2009, SI 2009/842. Available at: https://www.legislation.gov.uk/uksi/2009/842/contents (Accessed: 1 December 2026).

W3C (2023) *Web Content Accessibility Guidelines (WCAG) 2.2*. W3C Recommendation. Available at: https://www.w3.org/TR/WCAG22/ (Accessed: 1 December 2026).
