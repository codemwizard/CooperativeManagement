








I’ll use this five step implementation sequence. The key is to make WP-V5-00’s gate contract validate foundations that later WPs can build on, while reserving AT-004 for the real Activity boundary in WP-V5-03.

1. **Reconcile and freeze the contract map.** Trace WP-V5-00’s owned DOM invariants to the SDD, requirements matrix, QA cards and tests. Separate foundation contracts from Activity acceptance; keep AT-004 attached to the Activity behavior it describes and record its WP-V5-03 execution point. Update the inventory, gate manifest and trace validators together so they agree.

2. **Implement WP-V5-00’s foundation test contract and gate.** Add executable tests against real domain infrastructure for the selected foundation invariants, including tenant-scoped command handling, transaction atomicity on rejection, command/event and audit conventions, and migration/trace checks. Run the test-only candidate through the local SeaweedFS evidence path and require the declared expected result before changing the corresponding behavior.

3. **Implement and accept WP-V5-00.** Build or complete the shared V5 domain boundaries, tenant-safe persistence conventions, command/event contracts and audit integration needed by dependent WPs. Run the same tests red-to-green, plus the relevant database and integration checks, then retain the accepted evidence. This becomes the foundation for the next WPs.

4. **Implement WP-V5-01 and WP-V5-02 in sequence.** Add identity/membership and authority foundations first, then sites, land authority and project geography. Each WP gets its own reconciled contract, test-only start gate, implementation, regression checks and accepted evidence. WP-V5-02 must provide real project and geography state for Activity tests.

5. **Implement WP-V5-03’s Activity boundary and AT-004.** Add the Activity domain, persistence and transaction handling, `Activity.Record` command, and `/activities/*` API as specified. Then add executable AT-004 steps using real project/activity fixtures. Verify that missing project or shared-allocation context yields a deterministic validation rejection and leaves activity, event and ledger state unchanged; retain expected-red and green evidence through the local SeaweedFS store.

Before step 2, I’ll also check the existing Phase 1 command bus and database transaction guarantees so the WP-V5-00 contract tests exercise actual shared infrastructure rather than duplicating it or depending on the later Activity implementation.




# **1. Review of the revised Process and CI Remediation Plan**



Substantially improved

**Version 1.1 addresses the main gap in the previous draft: Cucumber is now explicitly mandatory for V5 behavioural acceptance, not merely implied by the use of Gherkin and BDD.**



The revision is materially clearer in several important areas:

- **Cucumber continuity is explicit.** Section 3.2 requires the repository's existing Cucumber framework, identifies the locked `@cucumber/cucumber` version as 13.3.0, and says to reuse suitable Phase 1 infrastructure rather than introduce a competing BDD framework.&#x20;

  PROCESS_AND_CI_REMEDIATION_PLAN(2).md

- **Phase 1 and V5 behavioural tests are kept separate.** Phase 1 regression features and V5 acceptance features have separate inventories, profiles, runners and reports. That prevents V5 scenarios from accidentally being counted as Phase 1 tests, while allowing suitable shared Cucumber support code.&#x20;

  PROCESS_AND_CI_REMEDIATION_PLAN(2).md

- **The test-first lifecycle is enforceable.** The document requires a behaviour contract before implementation, red evidence before the change, green evidence after it, and evidence bound to the exact candidate commit.&#x20;

  PROCESS_AND_CI_REMEDIATION_PLAN(2).md

- **The CI routing distinction is now unambiguous.** It says all nine V5 work packages are within project Phase 2; a work package must be selected separately, and CI must not infer it from the phase number.&#x20;

  PROCESS_AND_CI_REMEDIATION_PLAN(2).md

- **The CI remediation sequence is separated from product implementation.** WP-CI-00 through WP-CI-07 are the process/CI repair sequence. The plan explicitly says not to combine workflow-routing changes with product behaviour changes.&#x20;

  PROCESS_AND_CI_REMEDIATION_PLAN(2).md



I consider the revised document a sound basis for adoption, subject to a few execution details being resolved.

## **Remaining points to settle**

1. **Confirm the actual repository paths and runner behaviour.** The document identifies the package and configuration, but implementation should verify that the V5 profile, feature inventory, support code and report output work as described. The plan correctly does not claim that this has already been implemented or tested.&#x20;

   PROCESS_AND_CI_REMEDIATION_PLAN(2).md

