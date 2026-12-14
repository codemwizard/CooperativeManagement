# SYMPHONY — Business Requirements Document (BRD)

**Document ID:** SYMPHONY-BRD-001  
**Version:** 1.4 DRAFT — owner clarification revision
**Date:** 12 December 2026
**Status:** Consolidated draft; supersedes v1.2 on approval  
**Purpose:** Business outcomes, scope, actors, enterprise model, business requirements, rules, decisions and business acceptance.

SYMPHONY


# Business Requirements
Document

V5 Product and Pilot Business Baseline

December 2026  |  Version 1.3 — Draft for owner review



| Document control | Value |
| --- | --- |
| Document ID | SYMPHONY-BRD-001 |
| Version / date | 1.3 • 12 December 2026 |
| Status | Draft for owner review; consolidated full-document revision |
| Primary authority | Product-owner business requirements and clarifications consolidated in this BRD; supporting business-model and pilot-evidence source material is retained as background, not as competing requirements authority |
| Audience | Product owner, business stakeholders, solution architect, engineering, pilot operations, institutional partners and assurance reviewers |
| Scope horizon | Rufunsa four-cooperative pilot; extensible multi-enterprise platform architecture |
| Supersession | This BRD is intended to become the business authority for the subsequent PRS/SDD and integrated V5 implementation plan after owner approval. |



Important status note: This document records business requirements and explicit design decisions supplied by the product owner. It is not a legal opinion, lender policy, signed buyer agreement, technical design or implementation completion certificate.


# Document purpose and reading guide

This BRD establishes what Symphony must achieve for the enterprise-development business and its first operational pilot. It defines the business outcomes, actors, operating model, project model, onboarding branches, functional business requirements, business rules, scope boundaries, acceptance outcomes, dependencies and unresolved decisions. It deliberately avoids prescribing detailed database schemas, API shapes or screen layouts; those belong in the PRS and Software Design Description.

The document combines the prior Symphony business-model work with the user's latest clarifications. Where a statement is user-provided but not independently legally verified, it is recorded as a configurable business requirement or validation item rather than asserted as universal law.


# 1. Executive summary

Symphony is an enterprise-development and evidence infrastructure platform. Its purpose is to help under-documented cooperatives, SMEs, sole proprietors and individual farmer/household enterprises become better organised, operationally capable and institutionally visible through actual business activity, trusted source records and permissioned institutional workflows.

The platform is not merely a registry, training portal, dashboard, business-plan generator or document repository. It must support the work of establishing enterprise identity, governance and compliance appropriate to the enterprise form; recording production and commercial operations; developing bookkeeping and management discipline; maintaining evidence over time; and enabling authorised partners to engage with the enterprise.

The Rufunsa Hub is a practical validation environment, not the product itself. The initial pilot is centred on four cooperatives and their farmers. The product architecture and implementation also support independent enterprises and farmers. Independent self-registration, company onboarding, affiliation and guarantee journeys are outside the pilot business scope and pilot KPIs; they are developed as product capabilities and remain subject to their normal authority, agreement, consent and permission workflows.


## 1.1 Strategic product objective

Symphony should be best at turning under-documented enterprises into continuously evidenced, institutionally visible enterprises through real operating activities, trusted records and permissioned evidence that legitimate partners can reuse.


## 1.2 Business value proposition



| Stakeholder | Business value sought |
| --- | --- |
| Cooperatives | Practical support to formalise, govern, operate, keep records, manage members/farmers and demonstrate enterprise performance. |
| Individual farmers / household enterprises | A low-friction route to maintain their own enterprise identity, projects, production, inputs, assets and financial records without being blocked by cooperative or company compliance. |
| SMEs / sole proprietors / companies | A shared operational and evidence workspace with legal-form-appropriate governance, compliance and institutional relationships. |
| Government and cooperative institutions | More reliable enterprise profiles, governance evidence, intervention histories and portfolio monitoring. |
| Banks, lenders, DFIs and funds | Permissioned, traceable enterprise information to support their independent due diligence and post-disbursement monitoring. |
| Buyers / off-takers | Supplier and crop-cycle visibility, buyer-specification management, batch traceability, delivery, acceptance and settlement evidence. |
| Equipment suppliers / financiers | Site assessment, technical design, quotation, installation, asset lifecycle and applicant information workflows. |
| Development programmes / BDS providers | Cohort management, interventions, milestones, findings, outcomes and permissioned evidence. |




# 2. Business context and problem statement

Many rural and small enterprises conduct real economic activity but lack consistent records, clear governance, documented authority, operational controls and an evidence history that can be understood by external institutions. Registration alone does not create a functioning enterprise. A gap remains between formal identity and the ability to plan, procure, produce, manage stock, sell, reconcile money, demonstrate performance and respond to institutional requirements.

The business problem is therefore the gap between registration and functioning enterprise formalisation. Symphony addresses this through an integrated development pathway supported by a common enterprise workspace and evidence infrastructure.


## 2.1 Enterprise development pathway

Identify and profile the person, enterprise, legal form, operating context, sites and stakeholders.

Formalise the enterprise through applicable identity, registration, governance and compliance steps without imposing requirements that do not apply to its legal form.

Develop governance and management capability, including authority, meetings, bookkeeping, procurement, production, inventory, assets and cash management.

Record actual operating activities and preserve their source evidence, provenance, status and history.

Prepare evidence-informed business plans, budgets, cash-flow views and growth requirements using explicit assumptions.

Connect the enterprise to buyers, suppliers, equipment providers, technical assistance, sponsors and financial institutions through permissioned workflows.

Continue monitoring actual activity, enterprise development, commitments, interventions and outcomes.


## 2.2 Business principles

Source records are primary. Aggregations, reports, scores and projections are derived views and must remain traceable to their inputs.

Evidence status must be explicit: self-reported, document-supported, platform-validated, observed, externally confirmed, independently verified, disputed or superseded.

Do not overstate a platform validation as independent verification or a buyer discussion as a contract.

Enterprise legal form, platform actor category, sector, registration status and relationship to a cooperative are separate concepts.

Cooperative membership, business affiliation, service provision, buyer relationships, lending and guarantees are distinct relationships.

Symphony records and coordinates evidence; it does not itself make lender credit decisions, hold funds, execute payments or become an off-taker by default.

Data access is purpose-limited, role-based, auditable and restricted to the minimum information needed.


# 3. Business scope


## 3.1 In scope for the product

Multi-enterprise onboarding and enterprise profiles for cooperatives, individual farmers/household enterprises, sole proprietors, SMEs and limited companies.

Project-centred operational model in which all tracked activities are recorded under a project.

Cooperative enrolment and farmer/household onboarding, including a member-linked provisional sole-proprietor profile where appropriate; enrolment creates no project. Member self-attested household, asset, livestock and farm-location details are subject to cooperative field-verifier review.

Shared operational, production, inventory, asset, financial-recording and business-planning workflows across enterprise forms, with appropriate permissions and governance adapters. Member self-attestation and verifier status are distinct evidence states.

Cooperative-owned projects and separately owned farmer projects on the same physical site, with distinct project boundaries and asset/cost attribution.

Governance, compliance, meetings, resolutions, document capture and evidence extraction workflows.

Crop-cycle, production, procurement, inventory, irrigation, asset, harvest, post-harvest, quality, buyer delivery, sales and payment records.

Bookkeeping, cashbook, transaction evidence, reconciliation, management reporting and versioned business planning.

Development interventions, training, technical assistance, findings, actions, follow-up and outcomes.

Permissioned stakeholder workflows for buyers, equipment suppliers/financiers, sponsors, BDS providers and financial institutions.

