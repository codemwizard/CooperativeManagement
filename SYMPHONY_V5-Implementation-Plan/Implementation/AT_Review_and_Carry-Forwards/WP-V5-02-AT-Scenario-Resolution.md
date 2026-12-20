# WP-V5-02 Acceptance Scenario Review and Implementation Resolution

**Final disposition (20 December 2026): WP-V5-02 development exit ACCEPTED / CLOSED.** The current decision is recorded in the [signed owner exit decision](../../../evidence/v5/wp-v5-02/candidate/exit-decision.md), [independent review](../../../evidence/v5/wp-v5-02/review/review-record.md) and [evidence manifest](../../../evidence/v5/wp-v5-02/manifest/exit-evidence-manifest.json). Historical assessment sections below describe the state at their recorded dates; they do not supersede the final disposition in §12.

**Document ID:** SYMPHONY-WP-V5-02-AT-RES-001  
**Version:** 1.0  
**Date:** 19 December 2026  
**Status:** Technical assessment applied to the working ownership and carry-forward records; not Product Owner, architecture, legal/policy or QA approval  
**Baseline reviewed:** Symphony V5 BRD/PRS/SDD v2.0 revised drafts; V5 WP cards; Phase/WP Governance and Execution Model; C01/C02/C03/C05/C06/F01/X01 Gherkin; WP-V5-02 scope reconciliation; step-definition map; `wp-v5-02-geography.steps.ts`.

---

## 1. Executive resolution

The supplied assessment is substantially correct, but it needs two refinements:

1. **The 13 scenarios in the WP-V5-02 reconciliation are not 13 WP-V5-02-owned scenarios.** Four are clearly owned by later work packages; two are genuine cross-work-package acceptance scenarios; the remaining seven are the core WP-V5-02 scenario set.
2. **The documentation is unevenly defined.** AT-059 is comparatively well specified at the business-rule level. AT-006, AT-007, AT-030, AT-011, AT-031 and AT-078 contain meaningful business intent but need explicit fixtures, state combinations and observable persistence/API assertions. AT-061 and AT-079 need their cross-WP boundaries made explicit.

The implementation baseline should therefore be corrected as follows:

| Classification | Scenario IDs | Resolution |
|---|---|---|
| WP-V5-02 primary acceptance | AT-006, AT-007, AT-011, AT-030, AT-031, AT-059, AT-078 | Keep in WP-V5-02. Replace the current one-request contracts with scenario-specific integration tests and fixtures described below. |
| Cross-WP acceptance — WP-V5-02 owns a bounded slice | AT-061, AT-079 | Keep the parent scenarios in the integrated V5 acceptance inventory. Define a WP-V5-02-owned geography/lifecycle slice and downstream WP-V5-03/WP-V5-06 slices. Do not claim the parent scenario passes at WP-V5-02 exit until all required slices are integrated. |
| Move out of WP-V5-02 | AT-010, AT-013, AT-063, AT-066 | Remove from WP-V5-02 primary acceptance coverage and assign to WP-V5-03, WP-V5-06 and WP-V5-07 respectively. Keep references only as downstream dependencies or cross-WP regression links where appropriate. |

**Result:** WP-V5-02 has seven primary acceptance scenarios, plus two cross-WP scenarios for which it owns only a defined part. The current `RECONCILED_FOR_TEST_FIRST_START` label can describe the reconciliation artefact's administrative status; it must not be interpreted as proof that these behaviours are executable, passing or ready for WP acceptance.

## 2. What the documentation actually establishes

### 2.1 Strongest source statements

The PRS v2.0 acceptance catalogue gives each scenario a title, requirement IDs, QA card, Given/When/Then summary and a short assertion. The SDD adds important domain constraints:

- Projects and sites are many-to-many; projects can span non-contiguous sites and sites can be reused by multiple projects.
- Site areas belong to a site; project/site-area associations are explicit and site-aware.
- The project creator's `owner_profile_id`, not the acting officer, is the subject of land eligibility.
- Eligibility uses one contiguous creator-controlled core landholding; non-contiguous parcels and member activity hubs do not add to the threshold.
- Leased components count only when documented legal control is effective and they form part of the same contiguous land unit.
- Overlapping ground is counted once; overlap is a review finding, not an automatic rejection.
- Each project/site association has its own use-authority basis; reuse of a site does not merge project ownership, funding or activities.
- Project lifecycle transitions are recorded; activation requires a passing eligibility assessment and valid authority for each operating hub.
- Land evidence categories do not, by themselves, establish legal sufficiency.

The WP-V5-02 card supplies component, persistence, command/event and route-family mappings for `FR-GEO-001–003` and `FR-PRJ-001–004`, plus project lifecycle/configuration mappings for `FR-PRJ-005` and `FR-PRJ-008`. It also lists requirements that belong to other packages or cross-package workflows.

### 2.2 What is not established

The sources do not consistently define:

