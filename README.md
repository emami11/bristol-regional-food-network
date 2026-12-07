# Bristol Regional Food Network (BRFN)

**Distributed and Enterprise Software Development – Group 14**

## Project Overview

The Bristol Regional Food Network (BRFN) project focuses on developing a digital marketplace that connects local food producers with customers.

Our group is working on **Use Case 1: Producer Product Listing and Inventory Management**.

We have selected these as our two main functionalities:

1. **Product Listing and Validation (F1):** Producers submit product information, which is checked before the product is published. Organic certification is also verified where required (F1a).
2. **Inventory and Seasonal Availability Management (F2):** Producers update stock levels and seasonal availability, orders reduce stock, and a daily check keeps availability in line with the seasons. The marketplace uses this to decide whether products can be bought (F2a).

## Project Development

This project follows an Agile approach across three sprints.

- **Sprint 1:** Business analysis, stakeholder identification, strategic BPMN modelling and project planning.
- **Sprint 2:** i\* Strategic Dependency and Strategic Rationale models, detailed operational BPMN models, and initial Camunda implementation.
- **Sprint 3:** Executable F1, F1a, F2 and F2a in Camunda 8 with forms, a decision table and job workers; testing; traceability; legal, ethical, social and professional review; Task 2 readiness.

## Where everything is

| Folder or file | Contents |
|---|---|
| [docs/business-analysis](docs/business-analysis/README.md), [docs/stakeholder-analysis](docs/stakeholder-analysis/README.md), [docs/actor-analysis.md](docs/actor-analysis.md) | Sprint 1 analysis |
| [docs/requirements](docs/requirements/README.md) | Functionalities, backlog and sprint plan, [business rules and process variables](docs/requirements/business-rules-and-variables.md), [model traceability](docs/requirements/model-traceability.md) |
| [models/istar](models/istar/README.md) | i\* SD and SR models (piStar files and images) |
| [bpmn/strategic](bpmn/strategic/README.md) | Strategic BPMN, Sprint 1 and refined Sprint 2 |
| [bpmn/operational](bpmn/operational/README.md) | F1, F1a, F2, F2a (`.bpmn` and `.png`), testing records and screenshots |
| [camunda/forms](camunda/forms), [camunda/dmn](camunda/dmn) | The five Camunda forms and the `availability-status` decision |
| [services](services/README.md) | Job workers (Node.js), simulated certification service, order script, automated tests |
| [docs/legal-ethical-social-professional.md](docs/legal-ethical-social-professional.md) | Legal, ethical, social and professional issues, tied to model elements |
| [docs/task2-readiness.md](docs/task2-readiness.md) | What carries into Task 2 and what gets replaced |
| [docs/meetings](docs/meetings) | Meeting logs for each sprint |
| [docs/contribution-matrix.md](docs/contribution-matrix.md) | Signed contribution matrix |

## Running the processes

1. **Deploy** from Camunda Web Modeler, in this order: the five forms and `availability-status.dmn`, then F1a and F1, then F2a and F2 (see [bpmn/operational](bpmn/operational/README.md)).
2. **Start the workers** (Node.js 20 or newer). Copy `services/.env.example` to `services/.env` and add your Camunda client credentials, then:

   ```powershell
   cd services
   npm install
   npm test            # 50 tests should pass
   npm run mock        # terminal 1: simulated certification service
   npm run workers     # terminal 2: job workers
   ```

3. **Run a scenario.** Start F1 from Web Modeler and complete *Submit product details* in Tasklist, or send an order to F2 with `npm run order -- BRFN-DEMO-001 5`. Follow the instance in Operate.

The test scenarios and expected results are in [F1-F1a-implementation-and-testing.md](bpmn/operational/F1-F1a-implementation-and-testing.md) and [F2-F2a-implementation-and-testing.md](bpmn/operational/F2-F2a-implementation-and-testing.md).

## Group Members and Responsibilities

| Member           | Main Responsibility                                                  |
| ---------------- | -------------------------------------------------------------------- |
| Noyo Acogo Emami | Group coordination, meeting records and strategic BPMN modelling     |
| Xavier Ajike     | Business and actor analysis                                          |
| Moses Bororio    | Functional requirements, business rules, F1 and F2 operational BPMN and Camunda implementation |
| Ayobamidele Esho | Stakeholder analysis and i\* modelling                               |
| Elvis Uchendi    | Sprint planning, backlog and progress tracking                       |

All members contribute to group discussions, modelling reviews and project decisions. Individual percentages are in the [contribution matrix](docs/contribution-matrix.md).

## Individual Contributions

### Moses Bororio

| Area | Work | Files |
|---|---|---|
| Requirements | Selection and scoping of the two major functionalities, with the criteria used to choose them | [PROPOSED-FUNCTIONALITIES.md](docs/requirements/PROPOSED-FUNCTIONALITIES.md) |
| Operational BPMN | F1 Product Listing and Validation, with F1a Verify Organic Certification as a called process | [F1](bpmn/operational/F1-Product-Listing-Validation.bpmn), [F1a](bpmn/operational/F1a-Verify-Organic-Certification.bpmn) |
| Operational BPMN | F2 Inventory and Seasonal Availability, with F2a Evaluate Product Availability as a called process | [F2](bpmn/operational/F2-Inventory-Seasonal-Availability.bpmn), [F2a](bpmn/operational/F2a-Evaluate-Product-Availability.bpmn) |
| Business rules | Validation, certification, listing, availability and stock rules, the gateway conditions, and every process variable | [business-rules-and-variables.md](docs/requirements/business-rules-and-variables.md) |
| Camunda | User task forms and the availability decision table (DMN) | [camunda/forms](camunda/forms), [camunda/dmn](camunda/dmn) |
| Services | F1 and F1a job workers, the simulated organic certification service, and automated tests | [services](services/README.md) |
| Traceability and testing | Model traceability, F1 test scenarios, legal/ethical/social/professional review, Task 2 readiness | [model-traceability.md](docs/requirements/model-traceability.md), [F1 testing](bpmn/operational/F1-F1a-implementation-and-testing.md), [LESP](docs/legal-ethical-social-professional.md), [Task 2 readiness](docs/task2-readiness.md) |

## Use of Generative AI

- **Moses Bororio:** the service-task code and tests, the forms' field lists and decision rules, the traceability, testing, LESP and Task 2 readiness documents were drafted with AI assistance (Claude), then reviewed and tested by the group. The F1, F1a, F2 and F2a BPMN models were built in Camunda Web Modeler; the final exports were checked against the workers and corrected with AI assistance.

- **Noyo Emami:** AI assistance (Claude) was used to learn Camunda and to guide the execution and testing of the F1, F1a, F2 and F2a models. All test runs, the model fixes in Web Modeler and the decisions were carried out by Noyo. Claude also wrote the `g14-` job-type code change and the first drafts of the F1/F2 testing documents and the i* SD README; these were checked and edited by the group against the live Camunda runs.

## Tools

Camunda 8 (Web Modeler, Operate, Tasklist), BPMN 2.0, DMN, Camunda Forms, Node.js, piStar, GitHub and GitHub Projects.
