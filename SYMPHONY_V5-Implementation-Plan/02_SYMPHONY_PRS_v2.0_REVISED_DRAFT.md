# SYMPHONY — Product Requirements Specification (PRS)

**Document ID:** SYMPHONY-PRS-001  
**Version:** 2.0 DRAFT — reconciled product requirements  
**Date:** 14 December 2026  
**Status:** Controlled draft for owner review; not yet approved as a complete document  
**Lineage:** Carries forward the 13 December 2026 v2.0 baseline and applies the 14 December 2026 audit-remediation corrections in AUDIT_REPORT-2.md; preserves v1.4–v1.9 lineage and the product-owner clarification closing the 5 ha project-initiation eligibility rule. v1.4/v1.5 remain historical source inputs; v1.7 downstream working drafts are superseded and are not normative.  
**Parent / authority:** SYMPHONY-BRD-001 v2.0 REVISED DRAFT; BRD governs business outcomes.  
**Purpose:** Testable functional and non-functional product requirements, domain rules, workflows, information requirements, permissions, state models and executable acceptance specifications.  
**Audience:** Product owner, solution architect, engineering, QA, security/privacy, pilot operations and implementation partners.

| Document control | Value |
|---|---|
| Document ID | SYMPHONY-PRS-001 |
| Version | 2.0 DRAFT |
| Baseline date | 13 December 2026 |
| Status | Owner-directed consolidated draft; review and approval outstanding |
| Supersedes | PRS v1.9 DRAFT upon approval; preserves v1.6/v1.8 lineage in the change history |
| Source baseline | `SYMPHONY_V5_Specification_Pack_v1.4_REVISION` and `Symphony-V5-Documentation_V1.5` supplied archives, plus the supplied `Prototype.zip` for repository facts where relevant |
| Precedence | BRD governs business outcomes; PRS governs product behaviour; SDD governs technical design. No downstream artefact may silently override these documents. |

**Status and evidence rule:** A requirement being specified does not mean it is implemented. Repository presence does not prove runtime behaviour. A design decision does not establish legal validation, partner commitment, conformity assessment or certification. Repository claims are limited to the exact supplied Prototype.zip snapshot and static inspections recorded in SDD v2.0.

**v2.0 reconciliation summary:** Adds explicit semantic BRD-to-PRS decomposition for all 30 BRs; closes the 5 ha eligibility rule; classifies NFR acceptance as quantitative, binary/structural or policy-dependent without inventing numerical targets; and preserves BR-028 as a non-software commercial workstream.

# 1. Product scope and outcomes

Symphony provides enterprise workspaces, evidence capture and controlled institutional workflows for cooperatives, natural persons, registered businesses, companies and other properly constituted organisations. The platform supports real operating activity and the evidence arising from it. It does not become the lender, buyer, equipment financier, statutory regulator, independent verifier or guarantor merely by recording information or workflows.

| Product outcome | Required observable result |
|---|---|
| Person, enterprise and legal identity | Natural persons, registered business profiles, legal entities, membership, ownership, affiliation and tenant boundaries are distinct and evidenced. |
| Project geography | Projects may span multiple non-contiguous sites and activity areas; sites may host multiple projects. The same cardinality applies in the pilot. |
| Member and activity participation | Projects have explicit participant assignments; activities may span multiple locations and members; contributions, outputs, costs and evidence are separately attributable. |
| Evidence and assurance | Self-attestation, cooperative internal verification and independent verification are distinct; provenance, acquisition, custody, integrity, versioning and disclosure are retained. |
| Tenant-isolated institutional visibility | External parties receive source-generated projections and/or recipient-owned packages, never direct source-tenant access. |
| Enterprise development | Training, technical assistance, remediation, governance and business planning connect to actual operating records without external providers taking control of source records. |
| Pilot validation | Four cooperatives and associated farmers can run the agreed workflows using the full many-to-many model and governed evidence/exchange controls. |

# 2. Scope, releases and capability states

P0/P1/P2 priority and pilot measurement scope are not synonymous with implementation or access state. P2 capabilities are part of the V5 product design and implementation baseline unless a specific requirement says otherwise. P2 identifies capabilities outside the initial pilot journeys, KPIs and target measurables. Their workflows may be used where the relevant user, organisation and transaction satisfy all applicable identity, authority, agreement, consent, purpose and permission requirements. A P2 capability may have separate legal or commercial activation conditions for live transactions; those conditions must be represented explicitly and must not be inferred merely from pilot exclusion. A feature flag may control product availability only where a specific approved product/security decision requires it.



| Scope class | Included capabilities | Release treatment |
| --- | --- | --- |
| Pilot-enabled (P0) | Cooperative enrolment; member/person identity; membership; tenant-local member operating profile (sole-proprietor-style, not a registered enterprise); many-to-many site/project/activity model; explicit project assignment; core governance and meeting evidence; project operations; inventory/assets; cashbook/finance; development/TA; evidence/audit; approved buyer/supplier workflows. Projects are created separately from member enrolment. | Build and enable for pilot, subject to phase gates. |
| Required V5 product capability; outside pilot scope and KPIs (P2) | Independent registered business-name/sole-proprietor profile self-registration; company onboarding/governance; broader legal-form catalogues; independent project-to-cooperative observational affiliation; SME-to-SME affiliation; lender matching; guarantee workflows; full lender origination; independent enterprise institutional journeys. | Build the complete product workflow and enforce its ordinary permission, authority, agreement and consent requirements. Exclude its use and outcomes from pilot scope/KPIs. Any separately defined activation approval remains applicable to live legal/commercial transactions, not as a blanket substitute for user authorisation. |
| Configurable / external dependency | Legal and lender document checklists; TPIN gates; buyer quality thresholds; financing eligibility and terms; site/asset contribution; reporting indicators; retention and data-sharing terms. | Admin/catalogue/configuration with source, effective date and validation status. No invented defaults presented as verified. |
| Not Symphony's role | Making lending decisions, credit scoring, approving financing, buying produce as a trader, independently certifying legal compliance, deciding buyer acceptance, holding customer funds or issuing guarantees by affiliation alone. | Must be excluded from product outputs and user-facing claims. |




# 3. Actors, parties and access concepts

| Actor / party | Core responsibilities | Access principle |
|---|---|---|
| Natural person | Member, owner, director, officer, employee, participant, verifier or other human actor. | Person identity is distinct from the enterprise represented; access is through an authenticated user and verified capacity. |
| Cooperative | Owns/manages its organisation workspace, governance, member roster, cooperative projects and authorised operational records. | Controls its own projects and member records within applicable law; may observe member-owned projects in its own tenant under the defined affiliation model. |
| Member farmer / household | Person enrolled in a cooperative; contributes profile and operational information; may own a member project within the cooperative tenant. | Membership is not enterprise registration or project assignment; member contributions are scoped and attributable. |
| Registered sole-proprietor/business-name profile | Operating business profile registered through PACRA and linked to the proprietor. | Separate Symphony workspace/tenant where enrolled separately; the business-name record is not assumed to be a separate body corporate. |
| Limited company | Company incorporated under the Companies Act. | Separate legal person and tenant; authority follows company-specific directors, secretary, shareholder/beneficial-owner and delegation records. |
| Other organisation | NGO, non-profit, association, partnership, trust, SPV or other legal/organisational form. | Registration/constituting evidence and authority depend on the applicable statute and competent registrar; do not assume all have PACRA registration. |
| Technical assistance provider | Receives assigned remediation tasks, views required projections and submits proposed solutions/evidence. | No direct source-tenant access; operates in its own provider workspace and returns submissions through controlled exchange. |
| Independent verifier / VVB | Performs independently mandated verification within defined scope and competence. | Receives a scoped projection/evidence package; does not alter source records; verification authority and independence are recorded. |
| NABII / DFI / lender | Identifies remediation or verification needs, requests evidence, assesses and makes its own decisions. | Views source-generated reports/projections and recipient-owned packages; no direct cooperative data/platform access. |
| Buyer / off-taker | Provides requirements, orders, delivery and acceptance/payment records. | Contract-scoped projection and workflow; no general source-tenant access. |
| Equipment supplier / financier | Provides assessment, quotation, supply, installation, commissioning, maintenance and any separately documented financing. | Supplier and financier roles remain distinct; access is through scoped projections/submissions. |
| Sponsor / programme / union TA | Funds, monitors or coordinates programme activity and outcomes. | Receives indicator packages and permitted projections; aggregation runs on imported copies. |

# 4. Core domain model and business rules

## 4.1 Person, enterprise, membership and affiliation

A person is a natural-person identity, ordinarily evidenced by NRC or passport. The identifier is protected PII and is not the database primary key. Person records are tenant-local; no global cross-tenant person foreign key or ambient identity lookup is permitted. Where the same natural person participates in more than one tenant, each tenant maintains its own local identity representation and verifies the presented credential/relationship within its own authority context.

An enterprise/business profile is the operating record through which projects, activities, assets, finances and contracts are organised. It is not automatically a separate legal person. A PACRA-registered business name/sole-proprietor profile is a distinct business record and may have a separate Symphony workspace/tenant, but registration of a business name does not itself incorporate a body corporate. A company incorporated under the Companies Act is a separate legal person. Other organisations are classified by their actual legal constitution and competent registrar; PACRA is used only where PACRA is the registering authority. Legal reference baseline: Companies Act No. 10 of 2017, section 16 for a registered company's separate legal status; Registration of Business Names Act, 2011 (Act No. 16 of 2011), as amended by Act No. 24 of 2025 (effective 1 January 2026), for business-name registration; and NGO Act No. 16 of 2009, which recognises NGOs that may be corporate or unincorporated. This is a product-modelling baseline, not a legal opinion.

A cooperative member profile is a tenant-local operating profile within the cooperative tenant. It may support sole-proprietor-style operations but is not a registered legal enterprise and does not imply an obligation to formalise. Cooperative membership is a relationship between a person and cooperative; it is not project assignment, enterprise ownership or an external data-sharing grant.

Membership, project assignment, enterprise affiliation and information-exchange authorisation are separate relationships. Affiliation alone grants no source-tenant access, project control, guarantee authority or liability.

## 4.2 Site, project, plot/activity area and activity

A site is a tenant-owned representation of a real-world landholding or operating location. It may contain multiple plots/activity areas. A project may use multiple sites and multiple areas; a site may be used by multiple projects. These are many-to-many relationships represented by explicit, effective-dated associations. Project geography is not a single site-or-plot anchor.

A project has one owning enterprise/member operating profile context. Funding source, land owner, land-use authority holder, project owner, member participant and asset custodian are separate roles. A cooperative project may be created in the cooperative tenant because the cooperative secured the funding, while its geography spans multiple non-contiguous member farms. A separately funded dairy project may use the same farms but remains a distinct project with its own scope, budget, funding, activities, assets and outputs.

A site may host multiple projects. Within one tenant, projects may reference the same tenant-local Site record. Across tenants, the same physical place is represented by separate tenant-owned Site records; no cross-tenant foreign key or shared mutable Site record is allowed. A lessee enterprise may register its own tenant-local site/area representation for leased land and link its own project to it with lease/use authority evidence.

**Project-initiation land eligibility:** Before a project is initiated, the entity/profile creating that project must own or legally control one contiguous qualifying core site/landholding with area at least equal to the configured threshold (default 5 ha). Non-contiguous parcels or separate sites cannot be added together to reach the minimum. A single site/holding may comprise multiple adjoining parcels where the creator’s documented rights cover them and the combined land unit is contiguous. Overlapping geometry is unioned so shared ground is counted once. Leased land contributes only where the lease/licence/consent establishes the creator’s legal control and the leased parcel forms part of the same contiguous land unit whose unique area reaches the minimum. A standalone leased site may qualify only if it is itself one contiguous controlled site meeting the threshold; disconnected leased parcels cannot be added together. Spatial overlap does not establish legal control by itself; competing/unclear rights remain under review until resolved.

A project may also link additional, non-contiguous member/farmer sites as **activity hubs** where those members perform activities directly connected to the project. Activity hubs require their own recorded use authority for the relevant activities but are excluded from the 5 ha eligibility calculation. Eligible site area is not a proxy for cultivated, production or activity area. Each project-site association records whether the site is an eligibility core, an activity hub or both. Only areas explicitly designated as eligibility components of the creator-controlled contiguous core site are counted. The same qualifying site may support more than one project; each project must independently retain the creating entity’s authority basis and project-use association. Land-use rights/evidence are captured when the entity/site is enrolled and the site is recorded (for example title deed, Chief/Headman letter, lease, licence or consent); legal sufficiency is represented by a validation status, not assumed from the document label.

An activity belongs to one project context in the ordinary case. Where a single physical or financial activity/resource supports multiple projects, represent the source event once and use an explicit shared-allocation record with project allocation lines. Both patterns are supported concurrently. Independently, an activity may be associated with multiple locations and multiple members. A member may participate in multiple projects and activities.

## 4.3 Mandatory invariants

| ID | Invariant | Priority | Required verification |
|---|---|---|---|
| DOM-001 | Every ordinary operational activity, transaction, inventory movement, production event and asset-use event references one project context or an explicit shared-allocation record. | P0 | Unscoped write rejected; shared allocation reconciles and is auditable. |
| DOM-002 | Project and Site are many-to-many; project-to-area is many-to-many through site-aware associations. No single-anchor constraint exists. | P0 | One project across multiple non-contiguous sites; one site across multiple projects; DB constraints prevent invalid cross-tenant/site links. |
| DOM-003 | A site may contain multiple areas and support multiple projects; a project may span multiple sites and areas. | P0 | Cross-site and same-site project tests pass. |
| DOM-004 | Project ownership, funding, finance, inventory, assets and obligations remain distinct unless an explicit approved allocation shares them. | P0 | Cross-project leakage and allocation reconciliation tests pass. |
| DOM-005 | Cooperative member enrolment creates/links person identity, membership and tenant-local member operating profile only; it creates no project, site, area or assignment. | P0 | Atomic/idempotent enrolment test. |
| DOM-006 | A member project inside the cooperative tenant is distinct from a cooperative-owned project; a registered independent enterprise project is tenant-isolated. | P0 | Owner/tenant tests distinguish both paths. |
| DOM-007 | External TA/provider remediation uses source-generated projections and returned submissions; provider receives no direct source-tenant access. | P0 | Direct source access denied; submissions appear in source tenant workflow. |
| DOM-008 | Assets, stock, costs, outputs, liabilities and contributions are attributed to project/activity/location/member or supported shared allocation. | P0 | Reconciliation and attribution tests. |
| DOM-009 | Affiliation alone creates no guarantee, borrowing authority, project administration or disclosure right. | P0 | Negative tests for implicit authority/access. |
| DOM-010 | Project initiation eligibility is measured against one contiguous qualifying core site owned or legally controlled by the entity/profile creating that project; default minimum is 5 ha and configurable. Non-contiguous parcels and activity-hub sites are excluded; leased land counts only where legally controlled and contiguous; overlapping area is counted once. | P0 | Creator/authority/contiguity calculation tests; hub exclusion; no non-contiguous aggregation; same eligible land may support multiple projects with separate project-use authority. |

Land-use authority is distinct from ownership and project linkage. Every project-site/project-area association records the authority basis, holder, scope, effective dates, evidence and status. Spatial overlap is flagged for review; overlap alone is not a rejection condition. Missing/expired authority for an operating area blocks activation/use under the applicable policy.

The default minimum qualifying core-site size is 5 ha and is configurable by authorised policy. The eligibility subject is the entity/profile creating the project; the calculation basis is one contiguous site/landholding under that entity’s ownership or legal control. Non-contiguous parcels and non-contiguous farmer/member activity hubs are not aggregated. Leased land is included only where documented legal control makes it part of the same contiguous land unit; overlapping ground is counted once. This is a project-initiation rule, not a legal-entity registration requirement.

# 5. Functional requirements (FRS)


## 5.1 Identity, enrolment and enterprise profiles

| ID | Functional requirement | Priority | Acceptance condition |
|---|---|---|---|
| FR-ID-001 | Create and maintain tenant-local natural-person identity records independently of enterprise, membership and project records. Identify the person through protected NRC/passport or other accepted identity evidence. | P0 | Person can hold multiple memberships/roles/enterprise relationships without conflating them; no cross-tenant person foreign key or global lookup is exposed. |
| FR-ID-002 | Represent actor category, legal form, legal-person status, registration status, enterprise profile and Symphony tenant as separate dimensions. | P0 | No overloaded entity-kind field collapses these concepts. |
| FR-ID-003 | Support cooperative enrolment with registration evidence, authorised representatives and cooperative governance data. | P0 | Cooperative onboarding and authority provenance complete. |
| FR-ID-004 | On cooperative member enrolment, create/link person identity, membership and tenant-local member operating profile only; create no project, site, plot, area or assignment. | P0 | Atomic/idempotent; no legal enterprise or project is silently created. |
| FR-ID-005 | Default the member operating profile to an unregistered/provisional farmer-business profile that supports sole-proprietor-style workflows without asserting PACRA registration or requiring formalisation. | P0 | Missing PACRA/TPIN does not block member profile creation; profile is not labelled a registered legal enterprise. |
| FR-ID-006 | Label placeholder, inferred, declared, self-attested, pending, internally verified and independently verified values distinctly. | P0 | UI/API cannot present a placeholder or self-attestation as verified. |
| FR-ID-007 | Allow optional owner-assigned roles for individual/member operating profiles; owner is default authority. | P1 | Owner can delegate and revoke roles with audit. |
| FR-ID-008 | Support company governance through reusable workflow mechanics while preserving company-specific roles, legal authority, approval matrices and terminology. | P2 | Company authority cannot be exercised through cooperative roles. |
| FR-ID-009 | Support conditional onboarding for individual/member profiles, PACRA-registered business names/sole proprietors, cooperatives, limited companies and other legal organisations. | P2 | Each path requests only applicable registration and constituting evidence. |
| FR-ID-010 | Represent an existing PACRA-registered sole-proprietor/business-name profile as a distinct enterprise/business profile and separate Symphony tenant/workspace where enrolled separately, linked to its natural-person proprietor through a verified and authorised relationship. | P2 | No duplicate business profile or collapse into the member profile; legal-person status is not incorrectly asserted. |
| FR-ID-011 | Provide independent enterprise onboarding through the complete legal-form-specific workflow, including non-PACRA registrars where applicable. | P2 | No project is created by onboarding; normal server-side authority and permission checks apply. |
| FR-ID-012 | Allow an enrolled member to submit household, livestock, assets, farm location/GPS, landholding and other configured membership-profile details as self-attestation. | P0 | Each value carries submitter, time, source, channel and self-attested status. |
| FR-ID-013 | Route member-submitted profile information through the cooperative’s authorised field-verifier workflow. | P0 | Cooperative internal verification is separately recorded and never labelled independent verification. |
| FR-ID-014 | Permit a cooperative to create/control its own project, select members and define versioned contribution scope. | P0 | Cooperative is project owner; assignments are explicit, scoped and revocable. |
| FR-ID-015 | Display cooperative-owned projects in the member account as cooperative-owned, with the member's assignment role and scope. | P0 | UI/API do not misrepresent participant as owner. |
| FR-ID-016 | Permit assigned participants to create/edit only records and activities allowed by the active contribution-scope version. | P0 | Out-of-scope writes and administration are denied and audited. |
| FR-ID-017 | Independent enrolment follows the correct applicant/legal-form path and creates no default project. | P0 | Project count remains zero until Create Project. |
| FR-ID-018 | A farmer/member-owned project remains owned/controlled by the relevant person/business profile; cooperative membership does not transfer ownership. | P0 | Ownership and permissions are derived from trusted tenant/profile context. |
| FR-ID-019 | Provide an Affiliate Cooperative workflow to connect a selected independent project to a cooperative for purpose-specific source-generated projection and/or package exchange. | P2 | Project-specific authorisation; no direct source-record access; membership is not required and does not itself grant access. |