- realistic multi-record fixture sets for each scenario;
- the exact command sequence needed to create the Given state;
- negative and boundary cases;
- which state is persisted and which event is emitted;
- how the test proves tenant scoping, history, idempotency and isolation;
- which assertions are WP-V5-02-owned versus dependent on later WPs;
- the full lifecycle transition matrix;
- a complete data contract for site water sources and site responsible parties;
- the legal/policy rule that makes a particular land-authority record sufficient for live activation;
- the approved production value or authority for the proposed 5 ha threshold.

Those are specification or implementation-contract gaps, not matters that can be resolved by merely adding more step-definition paths.

### 2.3 Current test harness is not scenario execution

The current `wp-v5-02-geography.steps.ts` does not prove the acceptance behaviours:

- It defines one static contract per scenario, often one POST request.
- The repository methods return predetermined objects; they do not exercise real persistence, spatial calculations, lifecycle rules or authority evaluation.
- The harness builds the API server with the site routes and a synthetic repository. It does not demonstrate that all the other scenario route families are mounted and backed by the real application services.
- The generic step handler identifies one `When` step and the final assertion text. It does not build the Given fixture through domain commands and verify all intermediate Then assertions.
- Several contracts assert only that response fields exist or have fixed values, rather than checking the scenario's complete business invariant.
- The AT-063 contract explicitly expects `liveDisclosureEnabled: false`, contrary to AT-063's source-generated live projection behaviour. AT-063 belongs to WP-V5-07 in any case.
- `--dry-run` verifies step matching/mapping; it does not execute the behaviour.

Accordingly, the existing harness may be retained as an early route-shape smoke test if useful, but it must not be labelled as executable acceptance evidence for the 13 scenarios.

---

## 3. Corrected scenario ownership

### 3.1 Seven primary WP-V5-02 scenarios

| Scenario | QA card | Primary WP | Primary requirement | WP-V5-02 responsibility |
|---|---|---|---|---|
| AT-006 | C02 | WP-V5-02 | FR-PRJ-003 | Link one qualifying core site and multiple non-contiguous activity hubs; keep eligibility based only on the creator's qualifying core landholding. |
| AT-007 | C02 | WP-V5-02 | FR-PRJ-004 | Prove a site/area can be associated with two projects without collapsing their ownership or association records. Resource/ledger isolation is a downstream integration assertion. |
| AT-011 | C01 | WP-V5-02 | FR-GEO-002 | Evaluate overlapping use claims and each project's authority independently; expired/withdrawn authority affects only the relevant project-use association. |
| AT-030 | C02 | WP-V5-02 | FR-PRJ-003 | Enforce project activation preconditions, including eligibility and operating-location authority; preserve draft flexibility. |
| AT-031 | C05 | WP-V5-02 | FR-GEO-002 | Detect tenant-local spatial overlap and record a review finding without automatically rejecting the project or site. |
| AT-059 | C01 | WP-V5-02 | FR-PRJ-003 | Execute the creator-based contiguous-core-site eligibility matrix against versioned threshold policy and real geometry. |
| AT-078 | C01 | WP-V5-02 | FR-PRJ-001 | Create site, areas and land-use authority records with effective dates, use, evidence and validation state; preserve boundary history. |

`DOM-010` remains a cross-cutting invariant primarily owned by WP-V5-00. WP-V5-02 implements and tests the land-eligibility capability that satisfies it.

### 3.2 Supporting scenarios — retain as dependencies, not WP-V5-02 ownership

The WP-V5-02 card also lists scenarios that support its broader product context but are owned elsewhere. Keep traceability links where useful; do not count them as WP-V5-02 primary acceptance:

| Scenario | Owning WP | QA card | Relationship to WP-V5-02 |
|---|---|---|---|
| AT-004 | WP-V5-00 | C06 | Project context invariant used by downstream activity commands. |
| AT-005, AT-008, AT-025 | WP-V5-01 | C03 | Identity/member eligibility and assignment context; project assignment behaviour is not owned by WP-V5-02. |
| AT-012, AT-026, AT-033, AT-034, AT-035 | WP-V5-03 | C06/C03 | Activity geography, contribution scope and allocation behaviour depend on valid WP-V5-02 geography. |
| AT-028, AT-029 | WP-V5-01 | X01/C04 | Affiliation/independent owner access; WP-V5-02 supplies project/site identity only. |
| AT-060 | WP-V5-07 | C04 | Tenant boundary/isolation support; no WP-V5-02 ownership of exchange or cross-tenant access. |

The PRS QA-card label and the WP that owns the scenario are separate dimensions. Preserve the canonical QA-card value while assigning the correct WP owner. A supporting scenario may be run as regression, but it must not be used to inflate WP-V5-02's acceptance count.

### 3.3 AT-010 — move to WP-V5-03

PRS assigns AT-010 to QA card C06. Governance maps C06 to WP-V5-03. Its subject is shared activity/resource allocation, not site registration or project geography.