2. **Choose and document the explicit WP-selection mechanism.** The document gives branch tokens, PR labels or metadata as examples, but leaves the final mechanism unresolved. Choose one authoritative mechanism, define precedence, and make conflicting or missing selections fail visibly.

3. **Approve the durable evidence arrangements.** The required evidence structure is clear, but storage location, access controls and retention period still need owner approval.

4. **Define the Phase 2 process gate.** The plan says a Phase 2 process/CI change without an active product WP uses an explicit Phase 2 process gate. That gate should be specified so that CI remediation is not mistaken for one of the product WPs.

These are implementation decisions, not reasons to undo the document's design.

# **2. What is a Phase, and what is a Work Package?**

The simplest distinction is:

- **A Phase tells you where the project is in its overall development journey.**
- **A Work Package (WP) tells you what defined piece of work is being delivered next, and what must be proved before moving on.**

They are two different ways of organising the same programme. They are not competing numbering systems.

Think of it this way:

Project-level view

**Phase 2 — V5 development**

The overall stage of the Symphony programme. It contains the work needed to deliver the V5 capability.

Delivered through a controlled sequence

Delivery-level view

**WP-V5-00 → WP-V5-08**

Nine serial work packages that divide Phase 2 into manageable, testable units.

Each WP has its own requirements, QA scenarios, dependencies, implementation, evidence, candidate commit and exit decision.

So when someone says "we are working on Phase 2", that does not tell you which specific V5 capability is being implemented. You need the WP identifier for that.

And when someone says "we are doing WP-V5-04", that tells you the work package, but it does not mean the project has moved to Phase 4. It is still Phase 2.

The revised process document makes this distinction explicit: all nine V5 WPs belong to Phase 2, and CI must receive the WP selection separately rather than infer it from the phase number.&#x20;

PROCESS_AND_CI_REMEDIATION_PLAN(2).md



## **Why both levels are useful**

| Question                                               | Answered by                |
| ------------------------------------------------------ | -------------------------- |
| What overall stage is Symphony in?                     | Phase                      |
| What is the programme trying to achieve at this stage? | Phase plan                 |
| What specific capability is being built now?           | WP                         |
| What must be completed before the next piece begins?   | WP entry/exit criteria     |
| What evidence proves the work is complete?             | WP acceptance and evidence |
| What is the overall integrated result?                 | Phase/release acceptance   |

A Phase plan therefore gives the wider programme direction, milestones and outcomes. The WP sequence breaks that plan into controlled delivery units.

# **3. Mapping V5 by both definitions**

The current V5 v2.0 implementation sequence in the supplied Prototype archive places the following nine packages in one serial sequence. This is the practical map of what to expect within project Phase 2.



Project Phase 2

**V5 platform development**



| Order | Work package                                                            | What the work delivers                                                                                                                    |
| ----- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | **WP-V5-00 — Architecture and tenant foundation**                       | Domain boundaries, tenant isolation, core invariants, command/event contracts, schema conventions, audit and traceability foundations.    |
| 2     | **WP-V5-01 — Person, membership and legal-form identity**               | People, member operating profiles, cooperative membership, business/company/organisation onboarding and authority relationships.          |
| 3     | **WP-V5-02 — Sites, land authority and project geography**              | Production sites and areas, land-use authority, project/site relationships, project lifecycle, geographic overlap review and eligibility. |
| 4     | **WP-V5-03 — Assignment, contribution scope and activity attribution**  | Assignments, versioned contribution scopes, attribution of activities and shared allocations.                                             |
| 5     | **WP-V5-04 — Evidence and assurance**                                   | Evidence identity and versions, acquisition, provenance, custody, integrity, assurance, correction, retention and export.                 |
| 6     | **WP-V5-05 — Governance and server-side audio**                         | Legal-form governance, meeting and audio workflows, decisions and policy activation.                                                      |
| 7     | **WP-V5-06 — Operations, finance and commercial workflows**             | Compliance catalogue, operations, finance, planning and buyer/supplier operational workflows.                                             |
| 8     | **WP-V5-07 — Controlled exchange and institutional/provider workflows** | Controlled information exchange, recipient packages, institutional/provider workflows, affiliation and guarantee-support records.         |
| 9     | **WP-V5-08 — Cross-cutting hardening and NFR acceptance**               | Security, privacy, offline operation, reliability, availability, performance, scale, recovery, UX, observability and final release gates. |