Offline field capture, synchronisation, conflict handling, audit history, export, backup and recovery capabilities.


## 3.2 In scope for the initial pilot

Four pilot cooperatives, with a maximum of six only if separately approved; the preferred initial cohort remains four.

Cooperative onboarding, identity, governance, membership and farmer roster.

Creation or linking of the member identity, cooperative membership and provisional/default member-linked sole-proprietor onboarding profile where appropriate for each enrolled farmer. Member enrolment creates no project, site, activity area or project assignment. Cooperative projects are created separately from the cooperative workspace and selected members are explicitly assigned.

At least one real crop/value-chain operating cycle, subject to feasibility and written buyer terms; ABE chilli remains the proposed crop rather than a guaranteed final selection.

One production site/plot per project, with multiple projects allowed on the same site where project boundaries and resource/asset ownership are clear.

Actual source records from site and crop-cycle setup through inputs, field activities, irrigation, harvest, drying, quality, storage, delivery, invoice and payment.

Buyer, supplier, equipment and programme evidence workflows with least-privilege access.

Pilot use case: cooperatives and their farmers. Independent SME/individual onboarding, company governance, enterprise affiliation and guarantee journeys are product capabilities outside the pilot scope and pilot KPIs. Their normal permission, authority, consent and agreement requirements continue to apply whenever those workflows are used.


## 3.3 Explicitly outside the pilot

Including independent enterprise self-registration, company onboarding, enterprise affiliation and guarantee transactions in the pilot journeys, KPIs or target measurables.

Automated lender matching, automated underwriting, credit scoring, repayment-risk prediction or lending decisions.

Symphony custody or movement of money, payment initiation or loan disbursement.

Symphony acting as commodity buyer, reseller or off-taker.

Predictive yield engines, AI agronomy, remote sensing or IoT integrations unless separately approved and supported by deployed equipment.

National registry integrations or automated legal certification unless separately scoped and authorised.

Full ERP/accounting-suite replacement, export certification or accredited laboratory systems.

Large-scale marketplace functionality.


# 4. Stakeholders, actors and responsibilities



| Actor | Primary responsibilities / interests | Boundary |
| --- | --- | --- |
| Enterprise owner / authorised representative | Owns enterprise workspace, projects, business records, decisions and authorised disclosures. | Authority must be established for the relevant legal form. |
| Cooperative officers / board / committees | Manage cooperative identity, governance, member relationships, cooperative projects, approvals and obligations. | Cannot access private independent farmer projects merely because the farmer is a member. |
| Cooperative member / farmer household | Natural person and default sole-proprietor enterprise profile; participates in cooperative workflows and may own independent projects. | Member status does not merge the farmer's separate enterprise, assets or finances into the cooperative. |
| Field recorder / extension officer | Records assigned field activities, inputs, observations, harvest and evidence. | Cannot approve their own controlled financial/governance transactions unless separately authorised. |
| Symphony facilitator / administrator | Supports onboarding, training, configuration, evidence review and stakeholder coordination. | Cannot silently alter source assertions or self-certify independent verification. |
| Buyer / off-taker | Supplies requirements, order/contract terms, inspection, acceptance/rejection and settlement evidence. | No access to unrelated member identity documents or private project records. |
| Equipment supplier / financier | Performs site assessment, design, quotation, equipment supply, installation, service and any separately agreed financing assessment. | Supplier role is not buyer/off-taker; financier makes its own approval decision. |
| Sponsor / programme | Funds or supports a cohort and monitors agreed milestones, outputs and outcomes. | Receives only purpose-limited cohort and enterprise information. |
| Bank / lender / DFI / fund | Performs independent due diligence, eligibility and financing decisions; may monitor agreed post-financing conditions. | Symphony does not make or imply approval. |
| Technical assistance provider / verifier | Provides specialist support or independent verification within assigned scope. | Cannot edit original source records or verify own work where independence is required. |




## 4.1 Confirmed partner role distinctions



| Partner | Role in Symphony context | Requirements / cautions |
| --- | --- | --- |
| Mucha Greenfields Agro Limited | Potential ABE chilli off-taker; supplied contract template states USD 2.80/kg for Grade A dried red chilli. | Supplied copy is not evidence of an executed contract; resolve date, volume, exclusivity, quality and pilot term issues before relying on it. |
| Chance for Change | Potential ABE chilli off-taker; user-stated price USD 3.00/kg. | Obtain written product form, grade, specifications, volume, exclusivity, delivery, rejection and payment terms. |
| Kawaida | Irrigation and solar-powered equipment supplier with an equipment-financing facility; willing to sign an MoU. | Not an off-taker. Financing party, product, eligibility, pricing, deposit, tenor, security and service terms remain unconfirmed. |
| Symphony | Enterprise-development platform, evidence infrastructure and workflow coordinator. | Must preserve provider independence and must not imply that a partner's interest constitutes a binding commitment. |




# 5. Enterprise, person and legal-form model

Symphony must model natural persons, enterprises and their relationships separately. A natural person may be a cooperative member, sole proprietor, director, employee, authorised representative or farmer. Those relationships must not be collapsed into a single member record.


## 5.1 Supported enterprise forms



| Profile / legal form | Default onboarding and governance treatment | Pilot status |
| --- | --- | --- |
| Cooperative society | Cooperative-specific identity, registration, by-laws, member register, elected officers, committees, meetings, resolutions and authority. | Enabled. |
| Individual farmer / household enterprise | Create a default sole-proprietor enterprise profile for an enrolled member. Owner is the default authority; no cooperative/company governance template imposed. | Enabled for member onboarding; independent farmer journey is a V5 product capability outside pilot journeys and KPIs. |
| Sole proprietor / business name | Owner-led profile; PACRA business-name evidence where registered; compliance applicability based on actual status and activity. | Independent journey is a V5 product capability outside pilot journeys and KPIs; normal permission and authority workflow applies. |
| Limited company | Separate company legal-form profile, directors, shareholders/beneficial ownership and company records. For the first design baseline, the governance workflow may reuse the cooperative governance capability structure, but labels, rules and legal semantics must remain company-specific. | Designed as a V5 product capability outside pilot journeys and KPIs; company-specific authority and permission rules apply. |
| Other enterprise / institutional forms | Extensible legal-form and actor-category catalogues; no unsupported legal conclusions hard-coded. | Future. |




## 5.2 Cooperative member enrolment and member profile

Cooperative member enrolment creates or links the person's identity and cooperative membership. It may create or link a provisional/default member-linked sole-proprietor onboarding profile where the person does not already have a separately registered sole-proprietor business that should be represented as its own enterprise. It does not create a project, site, plot, activity area or project assignment. No project is created except through the explicit Create Project workflow.

Following enrolment, the member may add membership-profile information such as household composition, livestock, assets, farm location/GPS coordinates and other member-profile details. These submissions are self-attested by the member. They must be visibly labelled as self-attested/unverified until processed through the cooperative's configured field-verifier workflow. Verification records the verifier, date, evidence, result and any follow-up; it does not silently convert a self-attestation into independent verification.

A member may be added to a cooperative project only after the cooperative has created that project in its own workspace through Create Project. That project is owned and controlled by the cooperative. The cooperative then explicitly selects/assigns members to that project and configures the allowed member participation scope under its project rules. The assigned project appears in the member's account as a cooperative-owned project. The member does not become its owner or administrator. Within the authorised scope, the member may contribute or edit project information connected to their assigned activities/plot, for example receipt of cooperative-issued inputs, planting, fertiliser application, spraying, harvesting or other defined activity records. The cooperative retains project control, governance and final authority under its rules. A member's participation does not convert the cooperative project into a personal project.

