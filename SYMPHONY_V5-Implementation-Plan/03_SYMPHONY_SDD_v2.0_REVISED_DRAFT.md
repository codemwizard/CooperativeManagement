# SYMPHONY — Architecture and Software Design Description (SDD)

**Document ID:** SYMPHONY-SDD-001  
**Version:** 2.0 DRAFT — reconciled technical design  
**Date:** 14 December 2026  
**Status:** Controlled draft for owner review; not yet approved as a complete document  
**Lineage:** Carries forward the 13 December 2026 v2.0 design baseline and applies the 14 December 2026 audit-remediation corrections in AUDIT_REPORT-2.md, with static repository facts retained from the supplied Prototype.zip snapshot and the product-owner clarification of the 5 ha eligibility rule. v1.4/v1.5 remain historical source inputs; v1.7 downstream working drafts are superseded and are not normative.  
**Parent / authority:** SYMPHONY-BRD-001 v2.0 and SYMPHONY-PRS-001 v2.0; this SDD is subordinate to both.  
**Purpose:** Buildable technical design for the PRS: canonical domain model, persistence, commands/events, authorisation, source-generated projections, API/workspace, offline behaviour, integrations and verification.  
**Audience:** Product owner, domain/solution architect, engineering, QA, security/privacy and implementation partners.

| Document control | Value |
|---|---|
| Document ID | SYMPHONY-SDD-001 |
| Version | 2.0 DRAFT |
| Baseline date | 13 December 2026 |
| Status | Owner-directed consolidated draft; review and approval outstanding |
| Supersedes | SDD v1.9 DRAFT upon approval; preserves v1.4–v1.8 lineage in the change history |
| Source baseline | `SYMPHONY_V5_Specification_Pack_v1.4_REVISION` and `Symphony-V5-Documentation_V1.5` supplied archives, plus the supplied `Prototype.zip` for repository facts where relevant |
| Precedence | BRD governs business outcomes; PRS governs product behaviour; SDD governs technical design. No downstream artefact may silently override these documents. |

**Status and evidence rule:** A requirement being specified does not mean it is implemented. Repository presence does not prove runtime behaviour. A design decision does not establish legal validation, partner commitment, conformity assessment or certification. Repository claims are limited to the exact supplied Prototype.zip snapshot and static inspections recorded in this SDD.

**v2.0 reconciliation summary:** Adds concrete design contracts for compliance, operations and finance requirements, the project-creator contiguous 5 ha eligibility model, exact requirement-to-domain/persistence/command/event/API mappings, explicit work-package ownership and the missing policy-activation command.

# 1. Purpose, scope and design method

This SDD translates BRD v2.0 and PRS v2.0 into a buildable target design. It defines the domain model, tenant boundaries, many-to-many geography and participation, evidence lifecycle, commands/events, persistence constraints, source-generated information exchange, authorisation, API/workspace boundaries, offline handling, integrations and verification architecture.

## 1.1 Scope included

The target design includes tenant-local person and enterprise identity; legal-form-specific onboarding/governance; cooperative membership; site/area and land-use authority; many-to-many project geography; project assignment and versioned contribution scope; activity-location/member attribution; shared allocations; evidence acquisition/provenance/custody/integrity/assurance; source-generated projections; optional recipient-owned packages; returned remediation/verification submissions; operations/finance; server-side governance audio processing; and cross-cutting security, privacy, audit, offline and NFR controls.

## 1.2 Out of scope for this design baseline

This SDD does not define legal advice, lender underwriting, statutory certification, buyer acceptance, guarantee issuance by Symphony, money movement, a global cross-tenant person registry, a shared mutable cross-tenant site registry, or an unrestricted cross-tenant query service. It does not claim that all referenced standards are fully implemented or that Symphony is certified/accredited against them.

## 1.3 Design principles

1. **BRD → PRS → SDD authority:** business meaning is defined in the BRD; observable product behaviour in the PRS; technical design in this SDD. Downstream matrices and plans are derived artefacts.
2. **Tenant isolation:** a tenant-owned record is never referenced by a foreign key from another tenant. A recipient receives a governed disclosure result, not source access.
3. **Source-owned projection:** the source tenant executes its own predefined report under a restricted identity and returns an allow-listed projection. A snapshot package is an alternative delivery/persistence form, not the only permitted form.
4. **Many-to-many geography:** project↔site and project↔area are many-to-many; one project may span multiple non-contiguous sites and one site may host multiple projects. This applies in the pilot.
5. **Separate project ownership and land rights:** project owner, funding source, site owner, land-use authority holder, participant and asset custodian are distinct roles.
6. **Activity attribution:** normal activity has one project context; a shared activity/resource/cost/output uses one source event plus explicit allocation lines. Activities may independently link to multiple locations and members.
7. **Assurance is not a single status:** assertion origin, lifecycle, assurance class and challenge state are separate dimensions.
8. **Evidence provenance is append-only:** original evidence and custody history are preserved; correction and supersession create linked versions/events.
9. **No compatibility for an unimplemented V5 model:** the supplied repository contains Phase 1 foundations but no V5 project/site/activity schema or data. Build the V5 many-to-many model directly; do not introduce a one-anchor bridge, dual-write, backfill or legacy process.
10. **Simulated inputs do not block unrelated development:** legal, commercial and provider-dependent live activation may be gated while the underlying workflows are built and tested with synthetic data.

# 2. Repository baseline and implementation posture

## 2.1 Supplied repository snapshot

The earlier inspection record cited a `Prototype.zip` snapshot fingerprint of `e655f0def476478aa139dc75132faee441d10cb778899d79ce98ebe5d927025f`. The `Prototype.zip` supplied for this documentation revision has the observed archive fingerprint `90275941d36d734ba0ba46280a8f01122c9fea1c988e74979d9141d380815330`. These are distinct archive snapshots; equivalence is not assumed. Neither fingerprint is the canonical checksum of the evolving v2.0 specification pack. The canonical specification-pack SHA-256 is intentionally deferred until the complete document set has passed review, all required approvals are recorded, and the approved pack is frozen. Until then, source archive fingerprints are provenance observations only and are non-blocking for draft documentation work. Static archive inspection identified 50 SQL migration files, from `0001_kernel.sql` through `0049_auth_session_lookup_owner.sql`, plus `apps/api`, `apps/workspace`, `packages/contracts`, `packages/db`, `packages/domain`, `packages/testkit`, feature files, Phase 1 evidence and `Implementation-Plan-V4`. The repository includes Phase 1 foundations for tenant context, authentication/session handling, role/policy enforcement, evidence/governance records, command processing, audit/outbox and test infrastructure. Two migration sequence prefixes recur (`0006` and `0022`); filenames are sorted lexically by the migration runner, and the explicit supersession map for `0022_wp2_3_ta_semantic_identity.sql` is recorded in `packages/db/src/migrate.ts`.

Static inspection of all 50 supplied migration files found no V5 `projects`, `sites`, `site_areas`/`activity_areas`, `project_sites`, `project_site_areas`, `project_assignments`, activity-location/member bridge or shared-allocation tables. The V5 many-to-many project/geography/activity model specified in PRS v2.0 is therefore not evidenced in this migration snapshot. This is a source-tree finding only; it does not prove that no data exists in an external or separately provisioned database.

## 2.2 Migration 0048 — observed Phase 1 implementation

`migrations/0048_wp6_3_institutional_read_scope.sql` creates `symphony.institutional_cooperative_read_scopes`. It stores `tenant_id`, `institutional_role_assignment_id` and `target_organization_id`; composite foreign keys require both the institutional role assignment and target cooperative to belong to that same `tenant_id`. Its validation trigger requires a `pfi_analyst` assignment at a financial institution and a cooperative target in the same tenant. The application role is read-only on the scope table.

`apps/api/src/routes/workspace-context.ts` exposes `GET /workspace/institutional-findings`. It authenticates the current session and calls `PostgresVerifiedFindingRepository.listForInstitutionalAudience(userId, tenantId, organizationId)`. The inspected repository method executes `BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY`, sets `app.tenant_id`, and joins the institutional assignment/scope to `evidence_items`, `verification_assignments`, `evidence_versions`, `verification_findings` and `verification_finding_attributions`, with role, scope, tenant and positive-finding predicates. It returns a limited projection of selected positive cooperative-internal findings (finding/evidence item identifiers, version, scope and finding time) for the scoped PFI analyst. The source code was inspected statically; this audit did not execute the route against a database.

This Phase 1 capability is a restricted same-tenant read-only projection; it is not a general raw-data browser. It is nevertheless materially different from the V5 model: the institution and cooperative are organisations within one tenant, and the authenticated institutional role queries underlying source tables using the same tenant context. It does not implement a separate external recipient tenant, source-side reporting profiles, source-controlled projection delivery across tenant boundaries, recipient-owned package import, indicator aggregation on imported copies or remediation/verification return submissions. It must not be treated as the V5 cross-tenant exchange architecture.

## 2.3 V5 implementation posture

The existing Phase 1 foundations may be reused only where they satisfy the v2.0 PRS. The Phase 1 same-tenant institutional read-scope mechanism is not the V5 external access model. The V5 reporting service must execute on the source side and disclose only derived allow-listed output to a recipient tenant.

The V5 project/geography model is a clean implementation, not a migration from an existing one-anchor project model. Do not create compatibility shims, one-to-many-to-many transitional tables, dual-write logic, backfill scripts, historical relationship restoration or data-preservation machinery for project/site/activity records that do not exist. Retain the Phase 1 schema and migration history as the foundation where required; do not preserve an obsolete V5 process or invent legacy project data.

## 2.4 Evidence and verification boundary

This section is based on static inspection of the exact supplied archive identified by SHA-256 above. The inspection covered migration filenames and contents, the migration runner, migration 0048, the workspace route, the institutional findings repository method and the supplied migration log. It is not a clean installation, fresh migration replay, build, automated test execution, penetration test, security assessment or deployment verification. The migration log is a supplied evidence artifact, not a new execution performed during this revision. A future codebase review must pin the exact archive/commit, run the required tests and report implemented/verified status separately from this design specification.

# 3. Target logical architecture

The target architecture is composed of the following bounded planes. They remain separately governed and must not be collapsed into one generic tenant or evidence service.

| Plane / bounded context | Responsibility | Tenant boundary |
|---|---|---|
| Identity and legal-form | Person identity, business profiles, legal entities, registration evidence, memberships, representatives and authority. | Person/business representations are tenant-local; no global cross-tenant identity FK. |
| Enterprise and governance | Cooperative, sole-proprietor/business-name, company and other organisation profiles; governance and approvals. | Legal-form semantics are profile-specific within the tenant. |
| Land and project geography | Site, area, land-use authority, ProjectSite and ProjectSiteArea associations. | Site rows are tenant-owned; same real-world place may have separate tenant-local representations. |
| Project and participation | Projects, assignments, contribution scopes, activities, activity locations/participants and shared allocations. | Project/activity/assignment records belong to one tenant; cross-tenant links prohibited. |
| Evidence and assurance | Evidence identity/version, acquisition, derivation, custody, integrity, attestation, verification, retention and export. | Evidence remains in source tenant until an authorised disclosure output is generated. |
| Operations and finance | Procurement, inventory, assets, production, lots, cashbook, business plans and financing assumptions. | Source ledgers remain tenant-owned; explicit allocations govern cross-project attribution. |
| Reporting and exchange | Source-side projection profiles/runs, packages, imports, disclosure authorisations and provider submissions. | Source tenant executes disclosure; recipient stores only the returned projection or imported copy. |
| Governance audio | Original audio, server-side processing jobs, transcripts, translations, candidate decisions and approved policies. | Source tenant retains original and derived governance evidence. |
| Cross-cutting control | Authentication, tenant context, policy, audit, outbox, offline replay, observability, retention and recovery. | All operations bind to explicit tenant and authority context. |

## 3.1 Source-generated projection flow

1. A recipient requests a named report/projection under a known disclosure authorisation, purpose, scope and recipient identity.
2. The exchange gateway forwards the request to the source tenant's reporting service. The recipient does not receive a source-tenant database session or source application credential.
3. The source reporting service evaluates the disclosure authorisation and executes a predefined, versioned, allow-listed report definition/SQL view under a restricted source-tenant service identity and source tenant context.
4. The source service applies field/aggregation minimisation, time range, freshness, purpose and policy rules. Arbitrary SQL, recipient-supplied table names and source-row navigation are not supported.
5. The service returns a derived projection through the exchange gateway. The projection contains a disclosure/report identifier, report definition version, source coverage, generation time, freshness, limitations and audit reference. Source database IDs are omitted or replaced with opaque disclosure references unless an explicitly approved disclosure profile requires them.
6. The recipient sees the result in its own portal/workspace. It can submit a remediation or verification request/result through its own exchange workflow; it cannot edit source records.

The source tenant reading its own records to produce a governed disclosure does not violate tenant isolation. The prohibited operation is the recipient obtaining direct read/query authority, a source-tenant principal, foreign row references or uncontrolled access to source records. The same report definition can serve an on-demand projection or produce a snapshot package.

## 3.2 Snapshot package and aggregation flow

The source service may package the same allow-listed report output. It binds the package to source tenant, recipient, purpose, report/profile version, generated time, source coverage, validity, provenance and integrity metadata. The recipient imports it as an independent recipient-owned copy. The copy contains no live foreign key to source rows. Refresh issues a new package/version; it does not mutate the prior recipient copy.

For cross-cooperative and sponsor aggregation, each source tenant exports an indicator package and the aggregation tenant imports the copies. Aggregation runs only on imported copies and preserves source package lineage. It does not query source tenant records.

## 3.3 Remediation and verification return flow

NABII or a DFI may view a projection identifying remediation/verification needs and assign the work to a TA provider or VVB. The provider works in its own tenant workspace using the authorised projection and task materials, or uses a task-scoped remediation/verification form rendered within the cooperative workflow. That form exposes only assigned fields/material and submits through the exchange gateway; it does not create a cooperative session or direct source-record access. The cooperative receives the submission in its own workspace and decides whether to accept, dispute, request correction or apply the remediation. No external actor writes directly into cooperative source records.

# 4. Canonical domain model

## 4.1 Person, enterprise, legal form and tenant
**Implements:** `DOM-005`, `DOM-006`, `FR-EXT-009`, `FR-GVC-001`, `FR-GVC-002`, `FR-GVC-003`, `FR-ID-001`, `FR-ID-002`, `FR-ID-003`, `FR-ID-004`, `FR-ID-005`, `FR-ID-006`, `FR-ID-007`, `FR-ID-009`, `FR-ID-010`, `FR-ID-011`, `FR-ID-012`, `FR-ID-013`, `FR-ID-014`, `FR-ID-015`, `FR-ID-016`, `FR-ID-017`, `FR-ID-018`, `FR-ID-019`, `FR-ONB-003`, `FR-ONB-006`, `FR-TA-005`

| Concept | Canonical meaning | Required constraints |
|---|---|---|
| Tenant | Symphony security, administration and data-isolation boundary. | Tenant does not imply legal personality. Tenant-owned rows carry tenant_id. |
| Person | Natural person identified by NRC/passport or other accepted credential. | Tenant-local representation; identity value encrypted/protected and never used as primary key. No cross-tenant person FK/global lookup. |
| Member operating profile | Cooperative-tenant profile for a member's own operating information and sole-proprietor-style workflow. | Not a registered legal enterprise; no PACRA requirement or expectation of formalisation. |
| Registered business-name/sole-proprietor profile | PACRA-registered business record linked to the natural-person proprietor. | Separate Symphony workspace/tenant if separately enrolled; legal-personhood flag must reflect that a business-name registration does not itself incorporate a body corporate. |
| Company | Company incorporated under Companies Act. | Separate legal person and tenant; registration and authority evidence required. |
| Other organisation | NGO, non-profit, association, trust, partnership, SPV or other configured form. | Competent registrar/constituting evidence and legal-person status are form-specific; do not assume PACRA registration. |
| Membership | Relationship between a person and cooperative. | Not enterprise registration, project assignment or data disclosure. |
| Person-enterprise relationship | Owner, proprietor, director, shareholder, beneficial owner, officer, signatory, employee or authorised representative. | Role, source, evidence, effective period and authority are explicit. |

Person identity and enterprise identity must not share one overloaded identifier. NRC/passport identifies a natural person. PACRA business-name registration identifies the registered business-name record; PACRA company registration identifies the incorporated company. Other organisations use the registration/constituting identifier from the competent authority. A registered sole-proprietor profile may have a separate Symphony tenant as a platform boundary without being modelled as a separate body corporate. Legal references are Companies Act No. 10 of 2017, section 16; Registration of Business Names Act, 2011 (Act No. 16 of 2011), as amended by Act No. 24 of 2025 (effective 1 January 2026); and NGO Act No. 16 of 2009, which permits NGOs that are corporate or unincorporated.

## 4.2 Site, area, project and activity cardinality
**Implements:** `DOM-001`, `DOM-002`, `DOM-003`, `DOM-004`, `DOM-006`, `DOM-008`, `DOM-010`, `FR-ACT-001`, `FR-ACT-002`, `FR-ACT-003`, `FR-GEO-001`, `FR-GEO-002`, `FR-GEO-003`, `FR-ID-014`, `FR-ID-015`, `FR-ID-016`, `FR-ID-018`, `FR-OPS-007`, `FR-PRJ-001`, `FR-PRJ-002`, `FR-PRJ-003`, `FR-PRJ-004`, `FR-PRJ-005`, `FR-PRJ-006`, `FR-PRJ-007`, `FR-PRJ-008`, `FR-PRJ-009`, `FR-PRJ-010`

| Relationship | Logical cardinality | Physical representation |
|---|---|---|
| EnterpriseProfile → Project | 1:N | `projects.tenant_id`, `projects.owner_profile_id` identifies the creating/owning enterprise or member operating profile; `projects.created_by_actor_id` records the authorised human actor separately. Eligibility is assessed against `owner_profile_id`, never the officer/actor. |
| Project ↔ Site | M:N | `project_sites` bridge with tenant_id, project_id, site_id, `site_use_role` (`ELIGIBILITY_CORE`, `ACTIVITY_HUB`, `BOTH`), effective dates, authority reference and status. Only core/both associations can contribute to the creator-based eligibility assessment. |
| Site → SiteArea | 1:N | `site_areas` with site_id, geometry/description, area, use and effective dates. |
| Project ↔ SiteArea | M:N | `project_site_areas` bridge constrained to areas belonging to the linked site and project, with `area_use_role` (`ELIGIBILITY_COMPONENT`, `OPERATING_AREA`, `BOTH`) and authority reference. Only qualifying contiguous components are counted. |
| Project ↔ Person/Member | M:N | `project_assignments` with participant, role, scope reference, authority, effective dates and status. |
| Project → Activity | 1:N normal path | `activities.project_id` is set for a project-owned activity. |
| Shared Activity → Project | M:N allocation path | `shared_allocations` and `shared_allocation_lines`; one source event, multiple project allocations. |
| Activity ↔ Site/Area | M:N | `activity_locations` with site/area and occurred-at location context. |
| Activity ↔ Member/Person | M:N | `activity_participants` with assignment, role, contribution type and participation evidence. |
| Activity/Contribution → Evidence | M:N | Evidence links are typed and preserve exact evidence version. |

A project may span multiple non-contiguous sites and multiple areas. A site may host multiple projects. The pilot uses the same cardinality. The physical model must not impose an exactly-one-site or exactly-one-site-or-plot anchor.

A normal activity has one project context. A shared activity/resource/cost/output has one source event and an explicit shared-allocation root with one or more project allocation lines. In the relational model, an activity has exactly one of `project_id` or `shared_allocation_id` set; a check constraint enforces XOR. Each allocation line identifies project, share amount/quantity, unit, allocation basis, period, location scope where relevant and approval evidence. This supports both project-owned activity and shared allocation concurrently without duplicating the source event.

Activity location and participant associations are independent of project cardinality. One activity may occur on several member farms and involve several members. One member may participate in many projects and activities. Contributions, outputs, costs, labour and inputs are attributable at the member/activity/location level and roll up through explicit allocation rules.

## 4.3 Project assignment and contribution scope
**Implements:** `DOM-001`, `DOM-004`, `DOM-008`, `FR-ACT-001`, `FR-ACT-002`, `FR-ACT-003`, `FR-ID-014`, `FR-ID-015`, `FR-ID-016`, `FR-OPS-007`, `FR-PRJ-006`, `FR-PRJ-007`, `FR-SCP-001`, `FR-SCP-002`, `FR-SCP-003`, `FR-SCP-004`, `FR-SCP-005`

`project_assignments` establishes a participant's relationship to a project. It does not by itself grant unrestricted write access. `contribution_scope_versions` defines permitted activity classes, record types, operations, locations/areas, effective period, agreement basis, restrictions, input acknowledgement requirements and approving authority.

An activated scope version is immutable. A change creates a new version with actor, approver, reason and effective time. Every command records assignment ID/version and scope version used. Scope does not grant project ownership, administration, project creation, assignment management, scope modification, company signing authority or guarantee authority unless a separate authority record explicitly grants that capability.

Revocation blocks new server-side actions immediately. Offline commands are re-authorised at synchronisation against the current assignment and scope. A command queued while a scope was active is quarantined/rejected if that scope has been revoked/expired before sync. Historical commands retain the scope version that authorised them at the time of capture; no historical audit is rewritten.

## 4.4 Evidence and assurance model
**Implements:** `FR-EVD-001`, `FR-EVD-002`, `FR-EVD-003`, `FR-EVD-004`, `FR-EVD-005`, `FR-EVD-006`, `FR-EVD-007`, `FR-EVD-008`, `FR-ID-006`, `FR-ID-012`, `FR-ID-013`, `FR-TA-005`

Evidence has stable identity and immutable content versions. The model separates:

- assertion origin: member-submitted, cooperative staff-entered, external-provider-submitted, device-captured or system-derived;
- lifecycle: captured, uploaded, pending_review, accepted, rejected, superseded or expired;
- assurance: self_attested, document_supported, platform_validated, cooperative_internal_verified or independently_verified;
- challenge: not_disputed, disputed or resolved.

A cooperative field-office verification is an internal cooperative assurance event. It is never represented as independent verification. An external verification is independent only when the verifier's mandate, independence/conflict declaration, scope, criteria, method, evidence, result and limitations are recorded.

Evidence entities, acquisition/derivation activities and responsible agents map to W3C PROV-DM/PROV-O concepts. Verifiable claims/proofs may use W3C Verifiable Credentials Data Model 2.0 and Data Integrity 1.0. Digital evidence handling aligns with ISO/IEC 27037:2012 and ISO/IEC 27042:2015; audit practices with ISO 19011:2026; GHG-specific claims with ISO 14064-1:2018, 14064-2:2019 and 14064-3:2019 where applicable. These are design alignments, not certification claims.

| Reference | Technical mapping |
|---|---|
| W3C PROV-DM / PROV-O | `evidence_acquisition_events`, `evidence_derivations`, agent attribution and provenance bundles. |
| W3C VC Data Model 2.0 / Data Integrity 1.0 | `evidence_attestations` and selected credential objects with issuer/holder/verifier roles and approved cryptographic proof suites. |
| ISO/IEC 27037:2012 | Evidence acquisition and custody procedures, collector authority, original preservation and transfer records. |
| ISO/IEC 27042:2015 | Analysis activity, tool/version, method, reproducibility, result and limitation records. |
| ISO 19011:2026 | Audit engagement, programme, scope, auditor competence and review controls. |
| ISO 14064-1:2018 / 14064-2:2019 / 14064-3:2019 | GHG inventory, project monitoring/reporting and GHG statement verification/validation only where those domains are in scope. |
| ISO 14064-5:2026 | Remote verification/validation methods and evidence-gathering plan, where permitted by verifier risk assessment. |
| ISO/IEC 17029:2019 / ISO 14065:2020 | External verification-body competence, impartiality and consistent operation evidence. |
| ISO 14066:2023 | Verifier-team/technical-expert/independent-reviewer competence evidence. |

