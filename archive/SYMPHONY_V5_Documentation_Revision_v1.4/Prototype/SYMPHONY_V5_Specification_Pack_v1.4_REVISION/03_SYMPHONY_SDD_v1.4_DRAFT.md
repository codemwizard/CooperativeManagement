# SYMPHONY — Architecture and Software Design Description (SDD)

**Document ID:** SYMPHONY-SDD-001  
**Version:** 1.4 DRAFT — owner clarification revision
**Date:** 12 December 2026
**Status:** Controlled draft; aligned to SYMPHONY-PRS-001 v1.3 draft  
**Purpose:** Complete technical design for the product behaviour defined by the PRS.

SYMPHONY

Architecture and Software
Design Description (SDD)

V5 Product Baseline  |  December 2026  |  Version 1.3 — Consolidated draft for owner review



| Document control | Value |
| --- | --- |
| Document ID | SYMPHONY-SDD-001 |
| Version | 1.3 — Consolidated draft • 12 December 2026 |
| Status | Controlled technical-design draft aligned to PRS v1.3; not evidence of completed implementation |
| Parent requirements | SYMPHONY-PRS-001 v1.3 draft |
| Repository baseline | Prototype.zip — supplied archive snapshot; archive date not independently established |
| Architecture reference | Existing V5 repository architecture and retained V4 engineering foundations where compatible with the approved PRS |
| Intended audience | Product owner, domain architect, engineering, QA, security/privacy, implementation partners |
| Precedence | SYMPHONY-BRD-001 governs business outcomes; SYMPHONY-PRS-001 governs product behaviour; this SDD governs technical design subject to both. |



Important design status: This SDD defines the target architecture and the implementation changes required to satisfy the PRS. Existing repository code and migrations are described as observed baseline components. Proposed domain modules, tables, routes and workflows are not represented as already implemented.


# 1. Purpose, scope and design method

This SDD translates the revised PRS into a buildable technical design for Symphony. It defines the domain boundaries, canonical data relationships, persistence strategy, command and query contracts, authorisation model, API/workspace structure, operational ledgers, evidence provenance, offline strategy, integration boundaries and verification approach.

The SDD is requirements-led. It preserves the useful architecture and controls already present in the supplied latest Prototype codebase, while extending the system through additive, traceable vertical slices. It does not treat the current codebase as a complete implementation of the V5 product. Pilot measurement scope is distinct from product implementation and user access: capabilities outside pilot journeys/KPIs remain part of the V5 product baseline unless explicitly deferred, and when invoked they follow their complete permission and authority workflow. A separate legal/commercial activation condition may still gate live transactions.


# 1.1 Scope included

Cooperative and enterprise identity, member onboarding, memberships, affiliations and role/capacity authority.

Site, project, activity-area/plot and project assignment model, including the revised no-default-project-at-enrolment rule.

Governance, meetings, audio evidence, source records, minutes, resolutions, compliance and evidence standing.

Production, procurement, input issuance, inventory, assets, irrigation, harvest, quality, delivery, sales, cashbook and financial visibility.

Enterprise development, technical assistance, interventions, buyer/off-taker and equipment-supplier workflows.

Tenant isolation, privacy, consent/lawful-basis records, audit, offline-tolerant command processing, reporting and institutional projections.


# 1.2 Out of scope for this design baseline

Any assertion that Symphony is a bank, lender, credit bureau, regulated credit decision engine or commodity trader.

Automatic lender approval, credit scoring, loan underwriting, supplier financing approval or repayment collection.

Unverified integrations with PACRA, ZRA, banks, mobile-money providers, government systems, speech vendors or buyer systems.

Claims that legal requirements, buyer specifications, supplier financing terms or speech transcription accuracy have been independently validated.

Detailed infrastructure vendor procurement and production sizing; these require deployment, residency, load and cost decisions.


# 1.3 Design principles

Domain-first, typed contracts and policy-driven authorisation.

Commands record facts; events preserve history; projections are rebuildable views.

Source records and provenance precede scores, summaries and forecasts.

Membership, affiliation, project participation and access are distinct concepts.

One project belongs to exactly one production site; a site may host multiple projects.

Project-scoped operations must never be inferred from membership alone.

Privacy is field- and purpose-specific; organisational project control is not blanket access to personal data.

New capabilities are additive and traceable to requirements and tests. Product implementation status, pilot measurement scope and user authorisation are separate controls. A capability outside pilot journeys/KPIs remains within the V5 product implementation baseline unless a specific approved decision defers it. When invoked, it follows its complete server-side identity, tenant, role, capacity, authority, agreement, consent, purpose and permission workflow. A separate live-transaction legal/commercial condition may be enforced where specified; pilot measurement exclusion alone is not a denial condition.

Fail closed on authority, tenant and privacy boundaries; preserve evidence on conflicts.


# 2. Repository baseline and implementation posture

The supplied Prototype.zip contains a monorepo-style structure with a legacy application alongside newer packages and applications. The V4 architecture describes a strangler approach: keep the legacy application operational while building the database-backed workspace alongside it. The SDD retains this approach.



| Area | Observed repository baseline | V5 design consequence |
| --- | --- | --- |
| Legacy application | Root legacy source/data/tests remain present in the repository (not fully re-audited in this SDD). | Do not rewrite or make new packages depend on the legacy engine. Preserve legacy parity where explicitly required. |
| Domain | packages/domain currently contains kernel command bus/envelope, authz, identity and privacy areas. | Extend with bounded contexts for membership, sites/projects, operations, governance/meetings, evidence and finance; maintain pure TypeScript domain rules. |
| Contracts | packages/contracts contains command HTTP, auth, workspace context, capacity delegation and finding contracts. | Add strict Zod schemas and versioned command/query DTOs; generate/validate API contracts from these schemas. |
| Database | packages/db contains PostgreSQL client, migration runner, repositories, seeds and integration tests. | Continue forward-only SQL migrations and repository ports/adapters. Use transactional commands and RLS as defence in depth. |
| API | apps/api contains Fastify server, command routes, member routes, consent, identifiers, workspace context, masking serialiser, outbox worker. | Extend route composition by bounded context; preserve central auth, command bus, masking and audit controls. |
| Workspace | apps/workspace contains React application, shell, member/evidence/institutional pages, presenters and API clients. | Add workflow-oriented pages for sites/projects, member assignment, production, inventory, finance, buyers/suppliers and TA; do not duplicate domain rules in UI. |
| Migrations | 50 SQL migration files are present, with numeric prefixes through 0049. Prefixes 0006 and 0022 each occur twice (`0006_legal.sql` / `0006b_governance_stub.sql`; `0022_backfill_all_actor_authority_scopes.sql` / `0022_wp2_3_ta_semantic_identity.sql`). The runner lexically sorts filenames; `0022_wp2_3_ta_semantic_identity.sql` is explicitly recorded as superseded by 0034 without replaying its obsolete SQL. | Preserve the existing immutable migration set. New migration naming must be selected after confirming applied ledger and migration tests; do not allocate by assuming a simple one-file-per-number sequence. |



The supplied archive includes migrations for the kernel, identity, enrolment, evidence, legal/governance foundations, tenant isolation, command receipts, reconciliation, authority scopes, retention/purge and institutional read scope. The migration runner (`packages/db/src/migrate.ts`) takes a PostgreSQL advisory lock, maintains `symphony.schema_migrations`, sorts filenames, rejects unknown applied files, and contains an explicit supersession rule for `0022_wp2_3_ta_semantic_identity.sql` (ledger entry only; SQL not replayed) repaired by migration 0034. The repository integration tests exercise the superseded migration and repair path. An archived `evidence/phase1/wp6.3/migration.log` reports 50 migrations applied successfully, including that supersession. This is repository evidence, not proof of the live/current database state; the applied ledger for the target deployment must still be inspected.


# 2.1 Existing design assets to retain

Implementation-Plan-V4/04-architecture.md: domain/application/API/database layering, command transaction sequence, privacy and offline command principles.