## 5.2 Document capture and conditional onboarding

The shared applicant baseline is configurable by workflow purpose. TPIN is a required/expected identifier and must be prominently flagged when unavailable, but its absence does not block ordinary registration and operations. Apply any applicable statutory/institutional gate only to the relevant transaction route. Do not impose a lender's due-diligence pack on ordinary Symphony profile creation. Document requirements must be scoped by legal form, transaction purpose, institution, product, jurisdiction and effective date.



| Profile branch | Capture / document categories | Rules |
| --- | --- | --- |
| Informal individual farmer | Person identity (NRC or acceptable alternative where appropriate); proof of address/occupancy; farmer/FISP/e-voucher/extension verification where available; land access evidence; farm/site GPS; crop/livestock plan; buyer evidence if any; financial/mobile-money statements only when requested and consented. | No PACRA registration certificate requirement. No universal TPIN hard gate for profile creation. Use provisional/not-provided states. |
| Sole proprietor / business name | Owner identity; PACRA business-name certificate and BN Form III where applicable; tax registration and local permits where applicable; proof of address; business/site tenure; bank/wallet account ownership evidence; financial records where required. | No separate board/shareholder structure. Owner is default authority. |
| Cooperative society | Registration certificate; by-laws; formation/AGM minutes and current board election; member register; signatory NRCs and profiles; district recommendation/annual returns where applicable; group land/lease; management/audit accounts; bank account evidence. | Multi-person identity and authority loops; document validity/source status recorded. |
| Limited company | Certificate of incorporation; share capital/constitutional records; directors/company secretary; beneficial ownership information; board authority/resolution; annual returns/tax/employer compliance where applicable; financial accounts; assets/security evidence. | Company governance profile distinct from cooperative, despite reusable workflow components. |





| ID | Requirement | Priority | Acceptance / verification |
| --- | --- | --- | --- |
| FR-ONB-001 | Ask applicant category/legal-form path before rendering document requirements. | P0 | No individual farmer is shown company/cooperative-only requirements. |
| FR-ONB-002 | Maintain document requirement catalogue with legal source, authority, applicability trigger, validation state and effective dates. | P0 | Every requirement has source/status and can be updated without code release. |
| FR-ONB-003 | Support multi-person KYC loops for cooperative officers, members/signatories and company directors/beneficial owners as configured. | P1 | Required persons are enumerated and completeness is visible. |
| FR-ONB-004 | Capture bank/wallet account ownership evidence and compare account holder name to relevant legal entity before a lender workflow advances. | P1 | Mismatch is flagged for review, not silently accepted. |
| FR-ONB-005 | Capture consent for credit bureau checks and financial statement retrieval when required by a specific institution/product. | P2 | No check is initiated without valid, scoped consent. |
| FR-ONB-006 | Treat TPIN as a configurable institution/transaction gate pending legal validation; do not block basic informal farmer onboarding. | P0 | Profile creation succeeds without TPIN; configured lender gate can require it. |




## 5.3 Sites, projects and production activities

| ID | Functional requirement | Priority | Acceptance condition |
|---|---|---|---|
| FR-PRJ-001 | Create a tenant-local site with location, tenure/access evidence, boundary/polygon where available, water sources and responsible parties. | P0 | Site preserves source, tenant and verification status. |
| FR-PRJ-002 | Create multiple demarcated plots/activity areas within a site with geometry/description, area, use and effective dates. | P0 | Boundary changes retain history and review state. |
| FR-PRJ-003 | Create a project under an enterprise/member operating profile and associate it with one or more sites; associate project areas through explicit site-aware links. | P0 | A project may be drafted before geography is complete, but cannot be initiated unless its creating entity owns or legally controls one contiguous qualifying core site meeting the configured threshold (default 5 ha); activity-hub sites may be added separately and do not count toward eligibility. |
| FR-PRJ-004 | Allow one site to host multiple projects and one project to span multiple non-contiguous sites and multiple activity areas on each. Each project-site association is classified as `ELIGIBILITY_CORE`, `ACTIVITY_HUB` or `BOTH`; only the core/both qualifying contiguous components count toward project-initiation eligibility. | P0 | Many-to-many project/site/area tests pass; activity hubs are excluded from the 5 ha threshold; one qualifying site can support multiple projects with separate project-use authority. |
| FR-PRJ-005 | Assign project purpose, crop/activity, funding arrangement, budget, financing source, ownership/control, lifecycle and responsible persons. | P0 | Funding source does not silently change project owner; distinct projects remain distinct. |
| FR-PRJ-006 | Enforce project context for every ordinary activity and operational record; support explicit shared-allocation records for source activities/resources/costs/outputs supporting multiple projects. | P0 | Unscoped activity rejected; shared source event is unique and allocation totals reconcile. |
| FR-PRJ-007 | Support shared-asset/shared-cost/output allocation with allocation basis, period, parties and approval evidence. | P1 | Allocated totals reconcile and remain auditable. |
| FR-PRJ-008 | Maintain project status and lifecycle (draft, planned, active, paused, completed, closed, cancelled) with transition rules and geography/authority activation checks. | P0 | Invalid transitions rejected; active project has required geography and authority. |
| FR-PRJ-009 | Support project-specific access policy and agreement-derived permissions. | P0 | Project access test matrix passes. |
| FR-PRJ-010 | Support cooperative-created projects across multiple member farms and explicit assignment of selected members to one or more projects. | P0 | Enrolment alone creates no assignment; project-site and project-member links are auditable. |
| FR-PRJ-011 | Support source-generated, read-only projections of member/enterprise projects for authorised cooperative/institutional recipients without direct source-tenant access. | P0 | Allow-listed derived fields only; no source database/session/row access. |
| FR-PRJ-012 | Support TA/remediation workflows for independent projects through provider-side workspaces, source-generated projections and returned submissions, not general account access. | P1 | Provider cannot browse/edit source tenant; submissions are reviewed by beneficiary/cooperative. |
| FR-GEO-001 | Maintain effective-dated many-to-many project-to-site and project-to-area associations. | P0 | Associations can be added/ended without deleting history; multi-site projects work in pilot. |
| FR-GEO-002 | Record land access/use authority separately from site, plot and project ownership, including holder, grantor, scope, covered area, period, conditions and evidence. Capture the applicable land-use right when the entity/site is enrolled and the site is recorded. | P0 | Each qualifying core-site parcel and each project operating location has an authority record/evidence status; title deed, customary authority letter, lease, licence or consent are evidence categories, not automatic legal-sufficiency conclusions. |
| FR-GEO-003 | Detect/flag spatial overlap and authority conflicts within a tenant for review; overlap alone is not automatically rejected. | P1 | Conflict is visible with affected projects/areas and source evidence. Cross-tenant detection is not assumed. |
| FR-ACT-001 | Define activities under a project with configurable activity class, purpose, occurred/recorded time and source evidence. | P0 | Activity has a valid project context or shared-allocation root. |
| FR-ACT-002 | Associate an activity with one or more project locations/areas and one or more participating members/persons. | P0 | Multi-location and multi-member activities retain separate participation/location links. |
| FR-ACT-003 | Attribute contributions, outputs, costs, inputs and quantities by member, project, activity, location and time with explicit units and evidence. | P0 | Activity and project totals reconcile from attributable source records and allocation lines. |

## 5.4 Governance, meetings, audio and policy extraction



| ID | Requirement | Priority | Acceptance / verification |
| --- | --- | --- | --- |
| FR-GOV-001 | Maintain legal-form-specific governance profiles, positions, appointments, committees, authority and effective dates for every supported legal form. | P0 | Cooperative, company and other profiles use their own authority semantics; P2/pilot exclusion does not gate product development. |
| FR-GOV-002 | Record meetings, attendees, quorum basis, agenda, minutes, decisions, votes, conflicts and actions with source evidence. | P0 | Minutes and resolution records are versioned and auditable. |
| FR-GOV-003 | Capture meeting audio using supported field devices or uploaded recordings without requiring on-device transcription. | P1 | Upload supports audio from feature phones/smartphones/recorders via available transfer methods. |
| FR-GOV-004 | Process uploaded audio only through server-side transcription, translation and extraction jobs; capture may occur offline and processing begins after successful upload. | P1 | No on-device transcription/translation/extraction; upload/job retries preserve the original and job provenance. |
| FR-GOV-005 | Support Nyanja and Chewa transcription/translation to English as the required official working record output. | P1 | Language is identified/selected; English transcript/translation linked to original. |
| FR-GOV-006 | Retain original recording as provenance source; retain transcription, English translation, model/service/version and processing metadata. | P1 | Original remains immutable; derived outputs are versioned. |
| FR-GOV-007 | Support human review/correction and approval of transcript/translation/decision extraction; do not treat unreviewed machine output as final minutes or resolution. | P1 | Review states and approver are recorded. |
| FR-GOV-008 | Extract candidate decisions, resolutions, obligations, owners, deadlines and affected projects/parties into structured draft records. | P1 | Each extracted item links to audio/time span/transcript and remains pending approval. |
| FR-GOV-009 | Convert approved decisions into versioned, data-driven policy/rules for platform workflows, with scope, effective dates, precedence and rollback. | P1 | Policy activation requires authorised approval; prior versions remain auditable. |
| FR-GOV-010 | Prevent AI-extracted text from autonomously changing permissions, financial obligations, guarantees or legal status. | P0 | Human approval and authority validation are mandatory. |
| FR-GVC-001 | Record company directors, company secretary, shareholders and beneficial owners, with role-specific and restricted access to ownership information. | P2 | Records are sourced, effective-dated and visible only to authorised roles. |
| FR-GVC-002 | Record company board resolutions, delegations, signing mandates and approval matrices with limits, source instruments and effective dates. | P2 | A company action is authorised only by the applicable company mandate and threshold. |
| FR-GVC-003 | Enforce that company and cooperative authority never transfers to one another merely because workflow mechanics are reused. | P0 | Cross-form authority attempts are denied and audited. |



Official-language handling: the original-language recording is retained. English is the official working translation for formal platform records. Translation accuracy review is a later-stage workflow enhancement, but the PRS requires a reviewable, provenance-linked process and must not represent raw automated output as legally authoritative without approval.


## 5.5 Requirements, compliance and development actions



| ID | Requirement | Priority | Acceptance / verification |
| --- | --- | --- | --- |
| FR-CMP-001 | Maintain a legal/operational requirement catalogue with source, authority, applicability trigger, legal validation status, version and effective period. | P0 | Catalogue entries expose validation status and source. |
| FR-CMP-002 | Evaluate applicability by legal form, activity, employee status, turnover/threshold, geography, project and institution/product where relevant. | P0 | Not-applicable is distinct from not-assessed and non-compliant. |
| FR-CMP-003 | Track evidence, submission, acknowledgement, expiry, filing period, responsible party and remediation action for applicable requirements. | P0 | Lifecycle and reminders test. |
| FR-CMP-004 | Separate statutory obligations, lender conditions, buyer requirements, sponsor indicators and enterprise-development recommendations. | P0 | Distinct categories and report labels. |
| FR-CMP-005 | Record requirement outcomes as pending, evidence-needed, submitted, accepted, rejected, overdue, expired, disputed, not-applicable or not-assessed. | P0 | State transition tests. |
| FR-CMP-006 | Create findings, development actions, assigned owner, due date, support plan and closure evidence. | P0 | Finding-to-action-to-evidence trace. |
| FR-CMP-007 | Do not label an enterprise legally compliant solely because a checklist is complete; preserve reviewer/source authority. | P0 | Banned-claim tests and evidence basis shown. |




## 5.6 Operational workflows: procurement, inventory, assets and production



| ID | Requirement | Priority | Acceptance / verification |
| --- | --- | --- | --- |
| FR-OPS-001 | Record supplier, purchase request/order, item, quantity, unit, price, tax/currency, approval and supporting document. | P0 | Purchase lifecycle and audit trail. |
| FR-OPS-002 | Record goods receipt, inspection, discrepancy and supplier invoice separately from purchase order. | P0 | Three-way trace where applicable. |
| FR-OPS-003 | Maintain stock ledger with receipts, issues, transfers, adjustments, returns, losses and balances by project/location/lot. | P0 | Ledger balances reconcile; no silent overwrite. |
| FR-OPS-004 | Issue inputs/inventory to project, activity area, crop cycle or member with recipient, quantity, unit, date and acknowledgement. | P0 | Member issue and cooperative project reuse same workflow. |
| FR-OPS-005 | Maintain asset register with owner, custodian, project allocation, serial/model, location, acquisition source, condition and lifecycle. | P0 | Physical/legal/financial ownership distinctions supported. |
| FR-OPS-006 | Capture site assessment, borehole/water data, technical design, equipment quotation, delivery, installation, commissioning, warranty, service and maintenance. | P1 | Kawaida workflow does not assume catalogue or finance terms. |
| FR-OPS-007 | Record crop/activity plans, cycles, inputs, field activities, labour, irrigation, observations, losses and responsible parties. | P0 | Records linked to project and activity area. |
| FR-OPS-008 | Record harvest, grading, drying, storage, lot/batch, quality sample and traceability from source area to delivery. | P0 | Lot genealogy and quantity reconciliation. |
| FR-OPS-009 | Record operational events with occurred-at and recorded-at timestamps, actor/device and source evidence. | P0 | Offline and late entry preserve both times. |




## 5.7 Commercial, finance and business planning



| ID | Requirement | Priority | Acceptance / verification |
| --- | --- | --- | --- |
| FR-FIN-001 | Maintain project-scoped cashbook entries for income, expenditure, transfers, fees and adjustments with source evidence. | P0 | Opening/closing balances and reconciliation tests. |
| FR-FIN-002 | Record sales order/contract references, planned quantity, price, delivery schedule, acceptance, rejection, invoice and payment evidence. | P0 | Buyer acceptance and payment are distinct events. |
| FR-FIN-003 | Maintain project-specific budgets and actual-vs-budget comparisons. | P1 | Totals trace to source transactions. |
| FR-FIN-004 | Create versioned business plans linked to actual enterprise/site/project records. | P1 | Each version preserves assumptions and author/approval. |
| FR-FIN-005 | Model capital expenditure, operating costs, working capital, production, revenue, cash flow and financing assumptions by period. | P1 | Scenario outputs reproducible from versioned inputs. |
| FR-FIN-006 | Support sensitivity scenarios for yield, price, cost, timing, losses and payment delays. | P1 | Scenario differences and assumptions are visible. |
| FR-FIN-007 | Compare actual performance against approved plan and record variance explanation/corrective action. | P1 | Variance linked to actual evidence and plan version. |
| FR-FIN-008 | Record proposed financing needs, instrument, amount, tenor, grace, security and repayment assumptions without representing them as approved offers. | P1 | Every assumption tagged as user-entered, partner-provided, verified or illustrative. |
| FR-FIN-009 | Do not generate credit scores, creditworthiness ratings or lender approval predictions. | P0 | No scoring outputs or approval-like labels. |




## 5.8 Buyer, supplier and institutional workflows



| ID | Requirement | Priority | Acceptance / verification |
| --- | --- | --- | --- |
| FR-EXT-001 | Maintain buyer profiles, product specifications, orders, forecasts, planned supply, delivery windows, acceptance/rejection and payment records. | P0 | Mucha/Chance workflows configurable by actual written terms. |
| FR-EXT-002 | Represent Mucha Greenfields and Chance for Change as off-taker/buyer roles, not suppliers or financiers. | P0 | Partner role validation. |
| FR-EXT-003 | Represent Kawaida as irrigation/solar equipment supplier and possible asset/equipment-financing participant; separate supplier and financier legal entities where applicable. | P0 | No buyer functionality assigned to Kawaida. |
| FR-EXT-004 | Maintain supplier assessment, quotation, equipment schedule, installation/commissioning and service records. | P1 | Supplier lifecycle trace. |
| FR-EXT-005 | Support partner-specific source-generated projections and/or information packages by purpose, data class, recipient, period, authority, consent/agreement and revocation. | P0 | External recipient has no direct source-tenant access; revocation stops future retrieval/issue but does not erase delivered copies. |
| FR-EXT-006 | Provide lender evidence request, dossier, review, questions, responses and decision-status capture; lender remains decision-maker. | P2 | Institutional workflow is outside pilot KPIs; lender remains the independent decision-maker and no automated recommendation is produced. |
| FR-EXT-007 | Record facility disbursement, use-of-funds, milestones, covenants, exceptions and monitoring evidence when enabled. | P2 | Facility terms are partner-supplied and auditable; use simulated/pending terms until validated. |
| FR-EXT-008 | Support sponsor cohort, funded intervention, output/outcome indicators and evidence-linked reports. | P1 | Indicator definition/version and source evidence preserved. |
| FR-EXT-009 | Support independent institutional and SME affiliation journeys through agreement-scoped workflows. These journeys are outside pilot scope and KPIs. | P2 | Each access/action is authorised server-side; affiliation alone grants no data access or guarantee. |
| FR-EXT-010 | Record an explicitly authorised cooperative guarantee/guarantor-support instrument as a distinct relationship linked to the relevant enterprise/borrower, cooperative, financier and facility. Capture parties, approving authority, source instrument/version, scope, exposure/limits, effective period, obligations, status and lifecycle events. Symphony records the parties' decisions and evidence; it does not itself issue a guarantee, approve a loan or determine liability. | P2 | Affiliation alone creates no guarantee. Simulated/pending instruments may be used for development; live transactions require validated authority, executed instrument and applicable policy. Excluded from pilot KPIs. |
| FR-TEN-001 | Enforce strict tenant isolation across persisted data, API/query paths, events, jobs, caches, exports and references; external recipients cannot hold source-tenant principals or foreign references. | P0 | Cross-tenant read/write/reference/job/cache/event tests deny access; source-generated disclosures are the only approved information path. |
| FR-XCH-001 | Issue a purpose-limited projection or package under recorded authority, with recipient, allow-listed fields/aggregations, report/profile version, issue time, validity and provenance. | P0 | Every disclosure is auditable and generated by the source tenant’s own service identity. |
| FR-XCH-002 | Import snapshot packages as recipient-owned copies with source provenance and no live foreign key to origin records. | P1 | Recipient copy remains independently stored; refresh creates a new version/copy. |
| FR-XCH-003 | Verify package origin, schema, signature/digest and integrity before import. | P1 | Tampered, malformed or untrusted package is rejected and recorded. |
| FR-XCH-004 | Enforce revocation/expiry for future projection retrieval and package issuance; notify recipients of status changes without claiming to erase issued copies. | P0 | Subsequent retrieval/issue denied; recipient-owned copy retains provenance and its own retention status. |