The W3C models are not storage products; the ISO evidence standards are not a substitute for application-level tenancy, retention or cryptographic key controls. ISO/IEC 17029, ISO 14065 and ISO 14066 inform the qualification/competence evidence expected from external validation/verification bodies and teams; they do not certify Symphony. Standards alignment is not certification or accreditation.

## 4.5 Legal-form-specific governance
**Implements:** `FR-GOV-001`, `FR-GOV-002`, `FR-GOV-003`, `FR-GOV-004`, `FR-GOV-005`, `FR-GOV-006`, `FR-GOV-007`, `FR-GOV-008`, `FR-GOV-009`, `FR-GOV-010`, `FR-GVC-001`, `FR-GVC-002`, `FR-GVC-003`, `FR-ID-003`, `FR-ID-007`, `FR-ID-008`, `FR-ID-009`, `FR-ID-011`, `FR-ID-017`, `FR-ONB-001`, `FR-ONB-002`, `FR-ONB-003`, `FR-ONB-004`, `FR-ONB-005`, `FR-ONB-006`

A common workflow engine may provide meetings, agenda, quorum calculation hooks, resolutions, approvals, delegations and audit history. The authority model is selected by legal-form profile. Cooperative offices, member mandates and by-law rules are not reused as company legal authority. Company profiles record directors, secretary, shareholders/beneficial owners, board resolutions, delegation instruments, signing limits and effective dates. Other legal forms use their own governing instruments and authority sources.

## 4.6 Land-use authority and minimum land policy
**Implements:** `DOM-002`, `DOM-003`, `DOM-010`, `FR-GEO-001`, `FR-GEO-002`, `FR-GEO-003`, `FR-PRJ-003`, `FR-PRJ-004`

`land_use_authorities` records holder, grantor/lessor, authority type, covered site/area, permitted use, effective dates, conditions, evidence and validation status. Land-use rights/evidence are captured when the entity/site is enrolled and the site is recorded. Evidence categories may include title deed, customary authority letter from a Chief/Headman, lease, licence, consent or another recognised right. A document type is not automatically a legal-sufficiency conclusion; the configured policy/legal validation status governs whether it can support project initiation or a specific operating use. A `project_site` or `project_site_area` association references the authority that supports the project use. Site ownership is not inferred from project ownership or membership.

The project creator is the eligibility subject. Before `Project.Activate` (the project-initiation transition), the project's `owner_profile_id` must own or legally control one contiguous qualifying core site/landholding whose unique area is at least the configured minimum (default 5 ha). The assessment is not the sum of all sites linked to the project. Disconnected parcels/sites and additional non-contiguous farmer/member activity hubs are excluded. A qualifying landholding may comprise multiple adjoining parcels where the creator's rights cover them and the combined geometry is contiguous. Leased parcels contribute only where documented legal control is effective and they form part of the same contiguous land unit whose unique area reaches the threshold. A standalone lease qualifies only if it is itself one contiguous controlled site meeting the threshold. Overlapping geometry is evaluated as a union; intersecting ground is counted once, and unresolved competing authority claims remain a review finding rather than additional area.

The same qualifying site may support multiple projects. Each project records its own creator, purpose, project-site association and authority basis; reuse does not imply shared project ownership, finance or activity. Additional farmer/member hub sites may be non-contiguous and may be linked for project operations, but they do not contribute to the creator's 5 ha eligibility assessment. Eligible area is distinct from production/cultivated/activity area. Across tenants, the same physical location is represented by separate tenant-owned Site records; no foreign Site FK or cross-tenant geometry query is created by this design.

## 4.7 Exchange domain
**Implements:** `DOM-007`, `DOM-009`, `FR-EXT-001`, `FR-EXT-002`, `FR-EXT-003`, `FR-EXT-005`, `FR-ID-019`, `FR-PRJ-011`, `FR-PRJ-012`, `FR-TA-001`, `FR-TA-002`, `FR-TA-003`, `FR-TA-004`, `FR-TA-005`, `FR-TEN-001`, `FR-XCH-001`, `FR-XCH-002`, `FR-XCH-003`, `FR-XCH-004`

`disclosure_authorisations` binds source tenant, recipient tenant, purpose, authority/lawful basis, agreement, report profile, field/aggregation scope, period, validity and revocation. `projection_profiles` define allow-listed report definitions/SQL views and versions. `projection_runs` record execution identity, source tenant, recipient, profile version, query parameters, generated time, freshness, source coverage, output digest and audit event.

`issued_packages` are immutable source-issued outputs with recipient binding, report/profile version, provenance, integrity metadata and validity. `imported_packages` are recipient-owned copies with no live foreign key to origin records. `provider_submissions` carry remediation/verification outputs from recipient to source tenant; the source tenant records receipt and routes it to the cooperative's own workflow for decision.

## 4.8 Core persistence entity inventory
**Implements:** `DOM-001`, `DOM-002`, `DOM-003`, `DOM-004`, `DOM-005`, `DOM-006`, `DOM-007`, `DOM-008`, `DOM-009`, `FR-ACT-001`, `FR-ACT-002`, `FR-ACT-003`, `FR-CMP-001`, `FR-CMP-002`, `FR-CMP-003`, `FR-CMP-004`, `FR-CMP-005`, `FR-CMP-006`, `FR-EVD-001`, `FR-EVD-002`, `FR-EVD-003`, `FR-EVD-004`, `FR-EVD-005`, `FR-EVD-006`, `FR-EVD-007`, `FR-EVD-008`, `FR-EXT-001`, `FR-EXT-002`, `FR-EXT-003`, `FR-EXT-004`, `FR-EXT-005`, `FR-EXT-006`, `FR-EXT-007`, `FR-EXT-008`, `FR-EXT-009`, `FR-EXT-010`, `FR-FIN-001`, `FR-FIN-002`, `FR-FIN-003`, `FR-FIN-004`, `FR-FIN-005`, `FR-FIN-006`, `FR-FIN-007`, `FR-FIN-008`, `FR-GOV-007`, `FR-GVC-001`, `FR-GVC-002`, `FR-GVC-003`, `FR-ID-001`, `FR-ID-002`, `FR-ID-003`, `FR-ID-004`, `FR-ID-005`, `FR-ID-006`, `FR-ID-007`, `FR-ID-008`, `FR-ID-009`, `FR-ID-010`, `FR-ID-011`, `FR-ID-012`, `FR-ID-013`, `FR-ID-014`, `FR-ID-015`, `FR-ID-016`, `FR-ID-017`, `FR-ID-018`, `FR-ID-019`, `FR-ONB-001`, `FR-ONB-002`, `FR-ONB-003`, `FR-ONB-004`, `FR-ONB-005`, `FR-ONB-006`, `FR-OPS-001`, `FR-OPS-002`, `FR-OPS-003`, `FR-OPS-004`, `FR-OPS-005`, `FR-OPS-006`, `FR-OPS-007`, `FR-OPS-008`, `FR-PRJ-001`, `FR-PRJ-002`, `FR-PRJ-005`, `FR-PRJ-006`, `FR-PRJ-007`, `FR-PRJ-008`, `FR-PRJ-009`, `FR-PRJ-010`, `FR-PRJ-011`, `FR-PRJ-012`, `FR-SCP-001`, `FR-SCP-002`, `FR-SCP-003`, `FR-SCP-004`, `FR-SCP-005`, `FR-TA-001`, `FR-TA-002`, `FR-TA-003`, `FR-TA-004`, `FR-TA-005`, `FR-XCH-001`, `FR-XCH-002`, `FR-XCH-003`, `FR-XCH-004`

| Entity/table | Tenant ownership | Primary purpose |
|---|---|---|
| `person_identities` | Tenant-local | Natural-person identity and protected identity evidence. |
| `enterprise_profiles` | Tenant-local | Operating profile, legal form, registrar, registration evidence and legal-person status. |
| `person_enterprise_relationships` | Tenant-local | Proprietor/director/owner/beneficial-owner/representative links. |
| `memberships` | Tenant-local | Cooperative membership relationship. |
| `member_profiles` | Tenant-local | Member operating profile, including provisional/unregistered status; not a registered legal enterprise and not a project. |
| `onboarding_cases` | Tenant-local | Applicant category, legal-form path, onboarding purpose/institution/product context, status and completion state. |
| `onboarding_person_requirements`, `kyc_review_cycles` | Tenant-local | Required-person enumeration for officers, members/signatories, directors and beneficial owners; repeated request, submission and review cycles with attributable outcomes. |
| `bank_account_verifications` | Tenant-local | Bank/wallet account-holder evidence, relevant entity match result, mismatch/review state and verification provenance. |
| `credit_bureau_consents` | Tenant-local | Purpose-, recipient-, product- and validity-scoped consent for credit-bureau checks/financial-statement retrieval, including revocation. |
| `sites`, `site_areas` | Tenant-local | Physical land/location representation and sub-areas. |
| `land_use_authorities` | Tenant-local | Rights/authority to use specified sites/areas. |
| `projects`, `project_sites`, `project_site_areas` | Tenant-local | Project creator/owner profile, authorised actor, many-to-many geography and per-association eligibility-core/activity-hub roles. |
| `project_lifecycle_events`, `project_access_policies` | Tenant-local | Append-only lifecycle transitions and project/agreement-derived access policies. |
| `project_funding_arrangements`, `project_responsible_parties` | Tenant-local | Project purpose, funding source, responsible parties and effective-dated assignments. |
| `buyer_profiles`, `product_specifications`, `supply_forecasts` | Tenant-local | Buyer/off-taker identity, product terms and versioned/period-bound supply forecasts. |
| `ta_remediation_cases` | Source tenant | Requesting party, beneficiary, task, purpose, authorised scope, assignment reference, expiry and lifecycle of a TA/remediation or verification case. |
| `provider_assignments` | Recipient/source exchange context by opaque task reference | Task-scoped provider assignment, assigned provider, scope, purpose, expiry and revocation; no source-tenant session or direct source-row FK. |
| `facility_covenant_observations` | Tenant-local | Evidence and status of facility covenants/milestones where a validated facility is enabled. |
| `partner_role_assignments`, `supplier_assessments`, `supplier_profiles`, `financier_profiles`, `equipment_schedules` | Tenant-local | Partner role separation and supplier assessment/quotation/equipment lifecycle. |
| `lender_evidence_requests`, `lender_dossiers`, `lender_review_events`, `lender_questions`, `lender_responses`, `lender_decision_status_records` | Tenant-local | Lender evidence/review exchange; lender remains decision-maker. |
| `sponsor_cohorts`, `funded_interventions`, `indicator_definitions`, `indicator_observations`, `indicator_reports` | Tenant-local | Sponsor cohort, intervention, versioned output/outcome indicators and evidence-linked reports. |
| `enterprise_affiliations`, `affiliation_agreements`, `affiliation_events` | Tenant-local | Agreement-scoped affiliation lifecycle; affiliation grants no access/authority by itself. |
| `guarantee_instruments`, `guarantee_obligations`, `guarantee_events` | Tenant-local | Source instrument/version, obligations and lifecycle evidence; no guarantee issuance by Symphony. |
| `requirement_obligation_events` | Tenant-local append-only event stream | Requirement obligation state transitions and reviewer/authority history. |
| `project_assignments`, `contribution_scope_versions` | Tenant-local | Participant assignments and versioned scope. |
| `activities`, `activity_locations`, `activity_participants` | Tenant-local | Operational event, multiple locations and participants. |
| `shared_allocations`, `shared_allocation_lines` | Tenant-local | Single source event/resource allocation across projects. |
| `member_contributions` | Tenant-local | Member contribution/quantity attribution. |
| `boundary_history` | Tenant-local append-only | Immutable history of `site_areas` geometry/boundary revisions with actor, time, reason and evidence. |
| `governance_profiles` | Tenant-local | Legal-form-specific governance profiles, quorum/authority rules and office definitions. |
| `policy_versions` | Tenant-local immutable versions | Versioned platform policies activated via `Policy.Activate` with source decision, scope, precedence and effective period. |
| `evidence_items`, `evidence_versions` | Tenant-local | Evidence identity and content versions. |
| `evidence_acquisition_events`, `evidence_derivations`, `evidence_custody_events` | Tenant-local | Provenance, derivation and chain of custody. |
| `evidence_attestations`, `evidence_verifications`, `evidence_challenges` | Tenant-local | Authority-backed attestation, assurance and disputes. |
| `evidence_legal_holds`, `evidence_disposition_records` | Tenant-local | Authorised legal-hold placement/release and approved retention disposition, preserving policy version, authority, reason, method and evidence of action. |
| `meeting_audio_records`, `audio_processing_jobs`, `transcript_versions`, `candidate_decisions`, `transcript_review_events` | Tenant-local | Immutable original meeting audio, server-side processing provenance, versioned derived transcripts, append-only review decisions bound to an exact transcript version, and draft candidate decisions awaiting human review/approval. |
| `disclosure_authorisations`, `projection_profiles`, `projection_runs` | Source tenant | Controlled source-side disclosure and reporting. |
| `issued_packages` | Source tenant | Immutable package issue history. |
| `imported_packages` | Recipient tenant | Recipient-owned imported copies. |
| `provider_submissions` | Recipient and source event linkage by opaque exchange ID | Returned remediation/verification submissions without direct source-row references. |
| `land_threshold_policies`, `land_eligibility_assessments`, `land_eligibility_assessment_components` | Tenant-local policy and assessment records | Configured threshold; creator identity; one contiguous qualifying land unit; component parcels/authority evidence; measured union area; geometry/method version; reviewer/status. |
| `requirement_catalogue_entries`, `requirement_catalogue_versions` | Tenant-local/configured source catalogue | Source-linked statutory, lender, buyer, sponsor and development requirements with authority, applicability and effective version. |
| `requirement_applicability_assessments`, `requirement_obligations`, `requirement_submissions` | Tenant-local | Context-specific applicability result, obligation lifecycle, responsible party, due date, evidence and submission/acknowledgement. |
| `compliance_findings`, `development_actions`, `development_action_evidence` | Tenant-local | Findings, owner, due date, support plan, closure and evidence; no automatic legal-compliance conclusion. |
| `procurement_requests`, `purchase_orders`, `purchase_order_lines`, `goods_receipts`, `goods_receipt_lines`, `supplier_invoices` | Tenant-local | Procurement request/order, approved quantities/prices, receipt/inspection/discrepancy and supplier invoice as distinct records. |
| `inventory_items`, `inventory_locations`, `inventory_lots`, `inventory_movements`, `input_issues` | Tenant-local | Append-only stock movement ledger, lots/locations, project/member issues and quantity reconciliation. |
| `assets`, `asset_lifecycle_events`, `site_assessments`, `equipment_quotes`, `equipment_installations`, `maintenance_events` | Tenant-local | Asset ownership/custody, assessment, quote, delivery/installation/commissioning, warranty and maintenance lifecycle. |
| `production_cycles`, `production_plans`, `harvest_lots`, `lot_transformations`, `quality_samples`, `delivery_batches` | Tenant-local | Production cycle, harvest/lot genealogy, grading/quality, storage and delivery traceability. |
| `cashbook_accounts`, `cashbook_entries`, `cashbook_reconciliation_items` | Tenant-local | Project/enterprise cashbook records and reconciliation; immutable entries with reversal/adjustment semantics. |
| `sales_orders`, `delivery_acceptances`, `invoices`, `payment_evidence` | Tenant-local | Buyer order, delivery acceptance/rejection, invoice and evidence of payment as separate facts; no payment execution. |
| `project_budgets`, `budget_versions`, `budget_lines`, `business_plan_versions`, `business_plan_assumptions`, `scenario_runs`, `plan_variances` | Tenant-local | Versioned budget/business plan assumptions, scenario outputs and actual-vs-plan variances. |
| `financing_proposals`, `facility_records`, `facility_monitoring_events`, `guarantee_support_records` | Tenant-local | Proposed financing terms, enabled facility monitoring and separately authorised guarantee-support records; no credit decision or guarantee issuance. |
| `company_governance_profiles`, `company_office_holders`, `ownership_interests`, `board_resolutions`, `authority_delegations`, `signing_mandates` | Tenant-local | Company-specific offices, ownership/beneficial ownership, resolutions and signing authority; `authority_delegations` also records owner-authorised profile roles where the legal-form/owner policy permits. |

# 5. Domain boundaries and package design

| Package / bounded context | Owns | Must not own |
|---|---|---|
| `identity` | Person, credentials, enterprise profiles, legal forms, memberships and authority links. | Project geography or operational ledgers. |
| `land` | Sites, areas, land-use authority, boundary history and overlap findings. | Project ownership or member contribution decisions. |
| `projects` | Project lifecycle, owner, project-site/area links and project policy. | Legal title or source tenant outside the current tenant. |
| `participation` | Assignments, contribution scope, activity participants and contribution attribution. | Cooperative membership lifecycle. |
| `operations` | Activities, inventory, assets, production, procurement, lots and finance records. | Independent legal verification of its own source records. |
| `evidence` | Evidence identity/version, provenance, custody, integrity, attestation, verification, retention and export. | Tenant membership or legal-form authority. |
| `governance` | Meetings, resolutions, company/cooperative authority adapters, server-side audio jobs and policy activation. | Generic legal conclusions not sourced to a validated authority. |
| `exchange` | Disclosure authorisations, projection profiles/runs, packages/imports and provider submissions. | Source tenant's domain records or recipient direct access. |
| `reporting` | Versioned indicator/report definitions and derived projections. | Direct external querying or source row ownership. |

Cross-package operations use application services and transactional command handlers. A package must not reach into another package's persistence tables to bypass its invariants. Cross-tenant projection generation is a source-tenant operation executed by the exchange/reporting service; recipient access is through a separate gateway contract.

# 6. Command, event and transaction design

## 6.1 Command envelope
**Implements:** `FR-OPS-009`

Every state-changing command carries: `command_id`, `tenant_id` from authenticated server context, `actor_id`, actor capacity/authority reference, `occurred_at`, `recorded_at`, idempotency key, correlation/causation IDs, command schema version, source/device/channel, purpose where relevant, and the exact project/site/assignment/scope/evidence version references required by the operation. Client-supplied tenant/owner IDs are never trusted as authority.

## 6.2 Core command catalogue
**Implements:** `DOM-001`, `DOM-002`, `DOM-003`, `DOM-004`, `DOM-005`, `DOM-006`, `DOM-007`, `DOM-008`, `DOM-009`, `DOM-010`, `FR-ACT-001`, `FR-ACT-002`, `FR-ACT-003`, `FR-CMP-001`, `FR-CMP-002`, `FR-CMP-003`, `FR-CMP-005`, `FR-CMP-006`, `FR-CMP-007`, `FR-EVD-001`, `FR-EVD-002`, `FR-EVD-003`, `FR-EVD-004`, `FR-EVD-005`, `FR-EVD-006`, `FR-EVD-007`, `FR-EVD-008`, `FR-EXT-001`, `FR-EXT-002`, `FR-EXT-003`, `FR-EXT-004`, `FR-EXT-005`, `FR-EXT-006`, `FR-EXT-007`, `FR-EXT-008`, `FR-EXT-009`, `FR-EXT-010`, `FR-FIN-001`, `FR-FIN-002`, `FR-FIN-003`, `FR-FIN-004`, `FR-FIN-005`, `FR-FIN-006`, `FR-FIN-007`, `FR-FIN-008`, `FR-GEO-001`, `FR-GEO-002`, `FR-GEO-003`, `FR-GOV-001`, `FR-GOV-002`, `FR-GOV-003`, `FR-GOV-004`, `FR-GOV-005`, `FR-GOV-006`, `FR-GOV-007`, `FR-GOV-008`, `FR-GOV-009`, `FR-GOV-010`, `FR-GVC-001`, `FR-GVC-002`, `FR-GVC-003`, `FR-ID-001`, `FR-ID-002`, `FR-ID-003`, `FR-ID-004`, `FR-ID-005`, `FR-ID-006`, `FR-ID-007`, `FR-ID-008`, `FR-ID-009`, `FR-ID-010`, `FR-ID-011`, `FR-ID-012`, `FR-ID-013`, `FR-ID-014`, `FR-ID-016`, `FR-ID-017`, `FR-ID-018`, `FR-ID-019`, `FR-ONB-001`, `FR-ONB-002`, `FR-ONB-003`, `FR-ONB-004`, `FR-ONB-005`, `FR-ONB-006`, `FR-OPS-001`, `FR-OPS-002`, `FR-OPS-003`, `FR-OPS-004`, `FR-OPS-005`, `FR-OPS-006`, `FR-OPS-007`, `FR-OPS-008`, `FR-PRJ-001`, `FR-PRJ-002`, `FR-PRJ-003`, `FR-PRJ-004`, `FR-PRJ-005`, `FR-PRJ-006`, `FR-PRJ-008`, `FR-PRJ-010`, `FR-PRJ-012`, `FR-SCP-001`, `FR-SCP-002`, `FR-SCP-003`, `FR-SCP-004`, `FR-SCP-005`, `FR-TA-001`, `FR-TA-002`, `FR-TA-003`, `FR-TA-004`, `FR-TA-005`, `FR-XCH-001`, `FR-XCH-002`, `FR-XCH-003`, `FR-XCH-004`

| Command | Aggregate / purpose | Key validation |
|---|---|---|
| `Person.Enrol` | Tenant-local natural-person identity | Identity evidence, duplicate policy within tenant, PII controls. |
| `Membership.Create` | Cooperative membership | Cooperative authority, person identity, membership eligibility. |
| `MemberProfile.Create` | Tenant-local member operating profile | Not a registered legal enterprise; no project creation side effect. |
| `MemberProfile.Update` | Member-submitted operating-profile details | Submitter, source/channel, occurred/recorded times and self-attested classification; no verification claim. |
| `EnterpriseProfile.Register` | Registered business/company/other organisation | Legal form, competent registrar, registration/constituting evidence, authority. |
| `PersonEnterpriseRelationship.Record` | Verified person-to-enterprise relationship | Person, enterprise, relationship type, evidence, verification/authority and effective period. |
| `AuthorityDelegation.Record` / `AuthorityDelegation.Revoke` | Owner/profile role delegation and other authorised delegation | Grantor authority, delegate, role/scope/limits, effective period, reason and revocation; no authority beyond the grantor mandate. |
| `OnboardingCase.Start` | Applicant onboarding case | Applicant category, legal form, jurisdiction, workflow purpose, institution/product context and trusted applicant profile. |
| `OnboardingPersonRequirement.Assign` | Required-person/KYC enumeration | Onboarding case, person, capacity (officer/member/signatory/director/beneficial owner), required evidence and applicability result. |
| `KycReview.RequestInformation` / `KycReview.SubmitInformation` / `KycReview.Complete` | Multi-person KYC review loop | Person-specific request, response/evidence, reviewer, outcome, outstanding items and cycle sequence; every loop remains attributable. |
| `BankAccount.Verify` | Bank/wallet account ownership verification | Account-holder evidence, relevant legal entity, comparison result, reviewer and mismatch disposition; mismatch is flagged, not silently accepted. |
| `CreditBureauConsent.Record` / `CreditBureauConsent.Revoke` | Consent for credit-bureau/financial-statement retrieval | Named recipient, institution/product, purpose, scope, subject, validity, evidence and revocation; no check without valid consent. |
| `Site.Create` / `SiteArea.Create` | Site and plot/area | Tenant, geometry/source, area/use, evidence. |
| `SiteArea.BoundaryChange` | Site area geometry revision | Tenant, existing area, effective date, reason, evidence; preserves prior geometry in `boundary_history`. |
| `Meeting.Record` | Governance meeting record | Legal-form governance profile, attendees, quorum basis, agenda, minutes and source evidence. |
| `CompanyOfficer.Record` | Company director/secretary/BO appointment | Company legal-form profile, identity evidence, role, effective period; restricted BO visibility. |
| `BoardResolution.Record` | Company board resolution | Company quorum/mandate, version, effective date, source evidence; never uses cooperative office authority. |

