# SYMPHONY — Product Requirements Specification (PRS)

**Document ID:** SYMPHONY-PRS-001  
**Version:** 1.4 DRAFT — owner clarification revision
**Date:** 12 December 2026
**Status:** Controlled draft; aligned to SYMPHONY-BRD-001 v1.3 draft  
**Purpose:** Complete functional and non-functional product requirements, workflows, rules, permissions, states and acceptance scenarios.

SYMPHONY

Product Requirements
Specification

V5 Enterprise Development, Evidence and Institutional Workflows



| Document control | Value |
| --- | --- |
| Document ID | SYMPHONY-PRS-001 |
| Version / date | 1.3 • 12 December 2026 |
| Status | Draft for owner review; aligned to BRD v1.3 draft |
| Authority | SYMPHONY-BRD-001 v1.3 draft; product requirements authority subject to owner approval |
| Primary implementation baseline | Prototype.zip • supplied archive snapshot; archive date not independently established; Implementation-Plan-V4 and available project documentation reviewed |
| Audience | Product owner, solution architect, engineering, QA, pilot operations, assurance and implementation agents |
| Purpose | Single product requirements authority: Functional Requirements (FRS) and Non-Functional Requirements (NFR) |
| Supersedes | No source plan is silently deleted; this PRS supersedes conflicting feature-level requirements after approval |



Important status note: this specification defines required product behaviour. It does not certify that the current code implements it, validate Zambian law, approve lender policies, or convert partner discussions and unsigned templates into binding commitments.


# Document purpose and authority

This PRS translates the approved business requirements into testable product behaviour. It combines functional requirements, domain rules, workflows, information requirements, access boundaries, acceptance scenarios and non-functional requirements in one controlled specification. Detailed physical schemas, API payloads, event names, UI component designs and deployment topology belong in the Software Design Description (SDD), which must trace back to this document.

The BRD remains the business authority. This PRS is the product behaviour and quality authority. The SDD will be the technical design authority. The superseding integrated implementation plan will be the execution authority.


## Change control and interpretation

Requirement priority: P0 = release/pilot critical; P1 = required product capability in the approved V5 scope; P2 = product capability outside the initial pilot scope or pilot measurement set, but still included in V5 product design and implementation unless expressly deferred by an approved product decision. Priority does not by itself determine implementation status, user access or permission.

Status vocabulary: specified does not mean implemented; implemented does not mean tested; tested does not mean accepted for real data.

Where legal applicability is uncertain, capture the requirement as configurable and mark its source/validation status. Do not hard-code uncertain legal claims as universal gates.

All production data changes must preserve actor, timestamp, source, project/site context where relevant, and an auditable history.

Pilot scope and product access are separate dimensions. A capability being outside pilot scope means it is excluded from pilot journeys, KPIs and target measurables; it does not automatically mean the capability is unimplemented or unavailable. Where a capability is implemented and a user invokes it, the normal server-side identity, tenant, role, capacity, authority, agreement, consent, purpose and permission checks apply. Server-side rejection is required where a capability is genuinely unavailable, a policy denies the action, or an activation gate is not satisfied—not merely because the capability is outside pilot measurement scope.


# 1. Product scope and outcomes

Symphony provides enterprise workspaces, evidence capture and controlled institutional workflows for cooperatives, SMEs, sole proprietors and individual farmer/household enterprises. The platform supports real operating activity and the records arising from it. It does not itself become the lender, buyer, equipment financier, statutory regulator or guarantor.



| Product outcome | Required observable result |
| --- | --- |
| Enterprise identity and organisation | People, legal entities, membership, ownership, affiliations and authority are represented without conflating them. |
| Project-centred activity | Every operational activity is attributable to a project; projects are anchored to a site and can contain multiple demarcated activity areas. |
| Continuously evidenced operations | Production, inventory, assets, procurement, sales, expenses, cash and delivery records are traceable to source events. |
| Governance and formalisation | Applicable requirements, meetings, resolutions, appointments and remediation actions are versioned and evidenced. |
| Institutional visibility | Authorised parties see only the data, purpose, period and actions permitted by the applicable role, agreement and lawful basis. |
| Enterprise development | Training, technical assistance, remediation and business planning connect to actual operating records. |
| Pilot validation | Four cooperatives and associated farmers can run the agreed pilot workflows with evidence integrity and controlled partner participation. |




# 2. Scope, releases and capability states

P0/P1/P2 priority and pilot measurement scope are not synonymous with implementation or access state. P2 capabilities are part of the V5 product design and implementation baseline unless a specific requirement says otherwise. P2 identifies capabilities outside the initial pilot journeys, KPIs and target measurables. Their workflows may be used where the relevant user, organisation and transaction satisfy all applicable identity, authority, agreement, consent, purpose and permission requirements. A P2 capability may have separate legal or commercial activation conditions for live transactions; those conditions must be represented explicitly and must not be inferred merely from pilot exclusion. A feature flag may control product availability only where a specific approved product/security decision requires it.



| Scope class | Included capabilities | Release treatment |
| --- | --- | --- |
| Pilot-enabled (P0) | Pilot-enabled (P0) \| Cooperative enrolment; member/person identity; membership; provisional sole-proprietor profile; site/project/activity model; explicit project assignment; core governance and meeting evidence; project operations; inventory/assets; cashbook/finance; development/TA; evidence/audit; approved buyer/supplier workflows. Projects are created separately from member enrolment. | Build and enable for pilot, subject to phase gates. |
| Required V5 product capability; outside pilot scope and KPIs (P2) | Independent farmer/sole-proprietor self-registration; company onboarding/governance; broader legal-form catalogues; independent project-to-cooperative observational affiliation; SME-to-SME affiliation; lender matching; guarantee workflows; full lender origination; independent enterprise institutional journeys. | Build the complete product workflow and enforce its ordinary permission, authority, agreement and consent requirements. Exclude its use and outcomes from pilot scope/KPIs. Any separately defined activation approval remains applicable to live legal/commercial transactions, not as a blanket substitute for user authorisation. |
| Configurable / external dependency | Legal and lender document checklists; TPIN gates; buyer quality thresholds; financing eligibility and terms; site/asset contribution; reporting indicators; retention and data-sharing terms. | Admin/catalogue/configuration with source, effective date and validation status. No invented defaults presented as verified. |
| Not Symphony's role | Making lending decisions, credit scoring, approving financing, buying produce as a trader, independently certifying legal compliance, deciding buyer acceptance, holding customer funds or issuing guarantees by affiliation alone. | Must be excluded from product outputs and user-facing claims. |




# 3. Actors, parties and access concepts