- **Primary owner:** WP-V5-03.
- **Requirements:** FR-PRJ-006, FR-PRJ-007, FR-ACT-003, DOM-001, DOM-008.
- **WP-V5-02 contribution:** provide valid project/site/area associations that activity attribution can reference.
- **Acceptance behaviour:** one source event; multiple allocation lines; declared basis; totals reconcile; duplicate source event rejected/idempotently handled; adjustment creates a new version/history record.
- **Action:** remove AT-010 from WP-V5-02 primary acceptance and step-definition map. Do not make WP-V5-02 own `/shared-allocations`.

### 3.4 AT-013 — move to WP-V5-06

PRS assigns AT-013 to F01. Governance places F01 under WP-V5-06. The scenario concerns separate funding arrangements, budgets, facilities, obligations and actuals.

- **Primary owner:** WP-V5-06.
- **Requirements:** FR-PRJ-005, FR-FIN-003, FR-EXT-007.
- **WP-V5-02 contribution:** maintain distinct project identities and site associations.
- **Acceptance behaviour:** two projects may use some of the same sites but retain distinct funding arrangements, budgets, obligations and actuals; funding source does not change project owner.
- **Action:** remove AT-013 from WP-V5-02 primary acceptance and map it to F01/WP-V5-06.

### 3.5 AT-063 and AT-066 — move to WP-V5-07

PRS assigns both to X01. Governance places X01 under WP-V5-07.

- **AT-063 primary owner:** WP-V5-07; FR-PRJ-011 / FR-TEN-001 / FR-XCH-001.
  - The source tenant executes an allow-listed projection under a restricted source identity.
  - The recipient gets only the derived projection.
  - No source-tenant principal, raw table access, arbitrary SQL or source-row references are exposed.
  - `liveDisclosureEnabled:false` is not an acceptable expected result for the normative live source-generated projection scenario. A disabled/simulated mode may be a separate non-production test, not a substitute for AT-063.
- **AT-066 primary owner:** WP-V5-07; FR-PRJ-012 / FR-TA-001–004 / SEC-ACC-004 / DOM-007.
  - Provider task assignment and task-scoped access are required.
  - Provider submission is routed to the cooperative's review workflow.
  - Provider cannot edit source records; acceptance/rejection remains explicit.
- **Action:** remove both from WP-V5-02's primary coverage and from its step-definition map. Do not make WP-V5-02 own exchange/provider endpoints.

### 3.6 AT-061 — cross-WP composite; WP-V5-02 owns the geography slice

AT-061 is assigned to C02 and its primary requirement is FR-PRJ-004, so WP-V5-02 owns the site/project association contract. However, its full assertion also covers funding, assets, activities and shared costs.

Split the acceptance evidence into these implementation slices while preserving AT-061 as the parent acceptance ID:

| Slice | Owner | Required proof |
|---|---|---|
| `AT-061 / GEO` | WP-V5-02 | Same site and selected areas can be associated with two distinct projects; each association has its own authority, effective period and project context. |
| `AT-061 / ASSIGNMENT-ALLOCATION` | WP-V5-03 | Shared equipment/cost or contribution allocation is explicit, versioned and reconciled; no implicit sharing is inferred from common geography. |
| `AT-061 / FINANCE-OPERATIONS` | WP-V5-06 | Each project's funding, budget, assets, operational actuals and outcomes remain project-scoped; cross-project cost allocation is recorded through the authorised allocation workflow. |

WP-V5-02 may pass its GEO slice at its own exit. The parent AT-061 must remain `PARTIALLY_SATISFIED` (or equivalent controlled status) until WP-V5-03 and WP-V5-06 evidence is available and the integrated scenario passes. Do not duplicate or silently reassign the canonical AT-061 ID.

### 3.7 AT-079 — cross-WP composite; WP-V5-02 owns lifecycle, WP-V5-03 owns access

AT-079 is assigned to C02 and its primary requirement is FR-PRJ-008. WP-V5-02 owns the lifecycle state machine and geography/authority activation checks. FR-PRJ-009 and FR-PRJ-010 are access-policy and assignment requirements whose enforcement belongs to WP-V5-03.

| Slice | Owner | Required proof |
|---|---|---|
| `AT-079 / LIFECYCLE` | WP-V5-02 | Valid/invalid lifecycle transitions; activation guard; reason/effective time; append-only lifecycle history; closed/cancelled terminal behaviour as defined by the approved transition policy. |
| `AT-079 / ACCESS` | WP-V5-03 | Project-specific policy, explicit assignments and scopes; permissions change only according to authorised effective-dated policy; no assignment/access leakage across projects. |
| `AT-079 / INTEGRATION` | WP-V5-02 + WP-V5-03 | Full scenario passes with lifecycle and access-policy versions bound to the same project and correct transition history. |

The source documents enumerate the lifecycle states (`draft`, `planned`, `active`, `paused`, `completed`, `closed`, `cancelled`) but do not provide a complete transition matrix. Do not invent an authoritative matrix in code. Implement a versioned transition-policy mechanism and obtain approval for the allowed edges before treating the complete matrix as normative. Activation preconditions are specified and can be implemented now.

---

## 4. Implementable acceptance contracts for the seven primary scenarios