A cooperative project can include multiple members and activity/plot-level records. Assignment and write scope are explicit, project-specific, auditable and revocable according to the cooperative's rules and applicable authority. Member enrolment alone grants no project participation.

## 5.3 Legal-form and actor separation

Actor category describes what kind of platform participant an organisation is (for example cooperative, enterprise, buyer, service provider, sponsor or financial institution).

Legal form describes the enterprise's legal constitution (for example cooperative society, company, business name/sole proprietor or individual farmer/household enterprise).

Registration status, sector, enterprise size, ownership, relationship to a cooperative and programme participation are separate attributes.

The catalogue of Zambian legal forms and the legal requirements attached to them must be versioned and validated against authoritative sources before being enforced.


## 5.4 Independent member / farmer self-enrolment and project ownership

A farmer/person who self-enrols follows the established applicant onboarding branch for the applicable category and legal form (for example individual farmer/household enterprise, sole proprietor/business name, limited company or another supported form). No default project is created during onboarding. When the person/enterprise chooses to establish a project, they use the explicit Create Project workflow and become the owner/controller of that project through their enterprise workspace. No cooperative determines the operating rules for an independent project.

The farmer may or may not be a member of a cooperative. If they are a member, membership remains a separate relationship and does not grant the cooperative access to independent project records. If they are not a member but wish to connect a project to a cooperative for observation/support, the farmer may use the Affiliate Cooperative (or final equivalent named workflow). This creates a project-specific relationship and, only after the required purpose, authority, agreement, lawful basis, consent and permissions are satisfied, a read-only observational projection in the recipient cooperative workspace. The relationship is per project, not universal to every project in the farmer's account. It grants no source-record browsing, editing, administration, enforcement or control.

# 6. Project-centred operating model

A project is the primary operational container for planned and actual enterprise activity. The product shall require every tracked operational activity to belong to a project. An organisation may own or operate one or many projects. A production site may host one or many projects.


## 6.1 Project and site rules



| ID | Business rule |
| --- | --- |
| PRJ-BR-001 | An organisation may have one or many projects. |
| PRJ-BR-002 | Every project is tied to exactly one production location anchor: one site or one plot. The detailed site/plot hierarchy and whether a site-anchored project may span multiple plots must be confirmed in the PRS. |
| PRJ-BR-003 | A site may host one or many projects. |
| PRJ-BR-004 | A project may contain one or many tracked activities. |
| PRJ-BR-005 | Every tracked operational activity must be recorded under a project; no orphan operational activity is permitted. |
| PRJ-BR-006 | A project has an accountable owning enterprise/organisation. Participation by another organisation or person does not automatically transfer ownership. |
| PRJ-BR-007 | A project must have explicit scope, status, responsible parties, dates, location anchor and applicable permissions. |
| PRJ-BR-008 | Project-level costs, inventory, assets, outputs and liabilities must be attributable to the project or explicitly marked as shared and allocated under a documented rule. |
| PRJ-BR-009 | Multiple projects on the same physical site must have distinct demarcation and resource/asset treatment, physically or through legally/financially enforceable records. |
| PRJ-BR-010 | Project data ownership and access are determined by project owner, explicit relationship, authority, contract and permissions—not merely by shared site or cooperative membership. |




## 6.2 Cooperative project creation and member assignment

Enrolling a farmer as a cooperative member creates or links the person's identity, cooperative membership and member-linked provisional/default sole-proprietor onboarding profile. Enrolment does not create a project, site, activity area or project assignment.

An authorised user creates a cooperative project from within the cooperative's authenticated workspace. The system derives the project owner from that trusted workspace context. The user does not select an owning cooperative or another organisation. The project is linked to exactly one production-location anchor: either one site or one plot/activity area within a site, for which the cooperative's site-use authority is recorded. The project records its purpose, value chain, scope, operational boundaries and relevant funding context.

A project may initially have no member assignments. An authorised cooperative officer explicitly selects the members and other authorised participants who will participate. Each assignment records the participant, role, scope, effective dates, assigning actor and source authority. Cooperative membership alone does not create project participation or project access.

A member may be assigned to more than one cooperative project where the cooperative's applicable rules and agreements permit. Suspending or ending an assignment does not end cooperative membership or erase project history and activity attribution.

## 6.3 Farmer-owned independent projects

If a farmer creates a project within the farmer's own enterprise workspace, that project belongs to and remains under the control of that enterprise. It is not automatically available to the cooperative. The cooperative does not receive enforcement, administration, intervention or control powers over the private project. Where a valid purpose, authority, agreement and permission exist, the cooperative may view a read-only observational projection in its own workspace, analogous to the observational projections available to other permissioned institutional seats. The projection is a derived view of expressly permitted information. It does not provide direct browsing or editing of the underlying private project or its source records. Personal documents, household information, detailed financial records and other excluded data remain outside the projection unless specifically and lawfully included in its approved scope.


## 6.4 Shared site, separated projects and assets

A cooperative project and a farmer-owned project may operate on the same site, but must be separately identifiable and demarcated.

Assets, inventory, inputs, expenses, revenues and obligations must be attributed to the correct owner/project.

Where an asset is physically shared, the system must record its legal owner, custodian, usage rights, allocation method, maintenance responsibility and cost-sharing basis.

Where project boundaries are contractual or financial rather than physical, the supporting agreement, allocation rule and approval evidence must be recorded.

Reports may consolidate permitted records for a cooperative or sponsor, but must preserve drill-through provenance and not silently merge ownership.


# 7. Onboarding and document-capture business requirements

Onboarding begins by distinguishing an individual applicant from an organisation, then branches by legal form and registration status. The flow must not require an informal individual farmer to produce PACRA or cooperative documents that do not apply to that applicant. Organisations requiring multi-person identity or ownership checks must support multiple related persons and roles.


## 7.1 Shared applicant baseline

The following are baseline information categories for lender-readiness preparation. They are not all prerequisites for creating a Symphony account or recording ordinary farm activity.



| Category | Business requirement | Control / qualification |
| --- | --- | --- |
| Identity | Capture NRC for Zambian primary applicants/signatories, or passport/residence permit for non-Zambians, as applicable. | Collect only where purpose and lawful basis permit; protect and restrict access. |
| Tax identity | Capture ZRA TPIN certificate/status where available and required for the intended bank-account or financing process. | The user-provided position is that TPIN is required for bank account/loan disbursement. Exact statutory scope, exemptions and current lender rules require legal/regulatory validation; do not hard-code a universal onboarding block. |
| Address | Support utility bill, tenancy agreement, council rates or appropriate rural confirmation letter from Chief/Headman/District authority. | Allow rural address evidence; capture issuer, date, validity and review status. |
| Financial activity | Allow bank and/or mobile-money statements for a configurable period, including 6–12 months where requested by a lender. | Do not make this mandatory for platform registration; mark missing history as unavailable/not applicable. |
| Credit bureau consent | Capture purpose-specific consent/authority for a credit bureau inquiry where a lender workflow requires it. | Consent is not the inquiry itself; lender remains responsible for lawful use and decision. |
| Bank/wallet verification | Capture bank confirmation letter or stamped account header matching the intended disbursement entity where required. | Do not assume a cooperative facility may be paid into an officer's personal account; record intended beneficiary and mismatch exceptions. |




## 7.2 Entity-specific document branches