| Actor / party | Core responsibilities | Access principle |
| --- | --- | --- |
| Platform operator / tenant administrator | Tenant configuration, users, capability settings, security and operational oversight. | Administrative access is explicit, least-privilege and audited. |
| Cooperative | Owns/manages its organisation workspace, governance, member roster, cooperative projects and authorised operational records. | Full control of its cooperative project, subject to legal privacy protections and agreement boundaries. |
| Member farmer / household | Person participating in cooperative; contributes household and operational information; may operate independent enterprises/projects. | Can contribute to cooperative project but does not control it by default; retains statutory privacy rights. |
| Individual farmer / sole proprietor | Owns own enterprise profile, projects, sites, assets and records when independently onboarded. | Owner is default authority; optional roles can be assigned. |
| SME / limited company | Operates its own workspace; company governance and authority follow its legal form. | Company-specific authority model; company workflows are outside pilot journeys and KPIs. |
| Technical assistance provider | Receives assigned TA/remediation tasks and submits evidence of work performed. | No direct account access by default; uses TA portal and assigned scope. |
| Buyer / off-taker | Provides requirements, orders/forecast information, delivery and acceptance/payment records. | Only contract-scoped data and actions. |
| Equipment supplier / financier (e.g. Kawaida) | Provides equipment assessment, quotation, supply, installation, commissioning, maintenance and any separately documented financing. | Supplier and financier roles remain distinct; financing decision/terms belong to named financier. |
| Lender / financial institution | Requests evidence, performs own assessment and makes independent credit decisions. | Permissioned dossier and workflow; no Symphony credit score or implied approval. |
| Sponsor / programme | Funds and monitors programme delivery and outcomes. | Portfolio-level and enterprise-level views limited by programme agreement and privacy rules. |




# 4. Core domain model and business rules


## 4.1 Person, enterprise, membership and affiliation

A person is a human identity and must not be duplicated merely because the person participates in multiple organisations or owns multiple enterprises.

An enterprise is a distinct operating/legal/economic unit. Its actor category (individual, organisation) is separate from its legal form (informal individual farmer, sole proprietor/business name, cooperative society, limited company, other configured forms).

Membership is a relationship between a person and a cooperative; it is not the same as enterprise ownership or affiliation.

Affiliation is a separately defined relationship between enterprises or parties, governed by an agreement. It does not automatically grant data access, membership, guarantee authority or liability.

A cooperative member's default sole-proprietor profile is a member-linked enterprise profile for onboarding and awareness. It must not falsely imply PACRA registration or separate legal personality.

Where a member already has a registered sole-proprietor business, link/affiliate that enterprise to the cooperative-member relationship through consented, read-only projections; do not create a duplicate legal entity.


## 4.2 Site, project, plot/activity area and activity

A site is the overall production/location container, supported by evidence of lawful access or occupancy (for example title, lease, customary-land evidence or a Chief/Headman/District letter as applicable). A site may contain multiple clearly demarcated plots or activity areas. Every project has exactly one production-location anchor: either one site or one plot/activity area. Where a project is site-anchored, it may use one or more explicitly modelled activity areas within that site. A site or plot may be associated with multiple logically distinct projects where ownership, purpose, activity records, costs and outcomes remain separated and shared resources are explicitly allocated. A site may host multiple projects.



| Entity | Cardinality / rule | Examples |
| --- | --- | --- |
| Organisation / enterprise → project | One-to-many. Each project has exactly one owning/controlling organisation context. | Cooperative has chilli project and poultry project. |
| Site / plot anchor → project | One-to-many. A project references exactly one site OR one plot/activity-area anchor; a plot belongs to a site. | A site can host several site-anchored projects and several plot-anchored projects. |
| Project → activity area / plot | One-to-many. Activity areas are demarcated within the site; projects may reference one or more areas. | Poultry run, goat house, fish ponds, horticulture block. |
| Project → activity | One-to-many. All tracked operational activities occur under a project. | Planting, input issue, irrigation, harvest, delivery, sale. |
| Project → assets / finance / inventory | Attribution to project; shared items require an explicit allocation record. | Pump shared across two projects with documented allocation. |
| Cooperative-owned project | Created separately by an authorised cooperative user through Create Project; cooperative is owner/controller. Selected members are explicitly assigned with role and contribution scope. | Member enrolment creates no project; assigned project appears in member account as cooperative-owned. |
| Farmer independent project | Created under farmer's own enterprise account; not directly available to cooperative. | Cooperative sees only permitted observational projections. |
| TA/remediation | Cooperative/provider support to independent project occurs through assigned TA portal workflow; no direct account access. | Illiterate farmer authorises TA assistance; task and action audited. |




## 4.3 Mandatory invariants



| ID | Requirement | Priority | Acceptance / verification |
| --- | --- | --- | --- |
| DOM-001 | Every operational activity, transaction, inventory movement, production event and asset-use event must reference a project or an explicit approved shared-allocation record. | P0 | Attempt to save an unscoped activity is rejected; allocation is auditable. |
| DOM-002 | Every project has exactly one site-or-plot production-location anchor. A site is a contiguous land/location area; a site-anchored project may reference activity-level plots only where explicitly modelled. Distinct projects may share the same physical site/plot where their logical purposes differ. | P0 | Database/domain tests enforce exactly-one-anchor cardinality and project separation. |
| DOM-003 | A project may reference multiple demarcated activity areas within its site; a site may contain several independent projects. | P0 | Test poultry, goat, fish and cooperative horticulture projects on one farm. |
| DOM-004 | Project-level ownership, finance, inventory, assets and obligations remain distinct unless a recorded allocation explicitly shares them. | P0 | Cross-project asset/stock leakage tests pass. |
| DOM-005 | A cooperative member enrolment creates/links person identity, membership and provisional sole-proprietor profile only. It does not create a project. A cooperative-created project is separately linked to selected members through explicit project assignments. | P0 | End-to-end enrolment test confirms person, membership and provisional profile creation only; no project, site, activity area or assignment is created. |
| DOM-006 | A farmer-owned independent project is not directly visible or editable by the cooperative; cooperative access is limited to approved read-only projections. | P0 | API and UI tests reject direct reads/writes beyond projection scope. |
| DOM-007 | Cooperative support to an independent project is delivered through a TA/remediation task and portal, not direct account access. | P0 | Task-scoped access only; all actions attributed. |
| DOM-008 | Assets, stock, costs, outputs and liabilities must be attributed to a project or supported shared allocation. | P0 | Reconciliation and attribution tests. |
| DOM-009 | No affiliation alone creates a guarantee, borrowing authority or data access grant. | P0 | Negative tests for implicit access and liability. |




# 5. Functional requirements (FRS)


## 5.1 Identity, enrolment and enterprise profiles