## 5.9 Technical assistance and remediation exchange

| ID | Functional requirement | Priority | Acceptance condition |
|---|---|---|---|
| FR-TA-001 | Create a TA/remediation case with requesting party, beneficiary, task, scope, purpose, assigned provider, expiry and authorisation basis. | P1 | Case cannot authorise direct source-tenant access. |
| FR-TA-002 | Provide the provider with a provider-side workspace containing only the authorised projection/report and task materials required for its assignment. | P1 | Provider cannot browse the cooperative/enterprise account, database or unrelated project data. |
| FR-TA-003 | Allow provider to submit remediation recommendations, notes, documents, observations and completed actions through a controlled return channel; beneficiary/cooperative reviews, accepts, disputes or requests correction. | P1 | Provider output is a submission, not a source-record mutation; review and corrections are audited. |
| FR-TA-004 | Expire/revoke future projection retrieval and submission authority at task closure, expiry or withdrawal; preserve submitted evidence and access history. | P1 | Future access denied; historical submissions remain attributable and governed by retention. |
| FR-TA-005 | Support assisted capture with clear attribution of who entered, who confirmed and the source of the information. | P1 | Provider-entered information is not labelled beneficiary self-attestation unless the beneficiary explicitly confirms it. |

## 5.10 Assignment and versioned contribution scope

| ID | Functional requirement | Priority | Acceptance condition |
|---|---|---|---|
| FR-SCP-001 | Model project assignment and contribution scope as separate records; assignment establishes participation, scope defines the allowed actions. | P0 | Membership or assignment alone does not imply unrestricted project access. |
| FR-SCP-002 | Define scope by project, activity class, record type, operation, location/area, effective period, agreement basis and restrictions. | P0 | Server-side policy evaluates every defined dimension. |
| FR-SCP-003 | Version scopes immutably; changes create a new version with approver, actor, reason and effective time. | P0 | Historical actions resolve to the scope version in force. |
| FR-SCP-004 | Support immediate scope/assignment revocation and expiry; re-authorise offline commands at synchronisation. | P0 | Revoked scope cannot authorise a new server-side action or queued offline write. |
| FR-SCP-005 | Prevent contribution scope from implicitly granting project administration, ownership, scope modification, officer authority, guarantee authority or legal signing power. | P0 | Out-of-scope privileged actions are denied and audited. |

# 6. Core end-to-end workflows


## WF-01 Cooperative enrolment and member onboarding

1. An authorised cooperative enrolment actor creates/links a tenant-local natural-person record using protected NRC/passport evidence.
2. The system creates the cooperative membership relationship and, where appropriate, a tenant-local member operating profile. The profile is not a registered legal enterprise and carries no expectation of PACRA formalisation.
3. No project, site, plot, activity area or project assignment is created.
4. The member submits configured profile details; those details are labelled self-attested and retain submitter/time/source/channel.
5. An authorised cooperative field verifier may record cooperative internal verification. An external verifier may record independent verification only with separate mandate, scope and independence evidence.
6. Project creation and participant assignment occur later through separate workflows.

## WF-02 Cooperative-funded project across member farms

1. An authorised cooperative actor creates a project in the cooperative tenant because the cooperative is the project owner/funding recipient.
2. The actor links multiple non-contiguous member farms as tenant-local Site records through ProjectSite associations; each site/area association records land-use authority and effective dates.
3. The project purpose, funding, value chain, budget, lifecycle and accountable actors are recorded independently of site ownership.
4. The cooperative explicitly assigns selected members to the project with roles and versioned contribution scopes.
5. Activities are captured at the actual member farm/site/plot locations and linked to multiple participating members where applicable.
6. A separately funded project (for example dairy) may use the same farms/sites but remains a distinct project with separate budget, assets, stock, outputs and funding attribution.

## WF-03 Multiple projects and enterprises using the same physical land