The sequence also assigns QA cards and dependencies to each package. For example, WP-V5-03 depends on WP-V5-01 and WP-V5-02, while WP-V5-07 depends on the foundation, identity, evidence and operations packages. WP-V5-08 depends on all the preceding WPs.

This is why the sequence is serial: later capabilities rely on foundations established and accepted earlier.

## **4. How each V5 work package will actually be executed**

The WPs are not simply nine coding tasks. Each one is a controlled implementation and verification cycle.

1. **1. Open the WP and establish its baseline**

   Confirm its predecessor WPs have been accepted, the correct BRD/PRS/SDD baseline is in use, and its requirements, QA cards, dependencies and test layers are identified.
2. **2. Define and prepare behavioural tests**

   Identify the applicable Gherkin scenarios and AT/NAT requirements. Ensure they have executable Cucumber step definitions, fixtures and a dedicated V5 test profile.
3. **3. Demonstrate the red result**

   Run the relevant tests before implementing the behaviour. Preserve the failure output. If the behaviour already exists, use an appropriate mutation or negative-control test instead.
4. **4. Implement the capability**

   Make the smallest changes needed to deliver the WP scope. This may include database migrations, domain logic, APIs, user interfaces, permissions and supporting infrastructure.
5. **5. Demonstrate green and integration**

   Rerun the tests and execute all other applicable test layers: unit, integration, PostgreSQL, RLS/tenant isolation, API, Cucumber, browser and regression tests.
6. **6. Freeze the WP candidate**

   Create a clean candidate commit. Bind all test results, logs, migration evidence and other artefacts to its exact SHA.
7. **7. Obtain independent review**

   A separate reviewer examines the candidate and its evidence, records findings and issues an acceptance disposition.
8. **8. Decide whether the next WP can begin**

   Only an accepted WP becomes an accepted predecessor for the next serial package. An implemented but unverified package is not sufficient.

This follows the test-first lifecycle and candidate acceptance rules in sections 3 and 10 of the revised process document.&#x20;

PROCESS_AND_CI_REMEDIATION_PLAN(2).md

PROCESS_AND_CI_REMEDIATION_PLAN(2).md



## **5. What CI will do while the WPs are being executed**

The CI system will understand both the project phase and the active work package.

For example, suppose the team is implementing WP-V5-02.

**Example: WP-V5-02 implementation branch**

Project phase

Phase 2

Selected work package

**WP-V5-02**

**CI executes three categories of checks:**

1. Shared regression: Phase 0 foundation checks and Phase 1 behavioural regression.
2. Selected WP gate: WP-V5-02 tests, including its V5 Cucumber scenarios and required integration tests.
3. Candidate and evidence controls: test accounting, logs, exact SHA, evidence manifest and required review controls.

Crucially, it will **not** run the historical Phase 1 exact-candidate closure verifier against a Phase 2 candidate. Phase 1 behavioural regression remains active, but Phase 1 closure is only run for actual Phase 1 closure work.&#x20;

PROCESS_AND_CI_REMEDIATION_PLAN(2).md



This is important because it means you do not lose the Phase 1 quality standard while developing V5.

## **6. What is the relationship between WP-CI and WP-V5?**

There is another numbering system in the revised document that is worth distinguishing.

- **WP-CI-00 through WP-CI-07** are the work packages for fixing and establishing the implementation process and CI infrastructure.
- **WP-V5-00 through WP-V5-08** are the actual Symphony V5 product work packages.

They are not the same sequence.

| Sequence    | Purpose                                                                                             | Expected result                                         |
| ----------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| WP-CI-00–07 | Process adoption, test infrastructure, routing, manifests, workflow changes and hosted verification | A reliable implementation and acceptance process for V5 |
| WP-V5-00–08 | Architecture, identity, geography, evidence, governance, operations, exchange and hardening         | The actual V5 platform capability                       |

My recommended execution order is:

1. Adopt the process document through WP-CI-00.
2. Complete the CI remediation sequence sufficiently to establish reliable phase/WP routing and test execution.
3. Complete WP-V5-00 through WP-V5-08 in serial order.
4. Produce and independently review the integrated V5 release candidate.