| ID | Requirement | Priority | Acceptance / verification |
| --- | --- | --- | --- |
| FR-ID-001 | Create and maintain a stable person record independently of enterprise and membership records. | P0 | One person can hold multiple memberships/enterprise roles without duplicate identity. |
| FR-ID-002 | Represent actor category separately from legal form and registration status. | P0 | Schema and API do not use a single overloaded organisation-kind enum. |
| FR-ID-003 | Support cooperative enrolment of an organisation with registration evidence, authorised representatives and initial governance data. | P0 | Cooperative onboarding journey completes with provenance. |
| FR-ID-004 | On cooperative member enrolment, create/link person identity and membership and, where appropriate, a provisional member-linked sole-proprietor onboarding profile only. Do not create a project, site, plot, activity area or project assignment. No project is created outside Create Project. | P0 | Atomic/idempotent workflow; retry creates no duplicates. |
| FR-ID-005 | Default member enterprise profile to informal/provisional sole-proprietor status; no strict statutory compliance gate at account creation. | P0 | Missing PACRA/TPIN does not block member profile creation. |
| FR-ID-006 | Label placeholder, inferred, declared, pending and verified compliance values distinctly; never present placeholders as verified. | P0 | UI/API status tests prevent misleading labels. |
| FR-ID-007 | Allow optional owner-assigned roles for individual farmer/sole-proprietor accounts; owner is default authority. | P1 | Owner can delegate and revoke roles with audit. |
| FR-ID-008 | Support company governance through reusable cooperative meeting/resolution mechanics, role structure and approval matrix while preserving company-specific terminology, role aliases and legal authority rules. | P2 | Company governance is outside pilot journeys and KPIs; when used, apply company-specific roles, authority and permissions. |
| FR-ID-009 | Support conditional onboarding for informal farmer, sole proprietor/business name, cooperative society and limited company. | P2 | Each branch requests only applicable fields/documents. |
| FR-ID-010 | Allow an existing registered sole-proprietor enterprise to be represented as a distinct enterprise with its own account/workspace and platform agreement, linked to the member through an explicit verified/consented relationship and permissioned read-only projection. | P2 | No duplicate legal entity or collapse into the member profile; no direct cooperative account access; outside pilot KPIs. |
| FR-ID-011 | Provide independent enterprise self-registration through the complete legal-form-specific onboarding journey. This journey is outside pilot scope and KPIs. | P2 | Normal server-side identity, authority, consent and permission checks apply; no blanket rejection solely because it is outside pilot scope. |
| FR-ID-012 | Allow an enrolled member to submit household, livestock, assets, farm location/GPS and other configured membership-profile details as member self-attestation. | P0 | Submitted values carry self-attested/unverified status, submitter and timestamp; no verifier status is inferred. |
| FR-ID-013 | Route member self-attested profile information through the cooperative's configured field-verifier workflow. | P0 | Verifier identity, time, evidence, result, corrections and follow-up are auditable; unverified and disputed values remain visibly distinct. |
| FR-ID-014 | Permit a cooperative to create and control its own project through Create Project, then explicitly select/assign members and define each member's allowed contribution scope. | P0 | Project owner is cooperative; assignments are project-specific, auditable and revocable; enrolment alone creates no assignment. |
| FR-ID-015 | Display an assigned cooperative-owned project in the member's account as a cooperative-owned project, not as a member-owned project. | P0 | UI/API identify the cooperative as owner/controller and show member's assignment role/scope. |
| FR-ID-016 | Permit an assigned member to create or edit only the project information/activities authorised by the cooperative project rules and assignment scope, including configured input receipt and plot activity records. | P0 | Positive and negative tests verify permitted activity writes and rejection of unauthorised project administration, scope changes and unrelated records. |
| FR-ID-017 | Independent self-enrolment follows the established applicant/legal-form branch and creates no default project. | P0 | Applicant can complete onboarding without project creation; project count remains zero until Create Project is invoked. |
| FR-ID-018 | A farmer/enterprise-created project is owned and controlled by that farmer's enterprise; no cooperative has rule-setting authority over it. | P0 | Owner authority and project workspace are the farmer enterprise; cooperative cannot write or administer source project. |
| FR-ID-019 | Provide an Affiliate Cooperative (final label configurable) workflow to connect a non-member farmer's selected project to a cooperative for a purpose-specific read-only observational projection. | P2 | Grant is project-specific, not account-wide; no source-record read/write access; membership is not required and does not itself grant access. |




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



| ID | Requirement | Priority | Acceptance / verification |
| --- | --- | --- | --- |
| FR-PRJ-001 | Create a site with location, tenure/access evidence, boundary/polygon where available, water sources and responsible parties. | P0 | Site profile preserves source and verification status. |
| FR-PRJ-002 | Create multiple demarcated activity areas/plots within one site with geometry/description, area, use and effective dates. | P0 | Overlapping or changed boundaries retain history and review state. |
| FR-PRJ-003 | Create a project under an organisation/enterprise and bind it to exactly one site OR one plot/activity-area anchor belonging to a site. | P0 | Project cannot be created without exactly one valid location anchor; zero or two anchors are rejected. |
| FR-PRJ-004 | Allow one site to host multiple projects and one project to reference multiple activity areas within the site. | P0 | Cross-project site tests pass. |
| FR-PRJ-005 | Assign project purpose, crop/activity, funding arrangement, budget, financing source, ownership/control, lifecycle and responsible persons. | P0 | Projects with different financing remain distinct. |
| FR-PRJ-006 | Enforce project context for every activity and operational record. | P0 | No projectless activity is accepted. |
| FR-PRJ-007 | Support explicit shared-asset/shared-cost allocation with allocation basis, period, parties and approval evidence. | P1 | Allocated totals reconcile and are auditable. |
| FR-PRJ-008 | Maintain project status and lifecycle (draft, planned, active, paused, completed, closed, cancelled) with transition rules. | P0 | Invalid transitions rejected; closure preserves records. |
| FR-PRJ-009 | Support project-specific access policy and agreement-derived permissions. | P0 | Project access test matrix passes. |
| FR-PRJ-010 | Support cooperative-created projects and explicit assignment of selected members to one or more projects; membership alone does not create project access. | P0 | Member can submit records; cooperative can manage project. |
| FR-PRJ-011 | Support farmer-owned projects with a read-only observational projection displayed within the affiliated cooperative workspace when a valid purpose, authority, agreement and permission exist. | P2 | The cooperative sees only the permitted derived projection; no direct browsing, editing, enforcement, administration or control of the private project or its underlying source records. |
| FR-PRJ-012 | Support TA portal tasks for assistance to a private project without granting the TA provider general account access. | P1 | Task-bound view/actions expire at task end. |




## 5.4 Governance, meetings, audio and policy extraction