The following contracts define the minimum fixture, action and observable proof. They are implementation requirements for the tests, not claims that the current application already supports the routes or behaviours.

### AT-006 — one project across multiple non-contiguous member-farm activity hubs

**Given fixture**
- One tenant and cooperative owner profile.
- One project in `draft`/`planned` state, owned by that profile.
- One contiguous core landholding meeting the active test threshold, represented by one or more adjoining parcels/areas.
- Three additional site records with geometries disjoint from the core and from one another.
- A separate effective-dated use-authority record for the core and each hub.
- A distinct project/site association role for core versus activity hub.

**When**
- An authorised project actor links the core and three hubs, with their authority references and effective periods.

**Then**
- Four associations exist under the same project; there is no single-anchor restriction.
- Core association(s) are marked `ELIGIBILITY_CORE` or `BOTH`; hub associations are `ACTIVITY_HUB`.
- Eligibility assessment counts only the qualifying core landholding.
- Each hub's use authority is retained independently.
- Removing/ending one hub association does not rewrite the others or prior activity-location history.

**Negative assertions**
- A hub cannot be relabelled as core solely to make the threshold pass without a valid creator-controlled contiguous landholding and authority.
- An authority belonging to another tenant or another site/area cannot be attached.
- Duplicate association command with the same idempotency key does not create a duplicate association.

**Evidence boundary:** project/site association rows, authority references, eligibility assessment and components, emitted events, audit actor/tenant, and history query. Do not assert activity attribution here; that belongs to WP-V5-03.

### AT-007 — one site used by multiple projects

**Given fixture**
- One tenant-local site with at least two separately demarcated areas.
- Two distinct projects with different owner profiles or project purposes as permitted by the domain model.
- Separate project-use authority records or separately scoped authority references for each project.

**When**
- Both projects are linked to the same site and to their respective areas.

**Then**
- Both project/site and project/site-area associations are persisted.
- Each association has its own project ID, role, effective dates and authority reference.
- The site is not duplicated merely because a second project uses it.
- Ending one project association leaves the other project association intact.
- Project owner IDs remain unchanged.

**Negative assertions**
- A project cannot link an area that belongs to a different site.
- A tenant cannot reference another tenant's site/area ID.
- A project association cannot borrow the other project's authority record unless the authority explicitly covers that project/use.
- No project-level ownership, funding or operational record is implicitly shared.

**Cross-WP follow-up:** WP-V5-03/WP-V5-06 prove that activity, stock, assets and costs remain separated or are shared only through explicit allocation. WP-V5-02 proves the geography and association boundary.

### AT-011 — land-use authority and overlap review

**Given fixture**
- Two tenant-local projects with overlapping site/area geometries.
- Two independently recorded land-use authority records, each scoped to its own holder, covered site/area, permitted use and effective period.
- A reviewable overlap finding.

**When**
- The system evaluates the two project-use associations and their authority records.
- A second test expires, ends or revokes one authority while leaving the other valid.

**Then**
- Overlap is flagged for review.
- Each project's authority is assessed independently.
- Overlap alone does not automatically reject either association.
- When one authority is no longer effective or no longer covers the intended use, the affected project/use is blocked or marked ineligible according to the configured authority policy; the other project's authority is not silently invalidated.
- The review finding, evidence references, actor, time and outcome remain auditable.

**Policy boundary:** a document type (title deed, Chief/Headman letter, lease, licence, consent) is not a legal-sufficiency conclusion. The legal/policy authority status vocabulary and validation authority remain approval-controlled. Tests must distinguish `evidence recorded` from `authority accepted for this use`.

### AT-030 — multi-site project activation

Use a scenario outline with these cases:

| Case | Project geography / authority | Expected result |
|---|---|---|
| A | No site associations; project remains draft | Draft creation is allowed; activation is denied. |
| B | Qualifying creator-controlled contiguous core; two non-contiguous hubs; each operating location has effective authority | Activation succeeds. |
| C | No qualifying core assessment | Activation is denied with a stable eligibility reason. |
| D | Only non-contiguous hubs whose combined area exceeds the threshold | Activation is denied; hubs do not count. |
| E | Core qualifies, but one required operating hub lacks effective authority | Activation is denied for the relevant missing/invalid authority; no partial activation. |
| F | Core qualifies and all operating authorities are valid, but an unrelated non-operating site is linked | Do not block solely because an unrelated non-operating association exists; apply the explicit operating-location scope. |

**Then assertions**
- Activation requires a passing, current eligibility assessment tied to the project's `owner_profile_id` and policy version.
- Activation requires valid authority for every required operating location.
- The system records the eligibility assessment ID, policy version and lifecycle event.
- No exactly-one-anchor rule is imposed.
- Failure leaves project status unchanged and creates no partial activation event.
- Repeated activation is idempotent or rejected as an invalid transition without duplicate events.

### AT-031 — spatial overlap is a review condition, not automatic rejection

**Given fixture**
- Two site/area geometries within one tenant with a known non-zero intersection.
- A separate no-overlap control pair.
- Authority records for each project-use association.

**When**
- The overlap-review command runs for each pair.

