# F1 — Product Listing and Validation

## Overview

F1 is the Product Listing and Validation process for the Bristol Regional Food Network (BRFN). It allows local producers to submit products for sale through the marketplace, while making sure the information provided is complete and valid before the products are published.

The process is modelled and executed using Camunda 8. User tasks are completed through Camunda Tasklist, while automated tasks are handled by JavaScript workers running in Node.js.

F1 also connects to F1a for organic certification verification and to F2 for product inventory and seasonal availability management.

## Process Objectives

The main objectives of F1 are to:

- Allow producers to submit product details through a structured form.
- Save submitted information as a draft listing.
- Validate product information before publication.
- Give producers an opportunity to correct invalid or incomplete details.
- Verify organic certification through F1a when applicable.
- Determine the product's initial availability.
- Publish approved listings and notify producers.
- Send correction reminders and archive listings that remain incomplete.

## Main Process Flow

The process begins when a producer wants to list a new product on the BRFN marketplace.

**1. Submit product details**

The producer completes a form containing information such as the product name, description, category, price, quantity, farm details, relevant dates, allergens and organic certification details.

**2. Save draft listing**

A JavaScript worker saves the submitted information as a draft and assigns a listing ID. The listing store uses a JSON file so saved listings can be retained across worker restarts.

**3. Validate product details**

The `validate-product` worker checks whether the information meets the required rules, including valid prices, quantities, dates and other mandatory fields.

**4. Handle invalid details**

If validation fails, the producer is directed to the *Correct product details* task. The form displays the validation errors so the producer can make the necessary changes and resubmit the listing.

**5. Check organic certification**

If the producer claims that the product is organic, F1 calls the F1a process to verify the certification. Products without an organic claim bypass this step.

**6. Determine initial availability**

After validation and any required certification checks, a Camunda decision determines the product's initial availability using the relevant product information.

**7. Publish product listing**

The `publish-product` worker changes the listing status to published. The implementation also passes the product information into the catalogue used by F2.

**8. Notify the producer**

The `notify-producer` worker simulates a notification confirming that the product is live on the marketplace.

**9. Complete the process**

The successful path ends at **Product Published**.

## Alternative Process Paths

### Invalid or incomplete product information

If a listing fails validation, it is not published immediately. The producer receives a correction task and can resubmit the information.

Two boundary timers are attached to this task:

- **After 3 days (`P3D`):** A non-interrupting timer triggers a correction reminder while leaving the task open.
- **After 7 days (`P7D`):** An interrupting timer starts the archival process if the correction task is still incomplete.

The archive path records the listing as archived and sends a simulated notification to the producer.

### Organic certification issues

Products claiming organic status must go through F1a.

The certification process uses a simulated certification service. It can return a valid or invalid result and includes a manual review route when the external service is unavailable.

If certification is unsuccessful, the F1 workflow directs the producer back to correct the relevant information.

### Seasonal availability

A product can pass validation even if it is not currently within its selling season. The availability decision determines its status, which is then used when the product is published and handed over to F2.

## Camunda 8 Implementation

The F1 BPMN model contains several types of elements, each serving a different purpose.

| BPMN element          | Purpose                                                                        |
| --------------------- | ------------------------------------------------------------------------------ |
| User tasks            | Allow producers to submit and correct listing information                      |
| Service tasks         | Save drafts, validate details, publish products and archive listings           |
| Exclusive gateways    | Decide whether details are valid and whether organic certification is required |
| Call activity         | Invokes the F1a organic certification process                                  |
| Business rule task    | Determines initial product availability                                        |
| Boundary timer events | Trigger reminders and archival after specified periods                         |
| Send tasks            | Simulate notifications to producers                                            |
| End events            | Mark the completion of publication, reminder and archival paths                |

The main automated tasks use JavaScript job workers in the `services` directory.

## Integration With Other Processes

**F1a — Verify Organic Certification**

F1 calls F1a when a producer claims organic certification. F1a handles certificate checking and records the verification outcome before returning the result to F1.

**F2 — Inventory and Seasonal Availability**

When a product is published, the worker adds or updates it in the product catalogue used by F2. This allows the inventory process to load the product and manage its quantity and availability.

**JavaScript workers and storage**

The Node.js workers perform the automated activities. F1 draft listings are stored in a JSON-backed listing store, while the F2 integration uses the product catalogue implemented in the services code.

**Producer notifications**

Notification workers simulate the messages a producer would receive following publication, correction reminders or archival.

## Execution and Testing

F1 and F1a were tested using Camunda 8, together with automated JavaScript tests.

### Successful F1 product publication

An F1 Version 1 process instance completed successfully and reached **Product Published**.

- Process instance ID: `2251799869891706`
- Evidence: [F1 product publication screenshot](../../screenshots/F1/f1-product-published.png)

### Successful F1a certification verification

A separate F1a Version 3 process instance successfully verified an organic certificate and completed the verification audit.

- Process instance ID: `4503599682642329`
- Evidence: [F1a certificate verification screenshot](../../screenshots/F1/f1a-certificate-verified.png)

This verifies the standalone F1a execution, rather than the complete F1-to-F1a-to-F1 publication path.

### Invalid product details

An F1 Version 2 process instance was tested with invalid product information. The workflow reached the **Correct product details** user task as expected.

- Process instance ID: `4503599683029085`
- Result: Partially verified. The correction and subsequent publication path still requires confirmation.

### Automated testing

The combined JavaScript implementation passed **50 automated tests with zero failures** on 29 November 2026.

These tests cover product validation, draft management and persistence, organic certification verification, failure handling, notifications, inventory operations and the F1-to-F2 product handover.

The automated tests do not replace live Camunda execution testing. In particular, the full three-day reminder and seven-day archival paths have not yet been demonstrated.

For the detailed test scenarios and results, see [F1 and F1a Implementation and Testing](F1-F1a-implementation-and-testing.md).

## Demonstrated Outcome

The implementation demonstrates how a producer's product information can move through validation and publication, with additional checks for organic certification and a handover to inventory management.

The successful F1 and standalone F1a executions provide evidence that their respective core workflows can complete. The automated tests also confirm that the main worker functions operate together as expected.