1. Within one tenant, multiple projects may link to the same tenant-local Site record and separately demarcated areas.
2. Where a different tenant operates on the same real-world location (for example a lessee enterprise using part of a farmer's farm), it creates its own tenant-local Site/area representation and links its project to that record with lease/use authority evidence.
3. No cross-tenant foreign key or shared mutable Site row is created. Cross-tenant overlap detection is not assumed.
4. Project ownership, land-use authority, assets, costs, activities, members and outputs remain distinct unless a governed allocation explicitly shares them.

## WF-04 Governance meeting audio to approved policy

1. A cooperative actor records the original meeting audio; capture may occur offline.
2. On upload, the server records receipt, source hash, actor, meeting, language declaration and custody event.
3. All transcription, translation and candidate decision extraction occur server-side through versioned processing jobs. On-device processing is not a supported path for this baseline.
4. Nyanja and Chewa are the initial input languages; English is the platform working translation. Original audio and original-language source remain preserved.
5. Human reviewers correct/approve transcripts, translations and candidate decisions. No unreviewed machine output changes governance, permissions, financial obligations, guarantees or legal status.
6. An authorised governance actor approves the exact minutes/resolution/policy version and its scope/effective date; previous versions remain auditable.

## WF-05 Inputs, inventory and production

Create project/site/activity area and crop/activity cycle.

Record approved budget, input procurement, receipt and stock lot.

Issue inputs to project/activity area/member with quantity, unit, recipient and acknowledgement.

Record field activities, labour, irrigation, crop observations, losses and supporting evidence.

Record harvest, lot/batch, drying/storage/quality, dispatch, delivery and reconciliation.


## WF-06 Buyer delivery and settlement

Capture buyer identity and signed/approved specification/contract version.

Link production plan and forecast to buyer order/required volumes and delivery window.

Create traceable lot(s), dispatch, transport and delivery record.

Record buyer inspection, accepted/rejected/downgraded quantity, reason, evidence and dispute/retest where defined.

Record invoice and payment separately; reconcile buyer statement and bank/mobile-money evidence.


## WF-07 Supplier equipment and financing

Capture site assessment and technical evidence (water yield, head, plot, crop demand and design assumptions).

Receive itemised supplier quotation and record supplier/installer identity, scope, exclusions, taxes, warranty and validity.

Capture any financing offer only from the named financier with product, deposit, fees, rate/markup, tenor, security, ownership and repayment schedule.

Record delivery, installation, commissioning tests, acceptance, asset ownership/custody and maintenance schedule.

Symphony records source information; Kawaida/named financier independently determines eligibility, affordability, security and approval.


## WF-08 Business plan and investment readiness

Select enterprise/project and reference actual site, asset, production, inventory, buyer and financial records.

Create plan version with assumptions for capex, operating cost, yield/volume, price, timing, working capital and financing.

Run scenarios and sensitivity analysis; clearly distinguish actual, estimated, partner-provided and illustrative inputs.

Review and approve plan version; preserve prior versions and change rationale.

Compare actual results with plan and link variances to corrective actions and TA.


## WF-09 Independent enterprise onboarding and legal-form branch

An individual or organisation starts onboarding through the applicable applicant entry point.

The platform identifies the applicant category, then determines the legal form and registration status without conflating those attributes.

The applicant follows the relevant branch: individual farmer/household enterprise; sole proprietor/business name; cooperative society; limited company; or another approved legal form.

Capture the person identity and related persons required by that form, including owners, directors, beneficial owners, officers or authorised representatives where applicable.

Apply the relevant governance profile and compliance catalogue. Requirements are conditional on legal form, registration status, activity, jurisdiction and transaction purpose. Unverified legal checklist items remain configurable/pending validation.

Create or link the enterprise profile and its owner/representative relationships. Do not create a cooperative membership unless a separate membership application is made and approved.

Provide the shared operational workspace and common project/production/commercial/financial workflows, with legal-form-specific governance, authority and compliance behaviour.

This workflow is a V5 product capability outside the initial pilot journeys, KPIs and target measurables. When invoked, the complete normal identity, authority, consent, agreement and permission requirements apply.


## WF-10 Cooperative guarantee / guarantor-support instrument

Identify the borrower enterprise/person, proposed guarantor enterprise (which may be a cooperative), financier and relevant financing facility.

Capture the proposed guarantee instrument and its source/version, scope, exposure or limit, currency, effective period, obligations, conditions, invocation/default/cure process and release/termination terms as fields supported by the configured instrument profile.

Verify the guarantor's legal identity, governing instrument/by-laws, authority to provide the guarantee, required member/board/resolution approval and signatory authority. Capture the authority evidence and decision.

Record the parties' acceptance and the executed instrument evidence. Do not infer a guarantee from cooperative membership, enterprise affiliation, training history, project participation or an observational projection.

Record the financier's independent decision and any facility linkage separately. Symphony does not issue the guarantee, approve the loan, determine legal liability or move money.

Maintain an append-only lifecycle for amendment, invocation/claim, cure/default status, release, expiry and termination, using the validated instrument's rules.

During development, use clearly labelled simulated/pending instruments and policy inputs. A live guarantee transaction requires validated legal instrument, cooperative authority, liability and default policy. This workflow is outside the pilot scope and KPIs.

# 7. Data and evidence requirements

Evidence is modelled as a first-class platform capability with immutable identity/version and append-only provenance events. The minimum evidence model includes:

- evidence identity, class, source, subject, owner/tenant and data classification;
- original/source object reference, content type/size, cryptographic digest and integrity status;
- acquisition/collection event: collector, capacity/authority, purpose, time, method, channel/location, device/source and scope;
- derivation chain: source evidence, processing activity, tool/model/version, parameters, transformations and derived evidence reference;
- custody events: each transfer, storage, access, export, import, receipt and integrity check, with actor, time, authority and outcome;
- attestation/signature: signer, identity/credential, capacity, authority source, statement, exact version and cryptographic proof where applicable;
- verification: verifier organisation/person, mandate, independence/conflict declaration, scope, criteria, method, evidence examined, result, limitations and date;
- lifecycle, assurance and challenge states as separate dimensions;
- versioning, correction, dispute, supersession, retention, legal hold, disposal and export history.

## 7.1 Separate assertion, lifecycle, assurance and challenge

| Dimension | Required values / meaning |
|---|---|
| Assertion origin | member_self_submitted; cooperative_staff_entered; external_provider_submitted; device_captured; system_derived. Preserve entered-by and confirmed-by separately. |
| Lifecycle | captured; uploaded; pending_review; accepted; rejected; superseded; expired. |
| Assurance | self_attested; document_supported; platform_validated; cooperative_internal_verified; independently_verified. A more specific domain label may be added only with a documented definition and authority rule. |
| Challenge | not_disputed; disputed; resolved. |

A member's self-upload is self-attestation only. A cooperative field-office entry/check is cooperative internal verification, not independent verification. An external entity's verification is independent only if its mandate, scope, competence/qualification where relevant, method and independence/conflict controls are recorded. Upload, admission, approval, platform validation or institutional reliance does not by itself elevate assurance.

## 7.2 Evidence standards alignment

The evidence architecture shall use W3C PROV-DM/PROV-O concepts for entities, activities, agents, derivation and provenance; W3C Verifiable Credentials Data Model 2.0 and Verifiable Credential Data Integrity 1.0 for claims, issuers/holders/verifiers and cryptographic proof where suitable; ISO/IEC 27037:2012 for identification, collection, acquisition and preservation of digital evidence; ISO/IEC 27042:2015 for analysis and interpretation with continuity, validity, reproducibility and repeatability; ISO 19011:2026 for audit principles, programme management and auditor competence guidance; and ISO 14064-1:2018, ISO 14064-2:2019 and ISO 14064-3:2019 for relevant GHG inventory, project quantification/reporting and verification/validation workflows. These standards provide alignment inputs for different parts of the evidence lifecycle; none is a blanket certification requirement for all Symphony evidence.

Standards alignment, implementation conformance, independent conformity assessment, accreditation and certification are separate. Symphony must not claim that it is certified or accredited merely because its data model references these standards. Standards references must be version-controlled and monitored for revision; ISO 19011:2026 supersedes the withdrawn 2018 edition as the current published edition at this revision date.

| Standard / family | Role in the evidence architecture | Boundary / non-claim |
|---|---|---|
| W3C PROV-DM / PROV-O | Represent evidence entities, collection/processing activities, responsible agents, derivation, attribution and provenance bundles. | Provenance data model/ontology; not a storage system or legal assurance standard. |
| W3C Verifiable Credentials Data Model 2.0 | Structure issuer/holder/verifier claims and credential lifecycle for selected attestations or credentials. | Use only for claims suited to credential form; not every evidence object is a credential. |
| W3C Verifiable Credential Data Integrity 1.0 | Represent cryptographic proof/integrity for supported verifiable credentials and constrained digital documents. | Proof-suite and key-management choices require separate approval; a digest alone is not a signature. |
| ISO/IEC 27037:2012 | Guide identification, collection, acquisition and preservation of potential digital evidence. | Applies to digital evidence handling; does not define all domain evidence or platform retention periods. |
| ISO/IEC 27042:2015 | Guide analysis and interpretation, including continuity, validity, reproducibility and repeatability. | Applies to analytical handling; preserve methods, tools, versions and limitations for scrutiny. |
| ISO 19011:2026 | Guide audit principles, audit-programme management, audit conduct and auditor competence. | Audit guidance; not a verifier accreditation or certification scheme. |
| ISO 14064-1:2018 | Organisation-level GHG quantification and reporting where organisational inventories are in scope. | Domain-specific GHG requirements; not a general evidence-storage standard. |
| ISO 14064-2:2019 | Project-level GHG quantification, monitoring and reporting where GHG projects are in scope. | Domain-specific GHG project requirements; additional programme rules may apply. |
| ISO 14064-3:2019 | Verification and validation of GHG statements where such claims are in scope. | Does not make all Symphony evidence independently verified or accredited. |
| ISO 14064-5:2026 | Guidance for remote activities and techniques used in GHG statement verification/validation. | Supports remote evidence-gathering design where the verifier's risk assessment permits it; does not remove the need for independent judgement or on-site work where required. |
| ISO/IEC 17029:2019 | General requirements for validation/verification bodies, including competence, consistent operation and impartiality. | Apply to the external conformity-assessment body where relevant; not a Symphony platform certification. |
| ISO 14065:2020 | Sector-specific requirements for bodies validating/verifying environmental information. | Relevant to VVB body recognition/competence for environmental information; does not accredit Symphony. |
| ISO 14066:2023 | Competence requirements for validation/verification teams, technical experts and independent reviewers. | Relevant to external VVB team competence and reviewer independence; record evidence of competence/mandate. |

The W3C specifications define interoperable provenance/credential structures; ISO/IEC 27037 and 27042 guide digital-evidence handling; ISO 19011 guides audit practice; and ISO 14064 is specific to GHG statements/projects. Symphony's own controls still define encrypted storage, immutable versions, custody events, access control, key management, retention and export. Check each standard's current edition/status before release.

## 7.3 Evidence functional requirements

| ID | Functional requirement | Priority | Acceptance condition |
|---|---|---|---|
| FR-EVD-001 | Create a stable evidence identity with class, source, subject, tenant, owner, data class and exact content/version reference. | P0 | Evidence is tenant-scoped, classifiable and uniquely addressable without exposing raw storage paths. |
| FR-EVD-002 | Record acquisition/collection and provenance events, including who, why, authority, time, method, source, device/channel, location where relevant and scope. | P0 | Source and acquisition chain can be reconstructed and exported. |
| FR-EVD-003 | Record derivation relationships, processing activities, tools/models/versions, parameters, transformations and source-to-derived links. | P0 | Derived item traces to exact source versions and processing provenance. |
| FR-EVD-004 | Verify content integrity using approved digests/signatures and append-only custody events. | P0 | Tampering is detected; prior custody events cannot be rewritten by ordinary roles. |
| FR-EVD-005 | Record attestations/signatures with signer identity, capacity, authority source, exact evidence version, statement and proof metadata. | P0 | Unauthorised or out-of-mandate attestations are rejected. |
| FR-EVD-006 | Record cooperative internal and independent verification as distinct assurance events with mandate, scope, criteria, method, evidence, result, limitations and independence/conflict data. | P0 | Member self-attestation and cooperative verification are never labelled independent. |
| FR-EVD-007 | Support versioned correction, dispute, supersession, retention, legal hold and disposition without erasing required history. | P0 | State transitions are authorised, attributable and retention-compliant. |
| FR-EVD-008 | Export evidence with manifest, provenance, custody, integrity and assurance metadata for independent review/import. | P1 | Recipient can verify the export without direct source-tenant access. |

# 8. Roles, permissions and privacy rules

## 8.1 Tenant and identity boundaries

A tenant is the primary security/data-isolation boundary. A natural person, registered business profile, company/legal organisation and member profile are not conflated. Person identifiers (NRC/passport) are protected and tenant-local; enterprise registration identifiers are held in the relevant enterprise/legal-form profile. No cross-tenant foreign key, shared mutable tenant-owned row, global person lookup or ambient tenant context is allowed.

A physical location may be represented by separate tenant-owned Site records in different tenants. Within a tenant, multiple projects may reference the same Site. Cross-tenant site sharing or overlap detection requires a separately approved privacy-preserving service; it is not achieved by cross-tenant foreign keys.

## 8.2 Cooperative and project permissions

Cooperative authority applies to cooperative-owned projects and member/administrative records within its lawful and agreement scope. Membership alone does not grant project participation. Project assignment and contribution scope are explicit, versioned and revocable. A member-owned project within the cooperative tenant is observable by default but is not thereby cooperative-owned or universally writable. A registered independent enterprise project remains in its own tenant.

## 8.3 External tenant access and projections

External parties—including NABII, DFI/lenders, VVBs/verifiers, TA providers, buyers, sponsors and union TA—do not receive a source-tenant principal or direct access to the cooperative/enterprise application, database, tables, raw records or arbitrary queries. They receive only a source-generated allow-listed projection or a recipient-owned package. The source tenant executes report definitions under a restricted source-side service identity. The recipient can act only on the returned projection and its own tasks/submissions.

TA and verifier workflows are task-based. Provider outputs are submitted back to the source tenant as proposed findings/remediation material; the source cooperative/enterprise decides whether to apply or accept them. Provider entry is not automatically beneficiary attestation or independent verification.

## 8.4 Contribution scope

A contribution scope is typed and versioned. It identifies permitted project/activity classes, record types, operations (read/create/update/submit/acknowledge and other explicitly defined verbs), locations/areas, effective period, agreement basis, restrictions and whether input receipt acknowledgement is required. Scope never implies administration, ownership, project creation, scope modification, officer authority or guarantee authority unless separately granted under the appropriate authority model.

Activated scope versions are immutable; changes create a new version. Every action records the exact scope version used. Revocation blocks subsequent server operations immediately; offline commands are re-authorised at sync and quarantined/rejected if the scope is no longer valid. Historical actions retain the scope version that authorised them.

## 8.5 Privacy and evidence disclosure

Personal identity, household, financial, governance and operational records have separate data classes and masking rules. Consent/lawful basis, purpose, recipient, scope, period and agreement are evaluated server-side for every disclosure. A projection profile is allow-listed and versioned. No UI hiding is a security control. Access, disclosure, exports, imports, revocation, verification and privileged actions are audited.

Revocation stops future projection retrieval/package issuance; it cannot unilaterally delete a recipient-owned copy already issued. The recipient's copy carries provenance, issue history and its own retention status.

## 8.6 Security and access requirements

| ID | Security/access requirement | Priority | Acceptance condition |
|---|---|---|---|
| SEC-ACC-001 | Enforce tenant isolation and project-level authorisation on every API, command, query, job, cache, event, export and import. | P0 | Cross-tenant and cross-project negative tests deny unauthorised access and references. |
| SEC-ACC-002 | Apply cooperative control only to cooperative-created projects and within its legal/agreement scope; project participation requires explicit assignment. | P0 | Member status alone grants no project access/control; member-owned projects remain distinct. |
| SEC-ACC-003 | Expose only source-generated, allow-listed projections or recipient-owned packages to external recipients; no raw source-account or direct tenant access. | P0 | Projection schema allow-list; no source database/session/row access or arbitrary query. |
| SEC-ACC-004 | Require task-scoped TA/VVB/provider authorisation and provider-side workspace for assistance/verification on any source-tenant project, including independent enterprise projects. | P0 | Task-bound projection and submission authority; no source tenant access; revocation tested. |
| SEC-ACC-005 | Separate personal, enterprise, household and project operational data; apply field-level masking and purpose limitation. | P0 | Role/purpose-based field visibility and masking tests. |
| SEC-ACC-006 | Record access, projection runs, exports/imports, consent changes, permission grants/revocations, policy activations and privileged actions. | P0 | Audit completeness and actor/time/purpose/source/version tests. |
| SEC-ACC-007 | Support data-subject access/correction/consent/retention requests subject to applicable law, lawful exceptions and legal holds. | P0 | Request lifecycle, identity verification, scope, response and disposition are auditable. |
| SEC-ACC-008 | Reject unavailable/denied actions server-side regardless of UI visibility or pilot measurement exclusion. | P0 | Direct API attempts cannot bypass capability, policy, authority, consent or permission controls. |

# 9. Business rules and state models

The following rules are normative and align to BRD §13:

1. Person, enterprise/business profile, legal entity, membership, affiliation and tenant are separate.
2. Member enrolment creates no project, site, plot, activity area or assignment; the default member operating profile is not a registered legal enterprise.
3. A project has one owner context and many-to-many site/area geography; sites may host multiple projects.
4. A member may participate in multiple projects; a project may include multiple members.
5. An activity has one project context or an explicit shared-allocation root; it may link to multiple locations and participants.
6. Shared allocation is separate from ownership and must reconcile by project, amount/quantity, basis, period and evidence.
7. Site/plot ownership and land-use authority are separate from project ownership. Overlap is reviewed, not automatically prohibited.
8. Self-attestation, cooperative internal verification and independent verification are distinct assurance levels.
9. A source tenant may generate an allow-listed projection or package; recipient tenants do not directly access source data.
10. Revocation stops future retrieval/issuance; it does not erase an already delivered recipient-owned copy.
11. Cross-cooperative/sponsor aggregation operates on imported indicator packages.
12. Company authority and cooperative authority are non-transferable.
13. Audio capture may be offline; transcription/translation/extraction is server-side; human approval is required before formal effect.
14. Symphony does not issue guarantees, decide creditworthiness or move funds.

## 9.1 Project lifecycle

`draft → planned → active → paused → completed → closed`, with `cancelled` available under a reasoned transition. Activation requires at least one valid site/area association, applicable land-use authority, defined owner, purpose, responsible party and required project policy. A project may be draft without geography. Site associations and project-area associations are effective-dated; ending an association does not erase historical activity or evidence.

## 9.2 Assignment and contribution-scope lifecycle

Assignment: `proposed → active → suspended → ended/revoked/expired`. Contribution scope: `draft → approved → active → superseded/revoked/expired`. An activated scope version is immutable. Every action resolves to the exact scope version and assignment version in force at the time of authorisation. Offline sync rechecks current authority.

## 9.3 Evidence state model

Lifecycle, assurance and challenge are orthogonal dimensions; do not encode them in one status field. Lifecycle is `captured/uploaded/pending_review/accepted/rejected/superseded/expired`; assurance is `self_attested/document_supported/platform_validated/cooperative_internal_verified/independently_verified`; challenge is `not_disputed/disputed/resolved`. Every transition records actor, authority, time, method, reason, source version and supporting evidence.

## 9.4 Disclosure and exchange lifecycle

Disclosure authorisation: `draft → approved → active → suspended/revoked/expired`. Projection run: `requested → authorised → generated → delivered/failed`. Package: `generated → integrity_checked/signed → issued → imported/rejected → superseded/expired`. Revocation prevents future source-side delivery and issuance. Imported copies remain recipient-owned and are not silently rewritten or erased.

## 9.5 Verification independence

A cooperative field verifier is a cooperative-internal verifier. An external entity is independently verifying only if the engagement scope, criteria, authority/mandate, competence where required, conflict/independence declaration, method, evidence and limitations are recorded. A provider submitting its own remediation completion is not automatically an independent verifier.

# 10. Non-functional requirements (NFR)

All NFRs require a measurable verification procedure. Numerical thresholds remain unapproved unless explicitly approved by the product owner and relevant technical/security/operations owners. Values in the separate v1.4 NFR schedule are proposals, not approved pass thresholds. No numeric proposal is promoted by repetition in this PRS.

| ID | Non-functional requirement | Priority | Acceptance class | Verification procedure / acceptance gate |
|---|---|---|---|---|
| NFR-SEC-001 | Authentication, session management, credential storage and recovery follow the approved security architecture; secrets are excluded from logs/events. | P0 | Binary / structural | Security configuration review, credential/session tests, secret scanning and log inspection; all mandatory controls pass. |
| NFR-SEC-002 | Authorisation is deny-by-default, server-side and evaluated for tenant, enterprise, project, resource, purpose and action. | P0 | Binary / structural | Full permission matrix plus cross-tenant/project negative tests; zero unauthorised access. |
| NFR-PRV-001 | Data minimisation, purpose limitation, masking, retention and data-subject handling are implemented and auditable. | P0 | Policy-dependent + binary | Data-class/purpose/retention matrix, privacy test suite and legal review before real-data activation. |
| NFR-AUD-001 | Commands are attributable, idempotent and auditable; material state changes preserve actor, time, source, version and authority. | P0 | Binary / structural | Replay/idempotency tests and audit completeness reconciliation. |
| NFR-OFF-001 | Supported field commands can be captured offline and synchronised with original occurred_at and server recorded_at. | P0 | Binary / structural | Offline/late-sync test across supported devices and command types. |
| NFR-OFF-002 | Material sync conflicts preserve both submissions and require explicit resolution; no silent last-write-wins. | P0 | Binary / structural | Conflict injection and resolution test; zero silent data loss. |
| NFR-REL-001 | Transient upload, processing and sync failures can retry without duplicate business effects. | P0 | Binary / structural; retry timing policy-dependent | Fault injection, retry/backoff and idempotency tests; duplicate effects = zero. |
| NFR-AV-001 | Availability and maintenance windows are measurable and agreed before pilot. | P0 | Quantitative + policy-dependent | Monitor over owner-approved observation window; numerical SLO and exclusions remain TBD pending approval. |
| NFR-PERF-001 | Core workflows, search, dashboards, reporting and sync meet agreed latency under representative pilot load. | P0 | Quantitative | Repeatable workload model and p50/p95/p99 measurement; target values TBD pending approval. |
| NFR-REC-001 | Backup frequency, retention, RPO, RTO and restore procedure are defined, tested and approved before production pilot data. | P0 | Quantitative + policy-dependent | Restore drill with measured recovery; numerical RPO/RTO TBD pending approval. |
| NFR-SCALE-001 | Architecture supports multiple tenants, sites, projects, activity areas, members, activities and partner contexts without leakage or attribution failure. | P0 | Quantitative + binary isolation | Representative load and isolation tests; capacity target TBD pending approval. |
| NFR-UX-001 | Field-friendly responsive workflows, clear status labels, keyboard/accessibility support and low-literacy assisted capture. | P1 | Mixed: usability metrics + accessibility criteria | Representative user task testing and accessibility audit; measurable success threshold to be approved. |
| NFR-I18N-001 | Language support is extensible; governance audio initially supports Nyanja and Chewa input with English working output. | P1 | Quantitative + human-review gate | Agreed language/noise corpus, named-entity/number checks, human review and error analysis; accuracy threshold/provider remain open. |
| NFR-OBS-001 | Operational telemetry is useful but excludes NRCs, passport values, TPINs, credentials, household secrets and unnecessary PII. | P0 | Binary / structural | Seeded canary tests, log/trace scan and telemetry review; zero known unmasked prohibited values. |
| NFR-PORT-001 | Tenant export and continuity support documented machine-readable records/evidence with provenance and integrity. | P1 | Binary / structural | Export/import record-count and digest reconciliation; supported formats/scope to be approved. |
| NFR-MAINT-001 | Modules have explicit contracts, versioning and traceability from requirement to scenario, test, owning work package and evidence. | P0 | Binary / structural | Automated trace gate fails for orphaned requirements/scenarios/tests/work packages/evidence references. |

## 10.1 Threshold approval rule

A numeric NFR threshold becomes an acceptance criterion only where the NFR is inherently quantitative (for example availability, latency, recovery, capacity, usability-rate or language accuracy) and its owner, test workload/fixture, measurement environment, observation period, calculation method, exclusions and pass/fail rule are approved. Binary/structural NFRs use deterministic pass/fail conditions and must not be given artificial numeric targets. Policy-dependent NFRs require the relevant approved policy/legal baseline plus objective tests. Before required approval, the numeric result is `NOT_YET_APPROVED`, not PASS/FAIL; for a genuinely non-numeric criterion the numeric-target field is `NOT_APPLICABLE`, not `TBD`. Real personal/audio data and production/pilot release remain gated by relevant legal, privacy, security, availability, recovery and operational approvals.

# 11. External integrations and service dependencies



| Integration/dependency | Requirement and boundary |
| --- | --- |
| Hosted speech/transcription/translation | Server-side job orchestration; accept uploaded audio; preserve original; record service/model/version; support Nyanja and Chewa transcription and English working translation; handle failures/retries and human review. Candidate route evaluates Whisper fine-tuned on UNZA Zambezi Voice, RunPod/Modal GPU hosting and Gemini/OpenAI APIs as appropriate. These are not procurement commitments; provider selection, hosting region, retention, privacy, accuracy and pricing remain validation decisions. |
| Object/file storage | Encrypted storage, immutable/versioned source recordings and evidence, hash/integrity verification, access controls and retention. |
| SMS/email/notifications | Optional notifications for assignments, deadlines, upload status and workflow events; no sensitive payload in message body. |
| Maps/GPS | Site coordinates/polygons and activity-area demarcation; support manual entry when GPS unavailable; precision and consent requirements apply. |
| Bank/mobile money | Initial pilot may capture uploaded statements and transaction evidence; no live account aggregation assumed unless separately specified and consented. |
| PACRA/ZRA/Registrar/government portals | No live API integration is assumed. Assisted capture and evidence upload first; future API integration requires approved access and legal basis. |
| Buyer/supplier/lender systems | Partner data exchange is agreement- and purpose-scoped. No claim of partner API availability. |




# 12. Reporting, projections and controlled information exchange

Reporting is a governed disclosure capability, not a direct cross-tenant read capability.

## 12.1 Source-generated projections

A source tenant owns and executes the report definition. An authorised source-side reporting service uses a restricted service identity and versioned allow-listed SQL views/report definitions to read source records inside the source tenant. The service enforces the disclosure authorisation, purpose, recipient, data class, field/aggregation scope, time period, consent/lawful-basis and policy version before returning derived output.

The external recipient receives the projection in its own portal/workspace. The recipient does not receive source credentials, database connectivity, source-tenant session context, raw table access, arbitrary SQL capability, foreign keys to source rows or navigable links into the source workspace. The projection response includes report/profile version, source coverage, generation time, freshness, limitations and audit reference.

This model supports NABII viewing cooperative remediation needs, passing a remediation request to a TA provider, and the provider returning a solution to the cooperative. It also supports a DFI/lender officer identifying an item requiring independent verification and passing a scoped verification task to a VVB/verifier. In each case, the external party sees a projection/report and prepares its response in its own workspace or through a task-scoped remediation/verification form rendered within the cooperative workflow. The form exposes only the assigned fields/material and submits through the exchange API; it does not give the provider a cooperative session or source-record access. The cooperative receives the proposed remediation or verification result in its own workflow and decides whether to apply, accept, dispute or reject it.

## 12.2 Snapshot packages

A source-side reporting definition may also generate a snapshot package. The package is signed or integrity-protected, versioned, purpose-bound, recipient-bound and imported as a recipient-owned copy. It contains source provenance, included field/indicator definitions, source coverage, generated time, validity, digest/signature metadata and limitations. It contains no live foreign keys to origin records. A refresh is a new package/import version, not an update to the old copy.

Packages are an option alongside projections; they are not the exclusive mechanism for cross-tenant reporting. The same source-side query/reporting definition can serve an on-demand portal projection or generate a package.

## 12.3 Revocation, expiry and recipient copies

Revocation/expiry prevents future projection retrieval and future package issuance. Source-controlled live projection caches must be invalidated or denied after revocation. Revocation cannot unilaterally erase a recipient-owned package or other copy already delivered. The recipient may be notified of revocation/expiry and applies its own retention/disposition obligations. The platform must preserve the issue history and must not report a delivered copy as recalled or deleted.

## 12.4 Cross-cooperative and sponsor aggregation

Each source tenant exports an indicator package under its own authority. The aggregation tenant imports each package as a recipient-owned copy and performs aggregation over those imported copies. The aggregation process must preserve source package identity, indicator definition/version, source coverage, import time and derivation lineage. It must not query source tenant records directly or merge source tenant identities.

## 12.5 Projection and package state model

Disclosure authorisation: draft → approved → active → suspended/revoked/expired. Projection run: requested → authorised → generated → delivered/failed. Package: generated → signed/integrity-checked → issued → imported/rejected → superseded/expired. Revocation stops future delivery; it does not mutate a prior recipient-owned copy. Provider submissions: draft → submitted → received → under_review → accepted/disputed/rejected/corrected/closed.

# 13. Acceptance scenarios and release gates

All AT scenarios below are normative acceptance specifications. Each scenario has a single primary owning card; supporting work packages may be listed later in the downstream coverage plan. The Given/When/Then and negative assertions are intended to be directly translated into Cucumber/Gherkin feature files and step definitions. Test fixtures must be synthetic and deterministic. No scenario is considered passed until its executable test run and evidence reference exist.

| ID | Scenario | Requirement IDs | Owning card | Given / When / Then | Negative / additional assertions |
|---|---|---|---|---|---|
| AT-001 | Cooperative member enrolment | FR-ID-001;FR-ID-004;DOM-005 | B01 | Given a cooperative tenant and a new person with valid identity evidence, when an authorised enrolment actor approves membership, then one tenant-local person record, one membership and one member operating profile exist; no legal enterprise, project, site, area or assignment exists. | Retry the same command with the same idempotency key and assert no duplicate records. |
| AT-002 | Informal farmer/member onboarding | FR-ID-005;FR-ONB-001;FR-ONB-006 | B01 | Given a person without PACRA business-name registration or TPIN, when the person is enrolled as a cooperative member, then the member operating profile is created and marked unregistered/provisional without a PACRA/legal-entity claim. | Assert no company-only checklist blocks enrolment. |
| AT-003 | Registered business-name/sole-proprietor profile | FR-ID-009;FR-ID-010;FR-ONB-001;FR-ONB-002 | B02 | Given a natural person with PACRA business-name registration evidence, when the business profile is enrolled separately, then the person and registered business profile are separate linked records and the platform assigns the configured separate tenant/workspace. | Assert the system does not label the business name as a body corporate. |
| AT-004 | Project context required | DOM-001;FR-PRJ-006;FR-ACT-001 | C06 | Given an operational activity request without a project context or shared-allocation root, when it is submitted, then the command is rejected with a deterministic validation result. | Assert no partial activity, event or ledger mutation is committed. |
| AT-005 | Cooperative project ownership and assignment | FR-ID-014;FR-ID-015;FR-ID-016;SEC-ACC-002;FR-PRJ-009;FR-PRJ-010 | C03 | Given a cooperative-owned project and eligible members, when an authorised cooperative officer assigns selected members with roles and scopes, then the project remains cooperative-owned and only assigned members receive their defined capabilities. | Attempt project administration and scope modification as a member and assert denial. |
| AT-006 | One project across multiple non-contiguous member-farm activity hubs | FR-PRJ-003;FR-PRJ-004;FR-GEO-001;DOM-002;DOM-010 | C02 | Given a cooperative project creator with a separately recorded qualifying contiguous core site of at least 5 ha and three non-contiguous member-farm Site records, when an authorised actor links the core site and the three farms to one project with valid use authority and marks the farms as activity hubs, then the project operates across all three hubs while eligibility is assessed only against the core site. | Assert no single-anchor constraint; hubs are excluded from the threshold calculation and retain their own activity-use authority. |
| AT-007 | One site used by multiple projects | FR-PRJ-004;FR-GEO-001;DOM-003;DOM-004 | C02 | Given one site with separately demarcated areas, when two distinct projects link to that site/areas, then both projects are valid and remain separately owned and scoped. | Assert one project’s costs, stock and activities do not leak to the other. |
| AT-008 | Member participation in multiple projects | FR-ID-014;FR-ID-016;FR-ACT-002;DOM-006;FR-PRJ-010 | C03 | Given one member and two cooperative projects, when the member is assigned to each with different roles/scopes, then two independent assignments exist and each controls only its own project context. | End one assignment and assert the other remains active. |
| AT-009 | Activity across multiple locations and members | FR-ACT-001;FR-ACT-002;FR-ACT-003;FR-OPS-007 | C06 | Given a project with multiple linked sites, when one activity is recorded across two sites and involves several assigned members, then the activity has multiple location and participant links with attributable quantities/evidence. | Assert each member/location contribution can be reported independently. |
| AT-010 | Shared activity allocation across projects | FR-PRJ-006;FR-PRJ-007;FR-ACT-003;DOM-001;DOM-008 | C06 | Given one source activity/resource supports two projects, when an authorised actor records a shared-allocation record with project allocation lines and basis, then the source event is stored once and allocated shares reconcile. | Assert duplicate source events are rejected and allocation changes are versioned. |
| AT-011 | Land-use authority and overlap review | FR-GEO-002;FR-GEO-003 | C01 | Given two projects use overlapping site/area geometry, when the associations and authority evidence are evaluated, then overlap is flagged for review but is not automatically rejected if each project has valid use authority. | Remove/expire one authority and assert affected activation/use is blocked. |
| AT-012 | Activity location must be within project geography | FR-ACT-002;FR-GEO-001;FR-OPS-007 | C06 | Given a project with a defined set of sites/areas, when an activity is submitted against an unlinked location, then it is rejected unless an authorised project-site/area association is first created. | Assert no location outside project geography is silently accepted. |
| AT-013 | Separate projects and funding arrangements | FR-PRJ-005;FR-FIN-003;FR-EXT-007 | F01 | Given one cooperative and two separately funded projects using some of the same sites, when budgets, facilities and costs are recorded, then each project retains its own funding, obligations and actuals. | Assert funding source does not change project owner. |
| AT-014 | Member self-attestation | FR-ID-006;FR-ID-012;FR-EVD-001;FR-EVD-002 | B03 | Given an enrolled member, when the member uploads household/livestock/asset/location information, then each claim is labelled self-attested and records the submitter, time, source/channel and evidence version. | Assert no verification state is created by upload or acceptance alone. |
| AT-015 | Cooperative field-office internal verification | FR-ID-013;FR-EVD-006 | B03 | Given a self-attested member claim and an authorised cooperative field verifier, when the verifier records a check with method/evidence/result, then assurance becomes cooperative_internal_verified and retains the original self-attestation. | Assert the UI never labels this independent verification. |
| AT-016 | Independent external verification | FR-EVD-006;FR-EVD-005 | E01 | Given an external verifier with a recorded mandate, scope and independence declaration, when it submits a verification result against a specific evidence version, then the result is independently_verified with verifier, authority, method, criteria, time and limitations. | A provider without the required independence/authority cannot set independent_verified. |
| AT-017 | Evidence provenance and derivation | FR-EVD-001;FR-EVD-002;FR-EVD-003 | E01 | Given an original evidence object and a derived report/transcript, when the derivation is recorded, then the provenance graph identifies source entity, processing activity, responsible agent, tool/version and output. | Assert provenance can be exported and reconstructed. |
| AT-018 | Evidence correction and dispute | FR-EVD-003;FR-EVD-007 | E01 | Given an accepted evidence version that requires correction or is disputed, when a correction/dispute is recorded, then the original version remains immutable and a linked new version/state records actor, reason and time. | Assert historical findings continue to point to the exact evidence version reviewed. |
| AT-019 | PII and evidence access control | SEC-ACC-001;SEC-ACC-005;NFR-PRV-001 | C04 | Given a user with project operational permission but no identity/household permission, when a report is requested, then protected identifiers and household details are masked or excluded. | Attempt direct API field access and assert server-side denial. |
| AT-020 | Evidence export and integrity | FR-EVD-008;FR-EXT-005;NFR-PORT-001 | E01 | Given an authorised evidence export request, when the export is generated, then it includes the selected evidence, provenance, integrity digests, versions, scope, recipient and generation metadata. | Recompute digests and reconcile included record counts. |
| AT-021 | Independent legal-form onboarding | FR-ID-009;FR-ID-011;FR-ONB-001;FR-ONB-003 | B02 | Given a company or other legal organisation applicant, when onboarding is completed, then the correct registrar/legal-form path, authorised representatives and governance profile are recorded without creating cooperative membership by default. | Assert only applicable documents are required. |
| AT-022 | Explicit guarantee instrument | FR-EXT-010;DOM-009 | F01 | Given an enterprise affiliation and proposed cooperative guarantee, when a draft instrument is recorded using simulated terms, then no executed guarantee or liability is represented until the required instrument and cooperative authority are evidenced. | Assert affiliation alone creates no guarantee. |
| AT-023 | Member profile claim lifecycle | FR-ID-006;FR-ID-012;FR-ID-013 | B03 | Given self-attested profile claims, when cooperative staff request review, then claims move through pending_review and internal verification states without overwriting the original assertion. | Assert disputed/rejected claims remain visible with reason and history. |
| AT-024 | Verifier authority and scope | FR-EVD-006;SEC-ACC-008 | E01 | Given a verifier assigned to a specific claim type/project/time scope, when the verifier attempts verification outside that scope or after expiry, then the action is denied and audited. | Assert valid in-scope verification succeeds. |
| AT-025 | Cooperative project assignment and member workspace | FR-ID-014;FR-ID-015;FR-ID-016;FR-PRJ-010 | C03 | Given a cooperative project with selected members, when assignments are activated, then the project appears in each assigned member workspace as cooperative-owned with the exact role and scope. | Assert unassigned members cannot open the project workspace. |
| AT-026 | Versioned contribution scope enforcement | FR-SCP-001;FR-SCP-002;FR-SCP-003;FR-SCP-005;FR-PRJ-010 | C03 | Given an assignment with a typed scope for activity classes, record types, operations, locations and agreement basis, when an in-scope action is submitted, then it succeeds and records the scope version; out-of-scope or administrative actions are denied. | Attempt read/create/update/admin actions across allowed and denied dimensions. |
| AT-027 | Independent self-enrolment without project | FR-ID-011;FR-ID-017 | B02 | Given an independent applicant, when legal-form onboarding completes, then no project, site, plot, activity area or assignment exists until Create Project is invoked. | Assert project count remains zero. |
| AT-028 | Non-member project affiliation and projection | FR-ID-019;FR-PRJ-011;FR-XCH-001;SEC-ACC-003;FR-PRJ-009 | X01 | Given a non-member enterprise selects one project for cooperative observation, when the source tenant authorises a projection, then the cooperative receives only the selected allow-listed projection in its own workspace. | Assert no source tenant login, raw record browser or cross-tenant reference is created. |
| AT-029 | Independent enterprise owner control | FR-ID-018;SEC-ACC-001;SEC-ACC-008;FR-PRJ-009 | C04 | Given an independent enterprise project, when cooperative staff attempt to change rules, administer or write source records, then the action is denied regardless of membership/affiliation. | Assert the denial is server-side and audited. |
| AT-030 | Multi-site project activation | FR-PRJ-003;FR-PRJ-004;FR-GEO-001;FR-GEO-002;DOM-010 | C02 | Given a draft project whose creating profile has passed the contiguous-core-site eligibility assessment, when it is linked to two or more non-contiguous activity-hub sites/areas with valid use authority and activated, then activation succeeds; when the qualifying core site is absent or any required operating location lacks authority, activation is blocked for the relevant reason/scope. | Assert zero sites is allowed only in draft, no exactly-one-anchor rule exists, and hubs do not contribute to the 5 ha calculation. |
| AT-031 | Spatial overlap is a review condition, not an automatic rejection | FR-GEO-002;FR-GEO-003 | C05 | Given two tenant-local projects whose site/area geometries overlap, when the overlap check runs, then the system records a review finding and evaluates each project’s use authority independently. | Assert overlap alone does not reject; missing authority blocks the affected use. |
| AT-032 | Activity allocated across several sites and members | FR-ACT-001;FR-ACT-002;FR-ACT-003 | C06 | Given a project spanning two sites and several assigned members, when an activity is recorded across both sites, then the activity has separate location and member participation links with quantities and evidence. | Assert a location outside the project geography is rejected. |
| AT-033 | Member contributions and shared costs reconcile | FR-ACT-003;FR-PRJ-007;FR-FIN-003 | C06 | Given member contributions and shared project costs, when allocation lines are posted using a declared basis, then member/project/location totals reconcile to the source quantity or amount. | Assert unallocated residuals are visible and cannot be silently dropped. |
| AT-034 | Contribution scope versioning | FR-SCP-002;FR-SCP-005;FR-PRJ-010 | C03 | Given an active assignment and scope version 1, when an authorised officer changes the scope, then version 1 remains immutable and version 2 becomes effective at the declared time. | Assert actions before and after the change reference the correct scope version. |
| AT-035 | Revoked assignment and offline commands | FR-SCP-004;NFR-OFF-001;NFR-OFF-002;FR-PRJ-010 | C03 | Given a member captures a command offline under an active scope and the assignment is revoked before sync, when the command syncs, then it is re-authorised against current scope and rejected/quarantined if no longer permitted. | Assert no material effect is committed and the original submission remains auditable. |
| AT-036 | Derived evidence traces to source and actors | FR-EVD-002;FR-EVD-003 | E01 | Given an evidence item derived from multiple source records, when its provenance is inspected, then every source, derivation activity, actor, tool/version and timestamp is identifiable. | Assert missing provenance prevents final acceptance where required. |
| AT-037 | Tampering is detected and custody remains append-only | FR-EVD-003;FR-EVD-004 | E01 | Given an evidence object with a recorded digest and custody history, when the stored object is altered, then integrity verification fails and records the failed check without rewriting prior custody events. | Assert custody history cannot be updated/deleted by ordinary application roles. |
| AT-038 | Attestation requires signer authority | FR-EVD-005;FR-GOV-002 | E01 | Given a person attempting to attest/sign an evidence version, when the person lacks the required identity, capacity or authority for that statement, then the attestation is rejected. | Assert authorised signer can attest to the exact version and the proof/authority is retained. |
| AT-039 | Retention, legal hold and disposition | FR-EVD-007;SEC-ACC-007 | E01 | Given an evidence item whose retention period expires and another item under legal hold, when the retention evaluator runs, then the expired item follows its approved disposition and the held item is retained; both decisions are audited. | Assert no deletion occurs outside the approved retention policy. |
| AT-040 | Evidence export supports independent checking | FR-EVD-008;FR-EXT-005 | E01 | Given an authorised verifier requests an evidence package, when it is exported, then the package contains the selected evidence versions, provenance, custody, integrity metadata, scope and limitations. | Import/verify outside the source application and reconcile the manifest. |
| AT-041 | Cross-tenant reads, references, jobs and caches are denied | FR-TEN-001;SEC-ACC-001;SEC-ACC-003;SEC-ACC-008 | C04 | Given two independent tenants, when a recipient attempts source-row reads, foreign-key references, arbitrary queries, job execution under source context or cache retrieval outside an issued projection, then each attempt is denied. | Assert no source identifier or source data is exposed through errors, events, logs or cache. |
| AT-042 | Authorised snapshot package is recipient-owned | FR-XCH-001;FR-XCH-002 | X01 | Given an approved source disclosure, when the source tenant issues a snapshot package and the recipient imports it, then the recipient stores an independent copy with source provenance and no live foreign key to origin records. | Assert refresh creates a new package/import version. |
| AT-043 | Package tampering and revocation are enforced | FR-XCH-003;FR-XCH-004 | X01 | Given a package with invalid integrity or a revoked disclosure authorisation, when import or a new issue is attempted, then tampered package import and future issuance are rejected. | Assert an already imported recipient-owned copy is not falsely reported as erased. |
| AT-044 | Beneficial ownership information is restricted | FR-GVC-001;FR-ONB-003;SEC-ACC-005 | B02 | Given a company with directors, shareholders and beneficial owners, when users with different capacities view the company profile, then each sees only the ownership information allowed by role, purpose and law. | Assert restricted ownership fields are masked for unauthorised users. |
| AT-045 | Signing mandate and delegation limits | FR-GVC-002;FR-GVC-003 | G01 | Given a company signing mandate with amount/subject limits and an expiry, when an actor signs within scope it is accepted and when the actor exceeds the mandate or acts after expiry it is denied. | Assert the decision cites the exact mandate version. |
| AT-046 | Company and cooperative authority remain separate | FR-GVC-003;FR-GOV-001;SEC-ACC-008 | G01 | Given a person who holds a cooperative office and is also a company director, when the person attempts to exercise cooperative authority on behalf of the company or company authority on behalf of the cooperative without a valid appointment, then the action is denied. | Assert separate authority records are required. |
| AT-047 | Bank-account mismatch and consent gate | FR-ONB-004;FR-ONB-005;FR-CMP-002 | B02 | Given an applicant bank account whose holder does not match the relevant entity and a credit-bureau request without valid consent, when the lender workflow advances, then the mismatch is flagged and no bureau check is initiated. | Assert consent is recipient/product/purpose-specific. |
| AT-048 | Compliance catalogue preserves source and applicability | FR-CMP-001;FR-CMP-002;FR-CMP-003;FR-CMP-004;FR-CMP-005;FR-CMP-006;FR-CMP-007 | P01 | Given requirements from statutory, lender, buyer and sponsor sources, when applicability is evaluated for different legal forms, then source, authority, effective date, category and status remain distinct. | Assert a complete checklist is not labelled legally compliant without the required authority. |
| AT-049 | Legal-form governance profiles remain distinct | FR-ID-008;FR-GOV-001;FR-GVC-003 | G01 | Given a cooperative, limited company and another organisation, when each configures governance, then each uses its own legal-form profile and authority vocabulary while sharing only generic workflow mechanics. | Assert cooperative quorum/office rules do not automatically govern company board decisions. |
| AT-050 | Owner role delegation and revocation | FR-ID-007;FR-GVC-002 | B02 | Given an owner-authorised role delegation, when it is issued and later revoked, then the delegate can act only within the effective scope/period and loses future authority on revocation. | Assert historical actions remain attributable to the delegation version. |
| AT-051 | Purchase order, goods receipt and supplier invoice are distinct | FR-OPS-001;FR-OPS-002 | O01 | Given a purchase order, when goods are received with a discrepancy and a supplier invoice arrives, then each record is separate and linked through the procurement lifecycle. | Assert order quantity, received quantity and invoice amount do not silently collapse. |
| AT-052 | Asset ownership, custody and commissioning | FR-OPS-005;FR-OPS-006 | O01 | Given an asset acquired for a project and placed at a member farm, when it is commissioned, then legal owner, custodian, project allocation, location and commissioning evidence are recorded separately. | Assert commissioning cannot be completed without required evidence. |
| AT-053 | Cashbook reconciliation and corrections | FR-FIN-001;FR-FIN-003 | F01 | Given opening balance, income, expense and transfer records, when reconciliation runs, then the balance matches source transactions; corrections are recorded as reversals/adjustments. | Assert no prior transaction is silently overwritten. |
| AT-054 | TA output review and attribution | FR-TA-003;FR-TA-005 | X01 | Given a provider submits remediation output, when the cooperative reviews it, then it can accept, dispute or request correction; entered-by, confirmed-by and reviewer are distinct. | Assert provider submission does not mutate source records or become beneficiary attestation. |
| AT-055 | Cross-cooperative indicator aggregation uses imported copies | FR-XCH-001;FR-XCH-002;FR-EXT-008 | X01 | Given indicator packages issued by several cooperative tenants, when a sponsor/aggregation tenant imports them and calculates cohort indicators, then aggregation uses only imported recipient-owned copies and preserves each source package’s provenance/version. | Assert no source tenant query or cross-tenant join occurs. |
| AT-056 | Person identity and legal entity identity are distinct | FR-ID-001;FR-ID-002;FR-ID-010;FR-GVC-001 | B01 | Given a person identified by NRC/passport and a registered company or business profile identified by its applicable registration evidence, when both are enrolled, then the person and enterprise records remain distinct and linked only through an authorised relationship. | Assert the company registration number is not stored as a person identifier and person NRC/passport is not used as the company primary key. |
| AT-057 | Member operating profile is not a registered sole proprietor | FR-ID-004;FR-ID-005;FR-SCP-001 | B01 | Given a person enrolled as a cooperative member without PACRA business-name registration, when the default member operating profile is created, then it remains within the cooperative tenant, supports configured farmer operations and carries no registered legal-enterprise status or mandatory formalisation path. | Assert no separate enterprise tenant or PACRA number is fabricated. |
| AT-058 | Other legal organisation uses its competent registrar evidence | FR-ID-009;FR-ID-011;FR-ONB-002;FR-GVC-001 | B02 | Given an NGO, non-profit, association or SPV applicant, when onboarding is selected, then the system requests the registration/constituting evidence appropriate to its actual legal form and registrar. | Assert PACRA registration is not universally required for forms registered elsewhere. |
| AT-059 | Project-creator contiguous 5-hectare eligibility | FR-PRJ-003;FR-PRJ-004;FR-GEO-002;DOM-010 | C01 | Given an entity/profile creating a project, when project initiation is requested, then the system assesses one contiguous core site owned or legally controlled by that creator against the configured threshold (default 5 ha). It excludes non-contiguous parcels and member/farmer activity hubs, counts overlapping ground once, and includes leased parcels only where documented legal control makes them part of the same contiguous land unit reaching the threshold; a standalone lease qualifies only if it is itself one contiguous controlled site meeting the threshold. | Test two disconnected 3 ha parcels (fail); one contiguous 5 ha holding (pass); a qualifying core site plus remote farmer hubs (pass, hubs excluded); contiguous documented lease extension that completes the 5 ha unit (included); standalone contiguous leased site of at least 5 ha (qualifies if creator control is evidenced); non-contiguous lease (excluded); overlapping geometry (union area counted once); and reuse of the same qualifying site by two projects with separately recorded project-use authority. |
| AT-060 | Same physical land is represented separately across tenants | FR-TEN-001;FR-GEO-001;FR-GEO-002 | C04 | Given a lessor tenant and a separate lessee enterprise tenant using parts of the same real-world farm, when each records its site/area and project, then each owns its tenant-local Site record and records its own lease/use authority. | Assert no cross-tenant Site foreign key or shared mutable row exists. |
| AT-061 | Same site supports distinct projects and funding | FR-PRJ-004;FR-PRJ-005;FR-PRJ-007 | C02 | Given a cooperative site used for a chilli project and a separately funded dairy project, when both projects link to the same site/areas, then each retains separate owner, funding, budget, assets, activities and outcomes. | Assert shared equipment/costs require explicit allocation. |
| AT-062 | Member-owned project inside cooperative tenant is observable but not cooperative-owned | FR-ID-018;FR-ID-019;DOM-006;SEC-ACC-002 | C03 | Given a cooperative member who creates a permitted project under the member operating profile inside the cooperative tenant, when the cooperative workspace displays it, then it is observable by default but remains member-owned and distinct from cooperative projects. | Assert the cooperative does not gain ownership, guarantee or blanket administrative authority. |
| AT-063 | Live source-generated projection for external institution | FR-PRJ-011;FR-TEN-001;FR-XCH-001 | X01 | Given an external institution with a valid disclosure authorisation, when it requests an approved projection, then the source tenant’s reporting service executes the predefined allow-listed report under its own restricted identity and returns only the derived projection. | Assert recipient has no source-tenant principal, raw table access or arbitrary SQL capability. |
| AT-064 | Projection minimisation, lineage and audit | FR-XCH-001;FR-EVD-002;FR-TEN-001;SEC-ACC-003;SEC-ACC-005 | X01 | Given a projection profile and a source dataset, when the projection is generated, then only approved fields/aggregations are returned with report version, source coverage, freshness, limitations and disclosure audit reference. | Assert raw PII and source row identifiers are excluded unless expressly authorised. |
| AT-065 | Projection revocation and recipient-copy non-recall | FR-XCH-004;FR-EXT-005 | X01 | Given an active projection authorisation and a previously imported package, when the source tenant revokes the authorisation, then future live retrieval and package issuance are denied and source-controlled caches are invalidated. | Assert the recipient-owned imported package remains in recipient control and is not falsely claimed deleted. |
| AT-066 | Provider remediation return workflow | FR-PRJ-012;FR-TA-001;FR-TA-002;FR-TA-003;FR-TA-004;SEC-ACC-004;DOM-007 | X01 | Given NABII or a DFI identifies a remediation/verification need and assigns a TA/VVB provider, when the provider reviews the authorised projection and submits a proposed solution/finding through its own workspace or a task-scoped remediation screen, then the submission appears in the cooperative’s own workflow for review and application. | Assert provider never edits source records and cooperative acceptance/rejection is explicit. |
| AT-067 | Audio capture offline and processing server-side | FR-GOV-003;FR-GOV-004;NFR-I18N-001 | G01 | Given a meeting recording captured while offline, when the file is uploaded, then only server-side processing jobs create transcript/translation/extraction outputs and each job records provider/model/version and state. | Assert no client-side transcript/translation is accepted as the processed official output. |
| AT-068 | Original audio, translation and human approval chain | FR-GOV-005;FR-GOV-006;FR-GOV-007;FR-GOV-008;FR-GOV-010 | G01 | Given Nyanja or Chewa meeting audio, when server-side transcript/English translation and candidate decisions are produced, then original audio and original-language material remain preserved and a human reviewer approves the exact output version before policy effect. | Assert unreviewed AI output cannot change permissions, obligations or resolutions. |
| AT-069 | Company governance uses company-specific authority | FR-GVC-001;FR-GVC-002;FR-GVC-003;FR-GOV-001 | G01 | Given a limited company with directors, secretary, shareholders/beneficial owners and board mandates, when an authorised company decision is recorded, then the system applies the company’s own roles, resolution and signing authority. | Assert cooperative offices and member status do not satisfy company authority. |
| AT-070 | Requirement-to-test-to-work-package traceability is complete | NFR-MAINT-001 | A01 | Given the complete PRS requirement and scenario catalogue, when the traceability validator runs, then every FR/NFR/DOM/security requirement maps to at least one acceptance scenario or NFR acceptance test, every scenario has one owning executable card, and no orphan IDs remain. | Assert the validator fails on an orphan requirement, scenario, test or card. |
| AT-071 | Repository implementation status is not inferred from specification presence | NFR-MAINT-001;NFR-AUD-001 | A01 | Given the supplied Prototype.zip repository baseline, when V5 implementation status is classified, then only capabilities supported by actual Phase 1 code/test evidence are labelled implemented; the V5 multi-site/project/activity/exchange model remains specified/not implemented. | Assert no V5 project/site/activity migration or implementation is claimed without source evidence. |
| AT-072 | Buyer order, delivery, acceptance and settlement | FR-EXT-001;FR-EXT-002;FR-FIN-002 | F01 | Given a buyer profile and a versioned product specification, when an order/contract, delivery, partial acceptance/rejection, invoice and payment references are recorded, then each remains a distinct event linked to the relevant project and lot. | Assert a buyer discussion or indicative price is not treated as a binding contract; accepted and rejected quantities reconcile. |
| AT-073 | Supplier assessment and equipment lifecycle | FR-EXT-003;FR-EXT-004;FR-OPS-006 | O01 | Given an equipment supplier and a separate named financier where applicable, when assessment, quotation, purchase, delivery, installation, commissioning and service events are recorded, then supplier and financier identities/terms remain distinct. | Assert supplier status does not imply buyer/off-taker or lender authority. |
| AT-074 | Lender evidence dossier and decision independence | FR-EXT-006;FR-FIN-008;FR-FIN-009 | X01 | Given an enterprise evidence dossier and proposed financing assumptions, when a lender requests evidence and records its assessment/decision status, then the lender remains the decision-maker and every assumption is tagged as user-entered, partner-provided, verified or illustrative. | Assert Symphony generates no credit score, creditworthiness rating or approval prediction. |
| AT-075 | Institutional affiliation does not grant access | FR-EXT-009;FR-TA-001;FR-TA-002;SEC-ACC-004 | X01 | Given an enterprise/institutional affiliation agreement, when an external institution or provider is affiliated, then only a separately authorised project projection/task is made available through the recipient workspace. | Assert affiliation alone grants no source-tenant login, project browse, source edit, guarantee or liability. |
| AT-076 | Business plan versioning and sensitivity analysis | FR-FIN-004;FR-FIN-005;FR-FIN-006;FR-FIN-007 | F01 | Given a baseline business plan linked to project actuals and versioned assumptions, when yield, price, cost, timing or loss assumptions change, then a new plan version and reproducible sensitivity scenario are created and actual-versus-plan variance is traceable. | Assert prior plan versions and assumptions remain reproducible; no lender decision is inferred. |
| AT-077 | Inventory, issue, harvest and lot genealogy | FR-OPS-003;FR-OPS-004;FR-OPS-008;FR-OPS-009 | O01 | Given stock receipts, member input issues and field activities across project sites, when harvest, grading, drying, storage and delivery lots are recorded, then ledger movements, occurred/recorded timestamps and source-area genealogy reconcile. | Assert stock cannot go negative unless an authorised adjustment policy permits it; no silent overwrite of late events. |
| AT-078 | Site and activity-area enrolment with land authority | FR-PRJ-001;FR-PRJ-002;FR-GEO-002 | C01 | Given an authorised tenant user enrolling a site, when the site and its areas are recorded, then geometry/description, area, use, source, effective dates and available land-use-right evidence are captured at enrolment, with holder, grantor, coverage and validation status. | Assert title deeds, Chief/Headman letters, leases, licences and consents are recorded as evidence types without assuming legal sufficiency; boundary changes create history and do not rewrite prior project activity locations. |
| AT-079 | Project lifecycle and project-specific access policy | FR-PRJ-008;FR-PRJ-009;FR-PRJ-010 | C02 | Given a cooperative project linked to multiple sites and explicitly assigned members, when the project transitions through planned, active, paused, completed and closed states, then transition rules and project-specific access policies are enforced. | Assert invalid transitions are rejected; project closure preserves assignments, evidence and activity history. |
| AT-080 | Approved governance decision activates versioned policy | FR-GOV-009 | G01 | Given a candidate decision extracted from approved meeting material, when an authorised governance body approves a versioned policy with scope, effective date and precedence, then the policy becomes active and prior versions remain auditable. | Assert candidate or unapproved AI-extracted text cannot activate policy or change permissions. |
| AT-081 | Cooperative organisation onboarding and authority | FR-ID-003 | B02 | Given a cooperative applicant, when its registration evidence, authorised representatives and initial governance authority are recorded, then the cooperative tenant is provisioned only after the required onboarding checks and the source/authority of each representative is retained. | Assert an unauthorised person cannot create or administer the cooperative tenant. |
| AT-084 | Bind an existing member profile to an account | FR-ID-012;FR-ID-015;FR-ONB-001;SEC-ACC-001 | B01 | Given an authenticated member account and its existing tenant-local person/member profile, when an authorised binding is recorded, then the account resolves to that profile in the same tenant and retries do not create another person, membership, profile, enterprise or tenant. | Assert unlink/revocation stops future use while preserving the binding history, and cross-tenant or already-bound account conflicts are rejected. |
| AT-085 | Resolve person-enterprise authority at an evaluation time | FR-ID-010;FR-ID-006;SEC-ACC-002 | B03 | Given a person-enterprise relationship with role, effective period, revocation state and exact supporting evidence version, when authority is evaluated for a role and time, then only an unrevoked, in-period, supported relationship for that role authorizes the action. | Assert future, expired, revoked, disputed, unsupported or conflicting relationships never silently authorize; preserve evidence-version and relationship history. |
| AT-086 | Acquire and synchronize evidence safely | FR-EVD-001;FR-EVD-002;FR-ID-012;NFR-OFF-001;NFR-REL-001 | E01 | Given an authorised tenant actor acquiring an evidence object through an unreliable connection, when the actor resumes an idempotent upload and finalizes it, then the server verifies the complete object digest, records an immutable evidence version and append-only acquisition/custody events, and links the exact version to its tenant and claim. | Assert incomplete, malformed, duplicate-conflicting, unsafe or digest-mismatched uploads remain quarantined/rejected, cannot be admitted or projected, and create no partial accepted evidence record. |
| AT-087 | Authorize an action against exact evidence scope | FR-EVD-006;SEC-ACC-001;SEC-ACC-002;SEC-ACC-005 | E01 | Given an actor with a current mandate scoped to a tenant, evidence item/version, action, purpose and validity period, when the requested operation is evaluated, then only the exact in-scope, unrevoked mandate authorizes that operation and the decision is auditable. | Assert wrong tenant, item/version, action, purpose, project scope, expired/revoked mandate or an incompatible assurance role is denied without partial writes; observation, assisted capture, attestation, internal verification and independent verification remain distinct. |
| AT-082 | Data-subject access, correction, consent and retention request | SEC-ACC-007;NFR-PRV-001;FR-EVD-007 | R01 | Given a verified data subject request relating to personal information, when the request is logged, assessed against lawful exceptions/legal hold and processed, then access/correction/consent/retention actions and the response are recorded with scope, actor and time. | Assert the platform does not erase information subject to a lawful retention duty or legal hold; denied/partial requests include a reason. |
| AT-083 | Access, disclosure and privileged-action audit completeness | SEC-ACC-006;NFR-AUD-001;NFR-OBS-001 | A01 | Given user access, projection runs, exports/imports, consent changes, permission grants/revocations, policy activations and privileged commands, when the audit report is generated, then each material event has actor, tenant, purpose, time, resource, action, result and version. | Assert prohibited PII/secrets are not copied into logs and no material access/disclosure event is missing. |

## 13.1 Non-functional acceptance tests

Each NFR has a dedicated verification procedure. These tests are not substitutes for the functional AT scenarios. Numerical thresholds remain unapproved until the owner signs the test workload, environment, observation window and pass/fail values.

| ID | NFR | Executable verification specification | Pass/fail rule | Owning card |
|---|---|---|---|---|
| NAT-001 | NFR-SEC-001 | Given the approved auth/session configuration and seeded test identities, when credential, session, recovery and secret-scanning suites run, then hashing, rotation, expiry, revocation and log redaction are exercised. | All mandatory security controls pass; zero secrets in logs/events. | R01 |
| NAT-002 | NFR-SEC-002 | Given the complete tenant/enterprise/project/resource/purpose/action permission matrix, when positive and negative API/DB tests run under actual application roles, then every permitted action succeeds and every unauthorised cross-boundary action is denied. | Zero unauthorised access or write. | R01 |
| NAT-003 | NFR-PRV-001 | Given the approved data-classification, purpose, retention and data-subject matrix, when masking, disclosure, retention and request workflows are tested, then each field and transition follows its rule. | All classes have a rule before real-data activation; privacy/legal approval required. | R01 |
| NAT-004 | NFR-AUD-001 | Given representative material commands, when commands are retried, replayed and inspected, then actor, time, source, authority, version and idempotency are preserved. | Zero duplicate business effects; 100% required audit fields. | A01 |
| NAT-005 | NFR-OFF-001 | Given supported commands captured offline on representative devices, when connectivity returns and sync runs, then occurred_at and recorded_at remain distinct and original command IDs are preserved. | All supported command classes pass with occurred_at, recorded_at and original command IDs preserved. Any optional synchronisation-latency SLA is governed separately under NFR-PERF-001 / PB-10 and remains approval-gated. | R01 |
| NAT-006 | NFR-OFF-002 | Given concurrent or stale offline submissions affecting inventory, finance, governance or project records, when sync detects conflict, then both submissions are retained and an explicit resolution is required. | Zero silent last-write-wins for material records. | R01 |
| NAT-007 | NFR-REL-001 | Given transient upload, processing and sync failures, when retry/backoff executes, then the operation eventually succeeds or terminates visibly without duplicate effects. | Zero duplicate business effects; retry policy thresholds require approval. | R01 |
| NAT-008 | NFR-AV-001 | Given a monitored deployment and owner-approved observation window, when availability and planned/unplanned maintenance are measured, then the report calculates service availability using the approved exclusions. | Numerical SLO and observation window are TBD and block release approval until signed. | R01 |
| NAT-009 | NFR-PERF-001 | Given a versioned representative workload and environment, when reads, writes, search, dashboards, projection queries and sync are load-tested, then latency percentiles and saturation are recorded. | p50/p95/p99 targets TBD; no numeric pass claim before approval. | R01 |
| NAT-010 | NFR-REC-001 | Given approved backup policy and test data, when backup restore and disaster-recovery drills run, then data integrity, recovery time and recovery point are measured. | RPO/RTO and retention targets TBD; production gate blocked until approved and demonstrated. | R01 |
| NAT-011 | NFR-SCALE-001 | Given the approved pilot-scale tenant/site/project/member/activity dataset, when load and isolation tests run at approved multipliers, then throughput, query performance and tenant isolation remain within target. | Capacity values/multipliers TBD pending owner/engineering approval. | R01 |
| NAT-012 | NFR-UX-001 | Given representative cooperative officers, members and low-literacy assisted-capture users, when priority tasks are completed on supported devices, then completion, error, assistance and accessibility observations are recorded. | Task success and accessibility thresholds require approval; applicable WCAG checks must pass. | R01 |
| NAT-013 | NFR-I18N-001 | Given agreed Nyanja and Chewa audio/text corpora across representative noise and dialect strata, when server-side processing runs, then transcript/translation errors and critical names/numbers are measured and human review is completed. | Accuracy threshold and corpus approval remain open; no production accuracy claim before sign-off. | G01 |
| NAT-014 | NFR-OBS-001 | Given seeded NRC/passport/TPIN/credential/household canaries, when logs, traces, metrics and error payloads are generated and scanned, then prohibited values are absent or correctly masked. | Zero known unmasked prohibited values. | R01 |
| NAT-015 | NFR-PORT-001 | Given a tenant export with a manifest, when it is imported/verified in an independent test environment, then record counts, object digests, provenance and schema versions reconcile. | 100% in-scope manifest/count/digest reconciliation; export scope must be approved. | X01 |
| NAT-016 | NFR-MAINT-001 | Given all requirement, scenario, test and card manifests, when the trace validator runs in CI, then every requirement maps to an acceptance test, every scenario has one owner card and evidence slot, and IDs are unique. | Zero orphan requirements/scenarios/cards/evidence references. | A01 |

## 13.2 Release gates

1. No requirement is accepted solely because its text exists in this PRS. The executable scenario and its evidence must pass.
2. A P0 requirement must have a defined test fixture, executable scenario and owning card before its implementation work package starts.
3. No live personal/audio data, external disclosure or live guarantee is enabled until the applicable legal, privacy, authority and commercial gates are closed.
4. Pilot acceptance uses the same many-to-many project/site/activity/member model as the product.
5. NFR numeric acceptance is blocked until thresholds are approved and measured.

## 13.3 Deterministic fixture catalogue

Use synthetic, tenant-isolated fixtures only. The following fixture names are stable test-data contracts; QA may implement them as database seeds, API factories or Cucumber background fixtures, but must not change their semantics:

- `TEN-COOP-A`: cooperative tenant that owns the pilot projects; `TEN-ENT-B`: independently registered company tenant; `TEN-ENT-C`: lessee enterprise tenant; `TEN-SPONSOR-D`: sponsor/aggregation recipient tenant.
- `PERS-M01` and `PERS-M02`: cooperative members; `PERS-OWNER-01`: natural person proprietor; `PERS-DIR-01`: company director; `PERS-VER-01`: independent verifier; `PERS-TA-01`: TA provider user.
- `BIZ-SP-01`: PACRA-registered business-name profile linked to `PERS-OWNER-01`; `COMP-LTD-01`: limited company with its own legal identity and tenant; `ORG-NGO-01`: organisation registered under a non-PACRA route.
- `SITE-A`, `SITE-B`, `SITE-C`: non-contiguous member farms in `TEN-COOP-A`; `SITE-SHARED`: one tenant-local site used by multiple projects; `SITE-LESSOR-01` and `SITE-LESSEE-01`: separate tenant-local representations of the same real-world leased farm; `AREA-A1`, `AREA-B1`, `AREA-C1`: site areas.
- `PRJ-CHILLI-01`: cooperative chilli project across `SITE-A/B/C`; `PRJ-DAIRY-01`: separately funded cooperative dairy project using one or more of the same sites; `PRJ-MEMBER-01`: member-owned project inside `TEN-COOP-A`; `PRJ-ENTERPRISE-01`: project owned by `TEN-ENT-B`.
- `ACT-MULTI-01`: one activity across multiple sites/members; `SHARED-EVENT-01`: one source event allocated to multiple projects; `ALLOC-01`: approved allocation lines with a reconciliation basis.
- `EVID-SELF-01`, `EVID-COOP-01`, `EVID-EXT-01`: self-attested, cooperative-internally-verified and independently-verified evidence versions; `EVID-DERIVED-01`: derived evidence with provenance; `EVID-TAMPER-01`: integrity test object.
- `ASSIGN-M01-CHILLI-V1`, `SCOPE-M01-V1`, `SCOPE-M01-V2`, `SCOPE-M01-REVOKED`: assignment and immutable scope versions; `CMD-OFFLINE-01`: queued offline command for re-authorisation.
- `DISC-LIVE-01`: active source-side projection authorisation; `PROJ-RUN-01`: allow-listed projection; `PKG-IND-01`: signed indicator package; `PKG-IMPORTED-01`: recipient-owned imported copy; `DISC-REVOKED-01`: revoked disclosure.
- `ACTOR-NABII-01`, `ACTOR-DFI-01`, `ACTOR-TA-01`, `ACTOR-VVB-01`, `ACTOR-BUYER-01`, `ACTOR-SPONSOR-01`: external actors with separate recipient identities and no source-tenant principal.
- `MEETING-AUDIO-NYA-01` and `MEETING-AUDIO-CHE-01`: synthetic Nyanja/Chewa recordings with server-side processing fixtures; `COMP-MANDATE-01`: company signing mandate with bounded scope and expiry.

Each scenario must declare the subset of these fixtures it uses in its feature background or test factory. Fixture IDs are not production identifiers.

# 14. Traceability and requirement governance

Every functional requirement maps to at least one AT scenario; every NFR maps to a NAT procedure; every domain invariant and security requirement maps to a negative/positive test; every AT/NAT has exactly one primary owning card. Supporting dependencies are recorded separately and do not create multiple owners.

## 14.0 Authoritative BRD-to-PRS decomposition

The table below is the normative semantic decomposition of every BRD requirement in BRD v2.0. It replaces the unapproved v1.5 candidate links that were carried as unmapped placeholders in v1.6. These are explicit **draft** mappings prepared during this reconciliation; they remain subject to owner approval with the BRD/PRS baseline. The table does not assert that requirements are implemented. A BR with no software FR is explicitly dispositioned rather than left unmapped.

| BRD ID | Business requirement | PRS requirement IDs | Acceptance coverage | Decomposition rationale / disposition |
|---|---|---|---|---|
| BR-001 | Enterprise and person identification | FR-ID-001;FR-ID-002;FR-ID-009;FR-ID-010;FR-ID-011;FR-ID-017;FR-ONB-001;NFR-SEC-001;NFR-SCALE-001 | AT-001;AT-056;AT-003;AT-021;AT-058;AT-027;AT-002;NAT-001;NAT-011 | Person, enterprise profile, legal form, registration and tenant are decomposed into identity and onboarding behaviours; tenant is not legal personhood. Cross-cutting security, usability, lifecycle and scale controls are included where they materially support this business outcome. |
| BR-002 | Applicability-driven formalisation | FR-ONB-001;FR-ONB-002;FR-ONB-003;FR-ONB-006;FR-CMP-001;FR-CMP-002;FR-CMP-003;FR-CMP-004;FR-CMP-005;FR-CMP-006;FR-CMP-007;NFR-SEC-001 | AT-002;AT-003;AT-021;AT-058;AT-044;AT-048;AT-047;NAT-001 | Applicability and obligation tracking are represented by onboarding catalogue and FR-CMP requirements; statutory/legal validation status remains explicit. Cross-cutting security, usability, lifecycle and scale controls are included where they materially support this business outcome. |
| BR-003 | Legal-form-specific governance | FR-ID-008;FR-GOV-001;FR-GVC-001;FR-GVC-002;FR-GVC-003 | AT-049;AT-046;AT-069;AT-044;AT-056;AT-058;AT-045;AT-050 | Shared governance mechanics are provided by FR-GOV, while company-specific legal authority is captured by FR-GVC and FR-ID-008. |
| BR-004 | Owner-led person/business profile | FR-ID-001;FR-ID-005;FR-ID-007 | AT-001;AT-056;AT-002;AT-057;AT-050 | Owner-led authority and optional delegation are directly represented by FR-ID-007, supported by tenant-local person/member profile requirements. |
| BR-005 | Cooperative member profile | FR-ID-001;FR-ID-003;FR-ID-004;FR-ID-005;FR-ID-006;FR-ID-012;FR-ID-013;DOM-005 | AT-001;AT-056;AT-081;AT-057;AT-002;AT-014;AT-023;AT-015 | Member enrolment, self-attested profile and cooperative internal verification are explicitly represented; no automatic legal enterprise or project. |
| BR-006 | Project geography and land-use authority | FR-PRJ-001;FR-PRJ-002;FR-PRJ-003;FR-PRJ-004;FR-GEO-001;FR-GEO-002;FR-GEO-003;DOM-002;DOM-003;DOM-010;FR-PRJ-008;NFR-SCALE-001 | AT-078;AT-006;AT-030;AT-059;AT-007;AT-061;AT-012;AT-060;AT-011;AT-031;AT-079;NAT-011 | Project/site/area cardinality, land authority, overlap review and the creator-based contiguous 5 ha eligibility invariant are explicit. Cross-cutting security, usability, lifecycle and scale controls are included where they materially support this business outcome. |
| BR-007 | Cooperative project creation and participant assignment | FR-ID-014;FR-ID-015;FR-ID-016;FR-PRJ-005;FR-PRJ-009;FR-PRJ-010;FR-SCP-001;FR-SCP-002;FR-SCP-003;FR-SCP-004;FR-SCP-005;DOM-005;SEC-ACC-002;FR-PRJ-008 | AT-005;AT-008;AT-025;AT-013;AT-061;AT-028;AT-029;AT-026;AT-034;AT-035;AT-057;AT-001;AT-062;AT-079 | Cooperative project ownership, explicit assignments, scoped actions and no-project-at-enrolment are represented by identity/project/scope requirements. Cross-cutting security, usability, lifecycle and scale controls are included where they materially support this business outcome. |
| BR-008 | Member-owned and independent projects | FR-ID-018;DOM-006 | AT-029;AT-062;AT-008 | Member-owned and independent enterprise project ownership is explicitly represented by FR-ID-018 and DOM-006. |
| BR-009 | Controlled projections and information exchange | FR-ID-019;FR-PRJ-011;FR-EXT-005;FR-TEN-001;FR-XCH-001;FR-XCH-002;FR-XCH-003;FR-XCH-004;SEC-ACC-001;SEC-ACC-003 | AT-028;AT-062;AT-063;AT-020;AT-040;AT-065;AT-041;AT-060;AT-064;AT-042;AT-055;AT-043;AT-019;AT-029 | Controlled source projections, optional packages, tenant isolation and revocation semantics are explicit. |
| BR-010 | Activity-location-member attribution and shared allocation | FR-PRJ-006;FR-PRJ-007;FR-ACT-001;FR-ACT-002;FR-ACT-003;DOM-001;DOM-004;DOM-008;FR-PRJ-008;NFR-SCALE-001 | AT-004;AT-010;AT-033;AT-061;AT-009;AT-032;AT-008;AT-012;AT-007;AT-079;NAT-011 | Activity/project context, multi-location/member attribution and shared allocation are represented by FR-ACT/FR-PRJ and domain invariants. Cross-cutting security, usability, lifecycle and scale controls are included where they materially support this business outcome. |
| BR-011 | Shared operational workflows | FR-OPS-001;FR-OPS-002;FR-OPS-003;FR-OPS-004;FR-OPS-005;FR-OPS-006;FR-OPS-007;FR-OPS-008;FR-OPS-009;FR-FIN-001;FR-FIN-002;FR-FIN-003;FR-FIN-004;FR-FIN-005;FR-FIN-006;FR-FIN-007;FR-EXT-001;FR-EXT-002;FR-EXT-003;FR-EXT-004 | AT-051;AT-077;AT-052;AT-073;AT-009;AT-012;AT-053;AT-072;AT-013;AT-033;AT-076 | Common operational workflows are decomposed across operations, finance and buyer/supplier functions; legal-form-specific rules remain separate. |
| BR-012 | Conditional applicant onboarding | FR-ONB-001;FR-ONB-002;FR-ONB-003;FR-ID-009;FR-ID-010;FR-ID-011;SEC-ACC-005;NFR-UX-001 | AT-002;AT-003;AT-021;AT-058;AT-044;AT-056;AT-027;AT-019;AT-064;NAT-012 | Applicant category, document applicability, KYC loops and identity/legal-form onboarding are explicit. Cross-cutting security, usability, lifecycle and scale controls are included where they materially support this business outcome. |
| BR-013 | Lender-readiness evidence | FR-ONB-004;FR-ONB-005;FR-EVD-001;FR-EVD-002;FR-EXT-006 | AT-047;AT-014;AT-017;AT-036;AT-064;AT-074 | Lender-readiness capture is supported through account/consent evidence and lender dossier workflow; no credit decision is automated. |
| BR-014 | Meeting audio and decision extraction | FR-GOV-002;FR-GOV-003;FR-GOV-004;FR-GOV-005;FR-GOV-006;FR-GOV-007;FR-GOV-008;FR-GOV-010;NFR-I18N-001;NFR-UX-001 | AT-038;AT-067;AT-068;NAT-013;NAT-012 | Meeting records, audio processing, original preservation, human review and language requirements are explicit. Cross-cutting security, usability, lifecycle and scale controls are included where they materially support this business outcome. |
| BR-015 | Data-driven policy management | FR-GOV-009;FR-GOV-010 | AT-080;AT-068 | Approved governance decisions can become versioned data-driven policies; machine extraction alone cannot activate them. |
| BR-016 | Operational production records | FR-OPS-007;FR-OPS-008;FR-OPS-009;FR-ACT-001;FR-ACT-002;FR-ACT-003;DOM-001;DOM-008 | AT-009;AT-012;AT-077;AT-004;AT-032;AT-008;AT-010;AT-033 | Production activities, member/location attribution, lot/output evidence and operational timestamps are represented. |
| BR-017 | Procurement and inventory | FR-OPS-001;FR-OPS-002;FR-OPS-003;FR-OPS-004 | AT-051;AT-077 | Procurement, goods receipt, inspection, stock movement and issue to project/member are explicit. |
| BR-018 | Asset and irrigation lifecycle | FR-OPS-005;FR-OPS-006 | AT-052;AT-073 | Asset ownership/custody and equipment assessment, installation, commissioning and maintenance are explicit. |
| BR-019 | Commercial buyer workflow | FR-EXT-001;FR-EXT-002;FR-EXT-003;FR-EXT-004;FR-FIN-002 | AT-072;AT-073 | Buyer/off-taker and supplier workflows are separated; sales/order/acceptance/payment evidence is captured without assuming contract status. |
| BR-020 | Financial recording and reconciliation | FR-FIN-001;FR-FIN-002 | AT-053;AT-072 | Cashbook and sales/payment evidence are recorded; Symphony does not execute or custody funds. |
| BR-021 | Business planning and projections | FR-FIN-003;FR-FIN-004;FR-FIN-005;FR-FIN-006;FR-FIN-007;FR-FIN-008;FR-FIN-009 | AT-013;AT-033;AT-053;AT-076;AT-074 | Budgets, versioned business plans, scenario assumptions, sensitivity, variance and financing needs are explicit. |
| BR-022 | Development and technical assistance | FR-TA-001;FR-TA-002;FR-TA-003;FR-TA-004;FR-TA-005;FR-PRJ-012;DOM-007;SEC-ACC-004;FR-CMP-006 | AT-066;AT-075;AT-054;AT-048 | TA/remediation cases, provider workspaces, returned submissions and beneficiary/cooperative review are explicit. |
| BR-023 | Permissioned institutional evidence | FR-EXT-005;FR-EXT-006;FR-EXT-007;FR-EXT-008;FR-TEN-001;FR-XCH-001;FR-XCH-002;FR-XCH-003;FR-XCH-004;SEC-ACC-003 | AT-020;AT-040;AT-065;AT-074;AT-013;AT-055;AT-041;AT-060;AT-063;AT-064;AT-028;AT-042;AT-043 | Institutional reporting and exchange are source-generated and tenant-isolated; lender/sponsor workflows retain decision independence. |
| BR-024 | Evidence acquisition, assurance and custody | FR-EVD-001;FR-EVD-002;FR-EVD-003;FR-EVD-004;FR-EVD-005;FR-EVD-006;FR-EVD-007;FR-EVD-008;SEC-ACC-006;SEC-ACC-007;NFR-AUD-001;NFR-PRV-001;NFR-PORT-001;NFR-SEC-001 | AT-014;AT-017;AT-036;AT-064;AT-018;AT-037;AT-016;AT-038;AT-015;AT-024;AT-039;AT-082;AT-020;AT-040;AT-083;AT-071;NAT-004;AT-019;NAT-003;NAT-015;NAT-001 | Evidence identity, provenance, custody, integrity, attestation, internal/independent verification, challenge and export are explicit. Cross-cutting security, usability, lifecycle and scale controls are included where they materially support this business outcome. |
| BR-025 | Versioned contribution scope and offline operations | FR-SCP-001;FR-SCP-002;FR-SCP-003;FR-SCP-004;FR-SCP-005;NFR-OFF-001;NFR-OFF-002;NFR-REL-001;NFR-PERF-001;NFR-UX-001 | AT-026;AT-057;AT-034;AT-035;NAT-005;NAT-006;NAT-007;NAT-009;NAT-012 | Versioned contribution scope, revocation and offline re-authorisation are functional requirements; offline/reliability NFRs supplement them. Cross-cutting security, usability, lifecycle and scale controls are included where they materially support this business outcome. |
| BR-026 | Data export and continuity | NFR-PORT-001;NFR-REC-001;NFR-AV-001;NFR-MAINT-001;SEC-ACC-007 | AT-020;NAT-015;NAT-010;NAT-008;AT-070;AT-071;NAT-016;AT-039;AT-082 | Export, backup/recovery, availability and maintainability requirements cover continuity; numerical operational targets remain approval-dependent. |
| BR-027 | Multi-stakeholder operating model and tenant isolation | FR-EXT-009;FR-TA-001;FR-TA-002;FR-TA-003;FR-TA-004;FR-TA-005;FR-TEN-001;FR-XCH-001;FR-XCH-002;FR-XCH-003;FR-XCH-004;SEC-ACC-001;SEC-ACC-003;SEC-ACC-004;NFR-SEC-002;NFR-SEC-001;NFR-SCALE-001;NFR-UX-001;SEC-ACC-008 | AT-075;AT-066;AT-054;AT-041;AT-060;AT-063;AT-064;AT-028;AT-042;AT-055;AT-043;AT-065;AT-019;AT-029;NAT-002;NAT-001;NAT-011;NAT-012;AT-024;AT-046 | Multi-stakeholder access is implemented through task-scoped provider workspaces, source projections/packages and tenant-isolation controls. Cross-cutting security, usability, lifecycle and scale controls are included where they materially support this business outcome. |
| BR-028 | Commercial sustainability | NO_SOFTWARE_REQUIREMENT_BY_DESIGN | NOT_APPLICABLE_BUSINESS_WORKSTREAM | Business-model workstream only. No software behaviour is specified until payer, pricing, licensing and revenue model are approved; no billing/subscription FR is invented. |
| BR-029 | Pilot measurement | FR-EXT-008;FR-EVD-008;NFR-OBS-001 | AT-055;AT-020;AT-040;AT-083;NAT-014 | Sponsor intervention/outcome indicators and evidence-linked reporting provide the product capability; pilot measurement definitions remain business/operationally governed. |
| BR-030 | Enterprise affiliation and guarantee workflows | FR-ID-019;FR-EXT-009;FR-EXT-010;DOM-009 | AT-028;AT-062;AT-075;AT-022 | Affiliation and guarantee-support relationships are explicit and affiliation alone confers no authority, guarantee or disclosure right. |

## 14.1 Requirement-to-acceptance coverage index

| Requirement IDs | Acceptance coverage | Primary owning card(s) |
|---|---|---|
| FR-ID-001–003 | AT-001; AT-056; AT-081 | B01; B02 |
| FR-ID-004–006 | AT-001; AT-002; AT-014; AT-023; AT-057 | B01; B03 |
| FR-ID-007–011 | AT-003; AT-021; AT-027; AT-049; AT-050; AT-056; AT-058 | B01; B02; G01 |
| FR-ID-012–013 | AT-014; AT-015; AT-023 | B03 |
| FR-ID-014–016 | AT-005; AT-008; AT-025 | C03 |
| FR-ID-017–019 | AT-027; AT-028; AT-029; AT-062 | B02; C03; C04; X01 |
| FR-ONB-001–006 | AT-002; AT-003; AT-021; AT-044; AT-047; AT-058 | B01; B02 |
| FR-PRJ-001–002 | AT-078 | C01 |
| FR-PRJ-003–005 | AT-006; AT-007; AT-013; AT-030; AT-059; AT-061 | C01; C02; F01 |
| FR-PRJ-006–008 | AT-004; AT-010; AT-033; AT-061; AT-079 | C02; C06 |
| FR-PRJ-009–012 | AT-005; AT-008; AT-025; AT-026; AT-028; AT-029; AT-034; AT-035; AT-063; AT-066; AT-079 | C02; C03; C04; X01 |
| FR-GEO-001–003 | AT-006; AT-007; AT-011; AT-012; AT-030; AT-031; AT-059; AT-060; AT-078 | C01; C02; C04; C05; C06 |
| FR-ACT-001–003 | AT-004; AT-008; AT-009; AT-010; AT-012; AT-032; AT-033 | C03; C06 |
| FR-GOV-001–010 | AT-038; AT-046; AT-049; AT-067; AT-068; AT-069; AT-080 | E01; G01 |
| FR-GVC-001–003 | AT-044; AT-045; AT-046; AT-049; AT-050; AT-056; AT-058; AT-069 | B01; B02; G01 |
| FR-CMP-001–007 | AT-047; AT-048 | B02; P01 |
| FR-OPS-001–009 | AT-009; AT-012; AT-051; AT-052; AT-073; AT-077 | C06; O01 |
| FR-FIN-001–009 | AT-013; AT-033; AT-053; AT-072; AT-074; AT-076 | C06; F01; X01 |
| FR-EXT-001–010 | AT-013; AT-020; AT-022; AT-040; AT-055; AT-065; AT-072; AT-073; AT-074; AT-075 | E01; F01; O01; X01 |
| FR-TA-001–005 | AT-054; AT-066; AT-075 | X01 |
| FR-SCP-001–005 | AT-026; AT-034; AT-035; AT-057 | B01; C03 |
| FR-EVD-001–008 | AT-014; AT-015; AT-016; AT-017; AT-018; AT-020; AT-024; AT-036; AT-037; AT-038; AT-039; AT-040; AT-064; AT-082 | B03; E01; R01; X01 |
| FR-TEN-001 | AT-041; AT-060; AT-063; AT-064 | C04; X01 |
| FR-XCH-001–004 | AT-028; AT-042; AT-043; AT-055; AT-063; AT-064; AT-065 | X01 |
| SEC-ACC-001–008 | AT-005; AT-019; AT-024; AT-028; AT-029; AT-039; AT-041; AT-044; AT-046; AT-062; AT-064; AT-066; AT-075; AT-082; AT-083 | A01; B02; C03; C04; E01; G01; R01; X01 |
| DOM-001–010 | AT-001; AT-004; AT-006; AT-007; AT-008; AT-010; AT-022; AT-030; AT-059; AT-062; AT-066 | B01; C01; C02; C03; C06; F01; X01 |
| NFR-SEC-001–NFR-MAINT-001 | NAT-001–NAT-016 (one dedicated NAT per NFR) | R01; A01; G01; X01 |

## 14.2 Traceability rules

- Requirement IDs are stable identifiers. Do not renumber an existing requirement because its wording was clarified; mark superseded IDs only where meaning actually changes.
- The 27 new functional requirement IDs FR-GEO-001–003, FR-ACT-001–003, FR-SCP-001–005, FR-EVD-001–008, FR-TEN-001, FR-XCH-001–004 and FR-GVC-001–003 are retained; DOM-010 is added in v1.8 to make the project-initiation land-eligibility invariant explicit.
- AT-001–030 are retained and corrected to the v1.6 product model. AT-031–055 are formalised from the v1.5 semantic-reconciliation coverage. AT-056–071 are added in the v1.7 reconciliation; AT-072–081 close remaining direct requirement-to-acceptance gaps; AT-082–083 close data-subject-rights and audit-completeness coverage in v1.8.
- Every AT/NAT has one primary owning card. A card may have supporting dependencies, but ownership is not duplicated. Downstream work-package and matrix artefacts must be regenerated from this index after BRD/PRS/SDD approval.
- A traceability row is not implementation evidence. The test run, commit/build, environment, result, reviewer and evidence reference are recorded in the downstream evidence/traceability artefacts.

## 14.3 Executable QA card catalogue

Each AT/NAT has one primary owning card. Cards are logical executable test/implementation slices; they are not yet the downstream work-package documents. A scenario may have supporting dependencies, but only one primary owner.

| Card | Primary responsibility | Scenario IDs owned |
|---|---|---|
| A01 | Architecture baseline, repository status, requirement/test traceability and CI trace gate | AT-070–071; AT-083; NAT-004; NAT-016 |
| B01 | Person identity, cooperative membership and member operating profile | AT-001–002; AT-056–057 |
| B02 | Legal-form onboarding, business-name/company/other-organisation profiles and role delegation | AT-003; AT-021; AT-027; AT-044; AT-047; AT-050; AT-058; AT-081 |
| B03 | Member self-attestation and cooperative field verification | AT-014–015; AT-023 |
| C01 | Site registration, land-use authority and configurable land threshold | AT-011; AT-059; AT-078 |
| C02 | Project lifecycle, project/site/area cardinality and project funding separation | AT-006–007; AT-030; AT-061; AT-079 |
| C03 | Project-member assignment and versioned contribution scope | AT-005; AT-008; AT-025–026; AT-034–035; AT-062 |
| C04 | Tenant isolation, access control and same-physical-site tenant boundaries | AT-019; AT-029; AT-041; AT-060 |
| C05 | Spatial overlap and authority-conflict review | AT-031 |
| C06 | Activity/location/member attribution and shared allocations | AT-004; AT-009–010; AT-012; AT-032–033 |
| E01 | Evidence provenance, custody, integrity, verification, retention and export | AT-016–018; AT-020; AT-024; AT-036–040 |
| F01 | Finance, project funding, guarantee recording and reconciliation | AT-013; AT-022; AT-053; AT-072; AT-076 |
| G01 | Governance, company authority and server-side audio workflow | AT-045–046; AT-049; AT-067–069; AT-080; NAT-013 |
| O01 | Procurement, inventory, asset and operational records | AT-051–052; AT-073; AT-077 |
| P01 | Legal/operational requirement catalogue and applicability | AT-048 |
| X01 | Source projections, package exchange, institutional/TA workflows and indicator aggregation | AT-028; AT-042–043; AT-054–055; AT-063–066; AT-074–075; NAT-015 |
| R01 | Cross-cutting security, privacy, offline, reliability, availability, performance, recovery, scale, UX and observability | AT-082; NAT-001–NAT-003; NAT-005–NAT-012; NAT-014 |

# 15. Implementation status reconciliation (supplied Prototype.zip)

The supplied `Prototype.zip` is the current implementation baseline inspected for this revision. It contains a substantial Phase 1 foundation, including `apps/api`, `apps/workspace`, `packages/contracts`, `packages/db`, `packages/domain`, `packages/testkit`, migrations, feature files, Phase 1 evidence and `Implementation-Plan-V4`. This does not mean the V5 product model in this PRS has been implemented.

The migration catalog contains Phase 1 foundation migrations through `0049`, including identity, authentication/session, tenant isolation, evidence/governance foundations, command/audit/outbox and institutional read-scope components. Static inspection found no V5 `projects`, `sites`, `activity_areas`, `project_sites`, `project_site_areas`, `project_assignments` or equivalent many-to-many project geography/activity schema in the supplied migration catalog or domain packages. The target V5 project/site/activity model is therefore specified but not implemented in this repository snapshot.

## 15.1 Migration 0048 — precise status and difference from V5 exchange

`0048_wp6_3_institutional_read_scope.sql` creates a Phase 1 institutional read-scope structure. The institution and cooperative are constrained to the same `tenant_id`. The application exposes `/workspace/institutional-findings`; the repository method `listForInstitutionalAudience` reads selected evidence, verification-assignment, evidence-version, finding and finding-attribution records within that same tenant and returns a restricted, read-only findings projection for an authorised PFI analyst.

This is a limited server-side read-only projection, not a general source-record browser. However, it is not the V5 cross-tenant source-side reporting/exchange model. It places the institution and cooperative inside one tenant, uses an authenticated same-tenant institutional role to query underlying tables, and does not implement a distinct external tenant, configurable report definitions, source-issued packages, recipient-owned imports or remediation return submissions. The V5 design must not extend this same-tenant institutional read-scope pattern as the external access model. The Phase 1 implementation remains a historical/foundation capability; V5 must implement the new governed projection/exchange boundary.

## 15.2 Implementation-status vocabulary

| Status | Use only when | Meaning |
|---|---|---|
| `NOT_STARTED` | No V5 implementation artefact/code exists in the inspected baseline. | Correct for V5 many-to-many project/geography/activity and cross-tenant exchange in the supplied Prototype.zip. |
| `NOT_ASSESSED` | V5 implementation has started but has not been assessed. | Do not use for capabilities that have not started. |
| `IMPLEMENTED_UNVERIFIED` | Code/schema exists but required tests/evidence are missing. | Not a pass. |
| `TESTED` | Exact candidate passes required executable tests with recorded evidence. | Candidate-pinned result. |
| `ACCEPTED` | Product owner/QA accepts tested capability. | Separate from implementation/test. |
| `LIVE_ENABLED` | Legal/privacy/authority/commercial/operational gates are closed and feature is enabled. | Release state. |

The supplied V5 model is `NOT_STARTED`, not `NOT_ASSESSED`.

## 15.3 Implementation-status classification

| Area | Supplied repository status | V5 treatment |
|---|---|---|
| Phase 1 identity/authentication/tenant security foundations | Implemented in Phase 1 codebase with recorded evidence; current verification status must be taken from candidate-pinned Phase 1 evidence, not inferred from this PRS. | Reuse compatible foundations after re-verification. |
| Evidence/governance foundations | Phase 1 foundations exist; the complete V5 evidence acquisition, custody, independent assurance and export model is not established by those foundations alone. | Extend through the V5 evidence model and acceptance tests. |
| Institutional read scope migration 0048 | Same-tenant restricted institutional findings query; not cross-tenant V5 exchange. | Do not treat as V5 exchange implementation. |
| Project/site/plot/activity many-to-many model | No corresponding V5 project/site/activity schema or domain package found in supplied snapshot. | Build directly to the v2.0 many-to-many design; no single-anchor compatibility layer/backfill. |
| Contribution scope for V5 project/member activity | No V5 project assignment/scope domain model found. | Implement typed, versioned contribution scope as specified. |
| Source-generated external projections and packages | No V5 cross-tenant exchange service found. | Implement source-side reporting, recipient portal/package import and returned submissions. |
| Operational crop/production/finance workflows | Not established as the V5 many-site/member activity model in the supplied code. | Implement to this PRS; do not mark complete from extension scaffolds or demo fixtures. |
| Nyanja/Chewa server-side audio-to-approved-policy workflow | Not established as complete end-to-end implementation in the supplied repository snapshot. | Implement server-side processing and human approval. |

No V5 project/site/activity data exists in the supplied Phase 1 database migration design, and no legacy one-anchor project data needs preserving. Do not introduce dual-write, compatibility shims, one-anchor backfills or transitional project schema to protect a model that has not been implemented. Build the V5 project/geography model directly. Preserve compatible Phase 1 foundations only where they satisfy this PRS.

This section records static repository inspection. It is not a clean install, build, migration replay, test execution, security assessment or production readiness certification.

# 16. Dependencies, blockers and policy/documentation items

## 16.1 Resolved product decisions and implementation workstreams

The following are no longer unresolved design questions. They are implementation workstreams that must be delivered in the serial sequence defined by the SDD:

| Workstream | Required outcome | Acceptance coverage |
|---|---|---|
| Person/enterprise/tenant separation | Tenant-local person identities; legal-form-specific business profiles; no person/entity/tenant conflation. | AT-001–003; AT-021; AT-056–058 |
| Many-to-many geography | Project↔site and project↔area relationships; multi-site pilot; site reuse; land-use authority. | AT-006–007; AT-011; AT-030–031; AT-059–061 |
| Activity/member/location attribution | Multi-location and multi-member activities; project-owned activity plus shared allocation. | AT-004; AT-009–010; AT-012; AT-032–033 |
| Contribution scope | Typed, versioned, immutable, revocable scope; offline re-authorisation. | AT-026; AT-034–035 |
| Evidence and assurance | Provenance, custody, integrity, separate assurance levels, retention, export. | AT-014–020; AT-024; AT-036–040 |
| Controlled information exchange | Source-side projections, optional snapshot packages, revocation and recipient-owned copies, remediation return. | AT-028; AT-041–043; AT-054–055; AT-063–066 |
| Legal-form governance | Company-specific directors, beneficial ownership, resolutions, delegation and signing mandates. | AT-044–046; AT-049–050; AT-069 |
| Audio | Offline capture, server-side processing, original preservation and human approval. | AT-067–068; NAT-013 |

## 16.2 External legal, policy, commercial and release dependencies

| ID | Dependency | Development treatment | Gate |
|---|---|---|---|
| PB-01 | Accepted site/plot tenure and land-use authority evidence types across titled, customary, leased, licensed and consent-based use. | Model configurable authority types and synthetic evidence; do not claim legal sufficiency. | Live project activation where evidence is relied on. |
| PB-03 | Zambian data-protection roles, lawful bases, notices, retention, data-subject rights and cross-border processing. | Build privacy controls and use synthetic data. | Real personal/audio data and external disclosure. |
| PB-04 | Audio provider, hosting/residency, retention, cost, Nyanja/Chewa accuracy and human review procedure. | Build provider-neutral server-side adapter and simulated responses. | Production transcription/translation. |
| PB-05 | Executed Mucha/Chance buyer terms, quality schedule, volumes, exclusivity, payment and dispute process. | Model indicative/pending/contracted states; do not treat supplied templates or user-stated prices as executed contracts. | Binding buyer selection and delivery. |
| PB-06 | Kawaida supplier/financing identity, catalogue, rates, deposit, fees, tenor, security, installation and warranty. | Use configurable supplier/financier profiles and simulated offers. | Procurement/financing commitment. |
| PB-07 | Cooperative guarantee instrument, mandate, liability, exposure, invocation/default/cure/release treatment. | Develop complete workflow with simulated instruments and authority inputs. | Any live guarantee or borrowing representation. |
| PB-08 | Legal-form requirements for companies, sole proprietors/business names, NGOs, associations, SPVs, beneficial ownership and tax. | Maintain source-linked catalogue with competent registrar and legal-validation status. | Enforcing legal checklist or representing compliance. |
| PB-09 | Commercial sustainability, payer, licensing, fees and revenue units. | Keep as a business-model blocker; do not introduce unapproved billing/subscription requirements. | Business-model approval and commercial launch. |
| PB-10 | Numerical availability, performance, scale, offline, backup, RPO/RTO and recovery targets. | Specify measurement procedures; numerical values remain unapproved. | Pilot/production release acceptance. |
| PB-11 | PACRA, ZRA, bank/mobile-money and other external API availability/terms. | Use assisted verification and controlled imports until integration is approved. | Production connector activation. |

### Closed dependency disposition (not an active blocker)

- **PB-02 — CLOSED:** project creator and one contiguous qualifying core site are the eligibility subject/basis; default 5 ha, configurable. Implement creator-based assessment and preserve authority evidence/policy version. Legal sufficiency of evidence types remains separately gated under PB-01.


## 16.3 Development is not blocked by live external inputs

V5 implementation may proceed using synthetic data, provider-neutral adapters, configurable legal/partner inputs and simulated guarantee/facility terms. Live activation remains gated by the corresponding external legal, privacy, authority, contractual or numerical NFR decision. A live transaction blocker must not be used to defer unrelated domain, UI, API, persistence or acceptance-test development.

# 17. Pilot release acceptance

The pilot release is acceptable only when:

- Four cooperative tenants can enrol members without creating projects or legal enterprises by default.
- Cooperative projects can link to multiple non-contiguous member-farm sites and areas; the same site may support multiple projects.
- Members are explicitly assigned to projects and may participate in multiple projects; activities can involve multiple members and locations.
- Project-owned activities and shared-allocation activities/resources are both supported and reconcile.
- Land-use authority is recorded separately from site/project ownership and is checked for every active project location.
- Member self-attestation, cooperative internal verification and independent verification are distinct and auditable.
- External institutions/providers see only source-generated projections or recipient-owned packages; no direct source-tenant access is possible.
- TA/VVB remediation/verification outputs return as submissions to the cooperative’s own workflow; the cooperative decides whether to apply/accept them.
- Governance audio may be captured offline, processed server-side, translated to English and human-approved before formal policy effect.
- Operational crop, input, inventory, asset, harvest, quality, delivery, sales, expenses and payments can be recorded with provenance and multi-site/member attribution.
- Security, privacy, offline sync, backup/restore, performance and operational gates meet approved thresholds.
- No unresolved implementation blocker remains for the enabled pilot capability set; legal/commercial/release blockers are explicitly identified and not disguised as implementation passes.

# 18. Decisions carried forward into the SDD

| Decision topic | Normative PRS v2.0 baseline for SDD |
|---|---|
| Person/legal entity/tenant | Natural person, registered business profile, legal entity, tenant and membership are separate. NRC/passport identifies the person; applicable registration evidence identifies the business/legal organisation. Tenant does not imply legal personality. |
| Cooperative member profile | Tenant-local member operating profile; not a registered legal enterprise and no expectation of formalisation. Member enrolment creates no project/site/area/assignment. |
| Project/site/area model | Project-to-site and project-to-area are many-to-many; one project may span multiple non-contiguous sites; one site may host multiple projects. Same model in pilot. |
| Project-initiation land eligibility | The project-creating entity must own or legally control one contiguous qualifying core site meeting the default 5 ha configurable minimum; non-contiguous parcels and activity hubs are excluded; contiguous documented lease/overlap included with overlap counted once; same site may support multiple projects with authority for each. |
| Activity/member/location model | Activity has one project context or an explicit shared-allocation root; activity may link to multiple locations and members. Member participates in multiple projects/activities. |
| Land authority | Authority holder, basis, area, period, conditions and evidence are separate from site identity, project ownership and legal title; land-use evidence is captured at entity/site enrolment. |
| Same physical site across tenants | Separate tenant-owned Site records; no cross-tenant Site foreign key/shared mutable row. A lease to another enterprise is supported through its own site/area and lease evidence. |
| Projection and package | Source tenant executes approved allow-listed report under its own restricted identity; recipient receives only derived output. Snapshot packages are optional recipient-owned copies. Revocation stops future retrieval/issue, not deletion of delivered copies. |
| Remediation/verification | External actor sees projection/package and submits recommendation/finding through its own workflow; source cooperative decides whether to apply/accept. |
| Evidence assurance | Self-attested, cooperative_internal_verified and independently_verified are distinct; provenance, custody, integrity and reviewer authority are mandatory. |
| Contribution scope | Typed, versioned, immutable scope; each action records scope version; revocation immediate; offline sync re-authorises. |
| Company governance | Reuse workflow infrastructure only; company-specific legal authority, offices, resolutions and mandates are separate. |
| DEC-V5-009 — Audio | Offline capture allowed; all processing server-side after upload; original audio preserved; Nyanja/Chewa input and English working output; human approval required. |
| NFR | Numerical thresholds remain unapproved until owner/technical approval; no proposed schedule values are acceptance criteria. |
| Repository baseline | Supplied Prototype implements Phase 1 foundation; V5 many-to-many project/site/activity and cross-tenant exchange are not implemented. No legacy one-anchor data migration/compatibility is required. |

# 19. Source documents and precedence

| Source | Use / precedence |
|---|---|
| SYMPHONY-BRD-001 v2.0 | Business authority; this PRS explicitly decomposes every BRD requirement in §14.0. |
| Product-owner clarification supplied 13 December 2026 | Owner decisions integrated in this revision; where legal facts are involved, distinguish owner intent from legal validation. |
| SYMPHONY-SDD-001 v2.0 | Technical design authority subordinate to this PRS and the BRD. |
| v1.4 Specification Pack | Source baseline for the original BRD/PRS/SDD and supporting artefacts. |
| v1.5 Documentation pack | Semantic-reconciliation input; only owner-supported decisions are integrated here. The v1.5 pack itself is not a governing specification. |
| Prototype.zip | Supplied Phase 1 repository snapshot for implementation-status facts; not a V5 product authority. |
| Implementation-Plan-V4, feature files, migrations and Phase 1 evidence | Existing foundation and implementation evidence; use only where compatible with this PRS and verify exact evidence. |
| W3C/ISO standards cited in §7.2 | Evidence/provenance/audit alignment references; not a certification claim or substitute for applicable legal/sector rules. |

The authority order is BRD → PRS → SDD. The Master Traceability Matrix, Consolidated Decision Register, NFR Acceptance Schedule, Work Package and Acceptance Coverage Plan and other supporting artefacts are downstream and must be regenerated from the approved first three documents.

# 20. PRS approval and next document

| Role | Authority | Status |
|---|---|---|
| Product owner | Product requirements and owner decisions | Content directed; full v2.0 approval pending |
| Solution architect | Domain/technical feasibility and SDD consistency | Pending |
| Legal/policy reviewer | Legal-form, statutory, land-use and external-policy assumptions | Pending |
| Engineering lead | Technical feasibility and delivery dependencies | Pending |
| QA lead | Scenario executability and test coverage | Pending |
| Security/privacy reviewer | Tenant, evidence, privacy and exchange controls | Pending |

Formal PRS approval is part of the complete-pack approval sequence, not a stand-alone early sign-off. The full review sequence, comment-resolution process and approval evidence requirements are defined in Doc 08 §5 and the Greenfield Guide §6.6. The next document in the authority sequence is SDD v2.0. It must map every PRS requirement ID, including DOM-010, to explicit technical components, persistence/domain elements where applicable, commands/events, API/query contracts, state transitions and tests. It must not reintroduce a one-site anchor, package-only restriction, generic verified state, same-tenant external institutional access or migration compatibility for an unimplemented V5 project model.



## v2.0 Audit-Remediation Revision Note

This revision corrects the requirement-to-acceptance coverage index by deriving it from §13, aligns NAT-005 with the binary/structural classification of NFR-OFF-001, and resolves the identified version-label and punctuation defects. Owner-reserved decisions and quantitative NFR approval gates remain open; this revision does not constitute approval or implementation evidence.