**Then**
- The overlapping pair produces a review finding containing the affected site/area/project references and sufficient geometry/overlap metadata to inspect the finding.
- The non-overlapping pair does not produce a false positive.
- The finding itself does not reject, merge, transfer or delete either site/project association.
- Each authority assessment remains independent.
- Cross-tenant overlap is not detected by querying another tenant's Site rows.

**Implementation note:** use actual spatial geometry and the selected PostGIS measurement/validity method. Do not return a predetermined `review_required` result independent of geometry.

### AT-059 — project-creator contiguous 5-hectare eligibility

This is the most fully specified scenario in the source set. Implement it as a table-driven domain/integration test against actual geometry and a versioned `land_threshold_policy`.

| Case | Fixture | Expected eligibility |
|---|---|---|
| A | Two disconnected 3 ha parcels | Fail; do not sum disconnected parcels. |
| B | One contiguous controlled 5 ha core site | Pass under a test policy whose threshold is 5 ha. |
| C | Qualifying 5 ha core plus remote non-contiguous farmer hubs | Pass; hubs excluded from eligibility calculation. |
| D | Core parcel below threshold plus an adjoining leased parcel that completes the threshold; lease control/evidence effective | Pass if the combined union is contiguous and policy accepts the recorded authority. |
| E | One standalone contiguous leased site of at least 5 ha, with creator control evidenced | Pass if the authority policy accepts it. |
| F | Non-contiguous lease | Exclude from the qualifying land unit; fail if the remaining contiguous core is below threshold. |
| G | Overlapping parcels whose arithmetic sum exceeds 5 ha but whose geometric union is below 5 ha | Fail; overlapping ground counted once. |
| H | Same qualifying site reused by two projects | Both may pass separate assessments only when each project has its own recorded project-use authority. |

**Required persisted assessment fields**
- creator/owner profile;
- project reference;
- threshold-policy ID/version, value and unit;
- qualifying land-unit identity and component parcel/area IDs;
- measured union area;
- contiguity result;
- authority evidence IDs and their effective/validation state;
- geometry/method version;
- assessment outcome, reason codes and time;
- reviewer/decision metadata where required by the approved policy.

**Critical implementation rules**
- Assess `projects.owner_profile_id`, never the human actor or cooperative officer.
- Compute area from stored geometry; do not trust a client-supplied `hectares` value.
- Count the geometric union once.
- Include a leased component only when legal control is effective and it is contiguous with the qualifying land unit.
- Do not count activity hubs or production/cultivated area as eligibility area.
- Preserve the policy version and geometry/method version used by each assessment.

**Threshold approval:** 5 ha is the current draft/default and may be used as a synthetic test-policy value. The implementation must keep the threshold configurable. Do not represent 5 ha as an approved production rule until the required owner/legal/policy authority approves it.

### AT-078 — site and activity-area enrolment with land authority

**Given fixture**
- Authorised user in a tenant.
- Site geometry/description and a site source.
- One or more site areas with their own geometry/description, measured area, use and effective dates.
- One or more land-use authority evidence records with holder, grantor/lessor, authority type, covered site/area, permitted use, effective dates, conditions, evidence reference and validation status.

**When**
- The user creates the site, its areas and the associated authority evidence.

**Then**
- Site and area records are tenant-local and linked correctly.
- Authority evidence is recorded separately from site ownership and project ownership.
- Evidence type is preserved without implying legal sufficiency.
- Effective dates and validation status are observable.
- A boundary change creates a new boundary-history version; it does not rewrite the geometry version referenced by prior project associations or activity locations.
- The record identifies source/provenance and the actor who submitted it.

**Unresolved source contract — water sources and site responsible parties:** PRS FR-PRJ-001 expressly includes water sources and responsible parties. The current SDD site/area model and WP-V5-02 persistence/API mapping do not define their fields, cardinality, lifecycle or authority semantics. Do not silently omit them and do not invent a final schema. Before WP-V5-02 exit, add a reviewed design decision specifying:
- whether water sources are child records of Site or SiteArea;
- minimum source attributes, evidence/provenance and effective/status fields;
- whether water-use rights/permits are separate from land-use authority;
- whether “responsible party” means site custodian/contact, legally accountable party or project responsible person;
- how site-level responsibility relates to `project_responsible_parties` under FR-PRJ-005/WP-V5-06.

A reversible, capture-only structure has now been implemented behind schema version 1 and exercised in synthetic PostgreSQL behavior tests. Site water-source rows are area-scoped and retain kind, description, provenance and effective dates; site responsible-party rows capture a person, evidence reference and effective dates under the explicit `site_custodian_contact` scope. Both currently support reported/inactive capture states and make no water-right, supply-reliability, legal-accountability or project-responsibility claim. AT-078 verifies capture, provenance, and boundary-history preservation.

**Disposition:** AT-078 has executable behavior coverage for the WP-V5-02 capture slice. WP02-DEC-03 and WP02-DEC-04 remain open for product/architecture and specialist approval of the durable water and responsibility contracts. This reversible synthetic implementation does not close those decisions or authorize live legal/utility claims. Any production use or schema expansion requires the recorded owner decision and corresponding PRS/SDD update.