| `SigningMandate.Record` | Company signing mandate | Amount/subject limits, signatories, source resolution, effective period. |
| `LandUseAuthority.Record` | Authority to use site/area | Holder, grantor, scope, effective dates, evidence and validation status; captured during entity/site enrolment. |
| `LandEligibility.Assess` | Assess creator-owned/controlled contiguous core site against configured threshold | Creator context, one contiguous holding, policy version, unique union area, authority evidence; exclude disconnected parcels and activity hubs. |
| `Project.Create` | Project aggregate | Owner context derived from trusted tenant/workspace. |
| `ProjectSite.Link` / `ProjectSiteArea.Link` | Many-to-many geography | Same tenant, effective dates, land-use authority, no single-anchor constraint. |
| `Project.Activate` | Project initiation/activation transition | `LandEligibility.Assess` must pass against `projects.owner_profile_id`; qualifying core site is contiguous and creator-controlled; each operating hub has its own valid use authority. |
| `Project.Configure` | Set project purpose, crop/activity, funding arrangement, budget, financing source and responsible persons | Owner context remains unchanged unless a separately authorised ownership transition exists; every version is attributable. |
| `Project.StatusTransition` | Pause, complete, close or cancel a project | Valid lifecycle transition, authority, reason and effective time; terminal/history semantics preserved. |
| `ProjectAccessPolicy.Set` | Set project/agreement-derived access policy | Owner authority, project scope, purpose, recipient/participant and effective period; no access by affiliation alone. |
| `ProjectAssignment.Create` | Member/participant assignment | Cooperative/project authority, participant, scope reference, dates. |
| `ContributionScope.Activate` / `ContributionScope.Revoke` | Scope lifecycle | Immutable version, approver, reason, effective time; revocation. |
| `Activity.Record` | Project-owned activity | Exactly one project context or shared-allocation root. |
| `ActivityLocation.Link` / `ActivityParticipant.Link` | Many-to-many activity attribution | Location in authorised project geography; participant assignment/scope. |
| `SharedAllocation.Create` / `SharedAllocation.Adjust` | Shared source event/resource/cost/output | One source event, project allocation lines, declared basis and reconciliation; adjustment is append-only and reasoned. |
| `RequirementCatalogueEntry.Publish`, `RequirementApplicability.Evaluate`, `RequirementObligation.Open`, `RequirementObligation.Transition`, `RequirementEvidence.Attach`, `RequirementSubmission.Record`, `ComplianceFinding.Record`, `DevelopmentAction.Assign`, `DevelopmentAction.Close` | Compliance catalogue and obligation lifecycle | Source/authority/version, applicability snapshot, validation status, responsible party, evidence, reviewer and closure. |
| `PurchaseRequest.Record`, `PurchaseOrder.Approve`, `GoodsReceipt.Record`, `GoodsReceipt.Inspect`, `SupplierInvoice.Record`, `InventoryMovement.Record`, `InputIssue.Record` | Procurement and inventory | Separate order/receipt/invoice; immutable stock movements; project/member attribution and reconciliation. |
| `Asset.Register`, `AssetLifecycle.Record`, `SiteAssessment.Record`, `EquipmentQuote.Record`, `EquipmentInstallation.Record`, `Maintenance.Record`, `ProductionPlan.Version`, `HarvestLot.Record`, `QualitySample.Record`, `DeliveryBatch.Record` | Asset/equipment/production lifecycle | Owner/custodian, project, site/area, event time, evidence and lot genealogy. |
| `CashbookEntry.Record`, `CashbookEntry.Reverse`, `CashbookReconciliation.Resolve`, `BudgetVersion.Create`, `BusinessPlanVersion.Create`, `Scenario.Run`, `PlanVariance.Record`, `FinancingProposal.Record`, `FacilityMonitoringEvent.Record`, `SalesOrder.Record`, `DeliveryAcceptance.Record`, `Invoice.Record`, `PaymentEvidence.Record`, `GuaranteeSupport.Record` | Finance and commercial records | Append-only financial source records; no funds movement, credit scoring or guarantee issuance. |
| `PartnerRole.Assign`, `SupplierProfile.Record`, `FinancierProfile.Record`, `SupplierAssessment.Record`, `EquipmentSchedule.Record` | Partner roles and supplier lifecycle | Supplier/buyer/financier role separation, source evidence and effective period. |
| `LenderEvidenceRequest.Record`, `LenderDossier.Assemble`, `LenderQuestion.Record`, `LenderResponse.Record`, `LenderDecisionStatus.Record` | Lender evidence/review workflow | Lender-provided request/question/decision status; Symphony does not make the lending decision. |
| `SponsorCohort.Record`, `FundedIntervention.Record`, `IndicatorDefinition.Publish`, `IndicatorObservation.Record`, `IndicatorReport.Generate` | Sponsor cohort and indicator reporting | Versioned definitions, cohort/intervention, source coverage, period and evidence. |
| `Affiliation.Propose`, `Affiliation.Approve`, `Affiliation.End` | Enterprise/institutional affiliation | Agreement, authority, scope, period and obligations; no implicit access or guarantee. |
| `Policy.Activate` | Activate an approved policy version | Explicit authority, approver, scope, effective time and precedence; AI output alone cannot activate. |
| `Evidence.Acquire` / `Evidence.Derive` | Evidence and provenance | Source, collector, purpose, exact version, method, tool/version. |
| `Evidence.RecordCustody` | Record evidence custody transfer or custody action | Exact evidence version, releasing/receiving custodian, time, purpose, condition, authority and supporting record. |
| `Evidence.CheckIntegrity` | Verify evidence content integrity | Exact evidence version, expected/observed digest or integrity method, tool/version, result and operator/service identity. |
| `Evidence.Hold` / `Evidence.ReleaseHold` / `Evidence.Dispose` | Legal hold and retention disposition | Hold authority, scope, reason and release; approved retention policy/version, approval, disposition method and evidence; disposal is blocked while an applicable hold is active. |
| `Evidence.Attest` / `Evidence.Verify` | Assurance events | Signer/verifier authority, scope, independence and evidence version. |
| `Evidence.Correct` / `Evidence.Dispute` / `Evidence.Export` | Evidence lifecycle | Append-only correction, challenge, retention and export rules. |
| `Disclosure.Authorise` | Source-side disclosure grant | Recipient, purpose, authority/lawful basis, report profile, scope, validity. |
| `Disclosure.Revoke` | Revoke future source-side disclosure retrieval/issuance | Authorised revoker, reason, effective time and affected projection/cache paths; delivered recipient copies remain recipient-owned. |
| `Projection.Run` | Source-generated projection | Source-tenant service identity, allow-listed report, no arbitrary recipient query. |
| `Package.Issue` / `Package.Import` | Snapshot exchange | Integrity, recipient binding, provenance, recipient-owned copy. |
| `TARemediationCase.Create` | TA/remediation or verification case | Requesting party, beneficiary, task, scope, purpose, assigned-provider requirement, expiry and authorisation basis. |
| `ProviderAssignment.Create` / `ProviderAssignment.Revoke` | Assign or revoke a TA/VVB provider for a task | Case/task reference, requesting party, beneficiary, provider tenant, authorised scope, purpose, expiry and revocation reason; no direct source-tenant access. |
| `ProviderSubmission.Create` / `Submission.Review` | Remediation/verification return | Task scope, recipient identity, source receipt, cooperative review. |
| `Audio.Upload` / `Audio.Process` | Governance audio capture and server-side processing | Original preserved; processing starts after successful upload; service/model/version and job provenance retained. |
| `Transcript.Review` | Human review/correction/approval of transcript or translation version | Exact derived version, reviewer authority, corrections, outcome and linked original audio; unreviewed machine output is not final. |
| `Decision.Approve` | Approve a candidate governance decision/resolution | Legal-form-specific authority, quorum/mandate, exact decision version, scope and effective date. |

## 6.3 Events
**Implements:** `DOM-001`, `DOM-002`, `DOM-003`, `DOM-004`, `DOM-005`, `DOM-006`, `DOM-007`, `DOM-008`, `DOM-009`, `FR-ACT-001`, `FR-ACT-002`, `FR-ACT-003`, `FR-CMP-001`, `FR-CMP-002`, `FR-CMP-003`, `FR-CMP-005`, `FR-CMP-006`, `FR-CMP-007`, `FR-EVD-001`, `FR-EVD-002`, `FR-EVD-003`, `FR-EVD-004`, `FR-EVD-005`, `FR-EVD-006`, `FR-EVD-007`, `FR-EVD-008`, `FR-EXT-001`, `FR-EXT-002`, `FR-EXT-003`, `FR-EXT-004`, `FR-EXT-005`, `FR-EXT-006`, `FR-EXT-007`, `FR-EXT-008`, `FR-EXT-009`, `FR-EXT-010`, `FR-FIN-001`, `FR-FIN-002`, `FR-FIN-003`, `FR-FIN-004`, `FR-FIN-005`, `FR-FIN-006`, `FR-FIN-007`, `FR-FIN-008`, `FR-GEO-001`, `FR-GEO-002`, `FR-GEO-003`, `FR-GOV-001`, `FR-GOV-002`, `FR-GOV-003`, `FR-GOV-004`, `FR-GOV-005`, `FR-GOV-006`, `FR-GOV-007`, `FR-GOV-008`, `FR-GOV-009`, `FR-GOV-010`, `FR-GVC-001`, `FR-GVC-002`, `FR-GVC-003`, `FR-ID-001`, `FR-ID-002`, `FR-ID-003`, `FR-ID-004`, `FR-ID-005`, `FR-ID-006`, `FR-ID-007`, `FR-ID-008`, `FR-ID-009`, `FR-ID-010`, `FR-ID-011`, `FR-ID-012`, `FR-ID-013`, `FR-ID-014`, `FR-ID-016`, `FR-ID-017`, `FR-ID-018`, `FR-ID-019`, `FR-ONB-001`, `FR-ONB-002`, `FR-ONB-003`, `FR-ONB-004`, `FR-ONB-005`, `FR-ONB-006`, `FR-OPS-001`, `FR-OPS-002`, `FR-OPS-003`, `FR-OPS-004`, `FR-OPS-005`, `FR-OPS-006`, `FR-OPS-007`, `FR-OPS-008`, `FR-PRJ-001`, `FR-PRJ-002`, `FR-PRJ-003`, `FR-PRJ-004`, `FR-PRJ-005`, `FR-PRJ-006`, `FR-PRJ-008`, `FR-PRJ-012`, `FR-SCP-001`, `FR-SCP-002`, `FR-SCP-003`, `FR-SCP-004`, `FR-SCP-005`, `FR-TA-001`, `FR-TA-002`, `FR-TA-003`, `FR-TA-004`, `FR-TA-005`, `FR-XCH-001`, `FR-XCH-002`, `FR-XCH-003`, `FR-XCH-004`

Events are immutable facts, not mutable status snapshots. At minimum: `PersonEnrolled`, `MembershipCreated`, `MemberProfileCreated`, `MemberProfileUpdated`, `EnterpriseProfileRegistered`, `PersonEnterpriseRelationshipRecorded`, `AuthorityDelegationRecorded/Revoked`, `OnboardingCaseStarted`, `OnboardingPersonRequirementAssigned`, `KycInformationRequested`, `KycInformationSubmitted`, `KycReviewCompleted`, `BankAccountVerified`, `CreditBureauConsentRecorded/Revoked`, `TARemediationCaseCreated`, `ProviderAssignmentCreated/Revoked`, `SiteCreated`, `SiteAreaCreated`, `LandUseAuthorityRecorded`, `LandEligibilityAssessed`, `SiteAreaBoundaryChanged`, `MeetingRecorded`, `CompanyOfficerRecorded`, `BoardResolutionRecorded`, `SigningMandateRecorded`, `ProjectCreated`, `ProjectSiteLinked/Ended`, `ProjectSiteAreaLinked/Ended`, `ProjectActivated`, `ProjectAssignmentCreated/Ended`, `ContributionScopeVersionActivated/Revoked`, `ActivityRecorded`, `ActivityLocationLinked`, `ActivityParticipantLinked`, `SharedAllocationCreated/Adjusted`, `EvidenceAcquired`, `EvidenceDerived`, `EvidenceCustodyRecorded`, `EvidenceIntegrityChecked`, `EvidenceHoldPlaced`, `EvidenceHoldReleased`, `EvidenceDisposed`, `EvidenceAttested`, `EvidenceVerified`, `EvidenceDisputed`, `EvidenceCorrected`, `EvidenceExported`, `DisclosureAuthorised/Revoked`, `ProjectionGenerated/Delivered`, `PackageIssued/Imported/Rejected`, `ProviderSubmissionReceived/Reviewed`, `AudioUploaded/Processed`, `TranscriptReviewed`, `DecisionApproved`, `PolicyActivated`, `ProjectConfigured`, `ProjectStatusChanged`, `ProjectAccessPolicySet`, `RequirementObligationTransitioned`, `PartnerRoleAssigned`, `SupplierProfileRecorded`, `FinancierProfileRecorded`, `SupplierAssessmentRecorded`, `EquipmentScheduleRecorded`, `LenderEvidenceRequestRecorded`, `LenderDossierAssembled`, `LenderQuestionRecorded`, `LenderResponseRecorded`, `LenderDecisionStatusRecorded`, `SponsorCohortRecorded`, `FundedInterventionRecorded`, `IndicatorDefinitionPublished`, `IndicatorObservationRecorded`, `IndicatorReportGenerated`, `AffiliationProposed`, `AffiliationApproved`, `AffiliationEnded`, `RequirementCatalogueEntryPublished`, `RequirementApplicabilityEvaluated`, `RequirementObligationOpened`, `RequirementEvidenceAttached`, `RequirementSubmissionRecorded`, `ComplianceFindingRecorded`, `DevelopmentActionAssigned`, `DevelopmentActionClosed`, `PurchaseRequestRecorded`, `PurchaseOrderApproved`, `GoodsReceiptRecorded`, `GoodsReceiptInspected`, `SupplierInvoiceRecorded`, `InventoryMovementRecorded`, `InputIssued`, `AssetRegistered`, `AssetLifecycleEventRecorded`, `SiteAssessmentRecorded`, `EquipmentQuoteRecorded`, `EquipmentInstalled`, `MaintenanceRecorded`, `ProductionPlanVersioned`, `HarvestLotRecorded`, `QualitySampleRecorded`, `DeliveryBatchRecorded`, `CashbookEntryRecorded`, `CashbookEntryReversed`, `CashbookReconciliationResolved`, `BudgetVersionCreated`, `BusinessPlanVersionCreated`, `ScenarioRunCompleted`, `PlanVarianceRecorded`, `FinancingProposalRecorded`, `FacilityMonitoringEventRecorded`, `SalesOrderRecorded`, `DeliveryAcceptanceRecorded`, `InvoiceRecorded`, `PaymentEvidenceRecorded`, and `GuaranteeSupportRecorded`.

## 6.4 Transaction rules
**Implements:** `DOM-001`, `DOM-002`, `DOM-003`, `DOM-004`, `DOM-005`, `DOM-006`, `DOM-007`, `DOM-008`, `DOM-009`, `FR-EVD-001`, `FR-EVD-002`, `FR-EVD-003`, `FR-EVD-004`, `FR-EVD-005`, `FR-EVD-006`, `FR-EVD-007`, `FR-EVD-008`, `FR-GOV-007`, `FR-ID-001`, `FR-ID-002`, `FR-ID-003`, `FR-ID-004`, `FR-ID-005`, `FR-ID-006`, `FR-ID-007`, `FR-ID-008`, `FR-ID-009`, `FR-ID-010`, `FR-ID-011`, `FR-ID-012`, `FR-ID-013`, `FR-ID-014`, `FR-ID-016`, `FR-ID-017`, `FR-ID-018`, `FR-ID-019`, `FR-ONB-001`, `FR-ONB-002`, `FR-ONB-003`, `FR-ONB-004`, `FR-ONB-005`, `FR-ONB-006`, `FR-OPS-009`, `FR-PRJ-008`, `FR-PRJ-012`, `FR-TA-001`, `FR-TA-002`, `FR-TA-003`, `FR-TA-004`, `FR-TA-005`

- Each command is tenant-bound and idempotent.
- Project/site/area and activity/location/member bridge changes are committed atomically with their audit events.
- A project cannot activate without a passing creator-profile contiguous-core-site eligibility assessment and valid land-use authority for each required operating location; activity hubs do not contribute to the 5 ha threshold.
- A normal activity must have exactly one project context; a shared activity must have exactly one shared-allocation root. Enforce XOR at the database/domain boundary.
- Allocation lines must reconcile to the source total according to the selected allocation basis and tolerance; unallocated residuals remain visible.
- Scope/assignment is checked server-side for every action; offline commands are re-authorised at sync.
- Evidence custody and material provenance events are append-only; correction uses a new version/event.
- Source projection generation and disclosure audit are committed as one logical operation; no recipient principal is created in the source tenant.
- Package import verifies signature/digest/schema before storing a recipient-owned copy.

# 7. Persistence and database design

## 7.1 Reuse of Phase 1 persistence foundations
**Implements:** `DOM-001`, `DOM-004`

Reuse tenant context, row-level security patterns, command/audit/outbox foundations, immutable evidence primitives and test harnesses only where their contracts satisfy PRS v2.0. Migration 0048's same-tenant PFI read-scope schema is not the V5 exchange model. The new source-generated projection architecture must use the exchange/reporting boundary in §3 and §8.

## 7.2 V5 project/geography persistence — clean model
**Implements:** `DOM-001`, `DOM-002`, `DOM-003`, `DOM-004`, `FR-ACT-001`, `FR-ACT-002`, `FR-ACT-003`, `FR-GEO-001`, `FR-GEO-002`, `FR-GEO-003`

The V5 domain schema is created directly around the many-to-many model. No single-anchor `project.site_id` or `project.plot_id` field is the canonical project geography. Use `project_sites` and `project_site_areas` association tables with tenant_id, effective dates, authority references and status.

The target persistence groups are:

| Group | Tables / structures | Essential constraints |
|---|---|---|
| Identity/legal form | `person_identities`, `enterprise_profiles`, `person_enterprise_relationships`, `memberships` | Tenant-local identity uniqueness; protected identifiers; registrar/legal-form semantics; no cross-tenant person FK. |
| Geography | `sites`, `site_areas`, `land_use_authorities` | Tenant-scoped; site area belongs to site; authority scope/period explicit; geometry history. |
| Project geography | `projects`, `project_sites`, `project_site_areas` | Project↔site M:N; project↔area M:N; all references same tenant; effective intervals valid. |
| Participation | `project_assignments`, `contribution_scope_versions`, `activity_participants`, `member_contributions` | Versioned scope; participant links scoped to tenant/project/activity; revocation state. |
| Activity | `activities`, `activity_locations`, `shared_allocations`, `shared_allocation_lines` | Activity context XOR (project_id, shared_allocation_id); location and participant M:N; allocation lines reconcile. |
| Evidence | `evidence_items`, `evidence_versions`, `evidence_acquisition_events`, `evidence_derivations`, `evidence_custody_events`, `evidence_attestations`, `evidence_verifications`, `evidence_challenges` | Immutable versions/events; append-only custody/provenance; verifier authority and assurance state. |
| Exchange | `disclosure_authorisations`, `projection_profiles`, `projection_runs`, `issued_packages`, `imported_packages`, `provider_submissions` | Source-side and recipient-side ownership separated; no foreign source-row FK; integrity and recipient binding. |

## 7.3 Tenant and referential-integrity constraints
**Implements:** `DOM-001`, `DOM-004`, `DOM-005`, `DOM-006`, `DOM-007`, `DOM-009`, `FR-ID-001`, `FR-ID-002`, `FR-ID-003`, `FR-ID-004`, `FR-ID-005`, `FR-ID-006`, `FR-ID-007`, `FR-ID-008`, `FR-ID-009`, `FR-ID-010`, `FR-ID-011`, `FR-ID-012`, `FR-ID-013`, `FR-ID-014`, `FR-ID-015`, `FR-ID-016`, `FR-ID-017`, `FR-ID-018`, `FR-ID-019`, `FR-ONB-003`, `FR-ONB-004`, `FR-ONB-005`, `FR-PRJ-009`, `FR-PRJ-012`, `FR-TA-001`, `FR-TA-002`, `FR-TA-003`, `FR-TA-004`, `FR-TEN-001`, `SEC-ACC-001`, `SEC-ACC-002`, `SEC-ACC-003`, `SEC-ACC-004`, `SEC-ACC-005`, `SEC-ACC-006`, `SEC-ACC-007`, `SEC-ACC-008`

Every tenant-owned table includes `tenant_id`. For tenant-local references, use composite unique keys `(tenant_id, id)` and composite foreign keys `(tenant_id, referenced_id)`. The database must reject cross-tenant references even if application code is defective. The same physical place in two tenants is represented by two tenant-owned Site rows; no shared mutable Site row or cross-tenant Site foreign key is allowed.

Project-site and project-area bridges permit multiple rows per project and per site/area. Uniqueness applies to the active association identity/period, not to one anchor per project. Historical ended associations remain queryable. Do not hard-delete an association where historical activities/evidence depend on it; end-date/supersede it under the approved history policy.

For an ordinary activity, exactly one `project_id` is set and `shared_allocation_id` is null. For a shared activity, `project_id` is null and `shared_allocation_id` is set. A check constraint enforces the XOR. `shared_allocation_lines` reference multiple project IDs in the same tenant and store quantity/amount, unit, basis, period and evidence. Reconciliation validates totals and preserves residuals/rounding.

Spatial overlap is a domain finding, not a universal database exclusion constraint. The system flags overlapping geometry for review and evaluates each project's land-use authority separately. Cross-tenant overlap is not performed by querying another tenant's Site rows.

## 7.4 Minimum land threshold configuration
**Implements:** `DOM-001`, `DOM-004`, `DOM-010`, `FR-GEO-001`, `FR-GEO-002`, `FR-GEO-003`, `FR-PRJ-003`, `FR-PRJ-004`

Store threshold value, unit, effective dates, policy authority and measurement method in `land_threshold_policies`; default value is 5 hectares. The eligibility subject is the project-creating entity/profile and the calculation unit is one contiguous qualifying core site/landholding owned or legally controlled by that creator. `land_eligibility_assessments` records creator, qualifying site, policy version, measured union area, contiguity result, authority evidence set, geometry/method version, reviewer and outcome. `land_eligibility_assessment_components` links each counted parcel/area and supporting `land_use_authorities`; disconnected parcels and activity-hub associations are excluded. Overlapping geometry contributes only its union area. A leased component counts only if legal control is recorded and it is contiguous with the qualifying holding. The same site may support multiple project assessments, each with its own project-use authority. Do not apply this threshold to legal-person registration or sum project production/activity areas.

## 7.5 Migration and data-preservation posture
**Implements:** `DOM-001`, `DOM-004`

No V5 project/site/activity tables or records exist in the supplied Phase 1 migration baseline. Therefore no one-to-one anchor backfill, one-to-many compatibility, dual-write, project-site history migration or legacy data-preservation path is required. Build the new V5 schema directly. Retain compatible Phase 1 schema/migration history as the foundation; do not preserve a non-existent V5 process or invent historical project data. Any future repository snapshot must be inspected before claiming that this baseline remains current.

# 8. Authorisation, privacy and data governance

## 8.1 Policy evaluation
**Implements:** `FR-TEN-001`, `SEC-ACC-001`, `SEC-ACC-002`, `SEC-ACC-003`, `SEC-ACC-004`, `SEC-ACC-005`, `SEC-ACC-006`, `SEC-ACC-007`, `SEC-ACC-008`