Implementation-Plan-V4/05-tdd-strategy.md and features/*.feature: spec/BDD/TDD and traceability approach.

Implementation-Plan-V4/06-phased-plan.md: phased work-package sequencing and capability gates.

Implementation-Plan-V4/07-extension-framework.md: additive operational and indicator module approach.

Existing command envelope, command bus, Postgres transaction/repository, tenant isolation, consent, masking, reconciliation and outbox implementations.


# 3. Target logical architecture



| Layer | Responsibilities | Rules |
| --- | --- | --- |
| Workspace UI | Persona-aware workflows, capture forms, lists, work queues, evidence/provenance views and controlled dashboards. | Presentation only; never the final authority for permissions, totals or status. |
| API / edge | Authentication, request validation, tenant context, rate limits, command/query routing, field masking and response shaping. | All requests bind to authenticated actor and tenant; deny by default. |
| Application services | Use-case orchestration, transaction boundary, repository loading, policy evaluation, domain transition, event append, outbox and projection updates. | Commands execute atomically; idempotency and expected-version checks required. |
| Domain | Entities, value objects, invariants, state transitions, policy decisions and pure calculations. | No database, HTTP, React or vendor dependencies. |
| Persistence adapters | PostgreSQL repositories, event store, transaction manager, outbox, projection stores, encryption/key-provider adapters. | Enforce integrity and tenant constraints; preserve immutable source history. |
| External adapters | Buyer/supplier file exchange, speech processing, document export, payment/bank statement imports and institutional integrations. | Explicit consent/authority, contract versioning, provenance, retries and reconciliation. |



Logical write path: authenticated request → strict schema validation → tenant/actor resolution → idempotency receipt lookup → aggregate/version load → policy evaluation → domain validation and transition → persist current state and append immutable event(s) → write outbox item(s) → commit → asynchronous projection/integration processing. A failed command must not partially commit.

Logical read path: authenticated query → tenant and purpose scope resolution → projection query → field-level masking → provenance and freshness metadata → response. Read models may be rebuilt; source records and immutable evidence versions may not be silently rewritten.

Observational projection path: the recipient (for example, a cooperative) opens its own authenticated workspace; the server resolves the recipient organisation and the specific permissioned seat/grant; a projection service selects only the allow-listed derived fields and aggregation level for the approved purpose and period; masking and disclosure controls are applied; the response includes provenance, source coverage, freshness and grant/authority references. The recipient workspace never receives a private-project browsing context or write capability. Revocation/expiry prevents subsequent projection access; historical access and exports remain auditable. This mechanism is analogous to institutional/portfolio projections and is not an enforcement or intervention mechanism over the source enterprise. The grant lifecycle records creation, scope/version, effective period, expiry, revocation, issuer and authority source. Projection profiles are versioned; a changed profile does not silently broaden an existing grant. A new scope requires the appropriate renewed authority/permission. Projection queries must not expose source-project identifiers or navigation links that allow the recipient to pivot into the private project unless a separate permission explicitly provides that access. The grant lifecycle records creation, scope/version, effective period, expiry, revocation, issuer and authority source. Projection profiles are versioned; a changed profile does not silently broaden an existing grant. A new scope requires the appropriate renewed authority/permission. Projection queries must not expose source-project identifiers or navigation links that allow the recipient to pivot into the private project unless a separate permission explicitly provides that access. The grant lifecycle records creation, scope/version, effective period, expiry, revocation, issuer and authority source. Projection profiles are versioned; a changed profile does not silently broaden an existing grant. A new scope requires the appropriate renewed authority/permission. Projection queries must not expose source-project identifiers or navigation links that allow the recipient to pivot into the private project unless a separate permission explicitly provides that access.


# 4. Canonical domain model


## 4.1 Core identity and organisation concepts



| Concept | Definition / cardinality | Key design rule |
| --- | --- | --- |
| Tenant | Top-level data and security boundary. | Every tenant-owned record is tenant-scoped; tenant context comes from authenticated server-side context. |
| User | Authentication principal and actor. | A user may act for one or more persons/organisations under explicit assignments. |
| Person | Natural-person identity shell; PII stored separately. | One person may have multiple identifiers, memberships, capacities and project relationships. |
| Person PII | Encrypted field-level personal data vault. | Never duplicate NRC/passport data into ordinary operational tables or event payloads. |
| Organization | Cooperative, SME, sole proprietor or other enterprise/legal entity profile. | Person and organisation are separate; a sole-proprietor business profile is not a second person. |
| Membership | Relationship between a person and cooperative, with effective dates and status. | Membership is not project assignment and does not itself grant access to project operational data or private independent-project projections. |
| Affiliation | Relationship between a member/person and an existing registered business/enterprise. | Avoid duplicate enterprise creation; capture legal identity and authorised sharing scope. |
| Capacity / appointment | Actor's functional authority in an organisation or governance body. | Authority is scoped, time-bound, source-backed and revocable. |




## 4.2 Production and project concepts



| Concept | Definition / cardinality | Required invariants |
| --- | --- | --- |
| Site | Overall production/location container supported by evidence of lawful access or occupancy; may contain multiple plots/activity areas and logically distinct projects. | Site has its own location/tenure evidence; project may be anchored to a site or one plot/activity area. |
| Project | A bounded enterprise activity/investment/production undertaking under an organisation or independent enterprise. | Created explicitly; exactly one owning organisation/enterprise context and exactly one location anchor (one site OR one plot/activity area); no project created merely because a member enrolled. |
| Activity area / plot | Demarcated area or production unit within a site; may be used by one or more logically distinct projects through explicit project-area links. | Belongs to one site; supports geometry/area/crop/use and effective dates; project may reference multiple activity areas consistent with its single site-or-plot anchor. |
| ProjectAssignment | Explicit relationship assigning a person/member or organisation participant to a project. | Separate entity with effective dates, status, assigned_by, authority/source reference, scope and audit events. Membership alone does not create it. |
| Project participant role | Role in a particular project (member participant, field lead, project manager, recorder, etc.). | Scoped to project; must not be confused with cooperative governance position or platform role. |
| Operational activity | Production, procurement, input issue, stock movement, asset use, harvest, delivery, sale, expense or other project action. | Every activity is attributed to actor, time, project and (where relevant) site/activity area and source evidence. |




## 4.3 Revised member enrolment and project assignment design

Decision: cooperative member enrolment creates person identity, membership and a provisional/default sole-proprietor onboarding profile, but creates no project and no project assignment. This is intentional—not an incomplete or dangling project.

Reason: a cooperative may enrol members before it has selected a production site, secured land-use evidence, established project objectives, obtained funding or determined which members will participate. A project is a substantive, location-anchored operating unit. Creating it at enrolment would manufacture a project before its defining facts exist and would constrain later cohort selection.



| Lifecycle step | System action | Must not happen |
| --- | --- | --- |
| 1. Cooperative enrolment | Create/link person; capture membership application/approval and effective dates; create/link provisional sole-proprietor profile; capture required consent/lawful-basis and evidence. | Do not create a project, site, activity area or implicit project membership. |
| 2. Cooperative prepares project | Create site record and tenure/permission evidence; create project with exactly one location anchor (site OR plot/activity area); define purpose, value chain, budget/funding context and policy scope. | Do not automatically attach every cooperative member. |
| 3. Member selection | Authorised officer selects members and records ProjectAssignment(s), role, scope, start date, source authority and any relevant agreement. | Do not treat membership as sufficient permission. |
| 4. Operational participation | Assigned members capture permitted records and activities; cooperative project managers manage project records subject to privacy and purpose rules. | Do not expose unrelated household or independent-enterprise data. |
| 5. Change or closure | Suspend/end assignment with reason and effective date; retain history and operational attribution. Membership may continue across projects. | Do not delete project history or erase the person's membership because an assignment ends. |



A member may be assigned to more than one cooperative project where the cooperative's rules and agreements permit it. A member may also hold an independent project owned and controlled by the member's enterprise. A cooperative may receive only an authorised read-only observational projection in its own workspace, analogous to other permissioned institutional/portfolio projections. This is a recipient-side presentation of allow-listed derived information, not an access session into the private project. It grants no enforcement, administration, intervention, editing or control authority and does not expose the underlying source records. Remediation or TA work is handled through a separately scoped TA case/portal and its own permissions.


## 4.4 Recommended relational structure



| Table / aggregate (proposed) | Important fields / links | Notes |
| --- | --- | --- |
| memberships | id, tenant_id, cooperative_org_id, person_id, status, joined_at, ended_at, approval_event_id | Unique active membership policy; history retained. |
| enterprise_profiles | id, tenant_id, owner_person_id nullable, organization_id nullable, actor_category, legal_form, registration_status, sector, enterprise_size, ownership_profile_ref, governance_profile_ref, profile_status | Provisional sole-proprietor profile can exist without project; actor category, legal form and registration status remain separate dimensions. |
| sites | id, tenant_id, owning_org_id/enterprise_id, location, tenure_status, version | Tenure evidence and geometry linked by evidence refs; no assumption of title. |
| activity_areas | id, tenant_id, site_id, label, geometry_ref, area_value, area_unit, use_type, status | Site-level demarcated plots/production units; not intrinsically owned by one project. |
| projects | id, tenant_id, owning_org_id/enterprise_id, anchor_site_id nullable, anchor_activity_area_id nullable, project_code, purpose, status, version | CHECK exactly one of anchor_site_id / anchor_activity_area_id is non-null; activity-area anchor must belong to a site. Owner is cooperative or independent enterprise. |
| project_activity_areas | id, tenant_id, project_id, activity_area_id, allocation_ref nullable, effective_from, effective_to | Explicitly links a project to one or more site activity areas; enforce tenant/site consistency and explicit shared-use allocation where required. |
| project_assignments | id, tenant_id, project_id, person_id, membership_id nullable, project_role, scope_json, status, effective_from, effective_to, source_authority_ref, assigned_by | Membership link optional for non-member project participants; never inferred. |
| project_assignment_events | id, assignment_id, event_type, actor_id, occurred_at, payload | Append-only lifecycle history; or use domain_events aggregate stream. |
| project_observation_grants | id, tenant_id, source_project_id, recipient_organisation_id, purpose_code, authority_ref, agreement_version_ref, lawful_basis_ref, projection_profile_id, permitted_period, status, issued_by, effective_from, expires_at, revoked_at | Represents the specific authority for a recipient workspace to receive a read-only projection. It grants no project ownership, source-record access, write action, enforcement, administration or intervention power. |
| project_observation_projections | projection_id, grant_id, source_project_id, recipient_organisation_id, projection_profile_version, generated_at, source_coverage, freshness_ref, payload_ref | Rebuildable derived read model containing only allow-listed/aggregated fields. Do not copy raw source records into the recipient workspace. |
| guarantee_instruments | id, tenant_id, instrument_type, guarantor_enterprise_id, borrower_enterprise_id/person_id, financier_organisation_id, facility_ref, source_instrument_ref, instrument_version, scope, exposure_limit, currency, effective_from, effective_to, status | Records an explicitly authorised guarantee/guarantor-support instrument. The actual legal terms and applicability are policy/configuration inputs; the platform does not issue the guarantee or decide liability. |
| guarantee_authority_decisions | id, instrument_id, approving_actor_id, authority_source_ref, resolution_ref, decision, decided_at, evidence_ref | Records the cooperative/enterprise authority and approval evidence required by the configured policy. No guarantee is inferred from affiliation or membership. |
| guarantee_events | id, instrument_id, event_type, actor_id, occurred_at, source_ref, payload_version | Append-only lifecycle for execution evidence, amendment, invocation notice, claim, cure/default status, release, expiry and termination; actual event types are configured to the validated instrument. |
| project_observation_projections | projection_id, grant_id, source_project_id, recipient_organisation_id, projection_profile_version, generated_at, source_coverage, freshness_ref, payload_ref | Rebuildable derived read model containing only allow-listed/aggregated fields. Do not copy raw source records into the recipient workspace. |
| operational_records | id, tenant_id, project_id, activity_area_id nullable, record_type, occurred_at, recorded_at, actor_id, source_ref, status | Use typed domain tables/aggregates for key financial/inventory records; do not flatten all records into one untyped JSON table. |



The exact SQL names and normalisation are implementation decisions to be finalised against the existing schema and migration naming conventions. The logical constraints above are normative. Guarantee records can be developed and tested against simulated instrument terms and authority inputs; validation of a specific legal instrument and cooperative mandate is a precondition for live guarantee transactions, not for implementing the generic aggregate and lifecycle. Use composite tenant-aware foreign keys where practical, unique constraints for idempotency/business keys, and database checks for hard integrity invariants.


# 4.5 Organisation and applicant profiles

Onboarding branches by applicant category and legal form: individual farmer/household enterprise; sole proprietor/business name; cooperative society; limited company; and other approved forms. Actor category, legal form, registration status, sector, enterprise size, ownership and cooperative relationship are separate attributes. The shared applicant and operating model is reused where activities are materially equivalent; legal-form-specific governance, authority, ownership and compliance profiles select the applicable branch. The technical model must not collapse these dimensions into one overloaded entity_type field. Shared identity, tax, address, financial and consent capture is configurable by purpose, lender/institution policy and legally validated rule source. The system must not hard-code unverified assertions as universal statutory requirements. Pre-registration records may be captured, but institutional matching tiers that depend on formal registration are enabled only after the relevant verified evidence is recorded.

Cooperative enrolment creates/links person identity and membership and may create/link the appropriate provisional member-linked sole-proprietor onboarding profile; it creates no project, site, plot, activity area or assignment. No project is created except through Create Project. A registered sole-proprietor business is represented as a separate enterprise with its own account and platform agreement, linked to the person through an explicit verified relationship.




## 4.6 Member profile attestation and field verification

Member household, livestock, asset and location/GPS values are stored as member-profile claims with an explicit assertion state (`self_attested`, `pending_verification`, `verified`, `disputed`, `rejected`, `superseded`). The system records who supplied the value, capture channel, occurred/recorded timestamps and source/evidence references. A field verifier must hold the configured verification capacity for the cooperative and applicable claim type. Verification is a separate event and does not overwrite the original attestation; corrections create a new claim version with reason and provenance. Assisted capture must distinguish data entered by a provider from data confirmed by the beneficiary.

## 4.7 Project assignment contribution scope

A project assignment records the participant, role, effective period, assigning actor, authority source, status and explicit contribution scope. The scope controls permitted project reads/writes and activity classes. It does not transfer project ownership or grant project administration unless that authority is explicitly included and permitted by cooperative policy. Assignment revocation is checked again when offline commands synchronise. The member workspace labels the project as cooperative-owned and displays the member's assignment scope.


# 5. Domain boundaries and package design



| Bounded context / package | Owns | Depends on / integration |
| --- | --- | --- |
| kernel | Command envelope, idempotency, aggregate versioning, event/outbox contracts, clock/ID ports. | Foundation for all write contexts. |
| identity | Users, persons, identifiers, PII vault references, authentication and consent/lawful-basis records. | Kernel; key-provider and identity adapters. |
| organization | Organizations, entity profiles, enrollment sessions, memberships, affiliations, authority handover. | Identity; policy; evidence. |
| authority | Roles, capacities, appointments, delegations, permission evaluation and conflict checks. | Identity, organization, governance facts. |
| evidence | Evidence items/versions, provenance, admission, verification, findings, disputes, retention. | Identity, organization, policy; file/object storage adapter. |
| governance | By-laws, governance bodies, positions, appointments, committees, meetings, motions, votes, minutes and resolutions. | Organization, authority, evidence. |
| site-project | Sites, tenure evidence, projects, activity areas and project assignments. | Organization, identity, authority, evidence. |
| operations | Production plans, crop/livestock activities, inputs, procurement, inventory, assets, irrigation, harvest and quality. | Site-project, evidence, supplier/buyer contracts. |
| finance-records | Cashbook, sales, purchases, expenses, receivables/payables, bank/mobile-money statement imports and reconciliations. | Operations, evidence; no lending/credit decision engine. |
| development | Needs, plans, interventions, training, TA cases, actions and outcome evidence. | Organization, project, evidence, permissions. |
| institutional-adapters | Buyer/off-taker, equipment supplier, sponsor portfolio, lender/institutional read-only dossier, service-provider views and guarantee instrument evidence. | Permissioned projections only; no authority to mutate enterprise books without explicit delegation. |
| reporting | Rebuildable project, enterprise, portfolio and impact projections with lineage/freshness. | Consumes events and source records; never replaces ledgers. |



Package boundaries should be enforced by TypeScript project references and dependency tests. The domain package remains pure TypeScript. Database and API packages implement ports; workspace uses contracts and read-only presenters only.


# 6. Command, event and transaction design


## 6.1 Command envelope

Retain the current CommandEnvelope pattern. Each command includes commandId (client-generated UUID/idempotency key), tenantId, actorUserId, optional organisation target, occurredAt, recordedAt, deviceId, expectedVersion, correlationId, type, schemaVersion and a strictly validated payload. Server-side identity and tenant context override any untrusted client claims.


## 6.2 Transaction sequence

Validate command schema and schema version; reject unknown fields where strict contracts apply.

Resolve authenticated tenant, actor, organisation context, capacity/appointment/delegation and relevant consent/purpose scope.

Look up command receipt. If same command ID and digest exists, return the original result; if reused with a different digest, reject.

Load aggregate and compare expected version; create a reconciliation/conflict record where needed.

Evaluate policy and domain invariants; distinguish hard integrity failure from policy advice/labels.

Apply pure domain transition and construct events and result.

Within one database transaction persist aggregate state, append immutable domain events, write command receipt and outbox records.

Commit; asynchronous workers deliver integration messages and refresh read projections idempotently.


## 6.3 Core command catalogue



| Command | Aggregate / scope | Principal preconditions and effects |
| --- | --- | --- |
| EnrollCooperativeMember | Membership/person/cooperative | Authorised enrolment capacity; create/link person, membership, provisional sole-proprietor profile and evidence refs; no project creation. |
| ApproveMembership | Membership | Valid authority and evidence; transition pending membership to active/approved with event. |
| CreateSite | Site | Authorised owner; location and tenure evidence status captured; no unsupported assertion of ownership. |
| SubmitMemberProfileAttestation | MemberProfileClaim | Authenticated member or authorised assisted-capture actor; field values labelled self-attested/unverified with submitter, source and timestamp. |
| VerifyMemberProfileClaim | MemberProfileClaim | Verifier has configured field-verification capacity; records verifier, time, evidence, result, correction and follow-up; cannot silently overwrite source attestation. |
| CreateProject | Project | Exactly one existing site OR plot/activity-area anchor; owning cooperative/enterprise derived from trusted workspace; purpose and project policy; project starts with no implied member assignments. |
| AssignMemberToProject | ProjectAssignment | Active membership in relevant cooperative or other authorised participation basis; project belongs to same cooperative scope; actor has assignment capacity; explicit role and contribution scope recorded; create assignment and event. |
| CreateEnterpriseAffiliation | EnterpriseAffiliation | Both parties resolve to distinct person/enterprise identities; agreement, purpose, scope, effective period and authorised representatives recorded; no implicit data access or guarantee. For Affiliate Cooperative, relationship is per selected project and does not itself grant access. |
| CreateProjectObservationGrant | ProjectObservationGrant | Source project remains owned by source enterprise; recipient organisation, purpose, lawful basis, agreement, allow-listed projection profile, period and issuer authority validated; grant is read-only and does not create source-project access. Grant is project-specific; membership is not required. |
| RecordGuaranteeInstrumentProposal | GuaranteeInstrument | Borrower, guarantor, financier/facility, source instrument, scope, exposure, effective period and configured status recorded; simulated/pending terms are labelled. |
| RecordGuaranteeAuthorityDecision | GuaranteeInstrument | Validate authority evidence, relevant resolution/mandate and approving capacity; affiliation or membership alone is insufficient. |
| RecordGuaranteeLifecycleEvent | GuaranteeInstrument | Append-only event with source evidence and actor; event type and transition must be permitted by the validated instrument profile. |
| ChangeProjectAssignment | ProjectAssignment | Reason, effective date and authority required; preserve previous history; no destructive overwrite. |
| CreateActivityArea | ActivityArea | Project exists; geometry/area and demarcation data validated. |
| RecordOperationalActivity | Operational aggregate | Project exists and actor is authorised/assigned; project/site/activity-area consistency; preserve occurred/recorded times and evidence. |
| RecordStockMovement | Inventory item/ledger | Item, location, project and source document; balanced movement; no negative stock unless explicit policy permits. |
| RecordCashTransaction | Cashbook/financial ledger | Project/enterprise allocation, account/cashbox, amount/currency, counterparty, evidence and actor; immutable correction/reversal. |
| RecordHarvestLot | Harvest lot | Project/activity area/production cycle; quantity, unit, time, quality/handling provenance. |
| RecordDelivery | Delivery lot | Buyer contract/PO, lot traceability, weights, quality and receipt evidence. |
| RecordBuyerPayment | Receivable/payment | Match delivery/invoice; currency and exchange-rate source/time; allocation and reconciliation. |
| UploadMeetingAudio | Meeting/evidence | Meeting authority, consent/lawful basis, source recording, language declaration and retention policy. |
| ApproveMinutesVersion | Minutes | Authorised meeting approval process; retain original recording/transcript and immutable minutes versions. |




## 6.4 Event catalogue



| Event family | Illustrative events | Payload design |
| --- | --- | --- |
| Identity/membership | PersonLinked, MembershipApplied, MembershipApproved, MembershipSuspended, MembershipEnded, MemberProfileAttested, MemberProfileClaimVerified | Identifiers by reference only; actor, verifier, authority, timestamps, evidence refs and claim status. Preserve attestation and verification as separate provenance. |
| Project/site | SiteCreated, SiteTenureEvidenceAdded, ActivityAreaCreated, ProjectCreated, ProjectStatusChanged, ProjectActivityAreaLinked | Project anchor type/ref, site/plot lineage, purpose, source evidence, policy version and allocation refs. |
| Assignment | MemberAssignedToProject, ProjectAssignmentScopeChanged, MemberUnassignedFromProject | Assignment ID, person/member ID, role, scope, effective dates, reason, actor and source authority. |
| Enterprise relationship / observation | EnterpriseAffiliationCreated, EnterpriseAffiliationChanged, ProjectObservationGrantIssued, ProjectObservationGrantExpired, ProjectObservationGrantRevoked, ProjectObservationGenerated | Party IDs, agreement/version, purpose, projection profile/version, effective period, authority, freshness and audit metadata; no private source record payload. |
| Guarantee instrument | GuaranteeInstrumentProposed, GuaranteeAuthorityApproved, GuaranteeInstrumentExecuted, GuaranteeInstrumentAmended, GuaranteeClaimRecorded, GuaranteeCureRecorded, GuaranteeReleased, GuaranteeExpired, GuaranteeTerminated | Instrument ID/version, parties, authority source, scope/exposure, status transition and source evidence; no inference from affiliation. |
| Operations | ProductionPlanRecorded, InputIssued, StockReceived, StockTransferred, AssetCommissioned, IrrigationRunRecorded, HarvestLotCreated, QualityAssessmentRecorded | Typed quantities/units, activity area, actor, source refs and time. |
| Finance/sales | SaleRecorded, ExpenseRecorded, InvoiceIssued, DeliveryAccepted, PaymentReceived, ReconciliationCompleted | Money in integer minor units or exact decimal; currency; counterparty; external reference; reversal links. |
| Governance/evidence | MeetingAudioUploaded, TranscriptCreated, TranslationCreated, MinutesVersionCreated, MinutesApproved, ResolutionAdopted, EvidenceAdmitted, FindingRaised | Immutable version refs, source hash, reviewer/approval authority and provenance. |



Events must not contain raw NRC/passport values, unnecessary household data, audio bytes, credentials or other high-risk personal data. Store sensitive payloads in protected stores and reference them by opaque identifiers. Event payload schemas are versioned and should remain backwards-readable.


# 7. Persistence and database design


## 7.1 Existing persistence foundations

Retain PostgreSQL and the current schema namespace. The supplied repository already contains kernel tables for tenants, command receipts, domain events, outbox and capability registry; identity and PII vault structures; enrolment and organisation structures; evidence/legal/governance foundations; tenant RLS; reconciliation and institutional-read-scope migrations. Reuse current repositories and transaction adapters rather than introduce a second persistence model.


## 7.2 Proposed additive migration groups



| Migration group (new; number after verified current head) | Purpose / principal objects |
| --- | --- |
| A. Membership and enterprise profiles | memberships, membership_events or event streams, enterprise_profiles, enterprise_affiliations, member-enterprise links, profile status/history. |
| B. Sites and tenure | sites, site_locations/geometries, site_tenure_records, site_access_rights, site_evidence_links. |
| C. Projects and assignments | sites, site-level activity_areas, projects with mutually exclusive anchor_site_id / anchor_activity_area_id, project_activity_areas, project_assignments, assignment_scope_versions, project_participant_roles; tenant-aware anchor and area consistency constraints. |
| D. Operational foundation | production_cycles/plans, activity_records, input_catalogue, procurement_orders, goods_receipts, inventory_items, stock_locations, stock_movements, asset_register, asset_events. |
| E. Crop, harvest and traceability | crop/production records, field observations, irrigation logs, harvest_lots, quality_assessments, drying/processing batches, packaging, delivery lots and traceability links. |
| F. Finance records | cash_accounts, cash_transactions, sales, purchase/expense records, invoices, receivables/payables, payment allocations, bank/mobile-money imports, reconciliation cases. |
| G. Partner and development | buyer_contracts, supplier_quotes, supplier_assets, TA cases, interventions, action plans, sponsor/project portfolio assignments, institutional presentation grants. |
| H. Audio and meeting processing | audio_asset_refs, processing_jobs, transcript_versions, translation_versions, speaker/segment refs where required, human review tasks, minutes source links. |
| I. Projection and reporting | projection checkpoints, report definitions, aggregation lineage, freshness metadata and export jobs. |



The above is a logical migration plan, not a final numbered SQL script. Before coding, inspect the live migration registry, applied schema and migration checksums. The archive contains migration numbers through 0049 and duplicate historical numbering in the 0022 family; the next migration number must be resolved from the actual migration runner/registry, not guessed.


## 7.3 Database constraints and transaction rules

All tenant-owned tables include tenant_id or inherit an equally strong tenant-boundary enforcement path; cross-tenant foreign references are prohibited.

exactly one of projects.anchor_site_id or projects.anchor_activity_area_id is non-null; each anchor must resolve within the same tenant and authorised ownership scope; activity-area anchors must belong to a site.

Membership and ProjectAssignment are separate tables/aggregates. No trigger or enrolment handler auto-creates a project or assignment.

ProjectAssignment must reference an existing project and person; if membership_id is present, it must match the person and cooperative scope.

Use effective dates and explicit status transitions; do not physically delete memberships, assignments, operational ledgers or source evidence in normal workflows.

Money uses currency plus integer minor units or exact NUMERIC with defined scale; never floating point. Quantities use explicit units and conversion records.

Inventory changes are append-only stock movements; corrections use reversal/adjustment events rather than editing prior movements.

Financial records are append-only with reversal/correction links and reconciliation status; do not silently overwrite transactions.

Use immutable evidence versions, minutes versions, domain events and audit records. Approval/admission/findings are separate records.

RLS is defence in depth; application policy remains authoritative. Composite tenant-aware constraints and repository scoping are required.


# 8. Authorisation, privacy and data governance


## 8.1 Policy evaluation

Reuse the existing policy engine and capacity/delegation model. Every command and sensitive query evaluates actor, tenant, action, target, organisation, capacity, active appointment, delegation, project assignment, record class, purpose, consent/lawful basis, conflict facts and applicable agreement version. Decisions may be allow, allow_with_label, advise or deny; write-side domain invariants remain hard regardless of advisory policy.


## 8.2 Project-level permission dimensions



| Dimension | Examples | Implementation rule |
| --- | --- | --- |
| Organisation authority | Cooperative officer, committee capacity, owner/representative. | Authority to manage membership or create projects is separate from project participation. |
| Project assignment | Member participant, project manager, field recorder, technical lead. | No assignment = no project contribution/read access unless separate explicit grant. |
| Record class | Operational, financial, household, identity, governance, evidence, health/safety if later introduced. | Field-level rules and masking apply even inside a cooperative-controlled project. |
| Purpose | Project operations, onboarding, TA remediation, sponsor monitoring, buyer fulfilment, institutional review, cooperative observation. | Purpose must be declared and bound to a grant/contract/lawful basis; observational projection purpose is read-only and cannot imply project control. |
| Action | Read, create, amend, approve, export, assign, close, verify, receive_observation_projection. | Separate privileges; an observation grant authorises only the defined projection read and not source-project actions. Approval conflicts and separation-of-duty rules enforced. |




# 8.3 Key privacy boundaries

Cooperative membership is not consent to disclose all member personal or household information.

Cooperative management of its own project does not grant access to a member's independent project or confer any enforcement, administration or control authority over it.

Independent project observation is limited to read-only derived projections rendered in the authorised recipient workspace where purpose, authority, agreement, lawful basis and permission permit. This is not private-project enforcement, administration or direct account access. TA uses a separately scoped case/portal.

Buyer and supplier access is contract- and project-scoped; they do not receive unrestricted access to cooperative books or member PII.

Financial institutions receive only authorised dossiers/projections and evidence; no implicit ability to alter enterprise source records.

Use encrypted PII vault and key-provider interfaces already present in the repository; keep raw identifiers out of events/logs and mask API responses.

Consent is not the only possible lawful basis; purpose and basis must be configurable and legally reviewed for each processing activity.


# 9. Operational sub-systems and ledgers


## 9.1 Project operations

The operations context records real activities against a project and, where relevant, an activity area and production cycle. It must support agricultural and non-agricultural enterprise activity without embedding crop-specific assumptions in the kernel. Crop/commodity modules provide schemas and rules through the extension pattern.



| Operational domain | Minimum source records | Derived views (not source of truth) |
| --- | --- | --- |
| Production | Project plan, crop/livestock, variety, area, input application, labour, field observation, activity date, actor and evidence. | Progress, expected/actual yield, production cost estimates. |
| Procurement and inputs | Request, supplier quote, approval, purchase order, goods receipt, input batch, issue/return, invoice and proof. | Procurement status, input consumption, reorder alerts. |
| Inventory | Item, unit, lot/batch, location, receipt, issue, transfer, adjustment, loss and count. | On-hand balance, stock ageing, variance and valuation. |
| Assets and irrigation | Asset identity, supplier, serial/ownership, invoice, warranty, commissioning, maintenance, location, usage and downtime; irrigation design/installation and operating logs. | Asset utilisation, maintenance due, water/energy use. |
| Harvest and quality | Harvest lot, weight/unit, date, plot, handling, drying/processing batch, moisture/quality test, packaging and custody. | Grade distribution, loss rate, traceability and buyer acceptance. |
| Sales and delivery | Buyer, contract/version, order, lot allocation, dispatch, transport, weighbridge/receipt, rejection/acceptance and invoice. | Delivered volume, contract fulfilment, realised price. |
| Cash and financial records | Cash receipt/payment, bank/mobile-money import, source statement, invoice, expense, allocation, payment reference, reconciliation and correction. | Cashflow, P&L-style summaries, budget variance and receivables. |




## 9.2 Financial recording boundaries

Symphony records and organises enterprise financial facts. It may calculate management summaries and projections, but it must preserve the underlying transaction, evidence, currency, unit, counterparty, time and reconciliation status. Do not label derived summaries as audited accounts. Do not provide credit scores or claim to determine creditworthiness. Bank/mobile-money integrations require specific provider capability, user authority and security review.


## 9.3 Buyer/off-taker and supplier roles

Buyer/off-taker contracts and supplier agreements are distinct aggregates. Mucha Greenfields Agro Limited and Chance for Change are off-taker participants in the ABE pilot context; Kawaida is an irrigation/solar equipment supplier and may separately participate in equipment financing. The data model must not classify Kawaida as a buyer. Store signed contract/quote versions, commercial terms, exclusivity, quality specifications, pricing currency, delivery, acceptance, payment and dispute terms as evidence-backed source records.

Supplier finance is not a Symphony lending decision. Capture the supplier's actual facility documents and status only when provided; record financing applications, quotations, approvals, disbursement and repayment evidence as externally originated facts. Symphony does not underwrite, approve, collect or service the facility.


## 9.4 Project/enterprise reporting

Reporting projections must show source coverage, last refreshed time, source period, missing data and calculation version. Every indicator/score/forecast links to its formula and source records. Projections must not be represented as verified source facts. Institutional exports are purpose-scoped, versioned, auditable and revocable.


# 10. Governance, meeting audio and decision records

Meeting and governance records remain source-first. An uploaded recording is the original evidence object. The system stores a content hash, uploader, meeting reference, declared language, upload time, consent/lawful-basis record, retention policy and storage locator. Upload requires connectivity; the original audio is retained under policy.



| Processing stage | System behaviour | Trust/approval rule |
| --- | --- | --- |
| Audio intake | Create immutable audio asset reference and processing job; virus/type/size checks; preserve original bytes. | No claim of transcript accuracy at upload. |
| Transcription | Hosted speech service processes Nyanja or Chewa audio; retain service/model/version, job status, timestamps and transcript version. | Transcript is machine-generated working material, not approved minutes. |
| Translation | Produce English working translation as required for official-record workflow; preserve original language transcript and segment/time alignment where possible. | Translation is not assumed accurate or legally authoritative; label machine-generated. |
| Human review | Reviewer compares transcript/translation against audio, records corrections, uncertainty and review status. | Reviewer's identity, authority, version and changes are auditable. |
| Minutes and resolution | Authorised secretary compiles minutes; meeting approval process produces immutable approved minutes; resolutions/actions are separate records. | Only approved minutes/resolutions are official organisational records under applicable rules. |



Audio, transcript, translation and minutes are separate linked artefacts. Corrections create new versions; they do not overwrite the original recording or prior transcript. Automated extraction of by-law or policy changes is advisory and must pass an authorised human approval workflow.


# 11. API and workspace design


## 11.1 API conventions

Versioned JSON HTTP API under /api/v1; strict Zod schemas in packages/contracts.

Command endpoint for state-changing actions; query endpoints for projections. Do not use generic PATCH to bypass domain commands.

Authentication/session and tenant context established before request handlers; tenant and actor IDs are not trusted from arbitrary request bodies.

Consistent errors: NOT_AUTHORIZED, IDEMPOTENCY_KEY_REUSED, VERSION_CONFLICT, DOMAIN_CONFLICT, COMMAND_TEMPORARILY_UNAVAILABLE, VALIDATION_ERROR and INTERNAL_ERROR.

All list/query endpoints support pagination, stable sorting, filters, projection freshness and field-level masking.

Exports require explicit export permission and purpose; record an export audit event and data scope.


## 11.2 Proposed API route families



| Route family | Example operations | Notes |
| --- | --- | --- |
| /api/v1/organizations | GET /; POST /; GET /:id | Organisation profiles and onboarding status. |
| /api/v1/memberships | POST /; POST /:id/approve; POST /:id/end; GET / | Membership lifecycle; does not create project. |
| /api/v1/enterprise-profiles | POST /; GET /:id; POST /:id/affiliate | Sole proprietor/SME profile and affiliation. |
| /api/v1/sites | POST /; GET /; GET /:id; POST /:id/tenure-evidence | Site creation and tenure evidence. |
| /api/v1/projects | POST /; GET /; GET /:id; POST /:id/close | Project creation requires exactly one of anchor_site_id or anchor_activity_area_id; member-profile attestation and verifier commands preserve separate claim provenance. |
| /api/v1/projects/:id/assignments | POST /; GET /; POST /:assignmentId/change; POST /:assignmentId/end | Explicit member/participant assignment. |
| /api/v1/projects/:id/activity-areas | POST /; GET /; POST /:id/geometry | Plots/production units. |
| /api/v1/projects/:id/operations | POST /records; GET /records; GET /summary | Typed operational commands and projections. |
| /api/v1/projects/:id/inventory | POST /receipts; POST /issues; POST /transfers; GET /balances | Stock ledger and traceability. |
| /api/v1/projects/:id/finance | POST /transactions; POST /reversals; GET /cashbook; GET /summary | Financial source records and derived summaries. |
| /api/v1/evidence | POST /; GET /; GET /:id/versions | Evidence provenance and versions. |
| /api/v1/meetings | POST /; POST /:id/audio; GET /:id; POST /:id/minutes/approve | Audio, transcription jobs, minutes and approval. |
| /api/v1/partners | GET /; POST /buyer-contracts; POST /supplier-quotes | Permissioned partner records; specific routes by context. |
| /api/v1/ta-cases | POST /; GET /; POST /:id/actions | Scoped technical assistance access. |



These routes are a proposed contract map, not a claim that all routes exist in the current Fastify app. Existing /commands, /members, /consent, /identifiers and /workspace-context routes should be retained or compatibly versioned during transition.


## 11.3 Workspace information architecture



| Workspace area | Primary screens |
| --- | --- |
| Cooperative administration | Overview, onboarding queue, members, membership status, affiliations, governance, by-laws, meetings, evidence and findings. |
| Sites and projects | Site register, tenure evidence, project register, create project, project setup, activity areas/plots, project assignments and assignment history. |
| Project operations | Production plan, daily activity log, procurement, input issue, inventory, assets/irrigation, harvest, quality, drying/processing, delivery and traceability. |
| Finance and enterprise | Cashbook, sales, purchases, expenses, invoices, payment matching, statement imports, reconciliations and management reports. |
| Development and TA | Enterprise needs, development plan, interventions, service-provider cases, assigned actions, evidence and follow-up. |
| Partner workspaces | Buyer contract/order/quality/delivery view; supplier quote/installation/warranty view; sponsor portfolio and institutional evidence view. |
| Evidence and provenance | Evidence register, version history, source/derived distinction, access log, verification findings and exports. |



The project creation journey should require site selection/creation and then provide an explicit member-selection step. This step may be skipped if the project initially has no member participants; assignment can occur later. Never silently select all members. The member record should show memberships and project assignments as separate tabs/sections.


# 12. Offline, synchronisation and conflict handling

Retain the current offline-tolerant command envelope design: client-generated command IDs, occurred_at separate from recorded_at, device_id, expected_version and correlation_id. Offline capture is a later phase capability, but the server-side schema and command contracts should be designed now.

Device queue stores encrypted pending command envelopes and minimal required capture data; no raw PII beyond the approved offline scope.

Sync endpoint submits ordered batches and returns a per-command outcome: applied, replayed, rejected, version conflict or retryable failure.

Idempotency key and payload digest prevent duplicate effects on retry.

Version conflicts preserve both submitted and current facts in a reconciliation case; no silent last-write-wins for operational, governance, stock or financial records.

Inventory and finance commands require conflict-aware ledger rules; aggregate quantity/amount cannot be silently overwritten.

Assignment changes made online must be re-evaluated at sync time; an assignment that expired/revoked while offline does not automatically grant continued authority.

Offline data access is bounded by a device grant, expiry, local encryption and remote revocation/expiry policy.


# 13. Integrations and external services



| Integration boundary | Design contract | Control requirements |
| --- | --- | --- |
| Speech-to-text/translation | Asynchronous provider-neutral job adapter; audio object ref, language, callback/poll result, transcript/translation versions and provider/model metadata. The planned candidate route evaluates Whisper fine-tuned on UNZA Zambezi Voice, containerised/serverless GPU hosting (RunPod/Modal candidates) and Gemini/OpenAI APIs where appropriate. | Nyanja/Chewa initial scope; capture may be offline but processing follows upload; code-switching remains trial/discovery only; provider selection is not approved procurement. Validate accuracy, data processing, residency, retention, security, cost and human review before production use. |
| File/object storage | Opaque evidence/audio object refs; content hash, media type, size, encryption and retention. | Private buckets, signed short-lived access, malware checks, immutable/versioned objects where required. |
| Buyer/off-taker | Contract and order capture/import; delivery, quality, receipt and payment evidence. | No assumed API; start with controlled documents/manual entry; version and resolve exclusivity/terms. |
| Equipment supplier | Quotes, asset specifications, installation, commissioning, warranties, maintenance and service records. | Kawaida terms must be obtained; do not invent financing terms or treat supplier as buyer. |
| Banks/mobile money | Statement import and transaction matching through explicit provider adapter. | No assumed API; consent/authority, reconciliation, credential isolation and secure handling. |
| PACRA/ZRA/government | Assisted verification or integration adapters if authorised and technically available. | Do not claim APIs or legal status until validated; store source and verification date. |
| Institutional recipients | Permissioned evidence packs and read-only projections. | Purpose-bound access, data minimisation, export audit, expiry/revocation and lineage. |




# 14. Security, privacy and operational controls

Authentication: use the existing credential/session lifecycle and throttling controls; require strong secrets, secure cookies/tokens and session revocation.

Authorisation: server-side policy evaluation for every command and protected query; no reliance on hidden UI controls.

Tenant isolation: tenant context in repository methods, composite tenant-aware constraints and PostgreSQL RLS; test cross-tenant attempts.

PII: encrypted vault, key-provider abstraction, blind indexes for duplicate checks, field-level masking and retention lifecycle.

Secrets: secret manager/environment injection; no credentials or API keys in source, database event payloads or logs.

Audit: immutable command receipts, events, security attempts, consent changes, assignment changes, exports, approvals and reconciliation outcomes.

Data integrity: backups, restore tests, migration checks, checksums and evidence-object integrity verification.

Observability: structured logs with pseudonymous IDs, metrics, tracing and no raw personal identifiers/audio content in telemetry.

Deployment: environment separation, approved data residency, key-provider readiness, least privilege, vulnerability/dependency scanning and incident response.


# 15. Testing and acceptance architecture



| Test layer | What it proves | Examples |
| --- | --- | --- |
| Domain unit tests | Pure rules and invariants independent of infrastructure. | Membership does not create project; project requires exactly one site-or-plot anchor; assignment scope; inventory/finance arithmetic; role conflict rules. |
| Contract/schema tests | Strict request/response shapes and schema compatibility. | Command schema versioning; unknown-field rejection; API error union; event payload validation. |
| Application/command tests | Use-case orchestration, idempotency, policy and transaction semantics. | Enrol member exactly once; assignment command authority; failed command writes nothing; event/outbox atomicity. |
| Database integration tests | Constraints, repositories, RLS, migrations and concurrency. | Cross-tenant FK prevention; project exactly-one-location-anchor constraint; activity-area/site/project consistency; assignment/member/project consistency; transaction rollback. |
| BDD acceptance tests | PRS requirements expressed as end-to-end user outcomes. | Enroll first, create project later, assign selected subset; assign same member to second project; revoke assignment while preserving membership. |
| API security tests | Field masking, consent/purpose and export controls. | Cooperative sees allowed project records but not independent project; TA access only via case grant. |
| UI tests | Workflow usability, accessibility and presentation-only rule. | No auto-select-all; member list shows unassigned/assigned states; provenance drawer; keyboard/a11y. |
| Operational tests | Resilience and production readiness. | Backup/restore, offline replay, conflict reconciliation, load, monitoring, retention and incident drills. |




## 15.1 Mandatory member/project acceptance scenarios

Given a cooperative and a person, when an authorised officer enrols the person as a member, then identity, membership and provisional sole-proprietor profile exist, and no project or project assignment is created.

Given an enrolled member and no cooperative project, the member remains enrolled and visible in the membership register without an artificial project record.

Given a valid site or plot/activity-area anchor and an authorised cooperative officer, when a project is created, then it references exactly one anchor (site OR plot/activity area) and initially has no member assignments unless explicitly supplied in the same authorised creation workflow.

Given a project and a set of active cooperative members, when an authorised officer selects only some members, then only those members receive project assignments and the selection is auditable.

Given one member assigned to two projects, then each assignment has independent role, scope, status and effective dates.

Given an assignment is ended, then the member remains a cooperative member and all historical activities retain their original actor/project attribution.

Given a member's independent project, the cooperative cannot access its source records through membership alone; any permitted summary is separately authorised and read-only.

Given a member's project assignment is revoked, offline commands submitted after revocation are re-authorised at sync and do not bypass the revocation.


# 16. Traceability and implementation sequencing

Each PRS requirement must map to one or more domain behaviours, command/query contracts, persistence objects, UI journeys and automated tests. Maintain a traceability matrix in the repository and enforce the existing V4 verify:trace gate (or its maintained successor) in CI.



| Implementation increment | Primary design output | Gate |
| --- | --- | --- |
| A. Reconcile baseline | Map current schema/migrations/repositories/routes to PRS; resolve migration head; identify existing capability status and test evidence. | No duplicate domain concepts; baseline and gaps reviewed. |
| B. Membership and profile | Membership lifecycle, provisional sole-proprietor profile, affiliation, no-project enrolment semantics. | All member enrolment acceptance tests pass. |
| C. Site/project/assignment | Sites, tenure evidence, project, activity areas, project assignments and access policy. | No project without site; no implicit assignment; privacy tests pass. |
| D. Core operations | Production, procurement, inventory, assets/irrigation and activity records. | Operational ledgers traceable and transaction-safe. |
| E. Harvest and buyer workflow | Harvest lots, quality, processing, packaging, delivery, buyer acceptance and payment evidence. | Lot traceability and buyer terms represented accurately. |
| F. Financial recording | Cashbook, sales, expenses, receivables/payables, statement imports and reconciliation. | Immutable corrections; reconciled source evidence. |
| G. Governance/audio | Audio intake, transcript/translation versions, human review, minutes and resolution workflow. | Original preserved; approvals and provenance complete. |
| H. Partner/TA/reporting | TA cases, supplier and buyer portals, sponsor/institutional projections and exports. | Purpose-bound permissions, export audit and projection lineage. |
| I. Hardening/offline | Offline queue/sync, tenant isolation, privacy, performance, backup/restore and deployment. | Release gates and operational runbooks approved. |



The sequence is a dependency-aware implementation proposal. It does not override the approved phase/slice plan; requirements must be placed in the appropriate phase after the full Phases 2–9 audit described in the project brief. Pilot-critical capabilities must not be deferred merely because an earlier prototype extension scaffold described them as future modules.


# 17. Decision status and implementation / release verification gates

The prior SDD-OD register is retained below with explicit disposition. Product-owner decisions Q-01–Q-12 are closed in the BRD/PRS and master decision register. Remaining engineering, privacy, legal, commercial and release gates are not silently treated as resolved.

| ID | Disposition / required evidence | Status | Owner / gate |
| --- | --- | --- | --- |
| SDD-OD-01 | Confirm target environment migration ledger and clean-database replay against the current archive. The repository runner and integration test explicitly handle the duplicate 0022 prefix; the archived WP6.3 migration log reports 50 successful migration records. | PARTIALLY RESOLVED | Engineering/database; before new schema work or production baseline. |
| SDD-OD-02 | Membership, enterprise and affiliation uniqueness: person may hold multiple memberships and enterprise relationships; define matching, duplicate resolution and consented links in implementation contracts. Product-level separation is resolved; exact uniqueness keys remain. | PARTIALLY RESOLVED | Product/domain + engineering; before membership slice. |
| SDD-OD-03 | Project assignments are explicit and project-specific; member may participate in multiple projects. Final edge cases (transfer, overlapping assignment periods, assignment end/history and non-member participant eligibility) require implementation policy. | PARTIALLY RESOLVED | Product/domain + pilot governance; before project slice. |
| SDD-OD-04 | Validate acceptable site/plot tenure evidence types and authority/source requirements for titled and customary land-use contexts. | OPEN | Legal/field operations; before live site onboarding. |
| SDD-OD-05 | Confirm data classification, lawful basis, retention, cross-border processing and audio provider controls under applicable Zambian law. | OPEN | Privacy/legal/security; before real personal/audio data and external processing. |
| SDD-OD-06 | Obtain and version actual buyer/off-taker terms and Kawaida supplier/financing documents; resolve exclusivity and pilot duration. | OPEN | Commercial/pilot; before contracting. |
| SDD-OD-07 | Set measurable availability, latency, throughput, storage, retention, offline duration, backup, RPO/RTO and recovery targets. Schedule defines the acceptance fields but numerical targets require owner approval. | OPEN — RELEASE GATE | Product/engineering/operations; before production pilot acceptance. |
| SDD-OD-08 | Q-07 speech architecture direction is resolved; validate Whisper fine-tuning, language accuracy, provider terms, data processing, residency, retention, cost and human review. Code-switching remains trial-only per Q-08. | PARTIALLY RESOLVED | Product/security/engineering; before production speech integration. |
| SDD-OD-09 | Confirm bank/mobile-money and PACRA/ZRA integration availability and terms; otherwise use controlled imports/assisted verification. TPIN is flagged but not a universal onboarding stop. | OPEN | Integration owner; before connector work. |
| SDD-OD-10 | Confirm deployment topology, data residency, key management, backup and disaster recovery design. | OPEN | Security/operations; before production data. |

No numerical NFR target is approved in this revision. The NFR schedule contains clearly labelled engineering proposals for owner review; they are not acceptance criteria until signed off. Unapproved thresholds do not block domain modelling, UI/API scaffolding, simulated data, or implementation of unambiguous workflows; they do block the relevant production-data or release gate until approved and tested.

# 18. Architecture decision records



| ADR | Decision | Reason / consequence |
| --- | --- | --- |
| ADR-SDD-001 | Do not create a member project at cooperative enrolment. | A project requires a site and purpose; enrolment may precede project formation. Prevents dangling project objects and preserves cooperative choice of project cohort. |
| ADR-SDD-002 | Membership and ProjectAssignment are separate domain relationships. | Members may be assigned to zero, one or many projects; membership alone does not grant project access. |
| ADR-SDD-003 | Each project has exactly one location anchor: one site OR one plot/activity area belonging to a site. | Aligns BRD PRJ-BR-002 and PRS DOM-002; preserves explicit site/plot hierarchy and project separation. |
| ADR-SDD-004 | Source records are authoritative; projections are derived. | Preserves evidence integrity and avoids overstating modelled indicators. |
| ADR-SDD-005 | Use additive migrations and a strangler transition from legacy. | Reduces regression risk and preserves tested foundation. |
| ADR-SDD-006 | External partner financing and buyer decisions remain external facts. | Symphony records evidence and workflows; it does not become a lender, underwriter or trader by implication. |




# 19. Glossary



| Term | Meaning |
| --- | --- |
| Membership | Formal relationship between a person and a cooperative. |
| Project | Site- or plot/activity-area-anchored undertaking with defined purpose, activities, budget and operating scope. |
| Project assignment | Explicit, time-bound relationship authorising a person to participate in a project. |
| Site | Overall legally or otherwise authorised production location. |
| Activity area | Demarcated plot, production unit or operational area within a project. |
| Source record | Original transaction, observation, contract, evidence object or event captured with provenance. |
| Projection | Derived read model, summary, indicator, score or forecast with lineage and freshness. |
| TA | Technical assistance. |
| Off-taker | Buyer/recipient of contracted produce or goods. |
| RLS | PostgreSQL row-level security. |
| Outbox | Transactional queue of events/messages committed with the source transaction. |




# 20. Approval and change control

Approval of this SDD confirms the target technical design baseline for implementation planning. It does not certify that the codebase already implements the design, that all legal or commercial terms are validated, or that production deployment controls are complete. Changes to domain cardinalities, authority/privacy boundaries, event semantics, project assignment rules or data retention require an explicit decision record and PRS traceability update.

The revised PRS is the normative source for product behaviour. If a technical detail in this SDD conflicts with the approved PRS or BRD, the product requirement prevails and the SDD must be corrected before implementation.


# 21. v1.3 domain decisions and traceability additions

## 21.1 Cooperative member profile and verifier flow

The member profile is distinct from project participation. The domain should represent member-submitted details (household, livestock, assets, farm location/GPS and other configured attributes) as self-attested evidence with submitter, timestamp, source and status. Cooperative field verification is a separate command/lifecycle that records verifier identity, verification date, evidence, result, correction request and follow-up. A verified member-profile fact does not create a project or imply project assignment.

## 21.2 Cooperative-owned project and member contribution scope

A cooperative project is created in the cooperative tenant/workspace through Create Project. It is owned and controlled by the cooperative. The cooperative explicitly assigns selected members and defines project-specific participation scopes. An assigned member sees the project in their own account as a cooperative-owned project and may submit/edit only permitted project-linked records for their assigned activities/plot, such as input receipt, planting, fertiliser application, spraying and harvest. The member cannot change project ownership, project governance, project-wide rules, participant permissions or unrelated project records unless separately authorised by cooperative role. All commands are evaluated against both project assignment and cooperative-defined scope.

## 21.3 Independent project and project-specific cooperative affiliation

Independent applicant onboarding follows the appropriate legal-form branch and creates no project. Create Project is the sole project-creation workflow. The independent farmer enterprise is the project owner/controller. A farmer may or may not be a cooperative member. The Affiliate Cooperative (or final equivalent) workflow creates a project-specific link and observation grant for one selected project. It does not grant access to other projects in the same account. The cooperative workspace receives only an allow-listed read-only projection after purpose, authority, agreement, lawful basis and permission checks. No source-record reads, writes, administration, enforcement or intervention rights are created.

## 21.4 Site/plot anchor and logical project identity

Each project has exactly one site-or-plot anchor. A site means a contiguous area of land used for the project's activity. Where the anchor is a site, activity-level plot references may be captured only if the plot concept is explicitly modelled and linked to that site. Multiple projects may use the same physical site or demarcated land where their logical goals differ. For example, one project may rear layers for egg sales while another project at the same physical location delivers training on layer rearing using the same hens as training resources. The project identity, purpose, activity records, ownership, costs and outcomes remain logically distinct; shared physical resources require explicit allocation/attribution records.

## 21.5 Traceability rule

The master traceability matrix supplied with this pack maps BRD business requirements to PRS functional/domain requirements, acceptance scenarios, SDD components and verification evidence. A mapping is marked `EXPLICIT` only where the documents directly state the relationship; otherwise it is `REVIEW_REQUIRED` and must not be treated as verified implementation coverage. SDD component references are design-level mappings, not proof of code completion. Code status requires tests/evidence from the current repository and environment.



## 22. Explicit PRS requirement-to-design mapping (v1.3)

The following mappings are normative entry points; the complete row-level mapping is maintained in `04_MASTER_TRACEABILITY_MATRIX_v1.3_DRAFT.csv`. A mapping identifies design responsibility, not implementation completion.

| Design area | PRS requirement IDs | SDD design location / elements |
|---|---|---|
| Identity, enrolment and enterprise profile | FR-ID-001–FR-ID-019; FR-ONB-001–FR-ONB-006; DOM-005 | §§4, 5, 6, 7, 8; Person, Enterprise, Membership, ApplicantProfile; enrolment commands/events |
| Site, project, activity area and assignment | FR-PRJ-001–FR-PRJ-012; DOM-001–DOM-009; WF-01–WF-03 | §§4, 6, 7, 8, 11; Site, Project, ActivityArea, ProjectAssignment; create/assign/revoke commands |
| Governance, meetings and policy extraction | FR-GOV-001–FR-GOV-010; WF-04 | §§5, 6, 7, 10, 11, 15; meeting/audio/transcript/resolution/policy aggregates |
| Operations, procurement, inventory and assets | FR-OPS-001–FR-OPS-009; WF-05 | §§5–9, 11, 15; project-scoped operational ledgers and allocation records |
| Finance, commercial and business planning | FR-FIN-001–FR-FIN-009; FR-CMP-001–FR-CMP-007; WF-06–WF-08 | §§6–9, 11, 15; financial records, buyer delivery, supplier and planning contracts |
| External, institutional, guarantee and TA workflows | FR-EXT-001–FR-EXT-010; FR-TA-001–FR-TA-005; WF-09–WF-10 | §§5, 6, 8, 9, 11, 13, 15; affiliation, projections, institutional exchange, TA and configurable guarantee lifecycle |
| Security, privacy, audit and resilience | NFR-SEC-001–002; NFR-PRV-001; NFR-AUD-001; NFR-OBS-001; NFR-REL-001 | §§7, 8, 12, 14, 15, 17; policy enforcement, masking, audit, retry, telemetry |
| Availability, performance, recovery and scale | NFR-AV-001; NFR-PERF-001; NFR-REC-001; NFR-SCALE-001 | §§2, 7, 12, 14, 15, 17; deployment, observability, load and recovery design |
| Offline, UX, internationalisation, portability and maintainability | NFR-OFF-001–002; NFR-UX-001; NFR-I18N-001; NFR-PORT-001; NFR-MAINT-001 | §§5, 11, 12, 13, 15, 16; offline queue, sync, accessibility, language pipeline, export and trace gate |

### 22.1 Traceability semantics

- `EXPLICIT`: the SDD section/table directly names the PRS ID.
- `DESIGN_MAPPING`: the v1.3 mapping table names the PRS ID and the responsible design element; this is an explicit controlled mapping, not a claim that every detailed field has been fully designed.
- `REVIEW_REQUIRED`: semantics appear related but require product/architecture confirmation.
- `NOT_MAPPED`: no valid design mapping has been established.

The v1.3 matrix records these states and does not promote `REVIEW_REQUIRED` to `EXPLICIT`.

### 22.2 Repository evidence boundary

The supplied archive contains 50 SQL migration files through prefix 0049. Prefixes 0006 and 0022 are duplicated; the runner sorts filenames and explicitly records `0022_wp2_3_ta_semantic_identity.sql` as superseded without replay, with migration 0034 providing repair. Integration tests cover this path, and an archived WP6.3 migration log reports 50 successful migration records. The target environment applied ledger and clean-database replay against this exact archive remain unverified; SDD-OD-01 is PARTIALLY RESOLVED. The same evidence rule applies to routes, APIs, tests and feature claims: file presence is not acceptance evidence.


## 23. V5 work-package and acceptance ownership

The proposed V5 work-package families are assigned stable draft IDs `WP-V5-00` through `WP-V5-08` in `07_V5_WORK_PACKAGE_AND_ACCEPTANCE_COVERAGE_PLAN_v1.3_DRAFT.md`. These are V5-specific planning identifiers and do not reuse the V4 `IMP-Px-WPy.z` or `REM-WPy.z` namespaces. The plan allocates all PRS functional/NFR families and candidate AT-001–AT-022 ownership. Engineering and QA approval is required before these become execution-authoritative work packages.


## 23.1 Requirement-level PRS ID index

| PRS requirement ID | SDD design mapping | Proposed V5 work package | Candidate acceptance scenario(s) |
|---|---|---|---|
| FR-CMP-001 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-05 | AT-013;AT-014;AT-015;AT-016 |
| FR-CMP-002 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-05 | AT-013;AT-014;AT-015;AT-016 |
| FR-CMP-003 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-05 | AT-013;AT-014;AT-015;AT-016 |
| FR-CMP-004 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-05 | AT-013;AT-014;AT-015;AT-016 |
| FR-CMP-005 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-05 | AT-013;AT-014;AT-015;AT-016 |
| FR-CMP-006 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-05 | AT-013;AT-014;AT-015;AT-016 |
| FR-CMP-007 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-05 | AT-013;AT-014;AT-015;AT-016 |
| FR-EXT-001 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-06 | AT-006;AT-007;AT-008;AT-014;AT-016;AT-017;AT-021;AT-022 |
| FR-EXT-002 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-06 | AT-006;AT-007;AT-008;AT-014;AT-016;AT-017;AT-021;AT-022 |
| FR-EXT-003 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-06 | AT-006;AT-007;AT-008;AT-014;AT-016;AT-017;AT-021;AT-022 |
| FR-EXT-004 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-06 | AT-006;AT-007;AT-008;AT-014;AT-016;AT-017;AT-021;AT-022 |
| FR-EXT-005 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-06 | AT-006;AT-007;AT-008;AT-014;AT-016;AT-017;AT-021;AT-022 |
| FR-EXT-006 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-06 | AT-006;AT-007;AT-008;AT-014;AT-016;AT-017;AT-021;AT-022 |
| FR-EXT-007 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-06 | AT-006;AT-007;AT-008;AT-014;AT-016;AT-017;AT-021;AT-022 |
| FR-EXT-008 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-06 | AT-006;AT-007;AT-008;AT-014;AT-016;AT-017;AT-021;AT-022 |
| FR-EXT-009 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-06 | AT-006;AT-007;AT-008;AT-014;AT-016;AT-017;AT-021;AT-022 |
| FR-EXT-010 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-06 | AT-006;AT-007;AT-008;AT-014;AT-016;AT-017;AT-021;AT-022 |
| FR-FIN-001 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-05 | AT-013;AT-014;AT-015;AT-016;AT-019 |
| FR-FIN-002 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-05 | AT-013;AT-014;AT-015;AT-016;AT-019 |
| FR-FIN-003 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-05 | AT-013;AT-014;AT-015;AT-016;AT-019 |
| FR-FIN-004 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-05 | AT-013;AT-014;AT-015;AT-016;AT-019 |
| FR-FIN-005 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-05 | AT-013;AT-014;AT-015;AT-016;AT-019 |
| FR-FIN-006 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-05 | AT-013;AT-014;AT-015;AT-016;AT-019 |
| FR-FIN-007 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-05 | AT-013;AT-014;AT-015;AT-016;AT-019 |
| FR-FIN-008 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-05 | AT-013;AT-014;AT-015;AT-016;AT-019 |
| FR-FIN-009 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-05 | AT-013;AT-014;AT-015;AT-016;AT-019 |
| FR-GOV-001 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-03 | AT-009;AT-010;AT-011 |
| FR-GOV-002 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-03 | AT-009;AT-010;AT-011 |
| FR-GOV-003 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-03 | AT-009;AT-010;AT-011 |
| FR-GOV-004 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-03 | AT-009;AT-010;AT-011 |
| FR-GOV-005 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-03 | AT-009;AT-010;AT-011 |
| FR-GOV-006 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-03 | AT-009;AT-010;AT-011 |
| FR-GOV-007 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-03 | AT-009;AT-010;AT-011 |
| FR-GOV-008 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-03 | AT-009;AT-010;AT-011 |
| FR-GOV-009 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-03 | AT-009;AT-010;AT-011 |
| FR-GOV-010 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-03 | AT-009;AT-010;AT-011 |
| FR-ID-001 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-01 | AT-001;AT-005;AT-008;AT-017;AT-021 |
| FR-ID-002 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-01 | AT-001;AT-005;AT-008;AT-017;AT-021 |
| FR-ID-003 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-01 | AT-001;AT-005;AT-008;AT-017;AT-021 |
| FR-ID-004 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-01 | AT-001;AT-005;AT-008;AT-017;AT-021 |
| FR-ID-005 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-01 | AT-001;AT-005;AT-008;AT-017;AT-021 |
| FR-ID-006 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-01 | AT-001;AT-005;AT-008;AT-017;AT-021 |
| FR-ID-007 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-01 | AT-001;AT-005;AT-008;AT-017;AT-021 |
| FR-ID-008 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-01 | AT-001;AT-005;AT-008;AT-017;AT-021 |
| FR-ID-009 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-01 | AT-001;AT-005;AT-008;AT-017;AT-021 |
| FR-ID-010 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-01 | AT-001;AT-005;AT-008;AT-017;AT-021 |
| FR-ID-011 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-01 | AT-001;AT-005;AT-008;AT-017;AT-021 |
| FR-ONB-001 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-01 | AT-002;AT-017;AT-021 |
| FR-ONB-002 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-01 | AT-002;AT-017;AT-021 |
| FR-ONB-003 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-01 | AT-002;AT-017;AT-021 |
| FR-ONB-004 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-01 | AT-002;AT-017;AT-021 |
| FR-ONB-005 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-01 | AT-002;AT-017;AT-021 |
| FR-ONB-006 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-01 | AT-002;AT-017;AT-021 |
| FR-OPS-001 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-04 | AT-004;AT-012;AT-018;AT-020 |
| FR-OPS-002 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-04 | AT-004;AT-012;AT-018;AT-020 |
| FR-OPS-003 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-04 | AT-004;AT-012;AT-018;AT-020 |
| FR-OPS-004 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-04 | AT-004;AT-012;AT-018;AT-020 |
| FR-OPS-005 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-04 | AT-004;AT-012;AT-018;AT-020 |
| FR-OPS-006 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-04 | AT-004;AT-012;AT-018;AT-020 |
| FR-OPS-007 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-04 | AT-004;AT-012;AT-018;AT-020 |
| FR-OPS-008 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-04 | AT-004;AT-012;AT-018;AT-020 |
| FR-OPS-009 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-04 | AT-004;AT-012;AT-018;AT-020 |
| FR-PRJ-001 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-02 | AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| FR-PRJ-002 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-02 | AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| FR-PRJ-003 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-02 | AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| FR-PRJ-004 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-02 | AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| FR-PRJ-005 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-02 | AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| FR-PRJ-006 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-02 | AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| FR-PRJ-007 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-02 | AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| FR-PRJ-008 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-02 | AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| FR-PRJ-009 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-02 | AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| FR-PRJ-010 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-02 | AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| FR-PRJ-011 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-02 | AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| FR-PRJ-012 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-02 | AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| FR-TA-001 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-06 | AT-007 |
| FR-TA-002 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-06 | AT-007 |
| FR-TA-003 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-06 | AT-007 |
| FR-TA-004 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-06 | AT-007 |
| FR-TA-005 | SDD §22 explicit domain mapping; detailed element-level link requires review | WP-V5-06 | AT-007 |
| FR-ID-012 | SDD §§4.3,4.6,4.7,6.3,6.4,7,8,11,15,22–23; member claims, verification, project assignment and affiliation | WP-V5-01 | AT-023 |
| FR-ID-013 | SDD §§4.3,4.6,4.7,6.3,6.4,7,8,11,15,22–23; member claims, verification, project assignment and affiliation | WP-V5-01 | AT-024 |
| FR-ID-014 | SDD §§4.3,4.6,4.7,6.3,6.4,7,8,11,15,22–23; member claims, verification, project assignment and affiliation | WP-V5-02 | AT-025 |
| FR-ID-015 | SDD §§4.3,4.6,4.7,6.3,6.4,7,8,11,15,22–23; member claims, verification, project assignment and affiliation | WP-V5-02 | AT-025 |
| FR-ID-016 | SDD §§4.3,4.6,4.7,6.3,6.4,7,8,11,15,22–23; member claims, verification, project assignment and affiliation | WP-V5-02 | AT-026 |
| FR-ID-017 | SDD §§4.3,4.6,4.7,6.3,6.4,7,8,11,15,22–23; member claims, verification, project assignment and affiliation | WP-V5-01 | AT-027 |
| FR-ID-018 | SDD §§4.3,4.6,4.7,6.3,6.4,7,8,11,15,22–23; member claims, verification, project assignment and affiliation | WP-V5-02 | AT-006;AT-029 |
| FR-ID-019 | SDD §§4.3,4.6,4.7,6.3,6.4,7,8,11,15,22–23; member claims, verification, project assignment and affiliation | WP-V5-06 | AT-028 |
| SEC-ACC-001 | SDD §§7,8,11,14,15,17,22; server-side authorisation, projection grant, TA scope, masking and audit controls | WP-V5-07 | AT-005;AT-006 |
| SEC-ACC-002 | SDD §§7,8,11,14,15,17,22; server-side authorisation, projection grant, TA scope, masking and audit controls | WP-V5-07 | AT-005;AT-019 |
| SEC-ACC-003 | SDD §§7,8,11,14,15,17,22; server-side authorisation, projection grant, TA scope, masking and audit controls | WP-V5-07 | AT-006 |
| SEC-ACC-004 | SDD §§7,8,11,14,15,17,22; server-side authorisation, projection grant, TA scope, masking and audit controls | WP-V5-07 | AT-007 |
| SEC-ACC-005 | SDD §§7,8,11,14,15,17,22; server-side authorisation, projection grant, TA scope, masking and audit controls | WP-V5-07 | AT-019 |
| SEC-ACC-006 | SDD §§7,8,11,14,15,17,22; server-side authorisation, projection grant, TA scope, masking and audit controls | WP-V5-07 | AT-020 |
| SEC-ACC-007 | SDD §§7,8,11,14,15,17,22; server-side authorisation, projection grant, TA scope, masking and audit controls | WP-V5-07 | AT-019;AT-020 |
| SEC-ACC-008 | SDD §§7,8,11,14,15,17,22; server-side authorisation, projection grant, TA scope, masking and audit controls | WP-V5-07 | AT-005;AT-006;AT-007;AT-017 |
| NFR-AUD-001 | SDD §§7–17; explicit area mapping in §22 | WP-V5-07 | AT-001;AT-018;AT-020 |
| NFR-AV-001 | SDD §§7–17; explicit area mapping in §22 | WP-V5-08 | NFR-specific verification cases to be created; AT-xxx alone is not sufficient |
| NFR-MAINT-001 | SDD §§7–17; explicit area mapping in §22 | WP-V5-00 | NFR-specific verification cases to be created; AT-xxx alone is not sufficient |
| NFR-OBS-001 | SDD §§7–17; explicit area mapping in §22 | WP-V5-07 | AT-019 |
| NFR-OFF-001 | SDD §§7–17; explicit area mapping in §22 | WP-V5-08 | AT-018 |
| NFR-OFF-002 | SDD §§7–17; explicit area mapping in §22 | WP-V5-08 | AT-018 |
| NFR-PERF-001 | SDD §§7–17; explicit area mapping in §22 | WP-V5-08 | NFR-specific verification cases to be created; AT-xxx alone is not sufficient |
| NFR-PORT-001 | SDD §§7–17; explicit area mapping in §22 | WP-V5-08 | NFR-specific verification cases to be created; AT-xxx alone is not sufficient |
| NFR-PRV-001 | SDD §§7–17; explicit area mapping in §22 | WP-V5-07 | AT-006;AT-019;AT-020 |
| NFR-REC-001 | SDD §§7–17; explicit area mapping in §22 | WP-V5-08 | NFR-specific verification cases to be created; AT-xxx alone is not sufficient |
| NFR-REL-001 | SDD §§7–17; explicit area mapping in §22 | WP-V5-08 | NFR-specific verification cases to be created; AT-xxx alone is not sufficient |
| NFR-SCALE-001 | SDD §§7–17; explicit area mapping in §22 | WP-V5-08 | NFR-specific verification cases to be created; AT-xxx alone is not sufficient |
| NFR-SEC-001 | SDD §§7–17; explicit area mapping in §22 | WP-V5-07 | NFR-specific verification cases to be created; AT-xxx alone is not sufficient |
| NFR-SEC-002 | SDD §§7–17; explicit area mapping in §22 | WP-V5-07 | AT-005;AT-006;AT-007;AT-019 |
| NFR-UX-001 | SDD §§7–17; explicit area mapping in §22 | WP-V5-08 | NFR-specific verification cases to be created; AT-xxx alone is not sufficient |
| DOM-001 | SDD §§4,6,7,8; detailed constraint mapping needs review | WP-V5-02 | AT-001;AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| DOM-002 | SDD §§4,6,7,8; detailed constraint mapping needs review | WP-V5-02 | AT-001;AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| DOM-003 | SDD §§4,6,7,8; detailed constraint mapping needs review | WP-V5-02 | AT-001;AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| DOM-004 | SDD §§4,6,7,8; detailed constraint mapping needs review | WP-V5-02 | AT-001;AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| DOM-005 | SDD §§4,6,7,8; detailed constraint mapping needs review | WP-V5-02 | AT-001;AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| DOM-006 | SDD §§4,6,7,8; detailed constraint mapping needs review | WP-V5-02 | AT-001;AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| DOM-007 | SDD §§4,6,7,8; detailed constraint mapping needs review | WP-V5-02 | AT-001;AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| DOM-008 | SDD §§4,6,7,8; detailed constraint mapping needs review | WP-V5-02 | AT-001;AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| DOM-009 | SDD §§4,6,7,8; detailed constraint mapping needs review | WP-V5-02 | AT-001;AT-003;AT-004;AT-005;AT-006;AT-007;AT-008 |
| NFR-I18N-001 | SDD §§10,11,13,15,17,22; language/audio pipeline | WP-V5-03 | AT-009;AT-010 |


## Owner-clarification revision overlay (v1.4)

This revision overlay is normative for the decisions stated below. It supplements and, where conflicting, supersedes v1.3 draft language. Unaffected v1.3 requirements and identifiers are retained. This is a draft baseline requiring owner/engineering review; it does not claim repository implementation or certification.

### Project, geography, activity and attribution
A project is not constrained to one site or plot. Projects may operate over multiple geographically non-contiguous sites; sites contain one or more plots/activity areas; multiple projects may use the same physical land where distinct lawful use authority exists. Activities may span multiple locations and include multiple members. Members may participate in multiple activities and locations. Model separately: project legal/operational ownership; project geography; site and plot identity; activity; activity-location allocation; member participation; member contribution/attribution; and land access/use authority. Attribute outputs, production, costs, records and evidence to the applicable project, activity, location and contributing member where relevant. Validate spatial overlap and authority conflicts without assuming overlap itself is prohibited.

### Evidence governance
Evidence is a platform capability, not a sector-specific workflow. Design identity/classification, source attribution, provenance/derivation, acquisition and collection events, chain-of-custody, integrity checks, signatures/attestations, verification authority, versions/supersession, corrections/disputes, preservation/retention, disclosure/access controls, audit trail and export for independent review. Member self-attestation and cooperative field verification are distinct assurance actions, recorded with actor, authority, time, method, scope, result and referenced evidence. Consider W3C PROV, Verifiable Credentials 2.0, W3C Data Integrity, ISO/IEC 27037 and 27042, ISO 14064 and ISO 19011 as alignment/design inputs only. Alignment, capability, implementation, conformity assessment and certification are distinct; do not claim certification.

### Configurable contribution scope
Contribution scopes are typed, configurable, versioned and extensible, and define allowed activity classes, record types, operations (separate read/create/update and other explicitly defined actions), location limits, project assignment, agreement basis, input receipt/acknowledgement, exclusions from administration, modification/revocation, offline behavior, history and attribution. Enforce server-side at every relevant command/API and re-authorize on sync; revoked scope must not authorize new operations. Preserve historical scope versions and actor/action attribution. Do not implement as a fixed hard-coded permission bundle or grant administrative privilege implicitly.

### Strict tenant isolation and information exchange
Independent legal entities are separate tenants; cooperative-enrolled members reside within the cooperative tenancy; independently established enterprises are separate tenants. Tenant-owned data remains strictly isolated: no cross-tenant foreign references, uncontrolled sharing, contamination, or cross-tenant record ownership. Affiliate Cooperative flows must use explicit, purpose-limited information exchange of independently controlled/exported or verifiable artifacts, with consent/authority, recipient, scope, expiry/revocation where feasible, provenance and audit. If a workflow cannot comply, document it as unsupported/open rather than weaken the invariant. Treat existing project observation grant/projection concepts as needing compliance reassessment.

### Legal-form governance
Support governance records and authority including directors, company secretaries, shareholders, beneficial owners, board resolutions, delegated authority, signing authority, approval matrices and company-specific roles. Reuse common governance infrastructure only where authority semantics remain legal-form-specific. Keep company authority separate from cooperative authority and membership.

### Core/domain boundary and open controls
Reusable core remains industry-agnostic; sector-specific activity/land concepts consume shared identity, authority, evidence, provenance, audit and security foundations through governed interfaces. BR-028 commercial sustainability remains open with no invented billing/subscription feature. Numerical NFR targets require owner approval. Repository migration evidence is not proof of live database state. WP-V5-00…08 identifiers remain proposed pending engineering approval. Historical V4/Phase 1 acceptance evidence remains candidate evidence pending equivalence assessment.

### Supporting controlled design specifications
The SDD remains the authoritative architectural overview. Detailed controlled supporting specifications are maintained alongside this document: (1) Evidence Governance and Assurance Architecture; (2) Multi-Site Project and Activity Architecture; (3) Member Contribution Scope and Assignment Specification; (4) Tenant Isolation and Controlled Information Exchange Specification; and (5) Legal-Form Governance and Authority Specification. These elaborate this overlay and must not contradict the SDD or strict tenant isolation invariant.