| ID | Requirement | Priority | Acceptance / verification |
| --- | --- | --- | --- |
| FR-GOV-001 | Maintain legal-form-specific governance profile, positions, appointments, committees, authority and effective dates. | P0 | Cooperative pilot rules work; other profiles are gated. |
| FR-GOV-002 | Record meetings, attendees, quorum basis, agenda, minutes, decisions, votes, conflicts and actions with source evidence. | P0 | Minutes and resolution records are versioned and auditable. |
| FR-GOV-003 | Capture meeting audio using supported field devices or uploaded recordings without requiring on-device transcription. | P1 | Upload supports audio from feature phones/smartphones/recorders via available transfer methods. |
| FR-GOV-004 | Queue uploaded audio for hosted transcription and translation on the main server; internet is required for initial upload, not local recording. | P1 | Upload can be retried; job state and source file preserved. |
| FR-GOV-005 | Support Nyanja and Chewa transcription/translation to English as the required official working record output. | P1 | Language is identified/selected; English transcript/translation linked to original. |
| FR-GOV-006 | Retain original recording as provenance source; retain transcription, English translation, model/service/version and processing metadata. | P1 | Original remains immutable; derived outputs are versioned. |
| FR-GOV-007 | Support human review/correction and approval of transcript/translation/decision extraction; do not treat unreviewed machine output as final minutes or resolution. | P1 | Review states and approver are recorded. |
| FR-GOV-008 | Extract candidate decisions, resolutions, obligations, owners, deadlines and affected projects/parties into structured draft records. | P1 | Each extracted item links to audio/time span/transcript and remains pending approval. |
| FR-GOV-009 | Convert approved decisions into versioned, data-driven policy/rules for platform workflows, with scope, effective dates, precedence and rollback. | P1 | Policy activation requires authorised approval; prior versions remain auditable. |
| FR-GOV-010 | Prevent AI-extracted text from autonomously changing permissions, financial obligations, guarantees or legal status. | P0 | Human approval and authority validation are mandatory. |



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
| FR-EXT-005 | Support partner-specific data sharing by purpose, data class, recipient, period, action, consent/agreement and revocation. | P0 | Access automatically expires/revokes on termination/withdrawal where applicable. |
| FR-EXT-006 | Provide lender evidence request, dossier, review, questions, responses and decision-status capture; lender remains decision-maker. | P2 | Institutional workflow is outside pilot KPIs; lender remains the independent decision-maker and no automated recommendation is produced. |
| FR-EXT-007 | Record facility disbursement, use-of-funds, milestones, covenants, exceptions and monitoring evidence when enabled. | P2 | Facility terms are partner-supplied and auditable; use simulated/pending terms until validated. |
| FR-EXT-008 | Support sponsor cohort, funded intervention, output/outcome indicators and evidence-linked reports. | P1 | Indicator definition/version and source evidence preserved. |
| FR-EXT-009 | Support independent institutional and SME affiliation journeys through agreement-scoped workflows. These journeys are outside pilot scope and KPIs. | P2 | Each access/action is authorised server-side; affiliation alone grants no data access or guarantee. |
| FR-EXT-010 | Record an explicitly authorised cooperative guarantee/guarantor-support instrument as a distinct relationship linked to the relevant enterprise/borrower, cooperative, financier and facility. Capture parties, approving authority, source instrument/version, scope, exposure/limits, effective period, obligations, status and lifecycle events. Symphony records the parties' decisions and evidence; it does not itself issue a guarantee, approve a loan or determine liability. | P2 | Affiliation alone creates no guarantee. Simulated/pending instruments may be used for development; live transactions require validated authority, executed instrument and applicable policy. Excluded from pilot KPIs. |




## 5.9 Technical assistance portal



| ID | Requirement | Priority | Acceptance / verification |
| --- | --- | --- | --- |
| FR-TA-001 | Create a TA/remediation case with requesting party, beneficiary, task, scope, purpose, assigned provider, expiry and authorisation basis. | P1 | Case cannot access unrelated project/account data. |
| FR-TA-002 | Provide provider a task-scoped workspace to submit notes, documents, observations and completed actions. | P1 | Provider cannot browse private account. |
| FR-TA-003 | Allow beneficiary or authorised cooperative to review, accept, dispute or request correction of TA output. | P1 | Decision and corrections are audited. |
| FR-TA-004 | Expire/revoke access at task closure, expiry or withdrawal; preserve submitted evidence and access history. | P1 | Revocation test. |
| FR-TA-005 | Support assisted capture for illiterate or low-literacy users with clear attribution of who entered, who confirmed and the source of the information. | P1 | No assumption that provider-entered data was self-reported by beneficiary. |




# 6. Core end-to-end workflows


## WF-01 Cooperative enrolment and member onboarding

1. Cooperative onboarding captures its legal identity, registration evidence, authorised officers and governance baseline.
2. Cooperative member enrolment creates/links person identity and membership and, where appropriate, a provisional/default member-linked sole-proprietor onboarding profile. It creates no project, site, plot, activity area or project assignment.
3. Member submits household, livestock, assets, farm location/GPS and other configured membership-profile details as self-attestation. Each value is labelled self-attested/unverified with submitter and timestamp.
4. The cooperative's configured field-verifier workflow reviews applicable claims. Verification records verifier, time, evidence, result, corrections and follow-up; it does not silently convert unverified values.
5. The cooperative separately creates its own project through Create Project, anchors it to exactly one site or plot, then explicitly selects/assigns members and defines each member's contribution scope.
6. The assigned project appears in the member's account as cooperative-owned, with assignment role/scope visible. The member may create/edit only authorised project information and activities (for example input receipt, planting, fertiliser application, spraying and harvest). The member does not own or administer the cooperative project.
7. All steps preserve provenance, consent/privacy notices, authority and audit history.

## WF-02 Independent farmer project and cooperative observation

Farmer creates or owns an independent enterprise and project, anchored to a site and demarcated activity areas.

Farmer and cooperative establish an explicit affiliation/projection agreement with purpose, data classes, summaries, period and revocation terms.

Cooperative receives a permissioned read-only observational projection in its own workspace; no direct private account browsing, editing, administration, enforcement or control.

If assistance is required, a TA case is requested/authorised, assigned, time-bounded and handled through the TA portal.

TA submissions are attributed to provider and beneficiary confirmation; access expires at case closure.


## WF-03 Multi-project shared site

Verify site identity/access and capture the overall location boundary/evidence.

Demarcate poultry, goat, fish pond and horticulture activity areas with area/use/boundary descriptions.

Create separate projects under the appropriate enterprises/financing plans, all referencing the same site.

Allocate assets, inventory, expenses, income and liabilities to the relevant project; shared assets require documented allocation basis.

Cooperative horticulture project remains separate from farmer-owned projects even on the same site.


## WF-04 Governance meeting audio to approved policy

Capture meeting audio using practical local device; transfer/upload recording when connectivity is available.

Server queues hosted transcription and Nyanja/Chewa-to-English translation; original recording is immutable.

Generate transcript/translation with language, service/model version, timestamps and confidence/processing metadata where available.

Extract candidate decisions, responsible persons, deadlines, affected entities/projects and policy implications into draft records.

Authorised reviewer checks transcript and decision extraction; formal meeting minutes/resolutions are approved under governance rules.

Only approved decisions may activate versioned data-driven policies; policy scope, precedence, effective dates and rollback are recorded.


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



| Requirement | Minimum data/provenance expectation |
| --- | --- |
| Common record envelope | Unique ID; tenant; enterprise; project/site/activity area where applicable; actor/person; role; source channel; occurred_at; recorded_at; device/source; status; version; created/updated metadata. |
| Evidence object | Evidence type; issuer/source; owner/subject; file hash; media type; capture time; upload time; authenticity/review state; linked requirement/activity/decision; retention class. |
| Financial record | Transaction date; amount; currency; account/cashbox; category; counterparty; project allocation; reference; receipt/invoice/bank/mobile-money evidence; reconciliation state. |
| Inventory movement | Item/SKU; lot; quantity/unit; source/destination; movement type; project/activity area; recipient; authoriser; acknowledgement; occurred/recorded timestamps. |
| Governance decision | Meeting; attendees/quorum; original audio; transcript/translation version; decision text; affected parties/projects; authority basis; vote/approval; effective date; policy effect. |
| Partner projection | Agreement; recipient; purpose; fields/aggregation level; period; permitted actions; consent/lawful basis; revocation/expiry; access audit. |
| Business-plan assumption | Value/unit/period; source; confidence/provenance; author; plan version; approved-by; scenario; effective dates. |




# 8. Roles, permissions and privacy rules