Every command/query evaluates authenticated actor, tenant, legal/enterprise capacity, resource owner, project, assignment, contribution-scope version, purpose, data class, agreement/lawful basis, time and action. Deny by default. The tenant_id is derived from authenticated server context; a client-supplied tenant_id is never an authority source.

## 8.2 Project and contribution-scope dimensions
**Implements:** `FR-PRJ-009`, `FR-PRJ-010`, `FR-SCP-001`, `FR-SCP-002`, `FR-SCP-003`, `FR-SCP-004`, `FR-SCP-005`, `FR-TEN-001`, `SEC-ACC-001`, `SEC-ACC-002`, `SEC-ACC-003`, `SEC-ACC-004`, `SEC-ACC-005`, `SEC-ACC-006`, `SEC-ACC-007`, `SEC-ACC-008`

Project access is determined by owner context, role, assignment, scope version, site/area association, purpose and action. A member assignment does not grant all project rights. Scope dimensions include project, activity class, record type, operation, location/area, effective period, agreement basis and restrictions. Scope is immutable once activated; changes create a new version. Every write records the exact assignment/scope versions.

## 8.3 Source-generated projection authorization
**Implements:** `DOM-007`, `DOM-009`, `FR-EXT-005`, `FR-ID-019`, `FR-PRJ-011`, `FR-TA-002`, `FR-TEN-001`, `FR-XCH-001`, `FR-XCH-002`, `FR-XCH-003`, `FR-XCH-004`, `SEC-ACC-001`, `SEC-ACC-002`, `SEC-ACC-003`, `SEC-ACC-004`, `SEC-ACC-005`, `SEC-ACC-006`, `SEC-ACC-007`, `SEC-ACC-008`

A projection is generated by the source tenant's own service identity under a disclosure authorisation. The source service may read source tenant tables/views only within the source tenant and only through predefined allow-listed report definitions. The recipient tenant receives the projection output, not the source service identity or underlying query capability. The recipient cannot specify arbitrary SQL, table names, joins, tenant IDs or raw source row identifiers.

A disclosure authorisation binds source tenant, recipient tenant, named user/role where applicable, purpose, agreement/lawful basis, report profile/version, fields/aggregations, time range, validity and revocation. Every run records actor/requester, source service identity, report version, query parameters, generated time, freshness, coverage, output digest, result and disclosure audit reference.

This is the correct C4 boundary: C4 prohibits direct/uncontrolled access to another tenant's data, not the source tenant's own authorised generation of a derived disclosure. A live projection is permitted when the source executes the allow-listed report and returns only the output. A snapshot package is another output mode. Neither mode gives the recipient source access.

## 8.4 Revocation and cache semantics
**Implements:** `DOM-007`, `FR-EXT-005`, `FR-TA-002`, `FR-TEN-001`, `FR-XCH-001`, `FR-XCH-002`, `FR-XCH-003`, `FR-XCH-004`, `SEC-ACC-001`, `SEC-ACC-002`, `SEC-ACC-003`, `SEC-ACC-004`, `SEC-ACC-005`, `SEC-ACC-006`, `SEC-ACC-007`, `SEC-ACC-008`

Revocation/expiry denies future projection retrieval and future package issuance. Source-controlled projection caches are keyed by disclosure/profile/version and must be invalidated or denied on revocation. Requests already in flight must re-check authorisation before delivery. A package already issued/imported is a recipient-owned copy and cannot be unilaterally erased by the source tenant. The source may send a revocation/expiry notice; recipient retention/disposition is governed by recipient policy and applicable law. Never represent revocation as recall of a delivered copy.

## 8.5 Remediation/verification return channel
**Implements:** `DOM-007`, `FR-EXT-005`, `FR-PRJ-012`, `FR-TA-001`, `FR-TA-002`, `FR-TA-003`, `FR-TA-004`, `FR-TA-005`, `FR-TEN-001`, `FR-XCH-001`, `FR-XCH-002`, `FR-XCH-003`, `FR-XCH-004`, `SEC-ACC-001`, `SEC-ACC-002`, `SEC-ACC-003`, `SEC-ACC-004`, `SEC-ACC-005`, `SEC-ACC-006`, `SEC-ACC-007`, `SEC-ACC-008`

External providers work in their own tenant workspace and receive only the projection/package and task materials for their assignment. They may submit through that workspace or through a task-scoped remediation/verification form rendered in the cooperative workflow; the form exposes only assigned fields and submits via the exchange gateway without creating a cooperative session. The source tenant records the submission as an inbound item and routes it to the cooperative/enterprise workspace. The source enterprise decides whether to accept, dispute, request correction or apply remediation. Provider submissions do not mutate source operational records.

## 8.6 PII and evidence disclosure
**Implements:** `FR-EVD-001`, `FR-EVD-002`, `FR-EVD-003`, `FR-EVD-004`, `FR-EVD-005`, `FR-EVD-006`, `FR-EVD-007`, `FR-EVD-008`, `FR-TEN-001`, `SEC-ACC-001`, `SEC-ACC-002`, `SEC-ACC-003`, `SEC-ACC-004`, `SEC-ACC-005`, `SEC-ACC-006`, `SEC-ACC-007`, `SEC-ACC-008`

NRC/passport, household, beneficial-owner, financial and other sensitive fields are data-classified and purpose-limited. Redaction/masking is applied server-side. Access, exports, projections, package issues/imports, consent changes, revocations, verifications, retention actions and privileged commands are audited. No UI-only hiding or recipient-side filtering is treated as an authorisation control.

# 9. Operational sub-systems and ledgers

## 9.1 Project operations and attribution
**Implements:** `DOM-001`, `DOM-008`, `DOM-010`, `FR-ACT-001`, `FR-ACT-002`, `FR-ACT-003`, `FR-OPS-007`, `FR-OPS-009`, `FR-PRJ-006`

Every operational record resolves to a project context or shared-allocation root. Production, procurement, inventory, assets, crop cycles, labour, irrigation, harvest, grading, drying, storage and delivery events carry tenant, project/shared-allocation, activity, location/area, participant/member, occurred_at, recorded_at, source and evidence references as applicable.

A project spanning multiple member farms records each farm as a separate Site and each operating area through ProjectSite/ProjectSiteArea. Activities link to the actual site/area and participating members. One member may contribute to several projects and activities. The project-level view is a derived roll-up from attributable source events and allocation lines.

## 9.2 Shared allocation
**Implements:** `DOM-001`, `DOM-004`, `DOM-008`, `FR-ACT-001`, `FR-ACT-002`, `FR-ACT-003`, `FR-PRJ-006`, `FR-PRJ-007`

The allocation service handles shared physical events/resources, equipment, stock, labour, costs, outputs and liabilities. It records the source event once, then creates allocation lines by project, location, participant and period. Each line contains basis (quantity, time, usage, percentage, direct attribution or approved custom basis), amount/quantity, unit, evidence and approval. Allocation totals reconcile to the source; residuals and rounding are explicit. Ownership and custody remain distinct from usage allocation.

## 9.3 Financial recording boundaries
**Implements:** `DOM-001`, `DOM-008`, `FR-FIN-001`, `FR-FIN-009`

Cashbook, receivables/payables, budgets, actuals, business plans and financing assumptions are project/enterprise scoped. Corrections are reversals/adjustments, not silent overwrites. Financing assumptions are tagged as user-entered, partner-provided, verified or illustrative. No credit score, creditworthiness assessment or lending prediction is generated.

## 9.4 Buyer, supplier and financier roles
**Implements:** `DOM-001`, `DOM-008`, `FR-EXT-001`, `FR-EXT-002`, `FR-EXT-003`, `FR-FIN-002`

Buyer/off-taker, equipment supplier and financier are separate roles and may be separate legal entities. Orders/contracts, supplier quotes, equipment commissioning, buyer acceptance/rejection, invoices and payment evidence are separate lifecycle events. Mucha/Chance for Change are configured as potential off-takers only to the extent supported by current written terms; Kawaida is an equipment supplier and may separately participate in equipment financing. No unsigned template or indicative term is treated as binding.

## 9.5 Enterprise and institutional reporting
**Implements:** `DOM-001`, `DOM-008`, `DOM-009`, `FR-EXT-001`, `FR-EXT-002`, `FR-EXT-003`, `FR-EXT-004`, `FR-EXT-006`, `FR-EXT-007`, `FR-EXT-008`, `FR-EXT-009`, `FR-EXT-010`, `FR-ID-019`

Reports are versioned derivations with explicit source coverage, assumptions, time range, freshness, calculation version and limitations. Institutional reports are generated through the source-side projection service in §3/§8. Portfolio aggregation uses imported indicator packages, not direct source-tenant reads.

## 9.5.1 Lender, sponsor, partner-role and affiliation workflows
**Implements:** `DOM-001`, `DOM-008`, `DOM-009`, `FR-EXT-001`, `FR-EXT-002`, `FR-EXT-003`, `FR-EXT-004`, `FR-EXT-006`, `FR-EXT-007`, `FR-EXT-008`, `FR-EXT-009`, `FR-EXT-010`, `FR-ID-019`

Buyer, supplier, financier, lender, sponsor, TA provider, verifier and affiliate are explicit partner roles, not interchangeable organisation labels. `partner_role_assignments` records the role, tenant, effective period, source evidence and authority. Kawaida may be a supplier and may separately be a financing participant; those roles are recorded independently. Mucha Greenfields and Chance for Change are buyer/off-taker roles, not suppliers or financiers. Partner role assignment does not establish an executed contract or funding commitment.

Buyer-side `supply_forecasts`, product specifications, sales orders, delivery acceptances/rejections, invoices and payment evidence are distinct records. Supplier-side assessments, quotations, equipment schedules, installation/commissioning and service records are separate. Buyer/supplier data are operational records owned by the enterprise tenant and do not confer institutional access.

Lender workflows use `lender_evidence_requests`, `lender_dossiers`, `lender_review_events`, `lender_questions`, `lender_responses` and `lender_decision_status_records`. They capture what was requested, what evidence was assembled, review questions and responses, and a lender-supplied decision status. Symphony does not score creditworthiness, recommend approval, make a lending decision or convert a dossier status into an approval. A lender remains the independent decision-maker.

Sponsor workflows use `sponsor_cohorts`, `funded_interventions`, versioned `indicator_definitions`, `indicator_observations` and `indicator_reports`. Each indicator retains definition/version, cohort, intervention, period, source coverage, calculation version and evidence links. Cross-cooperative aggregation continues to operate on imported recipient-owned indicator packages, not direct source-tenant reads.

`enterprise_affiliations` and `affiliation_agreements` record the parties, purpose, scope, agreement/version, effective dates, obligations and lifecycle. Affiliation alone creates no project assignment, administration, guarantee, borrowing authority or data-disclosure grant. Disclosure authorisation and project access remain separate decisions.

Guarantee-support workflows remain distinct from affiliation and ordinary financing proposals. `guarantee_instruments`, `guarantee_obligations` and `guarantee_events` reference the source instrument/version, parties, approving authority, scope, exposure/limits, effective period and lifecycle evidence. Simulated/pending instruments are visibly non-executed. Symphony records evidence and status; it does not issue a guarantee, determine legal liability or move funds.

## 9.6 Compliance catalogue and obligation lifecycle
**Implements:** `DOM-001`, `DOM-008`, `FR-CMP-001`, `FR-CMP-002`, `FR-CMP-003`, `FR-CMP-004`, `FR-CMP-005`, `FR-CMP-006`, `FR-CMP-007`, `FR-ONB-001`, `FR-ONB-002`, `FR-ONB-003`, `FR-ONB-004`, `FR-ONB-005`, `FR-ONB-006`

The compliance/development capability is a source-linked requirement-management subsystem, not an automated legal opinion or blanket compliance certification. `requirement_catalogue_entries` and immutable `requirement_catalogue_versions` retain the requirement text/identifier, source instrument or partner document, issuing authority, category (statutory, lender, buyer, sponsor/programme or enterprise-development), jurisdiction, applicability expression/version, legal-validation status, effective period and supersession. Catalogue publication is controlled by an authorised catalogue steward; an unvalidated source is visibly `unvalidated` and cannot be presented as an authoritative statutory obligation.

`requirement_applicability_assessments` evaluates a versioned catalogue entry against an explicit subject/context snapshot (legal form, activity, employee status, turnover/threshold where configured, geography, project and institution/product). Results distinguish `applicable`, `not_applicable`, `not_assessed` and `pending_validation`; the assessment records the input facts, ruleset version, evaluator and time. `requirement_obligations` are opened only for applicable entries and record responsible party, due/filing period, state, evidence requirement and next action. `requirement_submissions` preserve each submission, external acknowledgement/reference and response state.

`compliance_findings` record the source, reviewer, scope, evidence, outcome and limitations. `development_actions` link a finding to assigned owner, due date, support plan, follow-up and closure evidence. A complete checklist or an internally accepted submission must never be translated into a legal-compliance assertion without the competent authority/reviewer basis required by the relevant rule. Corrections and status changes are versioned/audited; prior submissions and findings are not silently overwritten.

Commands: `RequirementCatalogueEntry.Publish`, `RequirementApplicability.Evaluate`, `RequirementObligation.Open`, `RequirementObligation.Transition`, `RequirementEvidence.Attach`, `RequirementSubmission.Record`, `ComplianceFinding.Record`, `DevelopmentAction.Assign`, `DevelopmentAction.Close`. Events: `RequirementCatalogueEntryPublished`, `RequirementApplicabilityEvaluated`, `RequirementObligationOpened`, `RequirementEvidenceAttached`, `RequirementSubmissionRecorded`, `ComplianceFindingRecorded`, `DevelopmentActionAssigned`, `DevelopmentActionClosed`. APIs: `/requirement-catalogue/*`, `/compliance/applicability/*`, `/compliance/obligations/*`, `/compliance/findings/*`, `/development-actions/*`.

## 9.7 Procurement, inventory, assets and production records
**Implements:** `DOM-001`, `DOM-004`, `DOM-008`, `FR-EXT-004`, `FR-OPS-001`, `FR-OPS-002`, `FR-OPS-003`, `FR-OPS-004`, `FR-OPS-005`, `FR-OPS-006`, `FR-OPS-007`, `FR-OPS-008`, `FR-PRJ-007`

Procurement is modelled as distinct request, order, receipt/inspection and supplier-invoice facts. `procurement_requests` and `purchase_orders` carry requester/approver, supplier, project context, lines, quantity, unit, price/currency/tax, approval and supporting evidence. `goods_receipts` and receipt lines record actual quantity, inspection, discrepancy, lot and receiving location. `supplier_invoices` are linked to orders/receipts but are not treated as proof of payment.

Inventory is an append-only movement ledger. `inventory_movements` represent receipt, issue, transfer, adjustment, return, loss and count correction with source document, item/lot, location, quantity/unit, project/shared-allocation context, actor and occurred/recorded times. Balances are derived from movements; material corrections are compensating movements, not in-place balance edits. `input_issues` separately record beneficiary/member, project, activity/crop cycle, recipient acknowledgement and quantity. A purchase order does not prove receipt, and an issue does not prove application.

`assets` distinguish legal owner, custodian, project allocation, location, serial/model, acquisition source, condition and status. `asset_lifecycle_events` record transfer, installation, commissioning, warranty, service, maintenance and retirement. `site_assessments`, `equipment_quotes` and `equipment_installations` capture water/borehole/site assessments, technical designs, quotations, delivery, installation and commissioning; supplier and financier roles remain separate.

`production_cycles` and `production_plans` link to projects and activity areas. `harvest_lots`, `lot_transformations`, `quality_samples` and `delivery_batches` preserve source-area genealogy, grading/drying, storage, quality and buyer delivery. Operational events preserve `occurred_at` separately from server `recorded_at`, actor/device, location/participant links and evidence. They integrate with the activity/location/member and shared-allocation models in §§4.2 and 9.1–9.2.

Commands include `PurchaseRequest.Record`, `PurchaseOrder.Approve`, `GoodsReceipt.Record`, `GoodsReceipt.Inspect`, `SupplierInvoice.Record`, `InventoryMovement.Record`, `InputIssue.Record`, `Asset.Register`, `AssetLifecycle.Record`, `SiteAssessment.Record`, `EquipmentQuote.Record`, `EquipmentInstallation.Record`, `Maintenance.Record`, `ProductionPlan.Version`, `HarvestLot.Record`, `QualitySample.Record` and `DeliveryBatch.Record`. Events include `PurchaseRequestRecorded`, `PurchaseOrderApproved`, `GoodsReceiptRecorded`, `GoodsReceiptInspected`, `SupplierInvoiceRecorded`, `InventoryMovementRecorded`, `InputIssued`, `AssetRegistered`, `AssetLifecycleEventRecorded`, `SiteAssessmentRecorded`, `EquipmentQuoteRecorded`, `EquipmentInstalled`, `MaintenanceRecorded`, `ProductionPlanVersioned`, `HarvestLotRecorded`, `QualitySampleRecorded` and `DeliveryBatchRecorded`. APIs: `/procurement/requests/*`, `/purchase-orders/*`, `/goods-receipts/*`, `/supplier-invoices/*`, `/inventory/*`, `/input-issues/*`, `/assets/*`, `/site-assessments/*`, `/equipment-quotes/*`, `/equipment-installations/*`, `/maintenance/*`, `/production-cycles/*`, `/production-plans/*`, `/harvest-lots/*`, `/quality-samples/*` and `/delivery-batches/*`.

## 9.8 Finance, cashbook and business-planning records
**Implements:** `DOM-001`, `DOM-004`, `DOM-008`, `FR-EXT-001`, `FR-EXT-007`, `FR-EXT-010`, `FR-FIN-001`, `FR-FIN-002`, `FR-FIN-003`, `FR-FIN-004`, `FR-FIN-005`, `FR-FIN-006`, `FR-FIN-007`, `FR-FIN-008`, `FR-FIN-009`, `FR-PRJ-007`

`cashbook_entries` are immutable source records for income, expenditure, transfers, fees and adjustments, with account/project, date, amount, currency, counterparty, category, source evidence and actor. Corrections use reversal/adjustment entries; the system does not silently rewrite a posted entry. `cashbook_reconciliation_items` record statement/reference matching, variance, reviewer and resolution; reconciliation does not itself move funds.

`project_budgets` and `budget_versions` preserve approved budget versions and lines; `business_plan_versions` and `business_plan_assumptions` preserve source-linked inputs, authorship, approval, effective time and calculation version. `scenario_runs` store scenario assumptions/results and reproducibility metadata. `plan_variances` compare actual source records with a specific approved plan version and record explanation/corrective action. `financing_proposals` record proposed instrument, amount, tenor, grace, security and repayment assumptions with provenance labels (`user_entered`, `partner_provided`, `verified`, `illustrative`); they are not approved offers or credit decisions.

Buyer transaction records distinguish `sales_orders`, delivery/acceptance/rejection, `invoices` and `payment_evidence`. A payment evidence record proves only the source assertion/document it contains; Symphony does not initiate, route, settle or custody funds. `facility_records` and `facility_monitoring_events` are enabled only against partner-supplied terms and record disbursement/use-of-funds/milestone/covenant evidence; they do not originate or approve lending. `guarantee_support_records` capture the proposed/approved/recorded support relationship, parties, authority, source instrument/version, scope, exposure/limits, period and obligations. A simulated/pending guarantee remains visibly non-executed; Symphony does not issue a guarantee, determine liability or move funds.

Commands include `CashbookEntry.Record`, `CashbookEntry.Reverse`, `CashbookReconciliation.Resolve`, `BudgetVersion.Create`, `BusinessPlanVersion.Create`, `Scenario.Run`, `PlanVariance.Record`, `FinancingProposal.Record`, `FacilityMonitoringEvent.Record`, `SalesOrder.Record`, `DeliveryAcceptance.Record`, `Invoice.Record`, `PaymentEvidence.Record` and `GuaranteeSupport.Record`. Events include `CashbookEntryRecorded`, `CashbookEntryReversed`, `CashbookReconciliationResolved`, `BudgetVersionCreated`, `BusinessPlanVersionCreated`, `ScenarioRunCompleted`, `PlanVarianceRecorded`, `FinancingProposalRecorded`, `FacilityMonitoringEventRecorded`, `SalesOrderRecorded`, `DeliveryAcceptanceRecorded`, `InvoiceRecorded`, `PaymentEvidenceRecorded` and `GuaranteeSupportRecorded`. APIs: `/finance/cashbook/*`, `/finance/reconciliation/*`, `/finance/budgets/*`, `/business-plans/*`, `/scenarios/*`, `/plan-variances/*`, `/financing-proposals/*`, `/facilities/*`, `/facility-monitoring/*`, `/sales-orders/*`, `/delivery-acceptances/*`, `/invoices/*`, `/payment-evidence/*` and `/guarantee-support/*`.

## 9.9 Policy activation and immutable state transitions
**Implements:** `FR-GOV-001`, `FR-GOV-002`, `FR-GOV-003`, `FR-GOV-004`, `FR-GOV-005`, `FR-GOV-006`, `FR-GOV-008`, `FR-GOV-009`, `FR-GOV-010`

`PolicyActivated` is emitted only as the result of the explicit `Policy.Activate` command, which identifies the policy version, scope, authority, effective time, precedence and approver. Activation is denied if approval/authority is absent, the version is superseded or the effective period is invalid. AI-extracted candidate decisions cannot invoke this command without the required human approval and authority evidence. The command is exposed only through the authorised policy administration route; policy publication and policy activation remain separate transitions.

# 10. Governance, meeting audio and decision records

Audio capture may occur offline. The original recording is uploaded and preserved as immutable source evidence with actor, meeting, source, time, file digest and custody events. All transcription, translation and decision extraction are server-side after upload; no on-device processing is used for this baseline.

The server-side job records provider/service, model/version, language, parameters, job state, retry history, output versions and error metadata. Initial input languages are Nyanja and Chewa; English is the platform working translation. Original audio and original-language source remain linked and preserved. Code-switching is discovery/trial only until a reliable mitigation is evaluated.

Transcript and translation outputs are derived evidence, not original evidence. Human reviewers correct/approve exact versions. Candidate decisions/resolutions are linked to audio/time spans/transcript and remain draft until an authorised governance body approves them. Approval records legal-form-specific authority, quorum/mandate, resolution version, scope, effective date and precedence. Only an approved policy may be activated. AI output cannot autonomously change permissions, legal status, guarantees or financial obligations.

Company governance uses company-specific directors, secretary, shareholders/beneficial owners, board resolutions, delegated authority and signing mandates. Cooperative office roles and by-law rules cannot be used as substitutes for company authority.

# 11. API and workspace design

All route names below are proposed V5 route families, not claims of current implementation. They are tenant-bound and must use authenticated context, server-side policy evaluation and idempotent command contracts.