| Applicant profile | Registration evidence | Governance / ownership evidence | Other evidence and treatment |
| --- | --- | --- | --- |
| Individual farmer / informal household | No PACRA or Registrar registration required merely to create an individual farmer profile. Capture farmer ID, FISP/e-voucher card or Camp Extension Officer verification where available. | Personal identity; no board, committee or member-register requirements. | Land access/occupancy evidence, farm size/GPS boundary, crop/livestock plan and off-take evidence where relevant. Compliance awareness tags only. |
| Sole proprietor / business name | PACRA business-name certificate and BN Form III where registered. | Owner identity and authority; no separate legal-person governance assumed. | Tax and local permits as applicable; land/equipment/contract evidence where relevant. |
| Cooperative society | Certificate of Registration from Registrar of Cooperatives. | Approved by-laws, formation/AGM minutes, current member register, officer/committee details and authority/resolutions. | District Cooperative Office recommendation and annual returns where applicable; group land, production/off-take contracts and accounts. |
| Limited company | PACRA certificate of incorporation, share capital certificate and Companies Form 3 where applicable/current. | Directors, company secretary, beneficial ownership information and board resolutions. Initial workflow may reuse cooperative governance mechanics but must use company-specific roles and semantics. | Annual returns, tax clearance, NAPSA/NHIMA or other employment-related evidence where applicable; accounts, title/movable assets and business plan. |



The supplied entity-document matrix is a business input, not a verified legal checklist. Each document's legal name, applicability, threshold, minimum member count, beneficial-ownership threshold, current form version and issuing authority must be validated before production enforcement.


## 7.3 Conditional onboarding requirements

Ask whether the applicant is registering as an individual or an organisation, then identify the actual legal form and registration status.

Do not block informal farmers on company/cooperative registration requirements.

Support multi-person identity loops for cooperative officers/members and company directors/beneficial owners where the relevant workflow requires them.

Support pre-registration and post-registration states. Draft formation data may be captured before a certificate exists; lender-readiness status must reflect the missing formal evidence.

Keep platform onboarding, enterprise-development readiness, statutory compliance and lender-specific due diligence as distinct statuses.

Allow missing, not applicable, pending, expired, disputed and verified document states; do not collapse them into a single completeness flag.

Do not imply that document capture equals FIC clearance, AML screening, KYB approval or lender acceptance.


# 8. Governance, meetings and policy extraction

Governance must be adapted to enterprise form. Cooperatives require their own member, board/committee, by-law, meeting, quorum, resolution and authority processes. Individual farmers and sole proprietors default to an owner role. The owner may configure additional roles but is not forced into chairman/vice-chairman/treasurer structures.

Limited companies are included in the design baseline. The initial requested workflow may reuse the cooperative governance capability structure, but it must not present cooperative titles or rules as company law. This capability is included in the V5 product design and implementation baseline but is outside pilot journeys and KPIs.


## 8.1 Meeting and by-law source-to-policy workflow

Capture the source by-law, constitution, meeting notice, attendance, minutes and supporting documents; preserve the original source and version.

Where authorised, record meeting audio. Audio recording must be explicit, purpose-bound and governed by participant notice/consent and retention rules.

Support transcription for Nyanja and Chewa source audio, retaining the original audio and language metadata.

Translate the transcript into English while retaining the original-language transcript, translation version, translator/model provenance and uncertainty markers.

Extract candidate decisions, obligations, thresholds, roles, dates, approval conditions and responsible parties from the source material.

Present extracted items for human review and confirmation by an authorised cooperative officer or designated reviewer; never silently convert machine extraction into binding policy.

Convert approved decisions into versioned, data-driven platform policies or rules with source references, effective dates, scope, applicability and approving authority.

Apply the approved policy prospectively to relevant workflows; preserve the previous policy version and explain any changed outcomes.

Record corrections, disputes, appeals and superseding decisions.

The Nyanja/Chewa transcription, English translation and decision-to-policy pipeline is a material product capability. It must be specified as a human-in-the-loop governance workflow; automated extraction alone does not create legal authority.


# 9. Shared operational and financial workflows

Cooperatives, farmers/household enterprises, sole proprietors and SMEs should use a common operational and financial recording model wherever their activities are materially similar. The user experience may be role- and legal-form-specific, but the underlying business concepts and reusable workflows should not fork into separate systems without a demonstrated need.



| Capability | Business requirements |
| --- | --- |
| Production and crop cycle | Plans, crop/variety, seed lots, nursery, planting, plot, field activities, irrigation, crop observations, input applications, harvest and yield records. |
| Procurement and inventory | Requests, approvals, supplier quotations, orders, receipts, invoices, stock lots, issues, returns, wastage, adjustments, stocktakes and project attribution. |
| Assets and irrigation | Asset ownership/custody, site assessment, borehole/water evidence, technical design, quotation, installation, commissioning, warranty, maintenance and downtime. |
| Harvest and post-harvest | Harvest batches, weights, weighing-device status, drying, sorting, quality checks, batch genealogy, storage, packaging and dispatch. |
| Buyer/commercial workflow | Buyer requirements, contract status, order, specification version, inspection, accepted/rejected quantities, delivery, invoice, receivable and payment evidence. |
| Financial recording | Contributions, purchases, expenses, sales, receivables/payables, cashbook, bank/mobile-money statement references, reconciliation and management reports. |
| Business planning | Versioned assumptions, production plan, cost model, working capital, capital expenditure, cash-flow projections, sensitivity and actual-versus-plan comparisons. |
| Development support | Training, technical assistance, field visits, findings, action plans, interventions, follow-up and outcomes. |



Every operational transaction and activity must be project-linked. A purchase is not proof that an input was applied; an issue is not proof of application; a delivery note is not proof of buyer acceptance; an invoice is not proof of payment. The system must preserve these distinct events.


# 10. Hub and pilot operating model

The Rufunsa Hub is a six-hectare founder-owned site intended to validate the enterprise-development model through actual agricultural activity. Existing borehole infrastructure is reported; irrigation is not yet developed. Land ownership, land-use rights, water availability, grant-funded asset ownership and post-pilot access must be evidenced and agreed before grant-funded works.



| Pilot stage | Cooperative / project activity | Evidence and stakeholder value |
| --- | --- | --- |
| Mobilisation | Approve participation, authority, roles, site/plot allocation, crop, budget and buyer route. | Resolutions, consent, site rights, plot boundaries, contracts and baseline profile. |
| Site and irrigation | Test water source; assess, design, install and commission solar pump/irrigation; train operators. | Yield test, design assumptions, quotation, serials, commissioning readings, warranties and training. |
| Nursery and establishment | Procure seed, prepare nursery and plots, sow and transplant. | Seed lot/source, invoices, nursery counts, germination, planting date, area and plant count. |
| Crop management | Irrigate, weed, scout, apply approved inputs and respond to agronomic advice. | Dated field activities, inputs, irrigation readings, observations and follow-up. |
| Harvest and drying | Harvest, weigh, sort, dry, grade, store and package. | Batch genealogy, weights, moisture/quality results, storage and packaging records. |
| Delivery and settlement | Dispatch, deliver, record acceptance/rejection, invoice and reconcile payment. | Delivery note, accepted/rejected kg, price, FX basis, invoice, payment and cashbook. |
| Review and development | Review governance, operations, finances, assets, support needs and corrective actions. | Minutes, reconciliations, findings, actions, technical assistance and outcome evidence. |




## 10.1 Pilot success measures