| ID | Requirement | Priority | Acceptance / verification |
| --- | --- | --- | --- |
| SEC-ACC-001 | Enforce tenant isolation and project-level authorisation on every API/command/query. | P0 | Cross-tenant and cross-project negative tests. |
| SEC-ACC-002 | Apply cooperative control only to cooperative-created projects and within their legal/agreement scope; project participation requires explicit assignment; protect personal identifying information under applicable law. | P0 | PII field masking and access tests. |
| SEC-ACC-003 | Expose only read-only observational projections of independent farmer projects to a cooperative. | P0 | Projection schema allow-list; no raw account access. |
| SEC-ACC-004 | Require TA portal case scope for assistance to independent farmer projects. | P0 | Task-bound authorisation and revocation tests. |
| SEC-ACC-005 | Separate personal data, enterprise data, household data and project operational data; apply field-level masking and purpose limitation. | P0 | Role-based field visibility tests. |
| SEC-ACC-006 | Record all access, exports, consent changes, permission grants/revocations, policy activations and privileged actions. | P0 | Audit completeness tests. |
| SEC-ACC-007 | Support data-subject access/correction/consent/retention processes subject to applicable law and lawful exceptions. | P0 | Privacy request workflow tests. |
| SEC-ACC-008 | Actions that are unavailable or denied by capability, policy, authority, consent or permission controls must be rejected server-side regardless of UI visibility. | P0 | Direct API attempts cannot bypass the applicable control. Pilot measurement exclusion alone is not a denial condition. |



Cooperative control of a project is not a blanket licence to expose all household or personal data. Project management authority and personal-data processing authority are separate concepts. The SDD must implement this distinction using purpose-bound data classes, field policies, consent/legal-basis records, masking and audit.


# 9. Business rules and state models



| Domain | Key states / transitions |
| --- | --- |
| Enterprise profile | draft → submitted → under_review → active; legal status and verification status remain separate attributes. |
| Membership | applied → pending_approval → active → suspended/withdrawn/terminated; each transition requires authority/evidence. |
| Project | draft → planned → active → paused → completed/closed; cancellation and reopening are controlled and audited. |
| Activity record | draft → submitted → reviewed/accepted/rejected/corrected; original submission retained. |
| Evidence | captured → uploaded → pending_review → accepted/rejected/superseded/expired; issuer and authenticity status distinct. |
| Requirement | not_assessed / not_applicable / applicable_pending → evidence_needed → submitted → accepted/rejected → overdue/expired/disputed. |
| TA case | requested → authorised → assigned → in_progress → submitted → beneficiary_review → accepted/disputed → closed/expired/revoked. |
| Audio job | uploaded → queued → transcribing → translating → extraction_pending → review_required → approved/rejected/failed; retry preserves original. |
| Policy version | draft → reviewed → approved → scheduled/active → superseded/withdrawn; rollback requires authority and audit. |
| Buyer order/delivery | draft → confirmed → planned → dispatched → received → inspected → accepted/partially_accepted/rejected → invoiced → paid/disputed. |
| Financing record | indicative → submitted → under_institution_review → approved/declined/withdrawn → contracted → disbursed → monitoring → closed; Symphony does not decide approval. |




# 10. Non-functional requirements (NFR)

NFR categories, instrumentation and testability are mandatory from the beginning. Numerical service thresholds that require owner/product/operations approval are marked TBD and must be fixed before pilot acceptance; they do not justify deferring the architecture.



| ID | Requirement | Priority | Acceptance / verification |
| --- | --- | --- | --- |
| NFR-SEC-001 | Authentication, session management, credential storage and recovery must follow the approved security architecture; no secrets in logs/events. | P0 | Security review; credential/log scanning. |
| NFR-SEC-002 | Authorisation is deny-by-default, server-side and evaluated for tenant, enterprise, project, resource, purpose and action. | P0 | Permission matrix and penetration/negative tests. |
| NFR-PRV-001 | Personal data minimisation, purpose limitation, masking, retention and data-subject handling are implemented and auditable. | P0 | Privacy test suite; ZDPA review before real data. |
| NFR-AUD-001 | Commands are attributable, idempotent and auditable; material state changes preserve actor, time, source and version. | P0 | Replay/idempotency and audit integrity tests. |
| NFR-OFF-001 | Field operations can capture approved command types offline and synchronise later with original occurred_at and server recorded_at. | P0 | Offline workflow tests with delayed sync. |
| NFR-OFF-002 | Sync conflicts preserve both submissions and require explicit resolution; no silent last-write-wins for material records. | P0 | Conflict simulation and resolution tests. |
| NFR-REL-001 | Transient failures in upload, transcription and sync are retryable without duplicate business effects. | P0 | Fault injection and idempotency tests. |
| NFR-AV-001 | Availability target and maintenance windows are measurable and agreed before pilot. | P0 | TBD numerical SLO; monitoring evidence. |
| NFR-PERF-001 | Core workflows, search, dashboards and sync meet agreed latency under representative pilot load. | P0 | TBD p95/p99 thresholds and workload model. |
| NFR-REC-001 | Backup frequency, retention, RPO and RTO are defined, tested and approved before production pilot data. | P0 | TBD numerical RPO/RTO; restore drill. |
| NFR-SCALE-001 | Architecture supports multiple organisations, sites, projects, activity areas and partner contexts without cross-tenant leakage. | P0 | Load and isolation tests. |
| NFR-UX-001 | Responsive field-friendly workflows, clear status labels, keyboard/accessibility support and low-literacy assisted capture. | P1 | Usability tests with target users. |
| NFR-I18N-001 | User-facing language support is extensible; governance audio pipeline initially supports Nyanja and Chewa input with English output. | P1 | Language test corpus and reviewer workflow. |
| NFR-OBS-001 | Operational telemetry and logs are useful but exclude NRCs, TPINs, credentials, household secrets and unnecessary PII. | P0 | Automated log scrubber tests. |
| NFR-PORT-001 | Data export and continuity procedures support enterprise records and evidence in documented machine-readable formats. | P1 | Export reconciliation and restore/import test. |
| NFR-MAINT-001 | Modules have explicit contracts, versioning, migration paths and automated traceability from requirement to scenario, test and work package. | P0 | Trace gate blocks orphaned requirements/scenarios/WPs. |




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




# 12. Reporting and projections

Enterprise/project reports must distinguish source records from derived summaries, estimates and projections.

Operational totals must be traceable to source records and allocation rules.

Cooperative observational projections from independent farmer projects are read-only derived views displayed in the cooperative workspace. They contain only approved aggregated or explicitly allow-listed information. They do not provide direct access to the private project, raw source records, edit actions or enterprise enforcement powers.

Business-plan forecasts must label each assumption as actual, estimated, user-entered, partner-provided, validated or illustrative.

Buyer reports distinguish forecast, order, delivered, inspected, accepted, rejected, invoiced and paid quantities/amounts.

Programme reporting distinguishes outputs, outcomes and longer-term impact; no impact claim is inferred from activity counts alone.

No report may label an enterprise creditworthy, bankable, approved or legally compliant solely from a Symphony score or completeness metric.


# 13. Acceptance scenarios and release gates