---

## 5. Shared implementation contracts

### 5.1 Canonical enums and vocabulary

The SDD defines association roles as:
- `ELIGIBILITY_CORE`
- `ACTIVITY_HUB`
- `BOTH`

The current step-definition fixtures use lower-case values such as `core` and `activity_hub`. Resolve this by adopting the SDD values as canonical domain/persistence values. If API transport uses a different representation, define and test an explicit mapping; do not allow multiple ungoverned spellings.

Similarly, keep these concepts distinct:
- authority evidence exists;
- authority evidence has been reviewed;
- authority is accepted for a specified project/site/area/use and effective period;
- an association is operationally permitted.

A fake repository returning `authorityStatus: 'valid'` must not convert a `pending_review` authority record into a valid authority.

### 5.2 Command and persistence boundaries

Use domain/application commands rather than test-only direct writes for the action under test. Seed fixtures through approved builders or repository setup, then execute the public application boundary.

The test should inspect:
- HTTP response and stable domain error code;
- persisted project/site/area/authority/association/assessment/lifecycle records;
- emitted domain events and their tenant/project IDs;
- append-only history and boundary versions;
- audit actor and authenticated tenant context;
- idempotency behaviour;
- relevant negative authorization and cross-tenant cases.

Do not accept a test that only asserts a response contains a fixed ID or a predetermined status.

### 5.3 Geometry

Use actual valid geometries and the production spatial calculation path. The SDD requires measured union area, contiguity and geometry/method version but does not prescribe the precise calculation implementation. The architecture decision should select and version the method (for example, PostGIS geometry validity checks, union/intersection and a documented area calculation using an appropriate spatial reference/spheroid). Record tolerance and rounding policy; do not hide it in test fixtures.

### 5.4 Authority policy

The data model and workflow can be implemented with synthetic authority fixtures. Live activation must remain disabled or restricted where the required legal/policy validation is pending. The test suite must not encode the developer's interpretation of Zambian land law as the authority rule.

### 5.5 Lifecycle policy

Implement lifecycle transitions as a versioned policy. The source enumerates statuses and requires valid transitions, authority, reason and effective time, but does not define every allowed edge. Activation prerequisites are specified and can be tested now. The remaining transition matrix must be approved and then tested exhaustively, including invalid transitions and terminal states.

---

## 6. Corrected implementation inventory and test layers

### 6.1 WP-V5-02 test inventory

| Test group | Required layer | Minimum evidence |
|---|---|---|
| AT-006, AT-007 | API/application + database integration | Multi-record fixtures; M:N association rows; authority links; tenant and project isolation; event/history checks. |
| AT-011, AT-031 | Spatial/domain + database integration | Real geometry; overlap and no-overlap controls; independent authority results; review finding persistence. |
| AT-030 | Application integration | Activation success and all specified failure cases; unchanged state on failure; event and idempotency checks. |
| AT-059 | Domain + PostGIS integration | Full table-driven eligibility matrix; policy version; union-area and contiguity results; authority component evidence. |
| AT-078 | API/application + database integration | Site/area/authority capture; validation states; water-source/responsible-party design decision; boundary history. |
| AT-061 GEO slice | API/application + database integration | Same-site reuse by distinct projects; independent project-use authority and association history. |
| AT-079 LIFECYCLE slice | Application + database integration | Versioned lifecycle policy; activation guard; lifecycle event history; no partial state change. |

Cucumber should orchestrate these behaviours. It should not replace focused unit tests for geometry, policy evaluation, transition rules or authorization.

### 6.2 Fixture requirements

Every scenario must have:
- deterministic tenant, actor, owner-profile, project, site, area and authority identities;
- explicit effective dates and clock control;
- explicit test policy versions (threshold and authority/lifecycle policies);
- valid and invalid authority fixtures;
- geometry fixtures with documented expected intersection/union area;
- at least one negative tenant/authorization fixture where relevant;
- a fixture version recorded in the evidence manifest.

### 6.3 Step-definition design

Replace the single static `ScenarioContract` table and catch-all assertion model with scenario-specific Given/When/Then steps or a small set of typed reusable helpers.

Recommended step families:
- `a tenant ...`, `an owner profile ...`, `a project ...`
- `a site with geometry ...`, `an area ...`, `an authority record ...`
- `the site is linked to the project as ELIGIBILITY_CORE/ACTIVITY_HUB/BOTH`
- `the eligibility assessment is executed under policy version ...`
- `the project activation command is submitted`
- `the overlap review is executed`
- `the lifecycle transition ... is requested`
- `the database contains ...`, `the event history contains ...`, `the operation is denied with ...`

Each scenario must assert its own complete invariant. Avoid interpreting a single last `And assert ...` line as the only executable assertion.

---

## 7. Required corrections to existing artefacts