| Dimension | Measure / evidence |
| --- | --- |
| Enterprise baseline | Completeness and evidence status of identity, governance, membership, site and plot records. |
| Operational discipline | Share of material activities recorded with project, date, responsible person, quantities and source evidence. |
| Record quality | Accuracy, completeness, correction rate, duplicate rate and reconciliation exceptions. |
| Governance | Approved decisions linked to source minutes/by-laws; action completion and authority traceability. |
| Financial visibility | Cashbook coverage, supporting evidence, statement reconciliation and actual-versus-plan reporting. |
| Commercial performance | Specification compliance, batch traceability, delivered/accepted/rejected quantities, invoice and payment reconciliation. |
| Institutional usefulness | Time and effort required for a partner to review an authorised evidence pack; partner use and feedback. |
| Development outcomes | Training/support delivered, capability gaps addressed, actions closed and observed changes. |
| Adoption and sustainability | Active use, retention, willingness to pay, sponsor/provider renewal interest and cost to serve. |



Baseline, target and measurement method must be agreed before pilot acceptance. The BRD does not invent crop yields, buyer demand, irrigation performance or financial returns.


# 11. Evidence, reporting and stakeholder access

Every material record must identify its source, creator, timestamp, project, enterprise, responsible party, evidence status and version/correction history.

Evidence statuses must distinguish self-reported, document-supported, platform-validated, observed, externally confirmed, independently verified, disputed and superseded.

Derived reports and projections must disclose source records, assumptions, coverage, data freshness and limitations.

Stakeholder access must be purpose-specific, scoped by enterprise/project/data class/action and time-bound where appropriate.

Personal identity documents, household information, financial statements and private farmer project records require stricter access than general production summaries.

Cooperative-level aggregation must preserve farmer-level attribution and allow authorised traceability to source records.

Exports and evidence packs must record recipient, purpose, scope, generation time, included records and access history.


# 12. Business requirements register



| ID | Requirement | Business statement | Primary actors | Priority | Acceptance evidence |
| --- | --- | --- | --- | --- | --- |
| BR-001 | Enterprise identification and profiling | Support cooperative, farmer/household, sole proprietor, SME and company profiles; distinguish person, enterprise, actor category and legal form. | All enterprise applicants | High | Enterprise profile can be created without forcing an unrelated legal form. |
| BR-002 | Applicability-driven formalisation | Track registration, statutory obligations, documents and compliance according to legal form, status, activity and jurisdiction. | Enterprise, cooperative, facilitator | High | Informal farmer can onboard without PACRA/cooperative certificate; applicable obligations remain visible. |
| BR-003 | Cooperative governance | Maintain members, officers, committees, by-laws, meetings, quorum, resolutions, authority and governance evidence. | Cooperative | High | A decision is traceable to its source, approver, scope and effective version. |
| BR-004 | Owner-led farmer/sole-proprietor governance | Create default owner authority and allow optional additional roles without imposing cooperative offices. | Farmer/sole proprietor | High | Owner can operate profile and optionally delegate roles. |
| BR-005 | Member-linked enterprise onboarding | Enrolling a cooperative member also creates/activates a default sole-proprietor member enterprise with provisional compliance data. | Cooperative and member | High | Member and enterprise are distinct linked records; provisional data is labelled. |
| BR-006 | Project-centred operations | Every organisation may have multiple projects; every activity belongs to a project; each project has one site/plot anchor; a site can host multiple projects. | All enterprise forms | Critical | No operational activity can be saved without a valid project and location anchor. |
| BR-007 | Cooperative project creation and participant assignment | Create cooperative projects separately from member enrolment, from the cooperative workspace, with owner derived from trusted workspace context and selected participants explicitly assigned. | Cooperative and participants | Critical | Enrolment creates no project; project has one authorised site and may begin with no assignments; only selected participants receive assignments. |
| BR-008 | Private farmer project | Farmer-created projects remain private by default and are not automatically exposed to the cooperative. | Farmer and cooperative | Critical | Cooperative cannot access raw private project records without explicit authority. |
| BR-009 | Permissioned observational projections | Provide read-only derived projections of independent enterprise projects within an authorised cooperative workspace when a valid purpose, authority, agreement and permission exist. | Independent enterprise and cooperative | High | Only approved projection fields are visible; no direct project browsing, editing, enforcement, administration or control. |
| BR-010 | Shared-site project separation | Support multiple projects on one site with physical/legal/financial demarcation and distinct assets, costs, stock and obligations. | All project owners | Critical | Two projects on one site cannot silently share ownership or financial records. |
| BR-011 | Shared operational workflows | Reuse production, procurement, inventory, assets, finance, sales and business-planning workflows across enterprise forms where applicable. | All enterprises | High | Same business event model supports cooperative and farmer-owned project. |
| BR-012 | Conditional applicant onboarding | Branch onboarding by individual/organisation, legal form and registration status; support multiple signatories/owners where applicable. | All applicants | High | Applicant sees only relevant document requirements. |
| BR-013 | Lender-readiness evidence | Capture identity, tax, address, financial history, credit-bureau consent and bank/wallet verification as configurable evidence categories. | Applicants and lenders | High | Missing items affect lender-specific readiness, not ordinary platform access. |
| BR-014 | Meeting audio and decision extraction | Support authorised audio capture, Nyanja/Chewa transcription, English translation, candidate decision extraction and human approval. | Cooperatives | High | No machine-extracted decision becomes binding policy without authorised review. |
| BR-015 | Data-driven policy management | Convert approved by-law/meeting decisions into versioned, scoped and auditable platform policy rules. | Cooperatives and platform | High | Policy rule records source, authority, effective date, applicability and supersession. |
| BR-016 | Operational production records | Track crop cycle, nursery, planting, field activities, irrigation, crop health, inputs, harvest and post-harvest. | Projects | High | End-to-end crop-cycle records trace to plot, project and evidence. |
| BR-017 | Procurement and inventory | Track requests, approvals, purchases, receipts, stock movements, issues, usage, returns and stocktakes. | Projects | High | Inventory balances reconcile to documented movements. |
| BR-018 | Asset and irrigation lifecycle | Track ownership, custody, site assessment, design, quotation, installation, commissioning, warranty, maintenance and downtime. | Projects / providers | High | Asset owner and custodian are explicit; commissioning has evidence. |
| BR-019 | Commercial buyer workflow | Version buyer specifications, orders/contracts, inspections, delivery, acceptance/rejection, invoices and payments. | Enterprise and buyer | High | Commercial status distinguishes discussion, indicative offer, contract and settlement. |
| BR-020 | Financial recording and reconciliation | Record contributions, income, expenses, receivables/payables, cashbook and bank/mobile-money reconciliation. | Projects / enterprises | High | Transactions reconcile to source evidence; Symphony does not move money. |
| BR-021 | Business planning and projections | Create versioned plans and projections from actuals plus explicit assumptions; compare actuals with plan. | Enterprise | High | Every projection identifies assumptions and source coverage. |
| BR-022 | Development and technical assistance | Record visits, training, findings, actions, support, follow-up and outcomes. | Enterprise / programme | High | Interventions are linked to needs, activities and outcomes. |
| BR-023 | Permissioned institutional evidence | Provide scoped evidence packs and workspaces for sponsors, buyers, suppliers, financiers and lenders. | Enterprise / institutions | High | Each disclosure is authorised, logged and purpose-limited. |
| BR-024 | Evidence provenance and history | Maintain source, status, version, corrections, disputes, supersession and audit trail. | All records | Critical | Original evidence is retained and corrections are attributable. |
| BR-025 | Offline field operations | Support field capture and reliable synchronisation, including conflict handling and visible sync status. | Field users | Critical | Offline-created records sync without silent loss or duplicate financial events. |
| BR-026 | Data export and continuity | Enable enterprise data export, backup, restore and operational continuity. | Enterprise / operator | High | Export and restore can be demonstrated and audited. |
| BR-027 | Multi-stakeholder operating model | Coordinate providers and institutions without taking over their independent decision rights. | Symphony / partners | High | Partner actions and decisions remain attributable to partner actors. |
| BR-028 | Commercial sustainability | Support anchor institutional licences, provider workspaces, buyer licences, implementation/onboarding and later enterprise subscriptions. | Symphony operator | Medium | Revenue units and sponsored seats are not double-counted. |
| BR-029 | Pilot measurement | Measure evidence quality, capability development, operational discipline, commercial performance, institutional use and adoption. | Pilot operator | High | Outputs, outcomes and impacts are reported separately. |
| BR-030 | Enterprise affiliation and guarantee workflows | Support independent enterprise affiliation and separately authorised guarantee workflows with explicit parties, purpose, agreement, authority and obligations. | Cooperative / affiliate / financier | Medium | Affiliation never implies guarantee; guarantee legal/policy requirements are resolved before live guarantee transactions; these journeys are outside pilot KPIs. |