| ID | Scenario | Expected result |
| --- | --- | --- |
| AT-001 | Cooperative member enrolment | Given a valid cooperative and a new member, when enrolment is approved, then person, membership and provisional sole-proprietor profile are created exactly once and no project or project assignment is created. |
| AT-002 | Informal farmer document branch | Given an informal individual farmer, when onboarding is started, then PACRA business registration and company documents are not mandatory blockers. |
| AT-003 | Project/site cardinality | Given one verified site, when separate poultry, goat, fish and cooperative horticulture projects are created, then each project references the same site but retains distinct ownership, assets and finances. |
| AT-004 | Project-scoped activity | Given an activity without a project, when submitted, then it is rejected with a clear validation error. |
| AT-005 | Cooperative project control | Given an enrolled member and a cooperative-created project, when an authorised officer assigns the member, then project access follows the assignment and project permissions while PII remains field/purpose protected. |
| AT-006 | Private project isolation (product acceptance; outside pilot KPIs) | Given a farmer-owned independent project, when cooperative staff open the cooperative workspace, then only the separately authorised read-only observational projection is presented; the cooperative cannot browse or edit the private project or exercise enforcement/control powers. |
| AT-007 | TA access | Given an authorised TA case, when provider works on an independent project, then only task-scoped data/actions are available and access expires on closure. |
| AT-008 | Existing sole-proprietor affiliation | Given a member with an existing registered business, when affiliation is approved, then the business is linked without duplicate enterprise creation and cooperative receives read-only projection. |
| AT-009 | Audio provenance | Given a Nyanja or Chewa meeting recording captured offline, when uploaded, then hosted transcription/English translation runs while the original recording remains preserved. |
| AT-010 | Decision extraction approval | Given extracted candidate resolutions, when reviewer has not approved them, then they cannot alter policy, permissions or obligations. |
| AT-011 | Policy activation | Given an approved decision, when activated, then a versioned policy with scope/effective date/authority is applied and can be traced/rolled back. |
| AT-012 | Inventory issue | Given stock received into a cooperative project, when issued to a member/activity, then stock ledger decreases and recipient/project attribution is recorded. |
| AT-013 | Buyer settlement | Given a delivery, when buyer accepts only part of the lot, then accepted/rejected quantities and payment reconciliation remain distinct. |
| AT-014 | Supplier financing separation | Given a Kawaida quotation and a financing offer from a named party, when recorded, then supplier and financier identities/terms remain distinct. |
| AT-015 | Business plan versioning | Given a baseline plan, when assumptions change, then a new version is created and prior version remains reproducible. |
| AT-016 | No credit score | Given complete enterprise data, when readiness report is generated, then it reports evidence/readiness dimensions only and no creditworthiness or approval prediction. |
| AT-017 | Out-of-pilot independent onboarding | Given independent SME onboarding is outside pilot scope, when an authorised user invokes the implemented journey, then the complete legal-form-specific onboarding and permission workflow is applied; the journey is not counted in pilot KPIs. An unauthorised attempt is denied for the actual failed authority/permission condition, not merely for being outside pilot scope. |
| AT-018 | Offline replay | Given commands recorded offline and synchronised later, when server processes them, then idempotency and both timestamps are preserved and conflicts are surfaced. |
| AT-019 | PII isolation | Given a user with project operational permission but no PII permission, when a report is requested, then protected identifiers and household details are masked. |
| AT-020 | Evidence correction | Given a submitted source record requiring correction, when corrected, then original and correction are retained with actor, reason and time. |
| AT-021 | Independent legal-form onboarding | Given an independent applicant, when onboarding is completed, then the correct legal-form branch, related-person roles, governance profile and applicable compliance requirements are used; no cooperative membership is created by default. This capability is outside pilot KPIs. |
| AT-022 | Explicit guarantee instrument | Given an enterprise affiliation and proposed cooperative guarantee, when the instrument is recorded, then no guarantee exists until the specific instrument, cooperative authority and required approvals are evidenced. Simulated terms are visibly marked; live guarantee status requires validated instrument and authority. |
| AT-023 | Member self-attested profile | Given an enrolled member, when household/livestock/asset/location details are submitted, then each value is labelled self-attested/unverified and records submitter and timestamp. |
| AT-024 | Cooperative field verification | Given self-attested member details, when an authorised field verifier reviews them, then verifier, date, evidence, result, correction and follow-up are recorded; unverified/disputed values remain distinct. |
| AT-025 | Cooperative project assignment and member workspace | Given a cooperative-created project, when an authorised officer assigns selected members with contribution scopes, then the project remains cooperative-owned and appears as such in each assigned member's account. |
| AT-026 | Member contribution scope | Given an assigned member, when they submit an activity within scope it is accepted, but project administration, scope changes and unrelated writes are denied and audited. |
| AT-027 | Independent self-enrolment without project | Given an independent applicant, when legal-form onboarding completes, then no project/site/plot/assignment is created until the applicant separately invokes Create Project. |
| AT-028 | Non-member project affiliation | Given a non-member farmer's selected independent project, when an Affiliate Cooperative relationship is approved, then only the purpose/authority/agreement/lawful-basis/permission-scoped read-only projection appears in the cooperative workspace. |
| AT-029 | Independent enterprise owner control | Given a farmer-enterprise-owned project, when cooperative staff attempt to change project rules, administer or write source records, then the action is denied regardless of cooperative affiliation or membership. |
| AT-030 | Site-or-plot project anchor | Given a project creation request, when it is submitted with exactly one site or plot anchor, it is accepted; zero or two anchors are rejected; co-located logically distinct projects remain separately attributable. |




# 14. Traceability and requirement governance

Every requirement must map to at least one acceptance scenario, test case, implementation work package and (where applicable) domain invariant. The traceability gate must fail for orphaned requirements, scenarios, invariants or work packages.



| Trace artefact | Required key | Owner |
| --- | --- | --- |
| BRD | BR-xxx business requirement | Product owner |
| PRS | FR-xxx / NFR-xxx / DOM-xxx | Product owner + architect |
| Scenario | AT-xxx or BDD-xxx | QA + product |
| Invariant / decision | INV-xxx / ADR-xxx | Architect + domain owner |
| Work package | WP-x.y | Engineering lead |
| Evidence | Test run, report, migration, review, deployment evidence | QA / engineering |



The existing V4 traceability discipline, Cucumber/Gherkin scenarios, test pyramid, command contracts, migration tests, architecture checks and CI gates should be carried forward and extended. `Phase2_by_Slices.md` is useful implementation guidance for vertical slices, but its draft assumptions do not override this approved PRS.


# 15. Implementation status reconciliation (snapshot review)

The supplied Prototype.zip is a substantial codebase with separate apps/api, apps/workspace, packages/contracts, packages/db, packages/domain and packages/testkit, a migration history, feature files, phase evidence and Implementation-Plan-V4. It is not the earlier static demo alone. The snapshot contains extensive Phase 1 infrastructure and evidence, while the operational pilot scope is not established as complete merely by the presence of extension-framework documents.