WP-V5-00 can establish the V5-specific Cucumber test infrastructure if the Phase 1 infrastructure cannot safely be reused. The process document explicitly allows for that.&#x20;

PROCESS_AND_CI_REMEDIATION_PLAN(2).md

PROCESS_AND_CI_REMEDIATION_PLAN(2).md



## **7. What happens after Phase 2?**

This is where the distinction becomes particularly important for your future planning.

The current V5 implementation sequence defines the nine WPs as the work of **Phase 2**. It does not define those nine WPs as nine project phases.

The project-level structure should therefore look like this:

Phase 1

**Foundation / previous implementation**

Existing platform foundation, with its historical closure evidence and behavioural regression retained.

Phase 2

**V5 platform development**

WP-V5-00 → WP-V5-08

The nine serial WPs described above.

Phase 2 intended outcome:

An integrated V5 release candidate with accepted functionality and cross-cutting verification.

Phase 3+

**Subsequent programme stages**

Future project plans define the next overall objectives, deliverables and milestones. Each such phase may have its own serial or otherwise governed WP sequence.

The revised process document provides for Phase 3+ CI routing and retention of predecessor regression tests. However, it does not define the actual product scope or deliverables of those future phases.&#x20;

PROCESS_AND_CI_REMEDIATION_PLAN(2).md



One important distinction from the supplied Prototype archive: there is an older `archive/Execution-Plan_v3/Phase2-3-Implementation-Plan.md`. That document refers to the earlier V3 implementation's Phase 2 and Phase 3 work. Its phase numbering and tasks should not be used to reinterpret the current V5 sequence. The current V5 v2.0 implementation sequence is the relevant authority for the nine V5 WPs.

### **What should a Phase 2+ plan contain?**

I would expect each future project-phase plan to describe:

- The overall objective and intended outcome of that phase.
- The capabilities or business outcomes to be delivered.
- Its scope and exclusions.
- The work packages required to deliver those outcomes.
- Dependencies on previous phases and accepted WPs.
- Milestones and phase-level acceptance criteria.
- Any external, legal, policy or commercial blockers.
- The evidence required to declare the phase complete.

Then the individual WP cards should provide the detailed engineering execution instructions.

In other words, the Phase plan should not duplicate nine WP specifications. It should explain why those WPs exist, how they contribute to the phase outcome and what constitutes phase completion.

## **8. One final distinction: WP acceptance is not release approval**

Even when all nine WPs are accepted, that does not automatically mean Symphony is approved for live pilot or production operation.

There are three separate decisions:

1. **Implementation authorization:** permission to develop the defined scope.
2. **Specification approval:** approval of the BRD, PRS and SDD decisions.
3. **Release authorization:** permission to activate the platform for pilot or production use.

The current owner override allows development with synthetic/configurable defaults, but does not remove the outstanding release gates for legal/policy decisions, live providers or measurable NFR thresholds.&#x20;

PROCESS_AND_CI_REMEDIATION_PLAN(2).md

PROCESS_AND_CI_REMEDIATION_PLAN(2).md



The final V5 release candidate must also be independently tested as one integrated build. It cannot simply combine passing evidence from nine different WP commits.&#x20;

PROCESS_AND_CI_REMEDIATION_PLAN(2).md



## **My recommendation for the overall planning structure**

I would keep the hierarchy as follows:

| Level | Document                        | What it controls                                            |
| ----- | ------------------------------- | ----------------------------------------------------------- |
| 1     | BRD / PRS / SDD                 | What Symphony must do and how it is designed                |
| 2     | Phase 2+ implementation plans   | Overall programme objectives and phase deliverables         |
| 3     | V5 implementation sequence      | Order and dependencies of the nine V5 WPs                   |
| 4     | Individual WP cards             | Detailed scope, requirements, QA scenarios and acceptance   |
| 5     | Process and CI Remediation Plan | How every WP is implemented, tested, evidenced and reviewed |
| 6     | Code, tests and evidence        | Actual implementation and proof                             |

**The main takeaway:** Phase 2 is the programme of work. WP-V5-00 through WP-V5-08 are the controlled steps by which we deliver it. Future Phase 3+ plans will describe subsequent programme stages, not simply continue the WP numbering.

I can next turn this into a concise **Phase/WP Governance and Execution Model** document that can be referenced by the V5 README, implementation sequence and future Phase 2+ plans.