# 13. Business rules and controls



| Rule ID | Rule |
| --- | --- |
| RULE-001 | A person, enterprise, cooperative membership and enterprise affiliation are separate records/relationships. |
| RULE-002 | Every operational activity must be associated with exactly one project context. |
| RULE-003 | Every project is associated with one owning enterprise and one production location anchor (site or plot). |
| RULE-004 | A site may host multiple projects; shared site does not imply shared ownership, access or assets. |
| RULE-005 | Cooperative member enrolment creates or links person identity, membership and the provisional/default member-linked sole-proprietor profile, but creates no project, site, activity area or project assignment. |
| RULE-006 | A farmer-created independent project is owned and controlled by the farmer enterprise; cooperative membership does not grant project access or control. |
| RULE-007 | An independent-project observational projection is a read-only derived view in the recipient cooperative workspace, limited to expressly permitted fields, purpose, authority and agreement; it does not expose source records or confer enforcement/control powers. |
| RULE-008 | Assets, inputs, stock, costs, outputs and liabilities must be attributed to a project or supported shared allocation. |
| RULE-009 | Informal farmer onboarding must not be blocked by documents that apply only to registered entities. |
| RULE-010 | Provisional compliance values must be labelled and must never be represented as verified. |
| RULE-011 | Owner is the default authority for individual farmer/sole-proprietor profiles; extra roles are optional. |
| RULE-012 | Company governance must retain company-specific terminology and rules even if implementation reuses cooperative workflow mechanics. |
| RULE-013 | No affiliation automatically creates a guarantee, authority or data access. |
| RULE-014 | No buyer discussion, indicative price or unsigned template is represented as a binding contract. |
| RULE-015 | No purchase record is treated as proof of input application; no dispatch is treated as buyer acceptance; no invoice is treated as payment. |
| RULE-016 | No platform validation is represented as independent verification. |
| RULE-017 | No lender-readiness indicator is a credit score, creditworthiness assessment or lending decision. |
| RULE-018 | Machine-extracted governance decisions are candidates until reviewed and approved by an authorised human. |
| RULE-019 | Every business projection identifies its assumptions, date, source records and limitations. |
| RULE-020 | Symphony does not hold or move customer funds and does not make lending or equipment-finance approval decisions. |




# 14. Blockers, policy/documentation decisions and configurable inputs

The user has asked that unresolved issues be explicitly graded. This BRD uses two blocker classes. A third category captures inputs that can be simulated or configured and therefore need not prevent initial runtime development.



| Class | Definition | Treatment |
| --- | --- | --- |
| Implementation blocker (IB) | An unresolved architectural or runtime-logic decision that prevents safe implementation of core functionality or would force a material redesign if guessed. | Resolve before the affected runtime capability is implemented. Record an architecture decision and acceptance tests. |
| Policy/documentation blocker (PB) | An unresolved business, legal, commercial, operational or partner policy that can be represented as configurable data, a workflow status or simulated input without blocking the core runtime architecture. | Document, configure or simulate for development. Resolve before the affected live pilot/partner transaction or enforcement. |
| Configurable/simulated input (CSI) | A value or external fact that can be represented in test fixtures or configuration while the underlying capability is developed. | Use clearly labelled synthetic data; never present it as a verified partner commitment or production fact. |




## 14.1 Implementation blockers



| ID | Issue requiring decision/design | Why it blocks implementation | Minimum resolution |
| --- | --- | --- | --- |
| IB-03 | Multiple projects on one site and shared asset/cost allocation. | Without explicit ownership and allocation semantics, stock, assets, costs and outputs may be attributed incorrectly. | Define exclusive/shared asset ownership, custodian, usage agreement, allocation and reconciliation rules. |
| IB-05 | Governance audio/transcription/translation/extraction pipeline. | Media capture, language processing, provenance, human review, policy versioning and application affect governance authority and audit history. | Approve source media lifecycle, Nyanja/Chewa transcription, English translation, confidence/uncertainty, reviewer authority, policy schema and effective-date semantics. |
| IB-06 | Offline capture and synchronisation semantics for project-linked records. | Field users may create related records offline; conflict handling can affect inventory and financial integrity. | Define identity generation, ordering, idempotency, conflict resolution, attachment sync and user-visible reconciliation. |
| IB-07 | Tenant, project and data-class authorisation boundaries. | Cooperative, farmer, provider and institution access differ materially and privacy errors cannot be repaired by documentation alone. | Approve resource/action/purpose scopes, policy evaluation points, delegation, expiry, revocation and audit requirements. |
| IB-08 | Evidence provenance, correction and immutable history rules. | The platform must preserve original assertions and distinguish correction, dispute, verification and supersession. | Approve evidence state transitions, append/correct semantics and audit event requirements. |




## 14.2 Policy/documentation blockers



| ID | Issue | Can runtime proceed using simulation/configuration? | Must be resolved before |
| --- | --- | --- | --- |
| PB-01 | Final Hub plot layout, land-use agreement, post-pilot asset rights and grant conditions. | Yes — use synthetic site/plot and asset records. | Grant-funded works, physical installation and live pilot. |
| PB-02 | Final crop, planting calendar, water availability, agronomy and production assumptions. | Yes — configurable crop cycles and synthetic field data. | Committing real inputs, production budgets and field operations. |
| PB-03 | Mucha signed contract, effective date, volume, exclusivity, 20MT/term and crop-failure relief. | Yes — model contract status and unresolved clauses. | Selecting Mucha as binding buyer and delivering under contract. |
| PB-04 | Mucha numerical quality schedule, sampling, test and dispute/retest procedure. | Yes — versioned buyer-specification schema with no invented limits. | Production acceptance and quality-based delivery. |
| PB-05 | Chance for Change written specifications, volume, exclusivity, delivery and payment terms. | Yes — buyer profile and indicative offer can be simulated. | Selecting buyer route or allocating crop volumes. |
| PB-06 | Kawaida financier identity, financing product, eligibility, rates, deposit, fees, tenor, grace, security and repayment. | Yes — supplier/financier offer fields can be configured and left pending. | Equipment financing commitment or applicant representation. |
| PB-07 | Kawaida equipment catalogue, quotation, borehole/site assessment, design, installation, warranty and maintenance. | Yes — generic asset lifecycle and test fixtures. | Equipment procurement and commissioning. |
| PB-08 | Legal validation of document checklists, TPIN applicability, FIC/KYB/AML obligations, beneficial ownership and local permits. | Yes — configurable requirement catalogue and pending-validation status. | Enforcing compliance rules or representing a document as universally mandatory. |
| PB-09 | Exact lender-specific statement periods, credit-bureau consent wording and account verification requirements. | Yes — lender-specific configurable checklist. | Sharing applicant data or initiating lender assessment. |
| PB-10 | Member guarantee legal instrument, cooperative authority, liability and default treatment. | Yes — develop the guarantee workflow and test using clearly labelled simulated instruments, authority and policy inputs. | Any live guarantee, member borrowing or lender representation. |
| PB-11 | Data protection roles, lawful basis, consent wording, retention, audio recording notices and data-sharing agreements. | Core permission architecture can proceed, but live capture/sharing cannot. | Live personal-data, audio or institutional data processing. |
| PB-12 | Pilot targets and measurable thresholds for evidence quality, performance, security, offline, backup and recovery. | Yes — develop against provisional engineering baselines and test fixtures. | Pilot go-live / production acceptance and final NFR sign-off. |
| PB-13 | Anchor payer contracts, licence pricing, buyer/provider commercial terms and enterprise fee policy. | Yes — revenue model and billing configuration can be simulated. | Commercial launch and financial forecasts presented as commitments. |
| PB-14 | Independent enterprise affiliation and guarantee activation policy. | Yes — implement and test the complete workflow with clearly labelled simulated/pending policy inputs. | Any live transaction requiring validated legal authority, agreement, guarantee instrument or commercial approval. |