1. **`wp-v5-02-scope-reconciliation.json`**
   - Change `scenario_count` from 13 to 7 for WP-V5-02 primary acceptance.
   - Keep only AT-006, AT-007, AT-011, AT-030, AT-031, AT-059 and AT-078 in `scenario_ids`.
   - Move AT-010 to WP-V5-03/C06; AT-013 to WP-V5-06/F01; AT-063 and AT-066 to WP-V5-07/X01.
   - Represent AT-061 and AT-079 as cross-WP composites with per-WP slices; do not count them as wholly WP-V5-02-owned.
   - Correct `test_layers`; remove `--dry-run` as evidence of behaviour.
   - Retain the statement that product behaviour was not changed by reconciliation.

2. **`v5-step-definition-map.json`**
   - Map only the seven primary WP-V5-02 scenarios to the WP-V5-02 step-definition module.
   - Map AT-010, AT-013, AT-063 and AT-066 to their owning WP modules.
   - For AT-061/AT-079, record the composite parent and each owning slice. Do not assign all steps to the WP-V5-02 module.
   - Use `primary_requirement_id` plus `covered_requirement_ids[]` as distinct fields.

3. **`wp-v5-02-geography.steps.ts`**
   - Retire its use as the acceptance implementation for the 13-scenario set.
   - Keep only genuinely useful route smoke tests, clearly named as such, or replace it with scenario-specific behaviour steps.
   - Use real application services and test database repositories for acceptance tests; use fakes only at explicitly isolated unit-test boundaries.
   - Ensure evidence is captured even when a test is expected to fail before implementation.

4. **WP-V5-02 card**
   - Separate `owned acceptance scenarios` from `supporting/downstream scenarios`.
   - Primary list: AT-006, AT-007, AT-011, AT-030, AT-031, AT-059, AT-078.
   - Cross-WP links: AT-061 and AT-079 with slice ownership stated.
   - Remove AT-010, AT-013, AT-063 and AT-066 from the WP-V5-02 acceptance coverage list; list them as dependencies only if useful.
   - Keep the reversible AT-078 capture implementation and its explicit WP02-DEC-03/04 disposition synchronized; do not claim the open specialist decisions as approved.

5. **PRS/SDD**
   - Add the missing site water-source and site-responsible-party data contract or explicitly revise FR-PRJ-001 to narrow it.
   - Add the lifecycle transition matrix or a policy-driven transition specification and approval owner.
   - Define the authority-validation states/decision authority and their effect on eligibility/activation.
   - Define the spatial measurement method, tolerance and versioning contract.

6. **WP-V5-02 start/exit claims**
   - A route smoke test or Cucumber dry-run is not an AT scenario pass.
   - A successful start-gate pipeline proves process/start-gate controls only, not product acceptance.
   - WP-V5-02 cannot exit until its seven primary scenarios pass against the real application/persistence boundary, the AT-061 GEO and AT-079 lifecycle slices pass, and its evidence is independently reviewable.
   - The parent AT-061/AT-079 composite outcomes remain pending downstream WPs.

---

## 8. Open decisions and blockers

| ID | Question | Implementation treatment | Required resolution |
|---|---|---|---|
| WP02-DEC-01 | What exactly constitutes acceptable land-use authority for each purpose and location? | Store evidence, scope, dates and validation state separately; use synthetic approved fixtures in tests; restrict live activation pending policy. | Qualified legal/land-policy authority and Product Owner. |
| WP02-DEC-03 | How are water sources represented and evidenced? | Do not silently omit; no production schema assumed until decision. | Product/architecture and relevant water/resource specialist. |
| WP02-DEC-04 | What does “site responsible party” mean, and how does it differ from project responsible party? | Keep separate from project ownership; provisional capture only if reversible. | Product Owner/operations and architecture. |
| WP02-DEC-05 | What are the allowed lifecycle transition edges and terminal-state rules? | Versioned transition-policy mechanism; activation guard can proceed; full matrix remains provisional. | Product Owner and governance/operations authority. |
| WP02-DEC-06 | What geometry measurement method, tolerance and rounding are authoritative? | Version the method and preserve raw geometry; no silent client-supplied area. | Architecture/engineering and relevant domain reviewer. |

These are not reasons to stop all WP-V5-02 engineering. They are reasons to keep affected live activation or final acceptance claims gated and reversible.

---

## 9. Revised WP-V5-02 readiness decision

**Start gate: RESOLVED for candidate `25aa504fd4d6353db45e0c146bd1d62cc89b17be`, hosted `V5-WP-START` run `50526759902`.** The expected-red evidence was accepted and the hosted start check passed. This is a start authorization for that recorded candidate; it is not a pass for WP-V5-02 product acceptance or exit. The current local manifest and scope mapping have since been reconciled to seven primary scenarios, and must be run through the local validators before a new candidate relies on this updated mapping.