## 11.1 Tenant-local domain APIs
**Implements:** `DOM-002`, `DOM-003`, `DOM-005`, `DOM-006`, `DOM-008`, `DOM-009`, `DOM-010`, `FR-ACT-001`, `FR-ACT-002`, `FR-ACT-003`, `FR-CMP-001`, `FR-CMP-002`, `FR-CMP-003`, `FR-CMP-004`, `FR-CMP-005`, `FR-CMP-006`, `FR-CMP-007`, `FR-EVD-001`, `FR-EVD-002`, `FR-EVD-003`, `FR-EVD-004`, `FR-EVD-005`, `FR-EVD-006`, `FR-EVD-007`, `FR-EVD-008`, `FR-EXT-001`, `FR-EXT-002`, `FR-EXT-003`, `FR-EXT-004`, `FR-EXT-007`, `FR-EXT-008`, `FR-EXT-009`, `FR-EXT-010`, `FR-FIN-001`, `FR-FIN-002`, `FR-FIN-003`, `FR-FIN-004`, `FR-FIN-005`, `FR-FIN-006`, `FR-FIN-007`, `FR-FIN-008`, `FR-GEO-001`, `FR-GEO-002`, `FR-GEO-003`, `FR-GOV-001`, `FR-GOV-002`, `FR-GOV-003`, `FR-GOV-004`, `FR-GOV-005`, `FR-GOV-006`, `FR-GOV-007`, `FR-GOV-008`, `FR-GOV-009`, `FR-GOV-010`, `FR-GVC-001`, `FR-GVC-002`, `FR-GVC-003`, `FR-ID-001`, `FR-ID-002`, `FR-ID-003`, `FR-ID-004`, `FR-ID-005`, `FR-ID-006`, `FR-ID-007`, `FR-ID-008`, `FR-ID-009`, `FR-ID-010`, `FR-ID-011`, `FR-ID-012`, `FR-ID-013`, `FR-ID-014`, `FR-ID-015`, `FR-ID-016`, `FR-ID-017`, `FR-ID-018`, `FR-ID-019`, `FR-ONB-001`, `FR-ONB-002`, `FR-ONB-003`, `FR-ONB-004`, `FR-ONB-005`, `FR-ONB-006`, `FR-OPS-001`, `FR-OPS-002`, `FR-OPS-003`, `FR-OPS-004`, `FR-OPS-005`, `FR-OPS-006`, `FR-OPS-007`, `FR-OPS-008`, `FR-PRJ-001`, `FR-PRJ-002`, `FR-PRJ-003`, `FR-PRJ-004`, `FR-PRJ-005`, `FR-PRJ-006`, `FR-PRJ-007`, `FR-PRJ-008`, `FR-PRJ-009`, `FR-PRJ-010`, `FR-SCP-001`, `FR-SCP-002`, `FR-SCP-003`, `FR-SCP-004`, `FR-SCP-005`

| Route family | Commands/queries | Boundary |
|---|---|---|
| `/identity/*`, `/identity/delegations/*` | Person enrolment, identity evidence, person-enterprise relationship and owner/profile role delegation/revocation | Tenant-local identity; protected PII; delegation cannot exceed grantor authority. |
| `/memberships/*` | Cooperative membership and member profile | Membership does not create a project. |
| `/enterprise-profiles/*` | Business/company/other-organisation onboarding | Legal-form-specific registration and authority. |
| `/sites/*`, `/site-areas/*`, `/land-use-authorities/*` | Site, area and authority management | Tenant-local records; no cross-tenant Site references. |
| `/projects/*`, `/projects/{id}/sites/*`, `/projects/{id}/site-areas/*`, `/projects/{id}/activate`, `/projects/{id}/lifecycle`, `/projects/{id}/access-policies/*` | Project creation/configuration, core/hub geography, initiation, lifecycle and access policy | `Project.Activate` requires a passing creator-based contiguous core-site eligibility assessment; hubs remain excluded from the 5 ha calculation. |
| `/projects/{id}/assignments/*`, `/contribution-scopes/*` | Assignments and scope versions | Scope and assignment separately evaluated. |
| `/activities/*`, `/shared-allocations/*` | Activities, locations, participants and allocation | One project context or shared-allocation root. |
| `/evidence/*`, `/evidence/exports/*`, `/verifications/*` | Evidence lifecycle, provenance, custody recording, integrity checks, legal holds, approved disposition, controlled export and assurance | Exact evidence version and authority required; active legal hold blocks disposition. |
| `/land-eligibility/assessments/*` | Creator-based contiguous core-site eligibility assessment | One contiguous site/holding, creator ownership/control, threshold policy version, union area; activity hubs excluded. |
| `/requirement-catalogue/*`, `/compliance/applicability/*`, `/compliance/obligations/*`, `/compliance/findings/*`, `/development-actions/*` | Requirement catalogue, applicability, obligations, findings and development actions | Source-linked version, validation state, applicability snapshot, responsible party and evidence; no automatic legal-compliance claim. |
| `/procurement/requests/*`, `/purchase-orders/*`, `/goods-receipts/*`, `/supplier-invoices/*`, `/inventory/*`, `/input-issues/*` | Procurement, receipt/inspection, supplier invoice and stock ledger | Separate lifecycle facts; immutable movements and project/member attribution. |
| `/assets/*`, `/site-assessments/*`, `/equipment-quotes/*`, `/equipment-installations/*`, `/maintenance/*`, `/production-cycles/*`, `/production-plans/*`, `/harvest-lots/*`, `/quality-samples/*`, `/delivery-batches/*` | Asset, equipment and production lifecycle | Owner/custodian, site/area, project/activity and lot genealogy. |
| `/finance/cashbook/*`, `/finance/reconciliation/*`, `/finance/budgets/*`, `/business-plans/*`, `/scenarios/*`, `/plan-variances/*`, `/financing-proposals/*`, `/facilities/*`, `/facility-monitoring/*`, `/sales-orders/*`, `/delivery-acceptances/*`, `/invoices/*`, `/payment-evidence/*`, `/guarantee-support/*` | Cashbook, reconciliation, budgeting, planning, financing assumptions, buyer records and guarantee support | Recording and evidence only; no funds movement, credit decision, guarantee issuance or liability determination. |
| `/partners/*/roles`, `/suppliers/*`, `/financiers/*`, `/supplier-assessments/*`, `/equipment-schedules/*` | Partner role assignment and supplier/financier lifecycle | Buyer, supplier and financier roles remain distinct and source-backed. |
| `/lender-workflows/requests/*`, `/lender-workflows/dossiers/*`, `/lender-workflows/questions/*`, `/lender-workflows/responses/*`, `/lender-workflows/decision-status/*` | Lender evidence request, dossier, review, question/response and decision-status capture | Lender is the decision-maker; no credit score or approval prediction. |
| `/sponsor-cohorts/*`, `/funded-interventions/*`, `/indicators/definitions/*`, `/indicators/observations/*`, `/indicator-reports/*` | Sponsor cohort/intervention and indicator reporting | Versioned indicators, source coverage and evidence; aggregate imported copies only. |
| `/affiliations/*` | Agreement-scoped enterprise/institutional affiliation | Affiliation alone grants no access, project administration, guarantee or borrowing authority. |
| `/onboarding/cases/*`, `/onboarding/cases/{id}/persons/*`, `/onboarding/bank-account-verifications/*`, `/onboarding/credit-bureau-consents/*` | Applicant category/legal-form cases, person-specific KYC loops, bank/wallet ownership verification, scoped consent and applicability workflows | Legal-form branches; no project creation as enrolment side effect; no bureau/statement retrieval without valid scoped consent. |
| `/buyers/*` | Buyer/off-taker profile and operational workflow | Buyer records and terms are evidence-backed; no unapproved binding contract. |
| `/compliance/submissions/*`, `/compliance/reports/*` | Requirement submissions and compliance reporting | Source-linked, versioned and validation-labelled; no automatic legal-compliance certification. |
| `/company-authority/*`, `/enterprise-profiles/{id}/governance/*` | Company officer, board resolution, delegation and signing mandate records | Entity-form governance and evidence; no cooperative office authority substitution. |
| `/projects/{id}/funding/*`, `/projects/{id}/responsible-parties/*` | Project funding arrangements and responsible-party assignments | Project-owner authority and effective-dated records. |
| `/sites/{id}/areas/*` | Site area management and boundary history | Tenant-local geography; geometry changes preserve historical boundary versions. |
| `/governance/*`, `/governance/transcripts/*/review`, `/audio-jobs/*`, `/policies/{id}/activate` | Meetings, audio upload/processing, transcript/translation review, candidate decisions and human-approved policy activation | All audio processing server-side; transcript review binds to an exact derived version; activation requires explicit authorised command and approved policy version. |

## 11.2 Exchange and recipient APIs
**Implements:** `DOM-007`, `DOM-009`, `FR-EXT-005`, `FR-EXT-006`, `FR-ID-019`, `FR-PRJ-011`, `FR-PRJ-012`, `FR-TA-001`, `FR-TA-002`, `FR-TA-003`, `FR-TA-004`, `FR-TA-005`, `FR-TEN-001`, `FR-XCH-001`, `FR-XCH-002`, `FR-XCH-003`, `FR-XCH-004`

| Route family | Purpose | Security contract |
|---|---|---|
| `/exchange/disclosures/*` | Create/approve/revoke source-side disclosure authorisations | Source tenant authority and recipient binding required. |
| `/exchange/projection-profiles/*` | Manage versioned allow-listed report definitions | Only trusted administrators/developers; no recipient-supplied SQL. |
| `/exchange/projection-runs/*` | Execute/inspect source-side projection runs | Runs under source-tenant service identity; output only. |
| `/exchange/packages/*` | Issue source-generated snapshot packages | Signed/integrity-protected; recipient-bound; immutable issue record. |
| `/recipient/projections/*` | Retrieve projections in recipient workspace | Recipient sees derived output only, never source session or raw source IDs. |
| `/recipient/packages/*` | Import and manage recipient-owned copies | Verify signature/digest/schema; no live origin FK. |
| `/provider/assignments/*` | Create/revoke task-scoped provider assignments | Source-side authority, provider tenant, task scope, purpose and expiry; no source tenant principal. |
| `/provider/tasks/*` | Provider task list and authorised projection materials | Provider tenant only; task-specific. |
| `/provider/submissions/*` | Return remediation/verification submissions | Creates inbound source-side submission; does not mutate source records. |
| `/recipient/indicator-packages/*` | Import and aggregate source tenant indicators | Aggregation over imported copies only. |

## 11.3 Workspace information architecture

- Cooperative workspace: member roster, cooperative governance, cooperative-owned projects, project/site/area maps, assignments, activity/production records, internal verification, evidence, incoming provider submissions and source-side disclosure controls.
- Member workspace: member profile, self-attestations, assigned cooperative projects clearly labelled as cooperative-owned, and any permitted member-owned project within the cooperative tenant clearly labelled member-owned and observable by default.
- Registered enterprise workspace: its own tenant's identity/legal form, sites, projects, operations, evidence and disclosure controls.
- Institution/DFI/NABII workspace: recipient-side projection dashboards/reports, remediation/verification requests, package copies and decision workflow; no source tenant browser.
- TA/VVB workspace: assigned tasks, approved projection/evidence package, submission editor and submission status; no source tenant account access.
- Sponsor/union workspace: imported indicator packages, aggregate views, source lineage and reporting definitions; no direct source tenant queries.

# 12. Offline, synchronisation and conflict handling

Offline capture is supported only for explicitly approved command types. The client stores original command ID, actor/device, tenant context token, occurred_at, local sequence, source/evidence references and the scope/assignment version observed at capture. The server records recorded_at on receipt.

On synchronisation, the server re-authenticates the actor/device, resolves the current tenant, validates idempotency and re-evaluates current project assignment, contribution scope, authority, location and policy. A scope/assignment revoked or expired before sync cannot authorise a new material effect. The queued submission is retained as rejected/quarantined with reason and audit evidence. It is not silently deleted.

Material conflicts preserve both submissions and require explicit resolution. Last-write-wins is prohibited for governance, finance, inventory, project geography, member contribution and evidence records. Corrections create new versions/events. Sync retry is idempotent and does not duplicate business effects.

# 13. Integrations and external services

| Integration | Adapter boundary | Controls / status |
|---|---|---|
| PACRA and other registrars | Legal-form registration verification adapter | Use competent registrar by legal form; assisted verification until API access/terms are confirmed. |
| ZRA / TPIN | Tax identity/validation adapter | TPIN is not a universal member enrolment gate; apply validated product/legal gates only. |
| Identity document verification | Credential verification adapter | Protect NRC/passport; store result/provenance, not unnecessary copies. |
| Speech/transcription/translation | Server-side provider adapter | Offline capture, upload, hosted processing, original preservation, human review; provider/residency/accuracy open. |
| W3C credentials/proofs | Credential issuance/verification adapter | Use where useful for attestations; key custody, revocation and proof format specified separately. |
| Banks/mobile money | Statement/import/verification adapters | No payment initiation or custody; external terms and APIs unconfirmed. |
| Buyer/supplier | Partner-specific data exchange | Written terms and role boundaries; no implied contractual status. |
| TA/VVB/DFI/NABII | Source projection + recipient submission exchange | No external source-tenant account; source-side allow-listed projections and recipient-owned copies. |
| Sponsor/union indicator aggregation | Indicator package export/import | Aggregate on imported copies only. |

All external integrations are provider-neutral and configurable until procurement, legal basis, data residency, security, cost and operational service levels are approved. Synthetic adapters may be used for development and test.

# 14. Security, privacy and operational controls

1. **Tenant context:** authenticated server context supplies tenant_id. All tenant-owned tables use tenant_id and composite foreign keys; every API/command/query is tenant-bound.
2. **No cross-tenant foreign keys:** no tenant-owned row may reference another tenant's person, site, project, activity, evidence or other row. Same physical site across tenants is represented separately.
3. **Source-side disclosure:** source reporting service runs under a constrained source-tenant service identity, uses allow-listed versioned report definitions and returns only derived output. Recipient credentials cannot query source records.
4. **Projection minimisation:** report profile defines allowed fields/aggregations, time range, recipient, purpose, lawful basis/agreement and retention. Omit raw source row IDs and unnecessary PII.
5. **Revocation:** future projection retrieval/package issue denied immediately; source-controlled caches invalidated. Already delivered recipient-owned copies are not represented as erased.
6. **Assignment/scope:** every participant action is checked against assignment and exact immutable scope version. Offline sync re-authorises.
7. **Evidence integrity:** immutable versions, digests, append-only custody/provenance, authority-backed attestation and verifier independence records.
8. **Privacy:** separate personal, household, beneficial-owner, enterprise, project and operational data classes; purpose limitation and data-subject workflows subject to applicable law.
9. **Audit:** access, exports, imports, projection runs, package issues, consent changes, scope changes/revocations, verification, retention and privileged actions are attributable.
10. **Observability:** logs/traces exclude NRC/passport/TPIN/credentials/household secrets and unnecessary PII; use opaque IDs and redaction.
11. **Recovery:** backup, restore, RPO/RTO and availability controls are measured against approved NFR values; numerical targets remain unapproved until signed.
12. **Key management:** cryptographic keys and signing credentials use an approved KMS/HSM or equivalent custody design; key rotation, revocation and recovery are independently tested.

The C4 isolation invariant is satisfied by a controlled disclosure boundary: the source tenant reads its own data to produce a report; the recipient receives only the output. It is violated if the recipient can use its identity or query parameters to access source tables/rows, if cross-tenant foreign keys or shared mutable records are introduced, or if a report exposes uncontrolled source identifiers or unrestricted drill-through.

# 15. Testing and acceptance architecture

The PRS defines 83 functional acceptance scenarios (`AT-001`–`AT-083`) and 16 dedicated NFR acceptance procedures (`NAT-001`–`NAT-016`). The scenarios are normative test specifications with deterministic synthetic fixture contracts and one primary owning QA card each. They must be implemented as executable Cucumber/Gherkin features with step definitions, test data factories, API/domain/database assertions and persisted evidence.

## 15.1 Required test layers

| Layer | Required verification |
|---|---|
| Domain/unit | Cardinality, state transitions, legal-form semantics, scope evaluation, evidence assurance, allocation calculation and report-profile validation. |
| Database/migration | Composite tenant foreign keys, RLS, bridge cardinality, XOR activity context, append-only custody, uniqueness, effective dates and allocation reconciliation. |
| API/contract | Authenticated tenant context, idempotency, authority, projection allow-list, package signature/import, provider submission and error non-disclosure. |
| BDD/Cucumber | All AT-001–083 using the PRS fixture catalogue; no scenario left undefined, skipped or `@wip` for release acceptance. |
| Browser/workspace | Member/cooperative/enterprise/institution/provider workspaces display owner, assignment, scope, assurance and projection state correctly. |
| Security/privacy | Cross-tenant read/write/reference/job/cache/event denial; PII masking; disclosure purpose; revocation; no direct source access. |
| Offline/reliability | Delayed sync, retries, duplicate commands, revoked scopes, conflicts and evidence upload recovery. |
| Evidence/assurance | Provenance graph, digest checks, custody, attestation authority, internal vs independent verification, correction/dispute, retention and export. |
| NFR | NAT-001–016 with approved workload, environment and numeric thresholds where applicable. |

## 15.2 Mandatory scenario coverage

All AT-001–083 and NAT-001–016 are mandatory coverage. AT-001–030 are the corrected existing scenarios; AT-031–055 formalise the v1.5 semantic-reconciliation additions; AT-056–071 formalise the 16 additional owner-requested scenarios; AT-072–081 close remaining direct requirement-to-acceptance gaps; AT-082–083 close data-subject-rights and audit-completeness coverage. No requirement may be marked covered solely by a broad range reference: the PRS scenario rows list exact requirement IDs and the SDD traceability map binds each ID to a design component and test.

## 15.3 Evidence required for a test result

A passing result must identify the exact repository commit/archive, build, migration state, test command, test framework/version, environment, fixture set, scenario/NAT ID, result, logs/reports, reviewer and evidence reference. A source-code assertion or static inspection is not a runtime test pass. The downstream traceability/evidence artefacts will record the actual evidence; this SDD defines the required fields but does not claim tests have run.

# 16. Traceability and implementation sequencing

## 16.1 Serial work-package ownership

Each requirement has one primary owning work package. Supporting dependencies are listed separately and do not create duplicate ownership. The following allocation supersedes inconsistent v1.4/v1.5 work-package references; downstream work-package documents must be regenerated from this allocation after BRD/PRS/SDD approval.

| Owning work package | Primary scope | Owning QA cards | Dependencies |
|---|---|---|---|
| WP-V5-00 — Architecture and tenant foundation | Domain boundaries, tenant invariants, command/event contracts, schema conventions, audit and trace gate. | A01 | None |
| WP-V5-01 — Person, membership and legal-form identity | Person identity, member operating profile, membership, business-name/company/other organisation onboarding, authority relationships. | B01; B02; B03 | WP-V5-00 |
| WP-V5-02 — Sites, land authority and project geography | Site/area model, land-use authority, ProjectSite/ProjectSiteArea, project lifecycle and overlap review. | C01; C02; C05 | WP-V5-00; WP-V5-01 |
| WP-V5-03 — Assignment, contribution scope and activity attribution | Project assignments, versioned scopes, activity locations/participants, member contributions and shared allocations. | C03; C06 | WP-V5-01; WP-V5-02 |
| WP-V5-04 — Evidence and assurance | Evidence identity/version, acquisition, provenance, custody, integrity, attestation, verification, correction, retention and export. | E01 | WP-V5-00; WP-V5-01 |
| WP-V5-05 — Governance and server-side audio | Legal-form governance adapters, meeting records, audio jobs, transcript/translation review, decisions and policy activation. | G01 | WP-V5-01; WP-V5-04 |
| WP-V5-06 — Operations, finance and commercial workflows | Compliance catalogue/obligations/actions, procurement, inventory, assets, production, lots, buyer/supplier operational records (`FR-EXT-001–004`), cashbook and business plans. | O01; F01; P01 | WP-V5-01; WP-V5-02; WP-V5-03; WP-V5-04; WP-V5-05 |
| WP-V5-07 — Controlled exchange and institutional/provider workflows | Source-side projections, snapshot packages, recipient imports, indicator aggregation, TA/VVB/lender requests, affiliation and guarantee-support records (`FR-EXT-005–010`) using simulated inputs, and returned submissions. | X01; F01 (for `AT-022` guarantee-support verification) | WP-V5-00; WP-V5-01; WP-V5-04; WP-V5-06 |
| WP-V5-08 — Cross-cutting hardening and NFR acceptance | Security/privacy, offline sync, reliability, availability, performance, scale, recovery, UX, observability and final trace gates. | R01 | WP-V5-00 through WP-V5-07 |

## 16.2 Required serial implementation order

Implementation proceeds serially in the order WP-V5-00 → WP-V5-01 → WP-V5-02 → WP-V5-03 → WP-V5-04 → WP-V5-05 → WP-V5-06 → WP-V5-07 → WP-V5-08. A work package is not started until its predecessor's entry criteria and exit evidence are satisfied. No parallel implementation is authorised by this SDD. Legal/commercial/live-provider blockers may gate only their affected activation; they do not defer unrelated work that can proceed with synthetic/configurable inputs. Quantitative NFRs with TBD or approval-gated thresholds (`NFR-AV-001`, `NFR-PERF-001`, `NFR-REC-001`, `NFR-SCALE-001`, `NFR-UX-001`, `NFR-I18N-001`) remain explicitly blocked from pilot/production release acceptance until the relevant owner approves measurable criteria; no numeric baseline is implied by this SDD.

## 16.3 Requirement-to-design traceability

The exact requirement-level map is generated below directly from PRS v2.0. Every declared PRS ID is listed individually with its SDD design location, implementation contract and acceptance scenario/NAT reference. This is not the downstream Master Traceability Matrix; it is the explicit SDD-to-PRS design trace required to prevent inferred mappings.

# 17. Decision status and implementation / release verification gates

## 17.1 Owner decisions incorporated

| Decision | SDD treatment | Status |
|---|---|---|
| OD-01 Person/entity/tenant | Separate natural person, enterprise profile, legal entity and tenant. NRC/passport and registration identifiers are distinct. Registered business name has separate platform profile/tenant if enrolled separately but is not assumed to be a body corporate. | Owner direction incorporated; legal validation by form remains. |
| OD-02 External access | Source-side reporting projections and controlled recipient workspaces; no direct external tenant access. | Resolved design. |
| OD-03 Projection/package and C4 | Projections and packages are delivery modes from the same source-side report definition. Source tenant reads its own data; recipient receives only output. | Resolved design. |
| OD-04 Same physical site | Separate tenant-local site representations across tenants; same tenant may link multiple projects to one site. Lease supported by tenant-local area and authority evidence. | Resolved design. |
| OD-05 Land minimum | Creator entity/profile must own or legally control one contiguous qualifying core site meeting the default 5 ha configurable threshold; disconnected parcels and activity hubs excluded; contiguous leased components may count with evidence; overlap counted once; same site may support multiple projects. | Owner decision resolved; legal sufficiency of evidence types remains a separate PB-01 gate. |
| OD-06 Activity/allocation | Project-owned activity and shared-allocation model coexist. | Resolved design. |
| OD-07 Pilot geography | Many-to-many applies in pilot. | Resolved design. |
| OD-08 Evidence assurance | Self-attestation, cooperative internal verification and independent verification distinct. | Resolved design. |
| OD-09 Aggregation | Tenant exports indicator package; aggregation runs on imported copies. | Resolved design. |
| DEC-V5-009 Server-side audio | Capture may be offline; transcription, translation and extraction are server-side after upload; preserve original audio; require human review/approval. | Resolved design; provider/residency/accuracy remain gates. |
| OD-10 — New PRS requirement IDs | The v2.0 PRS retains and uses the FR-GEO, FR-ACT, FR-SCP, FR-EVD, FR-TEN, FR-XCH, FR-GVC and FR-TA requirement identifiers in the reconciled requirement catalogue. | Keep these IDs consistent across the PRS, SDD and Master Traceability Matrix; regenerate downstream artefacts from the approved core documents after sign-off. |

## 17.2 Release gates

- Domain schema and API contracts pass tenant-isolation and many-to-many cardinality tests.
- Every PRS requirement maps to design and an executable AT/NAT; no orphan IDs.
- Every scenario has one primary owning QA card and deterministic fixture set.
- Source projection tests prove recipient has no direct source principal, query path, foreign key or uncontrolled source identifier.
- Package tests prove recipient-owned copies, integrity validation and non-recall semantics.
- Evidence tests prove append-only custody, provenance, separate assurance levels and export integrity.
- Numerical NFR thresholds are approved before a numeric pass/fail or release claim.
- Legal, privacy, land authority, audio provider and commercial gates are closed before the affected live use.