Agreement with the user's classification: most buyer, supplier, crop, pricing, legal-document and financing unknowns are not blockers to writing the core runtime. They can be represented by configurable records and synthetic test data. The exception is where the uncertainty changes an architectural invariant, authorisation boundary, legal-purpose constraint or state-transition model.


## 14.3 Measurable thresholds and NFR gate

Exact numerical thresholds for performance, security assurance, offline duration, synchronisation latency, backup frequency, recovery point objective (RPO), recovery time objective (RTO), availability and load must be set before pilot/production acceptance. They do not necessarily prevent implementing the initial domain model or workflows. However, the NFR categories, measurement instrumentation, testability and security architecture must be designed into the product from the start; threshold approval is a release gate.


## 14.4 Resolved product-owner decisions

The decisions below close the former design blockers IB-01 (project/site cardinality), IB-02 (project ownership and observation), and IB-04 (enterprise legal-form branching). They are no longer unresolved blockers; their implementation and acceptance tests remain required.


| Decision ID | Decision | Consequence for product and implementation |
| --- | --- | --- |
| DEC-PRJ-01 | Cooperative member enrolment creates or links person identity, cooperative membership and the member-linked provisional/default sole-proprietor profile, but creates no project, site, activity area or assignment. | Cooperative projects are created separately from the cooperative workspace; participant assignments are explicit. |
| DEC-PRJ-02 | A cooperative-created project belongs to the cooperative. An independent farmer project belongs to the farmer's enterprise. | Ownership is derived from trusted workspace context; project ownership is not selected through an ordinary client-supplied owner field. |
| DEC-PRJ-04 | Every project has exactly one site-or-plot anchor; a site may host multiple projects and each project may reference multiple explicitly demarcated activity areas consistent with its anchor. | Enforce project/site/plot consistency and separately attribute project activities, assets, inventory and costs. |
| DEC-PRJ-03 | A cooperative has no enforcement, administration, intervention or control capability over a private independent enterprise project. | Where valid purpose, authority, agreement and permission exist, the cooperative sees only a read-only observational projection in its own workspace. |
| DEC-ENT-01 | Enterprise onboarding branches by applicant category, legal form and registration status; common operating workflows are reused where materially equivalent while governance and compliance remain legal-form-specific. | Implement the approved branch model; do not collapse person, actor category, legal form, registration status and cooperative relationship into one field. |
| DEC-SCOPE-01 | P2 identifies capabilities outside pilot journeys, KPIs and target measurables; it does not mean those capabilities are unimplemented or universally unavailable. | Build the V5 capability; apply its complete normal permission and authority workflow when invoked; exclude its use/outcomes from pilot measurement. |
| DEC-GUAR-01 | Guarantee legal instruments, cooperative authority, liability and default treatment are policy/documentation matters for live transactions, not blockers to the wider enterprise/affiliation architecture. | Develop and test with simulated/pending inputs; do not represent a live guarantee as authorised until the required instrument and authority are validated. |

# 15. Assumptions and source confidence



| Statement | Status / treatment |
| --- | --- |
| Four-cooperative Rufunsa pilot; six-hectare founder-owned Hub; borehole exists; irrigation not yet developed. | Founder-provided operating context; verify land, water, site and asset evidence before implementation commitments. |
| Mucha USD 2.80/kg and Chance for Change USD 3.00/kg for ABE chilli. | User-provided prices; not proof of binding purchase contracts. |
| Mucha supplied contract template contains exclusivity, conditional 1,000kg/month, 3-year term and 20MT cumulative supply condition. | Source-document statements; execution, date and commercial enforceability unresolved. |
| Kawaida supplies irrigation/solar equipment and has an equipment-financing facility. | User-provided partner role; detailed terms unavailable and must not be invented. |
| ZRA TPIN is required for bank account/loan disbursement. | User-provided legal/business assertion; exact legal scope, exemptions and lender-specific rules require validation before hard enforcement. |
| Shared operational and financial workflows can be reused across enterprise types. | Product-owner design direction; domain model should be common where materially equivalent, with legal-form-specific rules. |
| Use Case 2 independent enterprise and affiliation journeys are product capabilities outside pilot journeys, KPIs and target measurables; normal permission and authority workflows apply when invoked. | Explicit Product-owner scope decision recorded in this BRD. |
| Nyanja and Chewa transcription with English translation and decision extraction are required. | Product-owner requirement; exact language models/providers, operating mode and accuracy thresholds remain to be designed. |




# 16. Dependencies and external interfaces

Identity and access foundation: persons, organisations, roles, delegation, consent and tenant isolation.

Evidence and document handling: source file, metadata, status, provenance, retention, export and audit.

Project and site model: organisation ownership, site/plot references, activities and resource attribution.

Operational workflows: production, procurement, inventory, assets, financial records, sales and business planning.

Governance pipeline: by-laws, meeting records, audio, transcription, translation, extraction, human approval and policy registry.

External stakeholder interfaces: buyer specifications/orders, supplier quotations/assets, lender evidence packs, sponsor monitoring and TA interventions.

Legal and policy catalogue: configurable statutory, lender-specific, buyer-specific and programme-specific requirements.

Offline and infrastructure capabilities: local persistence, sync, conflict resolution, observability, backup and restore.


# 17. Business acceptance criteria



| Gate | Acceptance outcome |
| --- | --- |
| BA-01 — Enterprise identity | Create a cooperative, enrol a member and create the linked default sole-proprietor enterprise without conflating the person, membership and enterprise. |
| BA-02 — Project creation and assignment | Member enrolment creates no project. An authorised cooperative officer later creates a project from the cooperative workspace, with owner derived from that context, exactly one authorised site-or-plot anchor and explicit participant assignments. |
| BA-03 — Private project (product acceptance; outside pilot KPIs) | Farmer creates an independent project on the same site; the farmer enterprise retains ownership/control and the cooperative receives no direct access or control. |
| BA-04 — Observational view (product acceptance; outside pilot KPIs) | Where a valid purpose, authority, agreement and permission exist, the cooperative sees only an allow-listed read-only projection in its own workspace; it cannot browse/edit source records or enforce/control the private project. |
| BA-05 — Site separation | Two projects share a physical site but maintain distinct assets, stock, costs, activities and ownership evidence. |
| BA-06 — Shared workflow | Cooperative and farmer project can use common procurement, inventory, production and financial recording capabilities with correct attribution. |
| BA-07 — Conditional onboarding | Informal farmer can onboard without PACRA/cooperative registration documents; company/cooperative paths request their applicable multi-person records. |
| BA-08 — Governance policy | Meeting audio in Nyanja or Chewa can be retained, transcribed, translated into English, reviewed, and approved decisions become versioned policy only after authorised confirmation. |
| BA-09 — Operational pilot | A real crop cycle can be traced from seed procurement/nursery through field activities, harvest, drying, quality, storage, delivery, invoice and payment. |
| BA-10 — Institutional evidence | An authorised partner receives a purpose-limited evidence pack; access is logged and source records remain attributable. |
| BA-11 — Financial discipline | Cashbook and statement references can be reconciled; no Symphony custody or payment movement occurs. |
| BA-12 — Field resilience | Offline records synchronise without silent loss or duplicate material transactions; export, backup and restore are demonstrated. |