| Area | Observed repository foundation | PRS implication / gap treatment |
| --- | --- | --- |
| Platform foundation | Command/identity/security/privacy/tenant/event/outbox patterns, API/workspace packages, migrations and testkit are present in the supplied tree. | Preserve and extend; do not rebuild blindly. Verify live status using current CI/evidence before implementation. |
| Cooperative process | V4 specifies enrolment, by-laws, governance, meetings, evidence, findings and verifier workflows; repository contains phase features/evidence and migrations. | Phase 2–6 requirements must be reconciled to exact implementation/test evidence; no blanket claim of completion. |
| Extension framework | V4 `07-extension-framework.md` defines module registry/indicator scaffolding; operational areas are candidate categories, not complete workflows. | Build full operational requirements from this PRS; no generic indicator-only substitution. |
| Operational records | Prototype tree includes data/config and application modules, but this review did not execute the application or certify end-to-end production workflows. | Treat each required workflow as specified until test evidence proves implemented. |
| Audio governance | No verified end-to-end Nyanja/Chewa hosted transcription-to-approved-policy workflow established by the supplied docs/code inventory. | New requirement stream; provider and architecture details to be fixed in SDD. |
| Multi-enterprise model | The BRD establishes distinct actor categories, legal forms, enterprise relationships, project ownership and permissioned observation. | The PRS decomposes these business rules into functional requirements, workflows, permissions and acceptance scenarios. |
| Offline and recovery | V4 architecture describes replayable command envelope and offline-tolerant sync; offline UI and numerical RPO/RTO are release-gated. | Carry forward command design; implement field workflow and hardening with tests. |
| EQS/ESG | Dedicated preservation and adapter documentation exists. | Preserve methodology identity and outputs; do not merge ESG scoring with business-plan or credit decisions. |



Audit limitation: this was a static inspection of the supplied archive and its documentation, not a clean install, build, database migration run, test execution, security assessment or live deployment verification. The SDD and implementation plan must use machine-generated evidence from the actual working repository before marking any requirement implemented.


# 16. Dependencies, blockers and policy/documentation items


## 16.1 Implementation blockers



| ID | Blocker | Required resolution |
| --- | --- | --- |
| IB-04 | Common operations attribution and shared asset/cost allocation. | Define project-scoped ledger and allocation invariants. |
| IB-05 | Governance audio workflow orchestration and decision-to-policy lifecycle. | Define upload/job states, provider interface, source retention, review/approval and policy activation contracts. |
| IB-06 | Offline command replay/conflict preservation for operational records. | Define supported command types, sync ordering, conflict resolution and idempotency. |
| IB-07 | Server-side policy and permission evaluation for tenant, organisation, project, data class and purpose. | Define policy evaluation contracts and reject actions that fail an actual capability-availability, identity, authority, consent or permission condition. Pilot measurement exclusion alone is not a denial condition. |
| IB-08 | Privacy separation of personal, household, enterprise and operational records. | Define field/data-class policy and legal-basis/consent checks before real personal data. |




The following former design questions are resolved by the current BRD and this PRS and are not active implementation blockers: the person/enterprise/legal-form/membership/affiliation model (former IB-01), site/project/activity-area ownership and cardinality (former IB-02), and the cooperative-versus-independent-project observation model (former IB-03). Their approved requirements remain mandatory implementation and test scope.

## 16.2 Policy/documentation blockers (not blockers to simulated-data development)



| ID | Item | Treatment |
| --- | --- | --- |
| PB-01 | Final legal-form document checklist and authority sources. | Configurable catalogue; legal review before production enforcement. |
| PB-02 | TPIN universal vs lender/product-specific legal gate. | Default no platform-wide gate; configure only when validated for a specific route. |
| PB-03 | Exact ZDPA lawful basis, retention, data-subject and controller/processor obligations. | Legal/privacy assessment before real personal data; technical privacy controls built now. |
| PB-04 | Cooperative by-law authority and donor/off-taker agreements govern project creation, member selection and assignment scope. | Capture agreement/version and configure access scope; pilot terms approved before live use. |
| PB-05 | Nyanja/Chewa speech service provider, hosting region, retention, cost and accuracy thresholds. | Use adapter abstraction and synthetic recordings until procurement/privacy decision. |
| PB-06 | Translation review and official-record approval procedure. | Define human-review policy and authority before final official minutes use. |
| PB-07 | Buyer quality standards, Mucha/Chance contracts, exclusivity and payment terms. | Store as partner-configured terms; no assumed binding status. |
| PB-08 | Kawaida catalogue, financing product, deposit, fees, rate, tenor, collateral, warranty and service levels. | Capture from Kawaida; never infer from other financiers. |
| PB-09 | Numerical performance, availability, offline duration, sync latency, RPO/RTO and load targets. | Approve measurable thresholds before pilot release; instrumentation/test harness required now. |
| PB-10 | Data-sharing templates, fee allocation and institutional service agreements. | Configurable agreement model; legal/commercial approval before activation. |
| PB-11 | Business-plan model assumptions, crop yields, prices and seasonal calendars. | Use clearly marked simulated/partner-supplied inputs; verify before external projections. |
| PB-12 | Pilot reporting indicator definitions and sponsor-specific impact methodology. | Versioned indicator catalogue; no inferred impact claims. |
| PB-13 | Guarantee instrument form, cooperative mandate, liability, exposure/limits, invocation, default, release and termination policy. | Build and test the generic instrument lifecycle with clearly labelled simulated/pending inputs. Validate the actual instrument and authority before any live guarantee transaction; this is not a blocker to the enterprise/affiliation architecture. |




# 17. Pilot release acceptance

Four-cooperative pilot cohort can be enrolled with member identities, membership records and provisional sole-proprietor profiles; cooperative projects are created separately and members are assigned to them through an explicit workflow.

Each cooperative project is anchored to a site; site supports multiple demarcated activity areas and distinct projects.

Every operational activity and financial/inventory/asset record is project-scoped or explicitly allocated.

Member household/person data is protected independently from cooperative project control.

Production, input issue, inventory, assets, harvest, quality, delivery, sales, expenses and payments can be recorded with provenance.

Buyer and supplier roles are correct: Mucha and Chance for Change are off-takers; Kawaida is equipment supplier and possible separate financing participant.

Independent enterprise affiliation and observational projections are outside pilot journeys and KPIs. The pilot verifies permission boundaries for its enabled cooperative and institutional workflows; TA access requires an authorised, scoped portal case.

Governance audio upload supports server-side Nyanja/Chewa processing and English working translation with original recording retained; policy changes require approval.

Security, privacy, offline sync, backup/restore, performance and operational support gates have passed approved numerical thresholds.

No unresolved implementation blocker remains for the enabled pilot capability set.


# 18. Decisions carried forward into the SDD

**Controlled correction:** The table below is interpreted in accordance with BRD v1.3 and the detailed requirements in this PRS. In particular, member enrolment creates no project or assignment; independent enterprise projects remain under their enterprise owner's control; cooperative projections are read-only and separately permissioned. The historic v1.1/v1.2 enrolment-summary contradiction is closed by this explicit rule.