## 17.3 Repository status vocabulary

Use `NOT_STARTED`, `NOT_ASSESSED`, `IMPLEMENTED_UNVERIFIED`, `TESTED`, `ACCEPTED` and `LIVE_ENABLED` as separate states. `NOT_ASSESSED` is used only when V5 implementation has started but the relevant code has not been reviewed. The supplied Prototype.zip shows V5 project/site/activity/exchange as `NOT_STARTED`; it is not `NOT_ASSESSED`. The supplied repository supports Phase 1 foundation claims only.

# 18. Architecture decision records

| ADR | Decision | Rationale / constraints |
|---|---|---|
| ADR-V5-001 | Tenant-local person and enterprise identity | Avoid global cross-tenant identity references; distinguish natural person, business profile, legal entity and tenant. |
| ADR-V5-002 | Project geography is many-to-many | A cooperative project spans multiple non-contiguous member farms; one site may support multiple projects. No single anchor. |
| ADR-V5-003 | Activity context is project-owned or shared-allocation-rooted | Support both normal project activities and one source event allocated across projects without duplication. |
| ADR-V5-004 | Tenant-local Site representation across tenants | Same physical location may be used by different enterprises; each tenant owns its own Site/Area record and land-use evidence. |
| ADR-V5-005 | Source-generated projections are allowed under C4 | Source tenant executes predefined report under restricted service identity; recipient receives only derived output. |
| ADR-V5-006 | Snapshot packages are optional recipient-owned copies | Same report definitions can generate projections or packages; revocation cannot erase already issued recipient copies. |
| ADR-V5-007 | Evidence assurance dimensions are separate | Self-attestation, cooperative internal verification and independent verification have different authority/provenance. |
| ADR-V5-008 | Company governance is legal-form-specific | Common workflow mechanics do not transfer cooperative authority semantics to companies. |
| ADR-V5-009 | Audio processing is server-side only | Offline capture is allowed; processing starts after upload; original is preserved; human approval is required. |
| ADR-V5-010 | No legacy project compatibility layer | V5 project/site/activity schema and data are absent in supplied Phase 1 baseline; build the target model directly. |
| ADR-V5-011 | Indicator aggregation uses imported packages | Aggregator operates on recipient-owned copies, not direct source-tenant reads. |
| ADR-V5-012 | NFR numeric targets require approval | Do not turn proposed thresholds into release gates without approved workload, measurement and values. |
| ADR-V5-013 | Project-initiation eligibility uses the creator's contiguous qualifying core site | Default 5 ha; creator owns/legally controls one contiguous core site; non-contiguous parcels and activity hubs excluded; leased parcels count only when controlled and contiguous; overlapping area counted once; same site may support multiple projects with separate authority records. |

# 19. Glossary

| Term | Meaning |
|---|---|
| Activity | A project-scoped or shared-allocation-rooted operational event; may have multiple locations and participants. |
| Assurance level | The authority/status of a claim: self-attested, document-supported, platform-validated, cooperative-internal-verified or independently-verified. |
| Business-name profile | PACRA-registered business name/sole-proprietor record; distinct Symphony profile, but not automatically a separate body corporate. |
| C4 tenant-isolation invariant | No recipient direct access to another tenant's source data, source principal, arbitrary query path, foreign row reference or shared mutable tenant-owned record; source-generated derived disclosures are permitted. |
| Contribution scope | Versioned limits on what an assigned participant may do within a project, activity, record type, operation, location and period. |
| Independent verification | External verification under recorded mandate, scope, method, competence where required and independence/conflict controls. |
| Member operating profile | Tenant-local cooperative member profile supporting farmer/sole-proprietor-style operations without asserting registered legal-enterprise status. |
| Package | Immutable source-generated snapshot imported as a recipient-owned copy with provenance/integrity metadata. |
| Person | Natural person identified by NRC/passport or other accepted credential. |
| Projection | Derived report output generated by the source tenant's own authorised reporting service and delivered to an external recipient. |
| Shared allocation | Record that allocates one source activity/resource/cost/output across multiple projects using explicit lines and a declared basis. |
| Site | Tenant-owned representation of a real-world landholding/location; the same physical place may have separate Site records in different tenants. |
| Tenant | Symphony data-isolation and administration boundary; not necessarily a separate legal person. |
| Verification | An authority-backed assessment event; cooperative internal and independent verification are distinct. |

# 20. Approval and change control

| Role | Authority | Status |
|---|---|---|
| Product owner | Confirms business/product design decisions | Owner-directed design incorporated; full SDD approval pending |
| Solution/domain architect | Confirms domain/persistence/technical coherence | Pending |
| Legal/policy reviewer | Confirms legal-form, statutory, land-use and external-policy assumptions | Pending |
| Security/privacy reviewer | Confirms tenant, projection, evidence and privacy controls | Pending |
| Engineering lead | Confirms implementation contracts and serial dependencies | Pending |
| QA lead | Confirms scenario executability and traceability | Pending |

This SDD is a target design, not an implementation certificate. Any change to BRD or PRS semantics requires an upstream change and impact analysis before changing this document. Downstream artefacts must be regenerated after approval. Formal approval is deferred until the complete pack is assembled and stable enough for review; the required Product Owner, Architecture/Engineering, Legal/Policy, Security/Privacy and QA/Test review sequence is specified in Doc 08 §5 and the Greenfield Guide §6.6. Working file fingerprints are not a canonical pack checksum. Freeze the approved source reference and complete document set, then generate the canonical approved-pack SHA-256 only after all required approvals are recorded.

# 21. Explicit PRS requirement-to-design mapping

This mapping is generated from the exact requirement IDs in PRS v2.0. Every requirement has a named design contract. For functional requirements, the table identifies the concrete domain/persistence elements, commands/events and API/query contract. Invariant, security and NFR rows identify the cross-cutting enforcement mechanism where a unique table or route would be misleading. Table/entity names are target design elements, not claims that migrations or runtime code already exist. Acceptance references are normative specifications; they are not test execution evidence.