# 18. Questions and decisions for owner confirmation

All Q-01 through Q-12 product-owner questions are now dispositioned in this revision. The table is retained as a decision record; any residual implementation, legal, provider or release gates are stated explicitly rather than leaving the original questions open.



| ID | Question | Why it matters | Provisional interpretation used in this BRD |
| --- | --- | --- | --- |
| Q-01 | RESOLVED — What is the project location anchor and how may projects share physical land? | Establishes location cardinality and activity-level plot semantics. | Exactly one site-or-plot anchor per project. A site is a contiguous area of land used for the project's activity. Site-anchored projects may reference activity plots only where explicitly modelled. Distinct projects may use the same physical location where their logical purposes differ. |
| Q-02 | RESOLVED — What is the ownership/control model for cooperative-created and farmer-owned projects? | Establishes project ownership and access boundaries. | A cooperative-created project belongs to the cooperative; an independent farmer project belongs to the farmer enterprise. The cooperative has no enforcement/control authority over the independent project and may receive only a separately authorised read-only projection in its own workspace. |
| Q-03 | RESOLVED — What is the treatment of observation fields and evidence aggregation? | Supports privacy-safe reporting and retrieval. | The permitted projection is configurable by project type, purpose and agreement. Evidence/production data must remain structured, aggregatable and retrievable by approved scripts to generate allow-listed projections. The grant remains read-only and purpose/authority/agreement/lawful-basis/permission scoped; no raw source-record access. |
| Q-04 | RESOLVED — Can one farmer participate in multiple cooperative projects? | Determines project-assignment multiplicity. | Yes. A member may be assigned to zero, one or multiple projects. Member enrolment creates no project; assignments are explicit. |
| Q-05 | RESOLVED — How should a registered sole-proprietor business owned by a member be represented? | Separates person identity from a separately accountable legal/business entity and platform relationship. | Where a member has a registered sole-proprietor business, represent that registered business as a separate enterprise with its own account/workspace and separate platform agreement and applicable fees. Link the person and enterprise through an explicit verified relationship; do not silently collapse the business into the member's personal profile. |
| Q-06 | RESOLVED — What governance mechanics apply initially to limited companies? | Enables reuse without imposing cooperative legal terminology. | Limited companies initially reuse the meeting/resolution mechanics, role structure and approval matrix. Role names may use company-specific aliases. The workflow remains subject to company-specific authority and legal requirements; refine after feedback. |
| Q-07 | Should audio transcription/translation be performed on-device, by a hosted service, or allow both? Is internet connectivity assumed for processing? | Affects media architecture, data protection, cost, offline operation and vendor selection. | Capture may occur offline; processing mode remains a design decision. Human review is mandatory. |
| Q-08 | RESOLVED — What is the release posture for code-switching? | Avoids claiming language capability that is not yet reliable. | Code-switching remains in discovery/trial mode only until a sufficiently reliable mitigation is identified and evaluated. Do not make robust code-switching a production acceptance claim at this stage. |
| Q-09 | RESOLVED — What is the status of English translation in meeting workflows? | Establishes the platform's working language for decisions and policy extraction. | English is the platform's official working translation for meeting decisions. Meeting decisions captured in other languages must be translated into English for platform use. Preserve the original audio and original-language record as source evidence; the English version is the official working translation recorded for the platform. |
| Q-10 | RESOLVED — What does cooperative membership expose from a member's independent enterprise? | Separates membership administration from independent project access. | Membership provides no access to independent project records. A separately authorised read-only observational projection may be shown in the cooperative workspace under its defined purpose and scope. |
| Q-11 | RESOLVED — How should TPIN be handled when it is required but unavailable at onboarding? | Preserves the requirement without blocking legitimate onboarding or operations. | TPIN is a required/expected identifier and must be prominently flagged as missing where unavailable. Registration and ordinary platform operations continue; the record remains flagged and any transaction-specific statutory/institutional gate is applied when relevant. |
| Q-12 | RESOLVED — How should independent enterprise self-registration be treated relative to the pilot? | Separates product implementation from pilot scope and measurement. | It is a V5 product capability to be fully developed, but it is outside pilot journeys, KPIs and target measurables. Any invocation remains subject to the complete onboarding, authority, agreement, consent and permission workflow. |




# 19. Traceability and document authority

This BRD is the business authority for the next deliverables, subject to owner approval. The next PRS must decompose each BRD requirement into functional and non-functional requirements, workflows, business rules, data requirements, roles, states, exceptions and acceptance scenarios. The SDD must translate those into implementable domain boundaries, contracts and architecture decisions. The V5 implementation plan must map every requirement to work packages, tests and phase gates.



| Source | How used in this BRD |
| --- | --- |
| Business-Model-Creation.md | Primary strategic and business-model source; includes proposed BRD requirements, pilot outcomes, phase reconciliation and document sequence. |
| Symphony_Business_Model_Revised_Dec2026.md | Product layers, stakeholder value, payer model, operating independence, pilot scope, risks and source limitations. |
| Symphony_Phase7_Pilot_Evidence_and_Partner_Requirements_Dec2026.md | Operational evidence model, minimum workspaces, field records, Mucha requirements, Kawaida requirements, partner boundaries and pilot acceptance. |
| Product-owner requirements and clarifications | Enterprise forms, person/enterprise/membership separation, Use Case 1 pilot and independent enterprise/affiliation capabilities outside pilot measurement scope. |
| Phase2_by_Slices.md | Vertical-slice delivery discipline, enrolment workflow invariants, edge cases and acceptance approach. |
| Product-owner clarification dated 10 December 2026 | Project model, farmer project ownership and observation rules and privacy rules, member default sole-proprietor profile, governance defaults, lender-document branching and Nyanja/Chewa governance extraction requirement. |




# 20. Approval

Approval of this BRD confirms the business intent and scope baseline. It does not approve unverified legal checklists, partner contract terms, financing offers, crop assumptions or production NFR thresholds.



| Role | Name | Decision | Date |
| --- | --- | --- | --- |
| Product owner |  | Approve / Approve with comments / Reject |  |
| Business lead |  | Approve / Approve with comments / Reject |  |
| Solution architect |  | Reviewed for architectural implications |  |
| Pilot operations lead |  | Reviewed for operational feasibility |  |


## 21. v1.3 controlled revision note

This v1.3 revision incorporates the owner clarifications A–D supplied on 11 December 2026. It supersedes v1.1 when approved. The consolidated decision register and traceability/NFR schedules are controlled companion artefacts in the same pack. No legal validation, provider procurement, numerical NFR approval, code change or implementation certification is implied by this document.


## 22. v1.3 reconciliation note

This v1.3 draft retains the complete v1.2 business baseline and its owner-confirmed product decisions. It is reconciled with the restored complete PRS and SDD. No supporting register independently creates business requirements. See `00_RECONCILIATION_AND_CHANGE_LOG_v1.3_DRAFT.md` for the section-by-section disposition and residual approval items.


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