| Decision topic | PRS baseline for SDD |
| --- | --- |
| Project/site model | Project has exactly one site-or-plot anchor; site has multiple projects; a project may use multiple demarcated activity areas consistent with its anchor. |
| Member enrolment and project assignment | Cooperative enrolment creates/links person identity, membership and provisional/default sole-proprietor onboarding profile only. It creates no project, site, activity area or project assignment. Cooperative projects are created separately and participants are linked through explicit, authorised, auditable project assignments. |
| Independent farmer project | Owned and controlled by the farmer enterprise. Cooperative access, where separately authorised, is limited to purpose-, authority-, agreement-, lawful-basis- and permission-scoped read-only observational projections in the cooperative workspace. Membership or affiliation alone grants no source-record access, browsing, editing, administration, enforcement or control. TA/remediation uses separately authorised task-scoped portal access. |
| Existing sole proprietor | Represent registered business as a distinct enterprise with its own account/workspace and platform agreement; link the person through a verified relationship and purpose-scoped projection; do not collapse it into the member profile. |
| Farmer profile | Default sole-proprietor profile with provisional compliance; no strict compliance gate at member account creation. |
| Governance roles | Individual farmer/sole proprietor defaults to owner; optional additional roles. Company may reuse cooperative governance workflow structure, including roles/approval mechanics initially, but legal semantics remain company-specific and role labels may be aliased to company terminology. |
| Audio processing | Capture may occur offline; upload triggers hosted/server-side transcription and English working translation; original audio and original-language source are preserved. The planned hybrid-cloud direction evaluates Whisper fine-tuned on UNZA Zambezi Voice, containerised/serverless GPU hosting (RunPod/Modal as candidates) and Gemini/OpenAI APIs as appropriate. These are candidate components, not procurement commitments; privacy, residency, cost, accuracy and human review remain gates. |
| Official records | English is the official working translation for platform meeting decisions; original audio and original-language source remain preserved. Machine output remains reviewable and must be approved before formal policy effect. |
| Kawaida | Supplier and possible equipment-financing participant, never buyer/off-taker. |
| Readiness terminology | Investment, governance, compliance, operational and institutional readiness; no creditworthiness/credit scoring/bankability outputs. |



The SDD must therefore model Membership and ProjectAssignment as separate relationships. ProjectAssignment must have its own identifier, status, effective dates, assigning actor, source/authority reference, scope/permissions and audit history. Ending membership or ending an assignment must not silently delete the underlying person, sole-proprietor profile, project, site or historical operational records.

A member's independent project is a separate project relationship, not a cooperative project. It is created only when needed and remains under the farmer-enterprise's ownership and control. The cooperative may receive only the read-only summaries/projections permitted by the relevant purpose, authority, agreement and permission, displayed in the cooperative workspace. A member's cooperative membership alone does not expose the member's independent project. This capability is outside pilot journeys and KPIs.

After the cooperative creates a project and anchors it to a site, an authorised cooperative officer selects the members who will participate and records explicit, auditable project assignments. A member may be assigned to more than one cooperative project where policy and agreements allow. A cooperative may operate several projects and may assign different member cohorts to each.

Rationale: a project is a real operating unit tied to exactly one production site and a defined purpose. At the point of member enrolment, the cooperative may not yet have created a project or selected the site, value chain, funding arrangement or member cohort. Creating a project-like record at that point would create an unanchored or artificial object and would incorrectly make membership appear to imply participation in a project.

Member enrolment does not create a default member project. The enrolment transaction creates or links the person identity, cooperative membership record and provisional/default sole-proprietor onboarding profile. It deliberately creates no project and no project assignment.


# 19. Source documents and precedence



| Source | Use / precedence |
| --- | --- |
| Approved Symphony V5 BRD (SYMPHONY-BRD-001) and owner clarifications in current instruction | Business authority; this PRS operationalises it. |
| Business-Model-Creation.md, especially ID 009 document sequence and phase audit | Sets BRD → PRS/SRS → SDD → superseding integrated implementation plan → business/institutional master document sequence. |
| 01-enterprise-forms-affiliation-and-farmer-workflows.md | Additive design scope for Use Case 1 pilot and Use Case 2 architecture; do not treat earlier 'do not build' notes as scope exclusions. |
| Symphony_Business_Model_Revised_Dec2026.md | Commercial and operating context; not product-feature authority. |
| Symphony_Phase7_Pilot_Evidence_and_Partner_Requirements_Dec2026.md and data dictionary | Operational pilot evidence baseline and partner requirements. |
| Phase2_by_Slices.md | Vertical-slice guidance and acceptance discipline; subordinate to BRD/PRS. |
| Implementation-Plan-V4/01–09, feature files, traceability matrix, migrations and evidence | Existing implementation/design foundation to audit and carry forward where compatible; not assumed fully implemented. |
| Prototype.zip root codebase | Current supplied implementation snapshot for reconciliation; actual build/test evidence required before status claims. |




# 20. PRS approval and next document

Approval of this PRS confirms the functional and non-functional product baseline. It does not approve legal interpretations, lender rules, buyer contracts, Kawaida financing terms, speech-service procurement or unapproved numerical NFR thresholds.



| Role | Decision | Name / date / comments |
| --- | --- | --- |
| Product owner | Approve / approve with comments / reject |  |
| Solution architect | Architecture review |  |
| Engineering lead | Implementation feasibility review |  |
| QA lead | Testability and traceability review |  |
| Pilot operations lead | Operational acceptance review |  |



The corresponding SDD v1.3 draft is included in this coordinated pack. The next execution-authority artefact is the superseding integrated V5 implementation plan, which must decompose the approved requirements into V5 work packages, task dependencies, acceptance tests, evidence gates and release sequencing.


## 21. v1.3 reconciliation and requirement identity

The complete v1.1 section structure (Sections 1–20) is restored in this revision. The incomplete v1.2 file is not used as a structural source: its omission of original Sections 6–20 is recorded as a major document-integrity defect, not interpreted as deletion of requirements. Functional requirement IDs, domain invariant IDs, workflow IDs, acceptance scenario IDs and NFR IDs are retained from the original complete PRS unless an explicit controlled change is recorded.

Every NFR in Section 10 is a normative PRS requirement. Its measurable target, workload model, test method, evidence and approver are specified in `06_NFR_ACCEPTANCE_SCHEDULE_v1.3_DRAFT.md`. Proposed numeric values remain proposals until approved.

The SDD must reference the PRS IDs directly. The Master Traceability Matrix is the controlled cross-document mapping, and status values distinguish specified, mapped, implemented, tested and accepted.

See `00_RECONCILIATION_AND_CHANGE_LOG_v1.3_DRAFT.md` for the section-by-section comparison and residual issues.


## 22. v1.3 requirement and acceptance additions

This revision restores the complete original PRS Sections 1–20 and incorporates the substantive v1.2 deltas that were present in its partial file: FR-ID-012–019; the expanded member self-attestation and field-verifier sequence; Create Project separation; cooperative-owned project display and scoped member contribution; independent self-enrolment without project creation; project-specific Affiliate Cooperative workflow; site-or-plot anchor semantics; and the owner-confirmed speech, company-governance, registered sole-proprietor and TPIN treatments. AT-023–AT-030 provide explicit acceptance coverage for those added requirements.

The v1.2 draft's unmodified “farmer cooperative project created by enrolment” wording in the domain-model example was corrected because it contradicted the BRD and the detailed enrolment invariant. No project is created during member enrolment.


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