| PRS ID | BR_IDs | SDD design location | Owning component | Domain / persistence elements | Commands / events | API / query contract | Acceptance test(s) |
|---|---|---|---|---|---|---|---|
| DOM-001 | BR-010;BR-016 | §4.2–4.3; §4.8; §6.2–6.4; §7; §9.1–9.8 | Operational context invariant | `activities`; `project_assignments`; `inventory_movements`; `assets`; `cashbook_entries`; `shared_allocations`; `shared_allocation_lines` | `Activity.Record`; `ProjectAssignment.Create`; `InventoryMovement.Record`; `AssetLifecycle.Record`; `CashbookEntry.Record`; `SharedAllocation.Create` / corresponding events | All operational write APIs; `/activities/*`; `/shared-allocations/*`; `/inventory/*`; `/assets/*`; `/finance/cashbook/*`; `/finance/reconciliation/*`; `/finance/budgets/*`; `/business-plans/*`; `/scenarios/*`; `/plan-variances/*`; `/financing-proposals/*`; `/facilities/*`; `/facility-monitoring/*`; `/sales-orders/*`; `/delivery-acceptances/*`; `/invoices/*`; `/payment-evidence/*`; `/guarantee-support/*` | AT-004;AT-010 |
| DOM-002 | BR-006 | §4.2; §4.6; §4.8; §6.2–6.4; §7.2; §11.1 | Project/site cardinality invariant | `projects`; `sites`; `site_areas`; `project_sites`; `project_site_areas` | `Project.Create`; `ProjectSite.Link`; `ProjectSiteArea.Link`; `Site.Create`; `SiteArea.Create` / corresponding events | `/projects/*`; `/projects/{id}/sites/*`; `/projects/{id}/site-areas/*`; `/sites/*`; `/site-areas/*` | AT-006 |
| DOM-003 | BR-006 | §4.2; §4.6; §4.8; §6.2–6.4; §7.2; §11.1 | Site/area reuse invariant | `sites`; `site_areas`; `projects`; `project_sites`; `project_site_areas` | `SiteArea.Create`; `ProjectSite.Link`; `ProjectSiteArea.Link` / corresponding events | `/sites/*`; `/site-areas/*`; `/projects/{id}/sites/*`; `/projects/{id}/site-areas/*` | AT-007 |
| DOM-004 | BR-010 | §4.2–4.3; §4.8; §6.2–6.4; §7; §9.2; §9.7–9.8 | Project ownership and resource-separation invariant | `projects`; `project_funding_arrangements`; `project_budgets`; `assets`; `inventory_movements`; `cashbook_entries`; `shared_allocations`; `shared_allocation_lines` | `Project.Configure`; `BudgetVersion.Create`; `Asset.Register`; `InventoryMovement.Record`; `CashbookEntry.Record`; `SharedAllocation.Create/Adjust` / corresponding events | `/projects/*`; `/projects/{id}/funding/*`; `/finance/cashbook/*`; `/finance/reconciliation/*`; `/finance/budgets/*`; `/business-plans/*`; `/scenarios/*`; `/plan-variances/*`; `/financing-proposals/*`; `/facilities/*`; `/facility-monitoring/*`; `/sales-orders/*`; `/delivery-acceptances/*`; `/invoices/*`; `/payment-evidence/*`; `/guarantee-support/*`; `/assets/*`; `/inventory/*`; `/shared-allocations/*` | AT-007 |
| DOM-005 | BR-005;BR-007 | §4.1; §4.8; §6.2–6.4; §7.3; §11.1 | Cooperative member enrolment invariant | `person_identities`; `memberships`; `member_profiles`; no project/site/area/assignment row is created by enrolment | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create` / `PersonEnrolled`; `MembershipCreated`; `MemberProfileCreated` | `/identity/*`; `/memberships/*`; member profile query; enrolment transaction | AT-001 |
| DOM-006 | BR-008 | §4.1–4.2; §4.8; §6.2–6.4; §7.3; §11.1 | Project owner and tenant distinction invariant | `projects.owner_profile_id`; `enterprise_profiles`; `member_profiles`; `project_assignments`; `project_access_policies` | `Project.Create`; `ProjectAssignment.Create`; `ProjectAccessPolicy.Set` / corresponding events | `/projects/*`; `/projects/{id}/assignments/*`; `/projects/{id}/access-policies/*`; tenant-local workspace queries | AT-008;AT-062 |
| DOM-007 | BR-022 | §3.3; §4.7–4.8; §6.2–6.4; §7.3; §8.3–8.5; §11.2 | Source-generated provider exchange invariant | `ta_remediation_cases`; `provider_assignments`; `disclosure_authorisations`; `projection_runs`; `provider_submissions`; `imported_packages` | `TARemediationCase.Create`; `ProviderAssignment.Create`; `ProviderAssignment.Revoke`; `Disclosure.Authorise`; `Projection.Run`; `ProviderSubmission.Create`; `Submission.Review` / corresponding events | `/exchange/disclosures/*`; `/exchange/projection-profiles/*`; `/exchange/projection-runs/*`; `/exchange/packages/*`; `/provider/assignments/*`; `/provider/tasks/*`; `/provider/submissions/*` | AT-066 |
| DOM-008 | BR-010;BR-016 | §4.2–4.3; §4.8; §6.2–6.4; §9.1–9.8; §11.1 | Operational attribution and allocation invariant | `activities`; `activity_locations`; `activity_participants`; `member_contributions`; `assets`; `inventory_movements`; `cashbook_entries`; `shared_allocations`; `shared_allocation_lines` | `Activity.Record`; `ActivityLocation.Link`; `ActivityParticipant.Link`; `InventoryMovement.Record`; `AssetLifecycle.Record`; `CashbookEntry.Record`; `SharedAllocation.Create/Adjust` / corresponding events | `/activities/*`; `/shared-allocations/*`; `/inventory/*`; `/assets/*`; `/finance/cashbook/*`; `/finance/reconciliation/*`; `/finance/budgets/*`; `/business-plans/*`; `/scenarios/*`; `/plan-variances/*`; `/financing-proposals/*`; `/facilities/*`; `/facility-monitoring/*`; `/sales-orders/*`; `/delivery-acceptances/*`; `/invoices/*`; `/payment-evidence/*`; `/guarantee-support/*` | AT-010 |
| DOM-009 | BR-030 | §3.1–3.3; §4.7–4.8; §6.2–6.4; §7.3; §8.3; §9.5.1; §11.1–11.2 | Affiliation authority-separation invariant | `enterprise_affiliations`; `affiliation_agreements`; `affiliation_events`; `disclosure_authorisations`; `project_access_policies`; `guarantee_support_records` | `Affiliation.Propose/Approve/End`; `Disclosure.Authorise`; `ProjectAccessPolicy.Set`; `GuaranteeSupport.Record` / corresponding events | `/affiliations/*`; `/exchange/disclosures/*`; `/projects/{id}/access-policies/*`; `/guarantee-support/*` | AT-022 |
| DOM-010 | BR-006 | §4.2; §4.6; §7.4; §9.1; §6.2; §11.1 | Land eligibility invariant | `projects.owner_profile_id`; `project_sites.site_use_role`; `project_site_areas.area_use_role`; `land_threshold_policies`; `land_eligibility_assessments`; `land_eligibility_assessment_components`; `land_use_authorities` | `LandEligibility.Assess`; `Project.Activate` / `LandEligibilityAssessed`; `ProjectActivated` | `/land-eligibility/assessments/*`; `/projects/{id}/activate` | AT-006;AT-030;AT-059 |
| FR-ACT-001 | BR-010;BR-016 | §4.2–4.3; §4.8; §6.2–6.3; §7.2; §9.1–9.2; §11.1 | Activity & Attribution module | `activities`; `activity_locations`; `activity_participants`; `member_contributions`; `shared_allocations`; `shared_allocation_lines` | `Activity.Record`; `ActivityLocation.Link`; `ActivityParticipant.Link`; `SharedAllocation.Create` / corresponding events | `/activities/*`; `/shared-allocations/*` | AT-004;AT-009;AT-032 |
| FR-ACT-002 | BR-010;BR-016 | §4.2–4.3; §4.8; §6.2–6.3; §7.2; §9.1–9.2; §11.1 | Activity & Attribution module | `activities`; `activity_locations`; `activity_participants`; `member_contributions`; `shared_allocations`; `shared_allocation_lines` | `Activity.Record`; `ActivityLocation.Link`; `ActivityParticipant.Link`; `SharedAllocation.Create` / corresponding events | `/activities/*`; `/shared-allocations/*` | AT-008;AT-009;AT-012;AT-032 |
| FR-ACT-003 | BR-010;BR-016 | §4.2–4.3; §4.8; §6.2–6.3; §7.2; §9.1–9.2; §11.1 | Activity & Attribution module | `activities`; `activity_locations`; `activity_participants`; `member_contributions`; `shared_allocations`; `shared_allocation_lines` | `Activity.Record`; `ActivityLocation.Link`; `ActivityParticipant.Link`; `SharedAllocation.Create` / corresponding events | `/activities/*`; `/shared-allocations/*` | AT-009;AT-010;AT-032;AT-033 |
| FR-CMP-001 | BR-002 | §4.8; §9.6; §6.2–6.3; §11.1 | Requirement Catalogue | `requirement_catalogue_entries`; `requirement_catalogue_versions` | `RequirementCatalogueEntry.Publish` / `RequirementCatalogueEntryPublished` | `/requirement-catalogue/*` | AT-048 |
| FR-CMP-002 | BR-002 | §4.8; §9.6; §6.2–6.3; §11.1 | Applicability Assessment | `requirement_applicability_assessments`; versioned applicability rules and context snapshots | `RequirementApplicability.Evaluate` / `RequirementApplicabilityEvaluated` | `/compliance/applicability/*` | AT-047;AT-048 |
| FR-CMP-003 | BR-002 | §4.8; §9.6; §6.2–6.3; §11.1 | Requirement Obligation and Submission | `requirement_obligations`; `requirement_submissions`; `requirement_obligation_events`; evidence links | `RequirementObligation.Open`; `RequirementObligation.Transition`; `RequirementEvidence.Attach`; `RequirementSubmission.Record` / corresponding events | `/compliance/obligations/*`; `/compliance/submissions/*` | AT-048 |
| FR-CMP-004 | BR-002 | §4.8; §9.6; §11.1 | Requirement Category and Reporting | `requirement_catalogue_entries.category`; source/authority metadata; report labels | `RequirementCatalogueEntry.Publish` / `RequirementCatalogueEntryPublished` | `/requirement-catalogue/*`; `/compliance/reports/*` | AT-048 |
| FR-CMP-005 | BR-002 | §4.8; §9.6; §6.2–6.3; §11.1 | Compliance Outcome Lifecycle | `requirement_obligations`; `requirement_obligation_events` | `RequirementObligation.Transition` / `RequirementObligationTransitioned` | `/compliance/obligations/*` | AT-048 |
| FR-CMP-006 | BR-002;BR-022 | §4.8; §9.6; §6.2–6.3; §11.1 | Compliance Findings and Development Actions | `compliance_findings`; `development_actions`; `development_action_evidence` | `ComplianceFinding.Record`; `DevelopmentAction.Assign`; `DevelopmentAction.Close` / corresponding events | `/compliance/findings/*`; `/development-actions/*` | AT-048 |
| FR-CMP-007 | BR-002 | §9.6; §14; §6.2–6.3; §11.1 | Compliance Claim and Authority Guard | `requirement_catalogue_entries.validation_status`; `compliance_findings`; reviewer/authority audit records | `RequirementApplicability.Evaluate`; `ComplianceFinding.Record` / corresponding events; no `ComplianceCertify` command | `/compliance/applicability/*`; `/compliance/obligations/*`; `/compliance/findings/*`; `/compliance/submissions/*`; `/compliance/reports/*` (no legal-compliance certification endpoint) | AT-048 |
| FR-EVD-001 | BR-013;BR-024 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Identity and Acquisition | `evidence_items`; `evidence_versions`; `evidence_acquisition_events`; `evidence_custody_events` | `Evidence.Acquire`; `Evidence.RecordCustody`; `Evidence.CheckIntegrity` / corresponding events | `/evidence/*` | AT-014;AT-017 |
| FR-EVD-002 | BR-013;BR-024 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Provenance and Derivation | `evidence_items`; `evidence_versions`; `evidence_acquisition_events`; `evidence_derivations`; `evidence_custody_events` | `Evidence.Acquire`; `Evidence.Derive`; `Evidence.RecordCustody`; `Evidence.CheckIntegrity` / corresponding events | `/evidence/*` | AT-014;AT-017;AT-036;AT-064 |
| FR-EVD-003 | BR-024 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Versioning and Correction | `evidence_items`; `evidence_versions`; `evidence_derivations`; `evidence_challenges` | `Evidence.Correct`; `Evidence.Dispute`; `Evidence.CheckIntegrity` / corresponding events | `/evidence/*` | AT-017;AT-018;AT-036;AT-037 |
| FR-EVD-004 | BR-024 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Assurance Classification | `evidence_items`; `evidence_versions`; `evidence_attestations`; `evidence_verifications` | `Evidence.Attest`; `Evidence.Verify` / corresponding events | `/evidence/*`; `/verifications/*` | AT-037 |
| FR-EVD-005 | BR-024 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Custody and Integrity | `evidence_items`; `evidence_versions`; `evidence_custody_events` | `Evidence.RecordCustody`; `Evidence.CheckIntegrity` / `EvidenceCustodyRecorded`; `EvidenceIntegrityChecked` | `/evidence/*` | AT-016;AT-038 |
| FR-EVD-006 | BR-024 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Attestation, Verification and Challenge | `evidence_attestations`; `evidence_verifications`; `evidence_challenges`; verifier authority/independence records | `Evidence.Attest`; `Evidence.Verify`; `Evidence.Dispute` / corresponding events | `/evidence/*`; `/verifications/*` | AT-015;AT-016;AT-024 |
| FR-EVD-007 | BR-024 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Retention, Legal Hold and Disposition | `evidence_items`; `evidence_versions`; `evidence_legal_holds`; `evidence_disposition_records` | `Evidence.Hold`; `Evidence.ReleaseHold`; `Evidence.Dispose` / `EvidenceHoldPlaced`; `EvidenceHoldReleased`; `EvidenceDisposed` | `/evidence/*`; retention evaluator for hold/disposition subresources | AT-018;AT-039;AT-082 |
| FR-EVD-008 | BR-024;BR-029 | §4.4; §4.8; §6.2–6.4; §8.6; §11.1 | Evidence Export and Portability | `evidence_items`; `evidence_versions`; `evidence_derivations`; `evidence_custody_events`; export manifests/digests | `Evidence.Export`; `Evidence.CheckIntegrity` / corresponding events | `/evidence/*`; `/evidence/exports/*` | AT-020;AT-040 |
| FR-EXT-001 | BR-011;BR-019 | §4.7–4.8; §9.4; §9.5.1; §9.8; §6.2–6.3; §11.1 | Buyer and Off-taker Lifecycle | `buyer_profiles`; `product_specifications`; `supply_forecasts`; `sales_orders`; `delivery_acceptances`; `invoices`; `payment_evidence` | `SalesOrder.Record`; `DeliveryAcceptance.Record`; `Invoice.Record`; `PaymentEvidence.Record` / corresponding events | `/buyers/*`; `/sales-orders/*`; `/delivery-acceptances/*`; `/invoices/*`; `/payment-evidence/*` | AT-072 |
| FR-EXT-002 | BR-011;BR-019 | §4.7–4.8; §9.4; §9.5.1; §6.2–6.3; §11.1 | Buyer Partner Role | `partner_role_assignments`; `buyer_profiles`; partner source evidence | `PartnerRole.Assign` / `PartnerRoleAssigned` | `/partners/*/roles`; `/buyers/*` | AT-072 |
| FR-EXT-003 | BR-011;BR-019 | §4.7–4.8; §9.4; §9.5.1; §6.2–6.3; §11.1 | Supplier and Financier Role Separation | `partner_role_assignments`; `supplier_profiles`; `financier_profiles` | `PartnerRole.Assign`; `SupplierProfile.Record`; `FinancierProfile.Record` / corresponding events | `/partners/*/roles`; `/suppliers/*`; `/financiers/*` | AT-073 |
| FR-EXT-004 | BR-011;BR-019 | §4.8; §9.5.1; §9.7; §6.2–6.3; §11.1 | Supplier Assessment and Equipment Lifecycle | `supplier_assessments`; `equipment_quotes`; `equipment_schedules`; `equipment_installations`; `maintenance_events` | `SupplierAssessment.Record`; `EquipmentQuote.Record`; `EquipmentSchedule.Record`; `EquipmentInstallation.Record` / corresponding events | `/supplier-assessments/*`; `/equipment-quotes/*`; `/equipment-schedules/*`; `/equipment-installations/*`; `/maintenance/*` | AT-073 |
| FR-EXT-005 | BR-009;BR-023 | §3; §4.7–4.8; §8.3–8.5; §11.2; §6.2–6.3 | Source-Generated Partner Projection/Package | `disclosure_authorisations`; `projection_profiles`; `projection_runs`; `issued_packages`; `imported_packages` | `Disclosure.Authorise`; `Projection.Run`; `Package.Issue`; `Package.Import` / corresponding events | `/exchange/disclosures/*`; `/exchange/projection-profiles/*`; `/exchange/projection-runs/*`; `/exchange/packages/*` | AT-020;AT-040;AT-065 |
| FR-EXT-006 | BR-013;BR-023 | §4.8; §9.5.1; §11.2; §6.2–6.3 | Lender Evidence Request and Dossier | `lender_evidence_requests`; `lender_dossiers`; `lender_review_events`; `lender_questions`; `lender_responses`; `lender_decision_status_records` | `LenderEvidenceRequest.Record`; `LenderDossier.Assemble`; `LenderQuestion.Record`; `LenderResponse.Record`; `LenderDecisionStatus.Record` / corresponding events | `/lender-workflows/requests/*`; `/lender-workflows/dossiers/*`; `/lender-workflows/questions/*`; `/lender-workflows/responses/*`; `/lender-workflows/decision-status/*` | AT-074 |
| FR-EXT-007 | BR-023 | §4.8; §9.5.1; §9.8; §11.1; §6.2–6.3 | Facility Monitoring Evidence | `facility_records`; `facility_monitoring_events`; `facility_covenant_observations` | `FacilityMonitoringEvent.Record` / `FacilityMonitoringEventRecorded` | `/facilities/*`; `/facility-monitoring/*` | AT-013 |
| FR-EXT-008 | BR-023;BR-029 | §4.8; §9.5.1; §9.5; §11.1; §6.2–6.3 | Sponsor Cohort and Outcome Indicators | `sponsor_cohorts`; `funded_interventions`; `indicator_definitions`; `indicator_observations`; `indicator_reports` | `SponsorCohort.Record`; `FundedIntervention.Record`; `IndicatorDefinition.Publish`; `IndicatorObservation.Record`; `IndicatorReport.Generate` / corresponding events | `/sponsor-cohorts/*`; `/funded-interventions/*`; `/indicators/definitions/*`; `/indicators/observations/*`; `/indicator-reports/*` | AT-055 |
| FR-EXT-009 | BR-027;BR-030 | §4.1; §4.8; §9.5.1; §11.1; §6.2–6.3 | Agreement-Scoped Enterprise Affiliation | `enterprise_affiliations`; `affiliation_agreements`; `affiliation_events` | `Affiliation.Propose`; `Affiliation.Approve`; `Affiliation.End` / corresponding events | `/affiliations/*` | AT-075 |
| FR-EXT-010 | BR-030 | §4.8; §9.5.1; §9.8; §6.2–6.3; §11.1 | Cooperative Guarantee Support Record | `guarantee_support_records`; `guarantee_instruments`; `guarantee_obligations`; `guarantee_events` | `GuaranteeSupport.Record` / `GuaranteeSupportRecorded`; no guarantee-issuance command | `/guarantee-support/*` | AT-022 |
| FR-FIN-001 | BR-011;BR-020 | §4.8; §9.3; §9.8; §6.2–6.3; §11.1 | Cashbook Ledger | `cashbook_accounts`; `cashbook_entries`; `cashbook_reconciliation_items` | `CashbookEntry.Record`; `CashbookEntry.Reverse`; `CashbookReconciliation.Resolve` / corresponding events | `/finance/cashbook/*`; `/finance/reconciliation/*` | AT-053 |
| FR-FIN-002 | BR-011;BR-019;BR-020 | §4.8; §9.4; §9.8; §6.2–6.3; §11.1 | Sales, Delivery and Payment Evidence | `sales_orders`; `delivery_acceptances`; `invoices`; `payment_evidence` | `SalesOrder.Record`; `DeliveryAcceptance.Record`; `Invoice.Record`; `PaymentEvidence.Record` / corresponding events | `/sales-orders/*`; `/delivery-acceptances/*`; `/invoices/*`; `/payment-evidence/*` | AT-072 |
| FR-FIN-003 | BR-011;BR-021 | §4.8; §9.8; §6.2–6.3; §11.1 | Project Budget and Actuals | `project_budgets`; `budget_versions`; `budget_lines`; actuals from source ledgers | `BudgetVersion.Create`; `PlanVariance.Record` / corresponding events | `/finance/budgets/*`; `/plan-variances/*` | AT-013;AT-033;AT-053 |
| FR-FIN-004 | BR-011;BR-021 | §4.8; §9.8; §6.2–6.3; §11.1 | Versioned Business Plan | `business_plan_versions`; `business_plan_assumptions`; source links to enterprise/site/project records | `BusinessPlanVersion.Create` / `BusinessPlanVersionCreated` | `/business-plans/*` | AT-076 |
| FR-FIN-005 | BR-011;BR-021 | §4.8; §9.8; §6.2–6.3; §11.1 | Capital, Operating and Working Capital Assumptions | `business_plan_assumptions`; `scenario_runs`; `project_budgets`; `budget_lines` | `BusinessPlanVersion.Create`; `Scenario.Run` / corresponding events | `/business-plans/*`; `/scenarios/*` | AT-076 |
| FR-FIN-006 | BR-011;BR-021 | §4.8; §9.8; §6.2–6.3; §11.1 | Sensitivity Scenario Engine | `scenario_runs`; versioned scenario assumptions/results | `Scenario.Run` / `ScenarioRunCompleted` | `/scenarios/*` | AT-076 |
| FR-FIN-007 | BR-011;BR-021 | §4.8; §9.8; §6.2–6.3; §11.1 | Plan Variance and Corrective Action | `plan_variances`; source actuals; approved plan version references | `PlanVariance.Record` / `PlanVarianceRecorded` | `/plan-variances/*` | AT-076 |
| FR-FIN-008 | BR-021 | §4.8; §9.8; §6.2–6.3; §11.1 | Financing Proposal Assumptions | `financing_proposals`; provenance labels and partner/source references | `FinancingProposal.Record` / `FinancingProposalRecorded` | `/financing-proposals/*` | AT-074 |
| FR-FIN-009 | BR-021 | §9.3; §9.8; §14; §15 | No Credit Scoring Constraint | No credit-score, creditworthiness-rating or lender-approval-prediction persistence object; prohibited output guard in finance service | Finance proposal validation and output-contract tests; no `CreditScore` command/event/API | `/financing-proposals/*` only; no scoring endpoint | AT-074 |
| FR-GEO-001 | BR-006 | §4.2; §4.6; §7.2; §7.4; §6.2–6.3; §11.1 | Land & Geography module | `sites`; `site_areas`; `land_use_authorities`; `land_threshold_policies`; `land_eligibility_assessments`; `land_eligibility_assessment_components` | `Site.Create`; `SiteArea.Create`; `LandUseAuthority.Record`; `LandEligibility.Assess` / corresponding events | `/sites/*`; `/site-areas/*`; `/land-use-authorities/*`; `/land-eligibility/assessments/*` | AT-006;AT-007;AT-012;AT-030;AT-060 |
| FR-GEO-002 | BR-006 | §4.2; §4.6; §7.2; §7.4; §6.2–6.3; §11.1 | Land & Geography module | `sites`; `site_areas`; `land_use_authorities`; `land_threshold_policies`; `land_eligibility_assessments`; `land_eligibility_assessment_components` | `Site.Create`; `SiteArea.Create`; `LandUseAuthority.Record`; `LandEligibility.Assess` / corresponding events | `/sites/*`; `/site-areas/*`; `/land-use-authorities/*`; `/land-eligibility/assessments/*` | AT-011;AT-030;AT-031;AT-059;AT-060;AT-078 |
| FR-GEO-003 | BR-006 | §4.2; §4.6; §7.2; §7.4; §6.2–6.3; §11.1 | Land & Geography module | `sites`; `site_areas`; `land_use_authorities`; `land_threshold_policies`; `land_eligibility_assessments`; `land_eligibility_assessment_components` | `Site.Create`; `SiteArea.Create`; `LandUseAuthority.Record`; `LandEligibility.Assess` / corresponding events | `/sites/*`; `/site-areas/*`; `/land-use-authorities/*`; `/land-eligibility/assessments/*` | AT-011;AT-031 |
| FR-GOV-001 | BR-003 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-046;AT-049;AT-069 |
| FR-GOV-002 | BR-014 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-038 |
| FR-GOV-003 | BR-014 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-067 |
| FR-GOV-004 | BR-014 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-067 |
| FR-GOV-005 | BR-014 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-068 |
| FR-GOV-006 | BR-014 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-068 |
| FR-GOV-007 | BR-014 | §4.5; §4.8; §6.2–6.4; §10; §11.1 | Human Transcript and Translation Review | `meeting_audio_records`; `audio_processing_jobs`; `transcript_versions`; `transcript_review_events`; `candidate_decisions` | `Audio.Upload`; `Audio.Process`; `Transcript.Review` / `AudioUploaded`; `AudioProcessed`; `TranscriptReviewed` | `/governance/transcripts/*/review`; `/audio-jobs/*` | AT-068 |
| FR-GOV-008 | BR-014 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-068 |
| FR-GOV-009 | BR-015 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-080 |
| FR-GOV-010 | BR-014;BR-015 | §4.5; §9.9; §10; §6.2–6.3; §11.1 | Governance & Policy module | `governance_profiles`; meeting/decision records; `policy_versions`; approval/audit records | `Meeting.Record`; `Audio.Upload`; `Audio.Process`; `Decision.Approve`; `Policy.Activate` / corresponding events | `/governance/*`; `/audio-jobs/*`; `/policies/{id}/activate` | AT-068 |
| FR-GVC-001 | BR-003 | §4.1; §4.5; §4.8; §6.2–6.3; §11.1 | Company Governance module | `company_governance_profiles`; `company_office_holders`; `ownership_interests`; `board_resolutions`; `authority_delegations`; `signing_mandates` | `CompanyOfficer.Record`; `BoardResolution.Record`; `AuthorityDelegation.Record`; `SigningMandate.Record` / corresponding events | `/enterprise-profiles/{id}/governance/*`; `/company-authority/*` | AT-044;AT-056;AT-058;AT-069 |
| FR-GVC-002 | BR-003 | §4.1; §4.5; §4.8; §6.2–6.3; §11.1 | Company Governance module | `company_governance_profiles`; `company_office_holders`; `ownership_interests`; `board_resolutions`; `authority_delegations`; `signing_mandates` | `CompanyOfficer.Record`; `BoardResolution.Record`; `AuthorityDelegation.Record`; `SigningMandate.Record` / corresponding events | `/enterprise-profiles/{id}/governance/*`; `/company-authority/*` | AT-045;AT-050;AT-069 |
| FR-GVC-003 | BR-003 | §4.1; §4.5; §4.8; §6.2–6.3; §11.1 | Company Governance module | `company_governance_profiles`; `company_office_holders`; `ownership_interests`; `board_resolutions`; `authority_delegations`; `signing_mandates` | `CompanyOfficer.Record`; `BoardResolution.Record`; `AuthorityDelegation.Record`; `SigningMandate.Record` / corresponding events | `/enterprise-profiles/{id}/governance/*`; `/company-authority/*` | AT-045;AT-046;AT-049;AT-069 |
| FR-ID-001 | BR-001;BR-004;BR-005 | §4.1; §4.8; §6.2–6.4; §7.3; §11.1 | Person Identity | `person_identities`; identity evidence/version references | `Person.Enrol` / `PersonEnrolled` | `/identity/*` | AT-001;AT-056 |
| FR-ID-002 | BR-001 | §4.1; §4.8; §6.2–6.4; §7.3; §11.1 | Identity and Legal-Form Model | `person_identities`; `enterprise_profiles`; `member_profiles`; tenant/workspace ownership references | `Person.Enrol`; `MemberProfile.Create`; `EnterpriseProfile.Register` / corresponding events | `/identity/*`; `/memberships/*`; `/enterprise-profiles/*` | AT-056 |
| FR-ID-003 | BR-005 | §4.1; §4.5; §4.8; §6.2–6.4; §7.3; §11.1 | Cooperative Registration and Authority | `enterprise_profiles`; `governance_profiles`; `memberships`; `person_enterprise_relationships`; `authority_delegations`; registration evidence | `EnterpriseProfile.Register`; `PersonEnterpriseRelationship.Record`; `AuthorityDelegation.Record`; `Membership.Create` / corresponding events | `/enterprise-profiles/*`; `/memberships/*`; `/governance/*` | AT-081 |
| FR-ID-004 | BR-005 | §4.1; §4.8; §6.2–6.4; §7.3; §11.1 | Cooperative Member Enrolment | `person_identities`; `memberships`; `member_profiles` | `Person.Enrol`; `Membership.Create`; `MemberProfile.Create` / corresponding events | `/identity/*`; `/memberships/*` | AT-001;AT-057 |
| FR-ID-005 | BR-004;BR-005 | §4.1; §4.8; §6.2–6.4; §7.3; §11.1 | Provisional Member Operating Profile | `member_profiles`; `person_identities`; `memberships`; no registered enterprise is implied | `MemberProfile.Create` / `MemberProfileCreated` | `/memberships/*`; member profile query | AT-002;AT-057 |
| FR-ID-006 | BR-005 | §4.1; §4.4; §4.8; §6.2–6.4; §7.3; §11.1 | Identity Value Provenance and Assurance | `person_identities`; `evidence_items`; `evidence_versions`; `evidence_acquisition_events`; `evidence_attestations`; `evidence_verifications` | `Evidence.Acquire`; `Evidence.Attest`; `Evidence.Verify` / corresponding events | `/identity/*`; `/evidence/*`; `/verifications/*` | AT-014;AT-023 |
| FR-ID-007 | BR-004 | §4.1; §4.5; §4.8; §6.2–6.4; §7.3; §11.1 | Owner-Assigned Profile Authority | `authority_delegations`; person/profile references; effective-dated role/scope and revocation history | `AuthorityDelegation.Record`; `AuthorityDelegation.Revoke` / `AuthorityDelegationRecorded`; `AuthorityDelegationRevoked` | `/identity/delegations/*`; server-side policy evaluation | AT-050 |
| FR-ID-008 | BR-003 | §4.5; §4.8; §6.2–6.4; §7.3; §11.1 | Company Governance Adapter | `company_governance_profiles`; `company_office_holders`; `ownership_interests`; `board_resolutions`; `authority_delegations`; `signing_mandates` | `CompanyOfficer.Record`; `BoardResolution.Record`; `AuthorityDelegation.Record`; `SigningMandate.Record` / corresponding events | `/enterprise-profiles/{id}/governance/*`; `/company-authority/*` | AT-049 |
| FR-ID-009 | BR-001;BR-012 | §4.1; §4.5; §4.8; §6.2–6.4; §7.3; §11.1 | Conditional Legal-Form Onboarding | `onboarding_cases`; `onboarding_person_requirements`; `requirement_catalogue_entries`; `requirement_applicability_assessments`; `enterprise_profiles`; `member_profiles` | `OnboardingCase.Start`; `RequirementApplicability.Evaluate`; `EnterpriseProfile.Register`; `MemberProfile.Create` / corresponding events | `/onboarding/cases/*`; `/requirement-catalogue/*`; `/compliance/applicability/*` | AT-003;AT-021;AT-058 |
| FR-ID-010 | BR-001;BR-012 | §4.1; §4.8; §6.2–6.4; §7.3; §11.1 | Verified Person–Enterprise Relationship | `person_identities`; `enterprise_profiles`; `person_enterprise_relationships` | `EnterpriseProfile.Register`; `PersonEnterpriseRelationship.Record` / `EnterpriseProfileRegistered`; `PersonEnterpriseRelationshipRecorded` | `/enterprise-profiles/*`; `/identity/*` | AT-003;AT-056 |
| FR-ID-011 | BR-001;BR-012 | §4.1; §4.5; §4.8; §6.2–6.4; §7.3; §11.1 | Independent Legal-Organisation Onboarding | `onboarding_cases`; `requirement_catalogue_entries`; `requirement_applicability_assessments`; `enterprise_profiles`; `governance_profiles` | `OnboardingCase.Start`; `RequirementApplicability.Evaluate`; `EnterpriseProfile.Register` / corresponding events | `/onboarding/cases/*`; `/enterprise-profiles/*`; `/requirement-catalogue/*` | AT-021;AT-027;AT-058 |
| FR-ID-012 | BR-005 | §4.1; §4.4; §4.8; §6.2–6.4; §7.3; §11.1 | Member Self-Attested Profile | `member_profiles`; `evidence_items`; `evidence_versions`; `evidence_acquisition_events`; source/actor/channel metadata | `MemberProfile.Update`; `Evidence.Acquire`; `Evidence.Attest` / `MemberProfileUpdated` and corresponding evidence events | `/memberships/*`; `/identity/*`; `/evidence/*` | AT-014;AT-023 |
| FR-ID-013 | BR-005 | §4.1; §4.4; §4.8; §6.2–6.4; §7.3; §11.1 | Cooperative Internal Verification | `member_profiles`; `evidence_items`; `evidence_versions`; `evidence_verifications`; verifier authority records | `Evidence.Verify` / `EvidenceVerified` | `/verifications/*`; `/memberships/*`; `/evidence/*` | AT-015;AT-023 |
| FR-ID-014 | BR-007 | §4.1–4.3; §4.8; §6.2–6.4; §7.3; §11.1 | Cooperative-Owned Project and Assignment | `projects`; `project_assignments`; `contribution_scope_versions`; `project_access_policies` | `Project.Create`; `ProjectAssignment.Create`; `ContributionScope.Activate` / corresponding events | `/projects/*`; `/projects/{id}/assignments/*`; `/contribution-scopes/*` | AT-005;AT-008;AT-025 |
| FR-ID-015 | BR-007 | §4.1–4.3; §4.8; §7.3; §11.1 | Member Project Workspace Projection | `projects`; `project_assignments`; `contribution_scope_versions`; owner and participant labels | `ProjectAssignment.Create`; `ContributionScope.Activate` / corresponding events; read projection | `/projects/{id}/assignments/*`; member workspace project query | AT-005;AT-025 |
| FR-ID-016 | BR-007 | §4.1–4.3; §4.8; §6.2–6.4; §7.3; §11.1 | Assignment Scope Enforcement | `project_assignments`; `contribution_scope_versions`; command authority/audit records | `ProjectAssignment.Create`; `ContributionScope.Activate`; `ContributionScope.Revoke` / corresponding events; scoped command authorization | `/projects/{id}/assignments/*`; `/contribution-scopes/*`; all project write APIs | AT-005;AT-008;AT-025 |
| FR-ID-017 | BR-001 | §4.1; §4.5; §4.8; §6.2–6.4; §7.3; §11.1 | Independent Applicant Enrolment | `onboarding_cases`; `enterprise_profiles`; `person_identities`; no project created by onboarding | `OnboardingCase.Start`; `EnterpriseProfile.Register` / corresponding events | `/onboarding/cases/*`; `/enterprise-profiles/*` | AT-027 |
| FR-ID-018 | BR-008 | §4.1–4.2; §4.8; §6.2–6.4; §7.3; §11.1 | Member-Owned Project Ownership | `projects.owner_profile_id`; `member_profiles`; `enterprise_profiles`; `project_access_policies` | `Project.Create`; `ProjectAccessPolicy.Set` / corresponding events | `/projects/*`; `/projects/{id}/access-policies/*` | AT-029;AT-062 |
| FR-ID-019 | BR-009;BR-030 | §3.1–3.3; §4.1; §4.7–4.8; §6.2–6.4; §7.3; §8.3; §9.5.1; §11.1–11.2 | Affiliate Cooperative and Project-Specific Disclosure | `enterprise_affiliations`; `affiliation_agreements`; `affiliation_events`; `disclosure_authorisations`; `projection_profiles`; `projection_runs`; `issued_packages` | `Affiliation.Propose`; `Affiliation.Approve`; `Affiliation.End`; `Disclosure.Authorise`; `Projection.Run`; `Package.Issue` / corresponding events | `/affiliations/*`; `/exchange/disclosures/*`; `/exchange/projection-runs/*`; `/exchange/packages/*` | AT-028;AT-062 |
| FR-ONB-001 | BR-001;BR-002;BR-012 | §4.5; §4.8; §6.2–6.4; §9.6; §11.1 | Applicant Category and Onboarding Case | `onboarding_cases`; `member_profiles`; `enterprise_profiles`; `requirement_catalogue_entries`; `requirement_applicability_assessments` | `OnboardingCase.Start`; `RequirementApplicability.Evaluate` / `OnboardingCaseStarted`; `RequirementApplicabilityEvaluated` | `/onboarding/cases/*`; `/requirement-catalogue/*`; `/compliance/applicability/*` | AT-002;AT-003;AT-021 |
| FR-ONB-002 | BR-002;BR-012 | §4.5; §4.8; §6.2–6.4; §9.6; §11.1 | Versioned Document Requirement Catalogue | `requirement_catalogue_entries`; `requirement_catalogue_versions`; `onboarding_cases`; `requirement_applicability_assessments` | `RequirementCatalogueEntry.Publish`; `RequirementApplicability.Evaluate` / corresponding events | `/requirement-catalogue/*`; `/onboarding/cases/*`; `/compliance/applicability/*` | AT-003;AT-058 |
| FR-ONB-003 | BR-002;BR-012 | §4.1; §4.5; §4.8; §6.2–6.4; §7.3; §9.6; §11.1 | Multi-Person KYC Review Loop | `onboarding_cases`; `onboarding_person_requirements`; `kyc_review_cycles`; `person_identities`; evidence references | `OnboardingPersonRequirement.Assign`; `KycReview.RequestInformation`; `KycReview.SubmitInformation`; `KycReview.Complete` / corresponding events | `/onboarding/cases/{id}/persons/*`; `/onboarding/cases/*` | AT-021;AT-044 |
| FR-ONB-004 | BR-013 | §4.5; §4.8; §6.2–6.4; §7.3; §9.6; §11.1 | Bank/Wallet Account Ownership Verification | `bank_account_verifications`; `onboarding_cases`; `enterprise_profiles`; evidence references | `BankAccount.Verify` / `BankAccountVerified` | `/onboarding/bank-account-verifications/*`; lender workflow gate | AT-047 |
| FR-ONB-005 | BR-013 | §4.5; §4.8; §6.2–6.4; §7.3; §9.6; §11.1 | Scoped Credit-Bureau and Financial-Statement Consent | `credit_bureau_consents`; `onboarding_cases`; consent evidence and revocation history | `CreditBureauConsent.Record`; `CreditBureauConsent.Revoke` / corresponding events | `/onboarding/credit-bureau-consents/*`; lender workflow gate | AT-047 |
| FR-ONB-006 | BR-002 | §4.1; §4.5; §4.8; §6.2–6.4; §9.6; §11.1 | Configurable TPIN Gate | `onboarding_cases`; `requirement_catalogue_entries`; `requirement_applicability_assessments`; member/enterprise profile status | `OnboardingCase.Start`; `RequirementApplicability.Evaluate` / corresponding events; no universal TPIN hard gate | `/onboarding/cases/*`; `/compliance/applicability/*` | AT-002 |
| FR-OPS-001 | BR-011;BR-017 | §4.8; §9.7; §6.2–6.3; §11.1 | Procurement Request and Order | `procurement_requests`; `purchase_orders`; `purchase_order_lines`; `supplier_profiles` | `PurchaseRequest.Record`; `PurchaseOrder.Approve` / corresponding events | `/procurement/requests/*`; `/purchase-orders/*` | AT-051 |
| FR-OPS-002 | BR-011;BR-017 | §4.8; §9.7; §6.2–6.3; §11.1 | Receipt and Supplier Invoice | `goods_receipts`; `goods_receipt_lines`; `supplier_invoices`; `purchase_orders` | `GoodsReceipt.Record`; `GoodsReceipt.Inspect`; `SupplierInvoice.Record` / corresponding events | `/goods-receipts/*`; `/supplier-invoices/*` | AT-051 |
| FR-OPS-003 | BR-011;BR-017 | §4.8; §9.7; §6.2–6.3; §11.1 | Inventory Movement Ledger | `inventory_items`; `inventory_locations`; `inventory_lots`; `inventory_movements` | `InventoryMovement.Record` (correction by compensating movement) / `InventoryMovementRecorded` | `/inventory/*` | AT-077 |
| FR-OPS-004 | BR-011;BR-017 | §4.8; §9.7; §6.2–6.3; §11.1 | Input Issue and Acknowledgement | `input_issues`; `inventory_movements`; project/activity/member references | `InputIssue.Record` / `InputIssued` | `/input-issues/*` | AT-077 |
| FR-OPS-005 | BR-011;BR-018 | §4.8; §9.7; §6.2–6.3; §11.1 | Asset Register and Lifecycle | `assets`; `asset_lifecycle_events` | `Asset.Register`; `AssetLifecycle.Record` / corresponding events | `/assets/*` | AT-052 |
| FR-OPS-006 | BR-011;BR-018 | §4.8; §9.7; §6.2–6.3; §11.1 | Site and Equipment Assessment | `site_assessments`; `equipment_quotes`; `equipment_installations`; `maintenance_events` | `SiteAssessment.Record`; `EquipmentQuote.Record`; `EquipmentInstallation.Record`; `Maintenance.Record` / corresponding events | `/site-assessments/*`; `/equipment-quotes/*`; `/equipment-installations/*`; `/maintenance/*` | AT-052;AT-073 |
| FR-OPS-007 | BR-011;BR-016 | §4.2–4.3; §4.8; §9.1; §9.7; §6.2–6.3; §11.1 | Production Plan and Field Activity | `production_cycles`; `production_plans`; `activities`; `activity_locations`; `activity_participants`; `member_contributions` | `ProductionPlan.Version`; `Activity.Record`; `ActivityLocation.Link`; `ActivityParticipant.Link` / corresponding events | `/production-cycles/*`; `/production-plans/*`; `/activities/*` | AT-009;AT-012 |
| FR-OPS-008 | BR-011;BR-016 | §4.8; §9.7; §6.2–6.3; §11.1 | Harvest Lot and Quality Traceability | `harvest_lots`; `lot_transformations`; `quality_samples`; `delivery_batches` | `HarvestLot.Record`; `QualitySample.Record`; `DeliveryBatch.Record` / corresponding events | `/harvest-lots/*`; `/quality-samples/*`; `/delivery-batches/*` | AT-077 |
| FR-OPS-009 | BR-011;BR-016 | §6.1; §6.4; §9.1; §14; §15 | Operational Event Time and Source | Operational records in the owning domain tables; no standalone persistence entity | All operational commands preserve the command-envelope and audit fields `occurred_at`, `recorded_at` and `source_device`, with corresponding audit events | All operational write APIs and offline sync endpoints | AT-077 |
| FR-PRJ-001 | BR-006 | §4.2; §4.8; §6.2–6.3; §11.1 | Project & Site Registration | `sites`; `site_areas`; `land_use_authorities` | `Site.Create`; `SiteArea.Create`; `LandUseAuthority.Record` / corresponding events | `/sites/*`; `/site-areas/*`; `/land-use-authorities/*` | AT-078 |
| FR-PRJ-002 | BR-006 | §4.2; §4.8; §6.2–6.3; §11.1 | Site Area Management | `sites`; `site_areas`; `boundary_history` | `SiteArea.Create`; `SiteArea.BoundaryChange` / corresponding events | `/sites/{id}/areas/*`; `/site-areas/*` | AT-078 |
| FR-PRJ-003 | BR-006 | §4.2; §4.6; §7.4; §6.2–6.3; §11.1 | Project Lifecycle & Eligibility | `projects.owner_profile_id`; `projects.created_by_actor_id`; `project_sites`; `land_eligibility_assessments`; `land_threshold_policies` | `Project.Create`; `LandEligibility.Assess`; `Project.Activate` / `ProjectCreated`; `LandEligibilityAssessed`; `ProjectActivated` | `/projects/*`; `/land-eligibility/assessments/*`; `/projects/{id}/activate` | AT-006;AT-030;AT-059 |
| FR-PRJ-004 | BR-006 | §4.2; §4.6; §7.4; §6.2–6.3; §11.1 | Project-Site Association | `project_sites.site_use_role`; `project_site_areas.area_use_role`; `land_use_authorities`; `land_eligibility_assessment_components` | `ProjectSite.Link`; `ProjectSiteArea.Link`; `LandEligibility.Assess` when role is core/both / corresponding events | `/projects/{id}/sites/*`; `/projects/{id}/site-areas/*`; `/land-eligibility/assessments/*` | AT-006;AT-007;AT-030;AT-059;AT-061 |
| FR-PRJ-005 | BR-007 | §4.2; §4.8; §6.2–6.3; §11.1 | Project Configuration | `projects`; `project_funding_arrangements`; `project_budgets`; `project_responsible_parties` | `Project.Configure` / `ProjectConfigured` | `/projects/*`; `/projects/{id}/funding/*`; `/projects/{id}/responsible-parties/*` | AT-013;AT-061 |
| FR-PRJ-006 | BR-010 | §4.2–4.3; §4.8; §6.2–6.3; §9.1–9.2; §11.1 | Project Activity Context | `activities`; `shared_allocations`; `shared_allocation_lines` | `Activity.Record`; `SharedAllocation.Create` / `ActivityRecorded`; `SharedAllocationCreated` | `/activities/*`; `/shared-allocations/*` | AT-004;AT-010 |
| FR-PRJ-007 | BR-010 | §4.2–4.3; §4.8; §9.2; §9.7–9.8; §11.1 | Shared Resource Allocation | `shared_allocations`; `shared_allocation_lines`; `assets`; `inventory_movements`; `cashbook_entries` | `SharedAllocation.Create`; `SharedAllocation.Adjust` / `SharedAllocationCreated`; `SharedAllocationAdjusted` | `/shared-allocations/*` | AT-010;AT-033;AT-061 |
| FR-PRJ-008 | BR-006;BR-007;BR-010 | §4.2; §4.8; §6.2–6.4; §11.1 | Project Lifecycle | `projects`; `project_lifecycle_events`; `project_sites`; `land_use_authorities`; `land_eligibility_assessments` | `Project.Activate`; `Project.StatusTransition` / `ProjectActivated`; `ProjectStatusChanged` | `/projects/{id}/activate`; `/projects/{id}/lifecycle` | AT-079 |
| FR-PRJ-009 | BR-007 | §4.2; §4.8; §7.3; §8.2; §11.1 | Project Access Policy | `project_access_policies`; `project_assignments`; `contribution_scope_versions`; `disclosure_authorisations` | `ProjectAccessPolicy.Set`; `ProjectAssignment.Create`; `ContributionScope.Activate` / corresponding events | `/projects/{id}/access-policies/*`; `/projects/{id}/assignments/*` | AT-005;AT-028;AT-029;AT-079 |
| FR-PRJ-010 | BR-007 | §4.2; §4.8; §6.2; §8.2; §11.1 | Cooperative Project and Member Assignment | `projects`; `project_sites`; `project_assignments`; `contribution_scope_versions` | `ProjectSite.Link`; `ProjectAssignment.Create`; `ContributionScope.Activate` / corresponding events | `/projects/{id}/sites/*`; `/projects/{id}/assignments/*` | AT-005;AT-008;AT-025;AT-026;AT-034;AT-035;AT-079 |
| FR-PRJ-011 | BR-009 | §3; §4.7–4.8; §8.3; §11.2 | Source-Generated Project Projection | `disclosure_authorisations`; `projection_profiles`; `projection_runs`; `issued_packages` | `Disclosure.Authorise`; `Projection.Run`; `Package.Issue` / corresponding events | `/exchange/disclosures/*`; `/exchange/projection-profiles/*`; `/exchange/projection-runs/*`; `/exchange/packages/*` | AT-028;AT-063 |
| FR-PRJ-012 | BR-022 | §3.3; §4.7–4.8; §6.2–6.4; §7.3; §8.5; §11.2 | TA/Remediation Project Workflow | `ta_remediation_cases`; `provider_assignments`; `provider_submissions`; `projection_runs`; `imported_packages` | `TARemediationCase.Create`; `ProviderAssignment.Create`; `ProviderAssignment.Revoke`; `ProviderSubmission.Create`; `Submission.Review` / corresponding events | `/provider/assignments/*`; `/provider/tasks/*`; `/provider/submissions/*` | AT-066 |
| FR-SCP-001 | BR-007;BR-025 | §4.3; §4.8; §6.2–6.3; §8.2; §12; §11.1 | Participation & Scope module | `project_assignments`; `contribution_scope_versions` | `ProjectAssignment.Create`; `ContributionScope.Activate`; `ContributionScope.Revoke` / corresponding events | `/projects/{id}/assignments/*`; `/contribution-scopes/*` | AT-026;AT-057 |
| FR-SCP-002 | BR-007;BR-025 | §4.3; §4.8; §6.2–6.3; §8.2; §12; §11.1 | Participation & Scope module | `project_assignments`; `contribution_scope_versions` | `ProjectAssignment.Create`; `ContributionScope.Activate`; `ContributionScope.Revoke` / corresponding events | `/projects/{id}/assignments/*`; `/contribution-scopes/*` | AT-026;AT-034 |
| FR-SCP-003 | BR-007;BR-025 | §4.3; §4.8; §6.2–6.3; §8.2; §12; §11.1 | Participation & Scope module | `project_assignments`; `contribution_scope_versions` | `ProjectAssignment.Create`; `ContributionScope.Activate`; `ContributionScope.Revoke` / corresponding events | `/projects/{id}/assignments/*`; `/contribution-scopes/*` | AT-026 |
| FR-SCP-004 | BR-007;BR-025 | §4.3; §4.8; §6.2–6.3; §8.2; §12; §11.1 | Participation & Scope module | `project_assignments`; `contribution_scope_versions` | `ProjectAssignment.Create`; `ContributionScope.Activate`; `ContributionScope.Revoke` / corresponding events | `/projects/{id}/assignments/*`; `/contribution-scopes/*` | AT-035 |
| FR-SCP-005 | BR-007;BR-025 | §4.3; §4.8; §6.2–6.3; §8.2; §12; §11.1 | Participation & Scope module | `project_assignments`; `contribution_scope_versions` | `ProjectAssignment.Create`; `ContributionScope.Activate`; `ContributionScope.Revoke` / corresponding events | `/projects/{id}/assignments/*`; `/contribution-scopes/*` | AT-026;AT-034 |
| FR-TA-001 | BR-022;BR-027 | §3.3; §4.7–4.8; §6.2–6.4; §7.3; §8.5; §11.2 | TA/Remediation Case and Provider Assignment | `ta_remediation_cases`; `provider_assignments`; `disclosure_authorisations`; opaque task/exchange references | `TARemediationCase.Create`; `ProviderAssignment.Create` / `TARemediationCaseCreated`; `ProviderAssignmentCreated` | `/provider/assignments/*`; `/provider/tasks/*`; `/exchange/disclosures/*` | AT-066;AT-075 |
| FR-TA-002 | BR-022;BR-027 | §3.3; §4.7–4.8; §6.2–6.4; §7.3; §8.3–8.5; §11.2 | Provider-Side Task Workspace | `provider_assignments`; `projection_runs`; `issued_packages`; `imported_packages`; task-scoped materials | `ProviderAssignment.Create`; `Projection.Run`; `Package.Issue`; `Package.Import` / corresponding events | `/provider/tasks/*`; `/recipient/projections/*`; `/recipient/packages/*` | AT-066;AT-075 |
| FR-TA-003 | BR-022;BR-027 | §3.3; §4.7–4.8; §6.2–6.4; §7.3; §8.5; §11.2 | Provider Submission and Beneficiary Review | `provider_assignments`; `provider_submissions`; source-side review/audit events | `ProviderSubmission.Create`; `Submission.Review` / `ProviderSubmissionReceived`; `ProviderSubmissionReviewed` | `/provider/submissions/*`; source-side cooperative workflow | AT-054;AT-066 |
| FR-TA-004 | BR-022;BR-027 | §3.3; §4.7–4.8; §6.2–6.4; §7.3; §8.5; §11.2 | Provider Assignment Expiry and Revocation | `provider_assignments`; `provider_submissions`; disclosure authorisation status and access history | `ProviderAssignment.Revoke`; `Disclosure.Revoke` / `ProviderAssignmentRevoked`; `DisclosureRevoked` | `/provider/assignments/*`; `/exchange/disclosures/*`; `/provider/tasks/*` | AT-066 |
| FR-TA-005 | BR-022;BR-027 | §3.3; §4.1; §4.4; §4.7–4.8; §6.2–6.4; §8.5; §11.2 | Assisted Capture Attribution | `provider_submissions`; evidence acquisition metadata; submitter/confirming actor and source/channel | `ProviderSubmission.Create`; `Evidence.Acquire`; explicit beneficiary confirmation where applicable / corresponding events | `/provider/submissions/*`; `/evidence/*` | AT-054 |
| FR-TEN-001 | BR-009;BR-023;BR-027 | §3; §4.7; §7.3; §8; §14; §11.2 | Tenant Security module | Tenant composite keys, RLS policies, disclosure authorisations, audit events; no foreign source-row references | Policy evaluation and tenant-boundary middleware / access-denied audit events | All tenant-local APIs; `/exchange/disclosures/*`; `/exchange/projection-profiles/*`; `/exchange/projection-runs/*`; `/exchange/packages/*`; `/recipient/projections/*`; `/recipient/packages/*`; `/recipient/indicator-packages/*`; `/provider/tasks/*`; `/provider/submissions/*` | AT-041;AT-060;AT-063;AT-064 |
| FR-XCH-001 | BR-009;BR-023;BR-027 | §3.1–3.3; §4.7–4.8; §8.3–8.5; §11.2; §6.2–6.3 | Exchange & Reporting module | `disclosure_authorisations`; `projection_profiles`; `projection_runs`; `issued_packages`; `imported_packages`; `provider_submissions` | `Disclosure.Authorise`; `Projection.Run`; `Package.Issue`; `Package.Import`; `ProviderSubmission.Create`; `Submission.Review` / corresponding events | `/exchange/disclosures/*`; `/exchange/projection-profiles/*`; `/exchange/projection-runs/*`; `/exchange/packages/*`; `/recipient/projections/*`; `/recipient/packages/*`; `/recipient/indicator-packages/*`; `/provider/submissions/*` | AT-028;AT-042;AT-055;AT-063;AT-064 |
| FR-XCH-002 | BR-009;BR-023;BR-027 | §3.1–3.3; §4.7–4.8; §8.3–8.5; §11.2; §6.2–6.3 | Exchange & Reporting module | `disclosure_authorisations`; `projection_profiles`; `projection_runs`; `issued_packages`; `imported_packages`; `provider_submissions` | `Disclosure.Authorise`; `Projection.Run`; `Package.Issue`; `Package.Import`; `ProviderSubmission.Create`; `Submission.Review` / corresponding events | `/exchange/disclosures/*`; `/exchange/projection-profiles/*`; `/exchange/projection-runs/*`; `/exchange/packages/*`; `/recipient/projections/*`; `/recipient/packages/*`; `/recipient/indicator-packages/*`; `/provider/submissions/*` | AT-042;AT-055 |
| FR-XCH-003 | BR-009;BR-023;BR-027 | §3.1–3.3; §4.7–4.8; §8.3–8.5; §11.2; §6.2–6.3 | Exchange & Reporting module | `disclosure_authorisations`; `projection_profiles`; `projection_runs`; `issued_packages`; `imported_packages`; `provider_submissions` | `Disclosure.Authorise`; `Projection.Run`; `Package.Issue`; `Package.Import`; `ProviderSubmission.Create`; `Submission.Review` / corresponding events | `/exchange/disclosures/*`; `/exchange/projection-profiles/*`; `/exchange/projection-runs/*`; `/exchange/packages/*`; `/recipient/projections/*`; `/recipient/packages/*`; `/recipient/indicator-packages/*`; `/provider/submissions/*` | AT-043 |
| FR-XCH-004 | BR-009;BR-023;BR-027 | §3.1–3.3; §4.7–4.8; §8.3–8.5; §11.2; §6.2–6.3 | Exchange & Reporting module | `disclosure_authorisations`; `projection_profiles`; `projection_runs`; `issued_packages`; `imported_packages`; `provider_submissions` | `Disclosure.Authorise`; `Projection.Run`; `Package.Issue`; `Package.Import`; `ProviderSubmission.Create`; `Submission.Review` / corresponding events | `/exchange/disclosures/*`; `/exchange/projection-profiles/*`; `/exchange/projection-runs/*`; `/exchange/packages/*`; `/recipient/projections/*`; `/recipient/packages/*`; `/recipient/indicator-packages/*`; `/provider/submissions/*` | AT-043;AT-065 |
| NFR-AUD-001 | BR-024 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | AT-071;AT-083;NAT-004 |
| NFR-AV-001 | BR-026 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | NAT-008 |
| NFR-I18N-001 | BR-014 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | AT-067;NAT-013 |
| NFR-MAINT-001 | BR-026 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | AT-070;AT-071;NAT-016 |
| NFR-OBS-001 | BR-029 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | AT-083;NAT-014 |
| NFR-OFF-001 | BR-025 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | AT-035;NAT-005 |
| NFR-OFF-002 | BR-025 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | AT-035;NAT-006 |
| NFR-PERF-001 | BR-025 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | NAT-009 |
| NFR-PORT-001 | BR-024;BR-026 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | AT-020;NAT-015 |
| NFR-PRV-001 | BR-024 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | AT-019;AT-082;NAT-003 |
| NFR-REC-001 | BR-026 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | NAT-010 |
| NFR-REL-001 | BR-025 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | NAT-007 |
| NFR-SCALE-001 | BR-001;BR-006;BR-010;BR-027 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | NAT-011 |
| NFR-SEC-001 | BR-001;BR-002;BR-024;BR-027 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | NAT-001 |
| NFR-SEC-002 | BR-027 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | NAT-002 |
| NFR-UX-001 | BR-012;BR-014;BR-025;BR-027 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | NAT-012 |
| SEC-ACC-001 | BR-009;BR-027 | §7.3; §8; §14; §15 | Security & Access Control | RLS policies; composite tenant keys; policy/authority records; audit events | Server-side policy evaluation; access-denied/audit events; no UI-only authorization | All API/command/query/job/cache/event/export/import paths | AT-019;AT-029;AT-041 |
| SEC-ACC-002 | BR-007 | §7.3; §8; §14; §15 | Security & Access Control | RLS policies; composite tenant keys; policy/authority records; audit events | Server-side policy evaluation; access-denied/audit events; no UI-only authorization | All API/command/query/job/cache/event/export/import paths | AT-005;AT-062 |
| SEC-ACC-003 | BR-009;BR-023;BR-027 | §7.3; §8; §14; §15 | Security & Access Control | RLS policies; composite tenant keys; policy/authority records; audit events | Server-side policy evaluation; access-denied/audit events; no UI-only authorization | All API/command/query/job/cache/event/export/import paths | AT-028;AT-041;AT-064 |
| SEC-ACC-004 | BR-022;BR-027 | §7.3; §8; §14; §15 | Security & Access Control | RLS policies; composite tenant keys; policy/authority records; audit events | Server-side policy evaluation; access-denied/audit events; no UI-only authorization | All API/command/query/job/cache/event/export/import paths | AT-066;AT-075 |
| SEC-ACC-005 | BR-012 | §7.3; §8; §14; §15 | Security & Access Control | RLS policies; composite tenant keys; policy/authority records; audit events | Server-side policy evaluation; access-denied/audit events; no UI-only authorization | All API/command/query/job/cache/event/export/import paths | AT-019;AT-044;AT-064 |
| SEC-ACC-006 | BR-024 | §7.3; §8; §14; §15 | Security & Access Control | RLS policies; composite tenant keys; policy/authority records; audit events | Server-side policy evaluation; access-denied/audit events; no UI-only authorization | All API/command/query/job/cache/event/export/import paths | AT-083 |
| SEC-ACC-007 | BR-024;BR-026 | §7.3; §8; §14; §15 | Security & Access Control | RLS policies; composite tenant keys; policy/authority records; audit events | Server-side policy evaluation; access-denied/audit events; no UI-only authorization | All API/command/query/job/cache/event/export/import paths | AT-039;AT-082 |
| SEC-ACC-008 | BR-027 | §7.3; §8; §14; §15 | Security & Access Control | RLS policies; composite tenant keys; policy/authority records; audit events | Server-side policy evaluation; access-denied/audit events; no UI-only authorization | All API/command/query/job/cache/event/export/import paths | AT-024;AT-029;AT-041;AT-046 |

# 22. Work-package ownership and dependency map

| Requirement family / scope | Single owning WP | Supporting WPs (dependencies only) |
|---|---|---|
| Tenant baseline, domain invariants (DOM-001–010), command/audit conventions, trace gate | WP-V5-00 | All later WPs |
| FR-ID, FR-ONB, identity/legal-form/member onboarding | WP-V5-01 | WP-V5-00 |
| FR-PRJ geography/lifecycle, FR-GEO, land-use authority and 5 ha creator-site eligibility | WP-V5-02 | WP-V5-00; WP-V5-01 |
| FR-ACT, FR-SCP, project assignment, contribution scope and shared allocation | WP-V5-03 | WP-V5-01; WP-V5-02 |
| FR-EVD evidence and assurance | WP-V5-04 | WP-V5-00; WP-V5-01 |
| FR-GOV, FR-GVC governance/audio/company authority and policy activation | WP-V5-05 | WP-V5-01; WP-V5-04 |
| FR-CMP-001–007 compliance catalogue, applicability, obligations, findings and development actions; FR-OPS-001–009 operations; FR-FIN-001–009 finance/planning; FR-EXT-001–004 buyer/supplier workflows | WP-V5-06 | WP-V5-01; WP-V5-02; WP-V5-03; WP-V5-04; WP-V5-05 |
| FR-EXT-005–010 institutional/provider exchange, lender/sponsor workflows, affiliation and guarantee-support records; FR-TEN, FR-XCH, FR-TA | WP-V5-07 | WP-V5-00; WP-V5-01; WP-V5-04; WP-V5-06 |
| NFR, SEC-ACC, final hardening and operational release gates | WP-V5-08 | WP-V5-00 through WP-V5-07 |

The work-package split is requirement-specific: buyer/supplier operational records (`FR-EXT-001–004`) belong to WP-V5-06; controlled disclosure, institutional/provider workflows, affiliation and guarantee-support records (`FR-EXT-005–010`) belong to WP-V5-07. This corrects the prior broad `FR-EXT` allocation. Compliance catalogue and development-action requirements (`FR-CMP-001–007`) are explicitly owned by WP-V5-06, with legal-form, evidence and governance foundations as dependencies.

Every PRS requirement has one primary implementation owner. A supporting WP is a dependency/integration participant, not a second owner. The QA card assignment in PRS §14.3 is the test ownership map; this table is the implementation ownership map. Downstream work-package cards and the Master Traceability Matrix must be regenerated from these maps.


## v2.0 Audit-Remediation Revision Note

This revision replaces generic onboarding, identity, provider-assignment and evidence command mappings with explicit persistence and command/event contracts; corrects the DOM-001–009 and FR-ID-001–019 design mappings; adds the missing transcript-review and evidence custody/integrity/hold/disposition commands; and aligns WP-V5-06 dependencies across §§16.1 and 22. Owner-reserved decisions and quantitative NFR approval gates remain open; this revision does not constitute approval or implementation evidence.
## R001 post-exit identity remediation addendum

R001 preserves `person_enterprise_relationships` as the canonical identity relationship and adds `person_enterprise_authority_versions` as its append-only, tenant-scoped authority history. Each authority version carries the role, effective interval, status, source and exact `evidence_versions.id`. Inserts reject an evidence version owned by another tenant. The API resolver selects the latest version per relationship and requires exactly one active, in-period relationship for the requested role, an admission record, and no open dispute. Conflicts, missing evidence, disputes and out-of-period authority return a denial reason.

Member account/profile binding is a projection over an existing active `user_person_links` record and active membership profile. It does not provision identity or legal entities. Binding and revocation versions are recorded in `identity_member_account_bindings`; app-role grants are SELECT/INSERT only and RLS is forced to the transaction tenant. User-facing invite, recovery and identity-proof workflows remain outside this bounded R001 contract.

R001 adds the effective-time resolver to company-governance and delegation authorization paths. The historical WP01 candidate and its 21-scenario start-gate contract remain preserved; R001 acceptance and evidence use separate `re-entry/r001` namespaces.
