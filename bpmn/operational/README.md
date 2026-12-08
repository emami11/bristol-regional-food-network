# Operational BPMN Models

The operational models show, step by step, how the two Use Case 1 functionalities run. All four are executable in Camunda 8 and are run end to end with the job workers in [services](../../services/README.md).

| Model | Process ID | What it does | Files |
|---|---|---|---|
| F1 Product Listing and Validation | `product-listing-validation` | A producer submits a product; it is saved, validated, checked for organic certification where claimed, given an initial availability and published. Invalid listings go back for correction, with a reminder and then archiving if abandoned | [.bpmn](F1-Product-Listing-Validation.bpmn), [.png](F1-Product-Listing-Validation.png) |
| F1a Verify Organic Certification (called by F1) | `verify-organic-certification` | Asks the (simulated) certification body about the certificate; if the service is down, an administrator reviews it manually. The outcome is recorded for audit | [.bpmn](F1a-Verify-Organic-Certification.bpmn), [.png](F1a-Verify-Organic-Certification.png) |
| F2 Inventory and Seasonal Availability | `Process_0wi9dp0` | Applies stock and season changes from three triggers: T1 a producer update, T2 an order (`g14-stock-reduced` message), T3 a daily check at 00:05. Negative stock goes to an administrator | [.bpmn](F2-Inventory-Seasonal-Availability.bpmn), [.png](F2-Inventory-Seasonal-Availability.png) |
| F2a Evaluate Product Availability (called by F2) | `evaluate-product-availability` | Decides availability with the `availability-status` decision, saves stock and season dates, opens or closes the product to orders and notifies the producer if the status changed | [.bpmn](F2a-Evaluate-Product-Availability.bpmn), [.png](F2a-Evaluate-Product-Availability.png) |

F2 keeps its generated process ID (`Process_0wi9dp0`). Renaming it would deploy a second F2, and both copies would start on the daily timer and on every order message.

## Supporting files

- Forms: [`camunda/forms`](../../camunda/forms/) (`product-submission`, `product-correction`, `manual-cert-review`, `stock-season-update`, `stock-reconciliation`)
- Decision table: [`camunda/dmn/availability-status.dmn`](../../camunda/dmn/availability-status.dmn), used by F1 and F2a
- Job workers, simulated certification service and order script: [`services`](../../services/README.md)

## Deploying

Deploy in this order, so every form, decision and called process exists before the model that uses it:

1. The five forms and `availability-status.dmn`
2. F1a, then F1
3. F2a, then F2

## Testing and evidence

- [F1 and F1a implementation and testing](F1-F1a-implementation-and-testing.md)
- [F2 and F2a implementation and testing](F2-F2a-implementation-and-testing.md)
- Screenshots: [`screenshots`](screenshots/)