**WP-V5-02 product acceptance and exit: IN PROGRESS.** The seven primary behavior scenarios passed locally against PostgreSQL/PostGIS (7 scenarios, 42 steps). The WP-V5-02-owned AT-061 GEO slice and AT-079 lifecycle slice also passed the persisted PostgreSQL integration test: shared site associations and separate funding rows; planned→active→paused→active→completed→closed history; invalid transitions leave no lifecycle row/event; site/authority/eligibility history remains. See the [local slice acceptance record](../V5/qa/WP-V5-02-LOCAL-SLICE-ACCEPTANCE.md). These are local implementation results, not hosted acceptance or WP exit. Several specification decisions remain open. Continue implementation subject to the following:

- keep the corrected scenario ownership and inventory synchronized;
- keep the seven primary scenario fixtures and test contracts green;
- implement the real site/project/authority/eligibility/overlap/lifecycle application boundaries;
- preserve the reversible AT-078 capture disposition while the FR-PRJ-001 water-source/responsible-party decisions remain open;
- keep the 5 ha threshold and authority rules configurable pending qualified approval;
- keep the lifecycle behavior provisional until WP02-DEC-05 is approved; the tested transition sequence is evidence for the current default implementation only;
- preserve AT-061 and AT-079 as cross-WP composites and prevent premature pass claims.

This is a resolution of the scenario assessment into a delivery plan. It is not evidence that the implementation exists, that the current Cucumber tests pass, or that the draft BRD/PRS/SDD has been formally approved.

## 10. Source references reviewed

- `02_SYMPHONY_PRS_v2.0_REVISED_DRAFT.md` — §5.3 and §14.3 acceptance catalogue.
- `03_SYMPHONY_SDD_v2.0_REVISED_DRAFT.md` — §4.2, §4.6, §4.8, §5, §6.2–6.3, §7.4 and §21.
- `04_MASTER_TRACEABILITY_MATRIX_v2.0_REVISED_DRAFT.md` — work-package ownership and DOM-010/land eligibility clarification.
- `Implementation/PHASE_AND_WP_GOVERNANCE_AND_EXECUTION_MODEL.md` — §4.2 and §4.3 WP ownership/sequence.
- `Implementation/V5/work-packages/wp-v5-02-sites-land-authority-and-project-geography.md` — §2–9.
- `Implementation/V5/qa/wp-v5-02-scope-reconciliation.json`.
- `Implementation/V5/qa/v5-step-definition-map.json`.
- `Implementation/V5/qa/features/c01_acceptance.feature`, `c02_acceptance.feature`, `c03_acceptance.feature`, `c05_acceptance.feature`, `c06_acceptance.feature`, `f01_acceptance.feature`, `x01_acceptance.feature`.
- `Implementation/V5/qa/step-definitions/wp-v5-02-geography.steps.ts`.

## 11. Follow-up disposition — 20 December 2026

The ownership corrections in this assessment have been applied to the master traceability matrix, V5 traceability summary, WP-V5-02/03/06/07 cards, acceptance inventory, scope reconciliation, step-definition map, start-gate manifests, and gate/runner verifiers. Seven ATs are selected as WP-V5-02 primary; AT-061 and AT-079 remain explicit, non-executable cross-WP parent scenarios; AT-010, AT-013, AT-063 and AT-066 are assigned to their recommended later WPs and remain non-executable until those WPs provide their own steps. The [carry-forward register](V5-AT-CARRY-FORWARD-REGISTER.md) routes the full behaviors and decision dependencies to future agents.

The recorded hosted `V5-WP-START` passed on candidate `25aa504fd4d6353db45e0c146bd1d62cc89b17be`, run `50526759902`, after expected-red evidence acceptance. Hosted runs `50577572455` and `50577575502` passed the reconciled start gate and WP-V5-02 behavior on candidate `7d2cf1ea63ae0550f7d1c7c9b568c06a6f396dbe`. Final hosted regression acceptance also passed for Phase 0, Phase 1, restricted-role database integration and legacy E2E. The WP-V5-02 behavior dry-run mentioned above was only a mapping check; the later hosted Cucumber evidence is the behavior result.

The open specification and policy matters in §8 remain open for their named decisions and live activation. They do not block or reopen the accepted WP-V5-02 development exit.

## 12. Final development exit disposition — 20 December 2026

WP-V5-02 development exit is **ACCEPTED / CLOSED**. The independent review (`evidence/v5/wp-v5-02/review/review-record.md`) and signed owner decision (`evidence/v5/wp-v5-02/candidate/exit-decision.md`) accept candidate `b5450b84a4b97d6f9563ff3e85105bc0bf935e35`, based on the exit manifest and hosted CI runs `50577572455` and `50577575502` for implementation SHA `7d2cf1ea63ae0550f7d1c7c9b568c06a6f396dbe`. All seven primary WP-V5-02 scenarios passed (42/42 steps), along with the WP-owned PostGIS integration slices and required hosted regression gates. AT-061/AT-079 parent composites remain pending their downstream slices; PB-01 and WP02-DEC-01/03/04/05/06 remain pre-live approval matters. WP-V5-03 is the next serial work package.

**Initial review method (19 December 2026):** static document and source inspection; no test suite, migration, hosted pipeline or application behaviour was executed at that time. Follow-up ownership/preflight validation is recorded in §11.
