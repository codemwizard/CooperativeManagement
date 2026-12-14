# SYMPHONY — Business Requirements Document (BRD)

**Document ID:** SYMPHONY-BRD-001  
**Version:** 2.0 DRAFT — reconciled owner-directed revision  
**Date:** 14 December 2026  
**Status:** Controlled draft for owner review; not yet approved as a complete document  
**Lineage:** Reconciles BRD v1.6 against the 13 December 2026 audit report and the subsequent product-owner clarification of the 5 ha project-initiation eligibility rule. v1.4 and v1.5 remain historical source inputs; v1.7 downstream working drafts are superseded and are not normative.  
**Parent / authority:** Business-owner requirements and clarifications; this is the highest-level product business authority.  
**Purpose:** Business outcomes, scope, parties, legal-form model, operating model, business requirements, rules, decisions and business acceptance.  
**Audience:** Product owner, business stakeholders, solution architect, engineering, QA, pilot operations, institutional partners and assurance reviewers.

| Document control | Value |
|---|---|
| Document ID | SYMPHONY-BRD-001 |
| Version | 2.0 DRAFT |
| Baseline date | 13 December 2026 |
| Status | Owner-directed consolidated draft; review and approval outstanding |
| Supersedes | BRD v1.9 DRAFT upon approval; preserves v1.6/v1.8 lineage in the change history |
| Source baseline | `SYMPHONY_V5_Specification_Pack_v1.4_REVISION` and `Symphony-V5-Documentation_V1.5` supplied archives, plus the supplied `Prototype.zip` for repository facts where relevant |
| Precedence | BRD governs business outcomes; PRS governs product behaviour; SDD governs technical design. No downstream artefact may silently override these documents. |

**Status and evidence rule:** A requirement being specified does not mean it is implemented. Repository presence does not prove runtime behaviour. A design decision does not establish legal validation, partner commitment, conformity assessment or certification. Repository claims are limited to the exact supplied Prototype.zip snapshot and the static inspections expressly recorded in the SDD.

**v2.0 reconciliation summary:** This revision closes the owner decision on the 5 ha project-initiation eligibility unit and calculation basis. It also corrects the BRD-to-PRS traceability authority, preserving BR-028 as a business-model workstream rather than inventing software functionality.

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

Multi-enterprise onboarding and operating profiles for cooperatives, natural persons, individual farmer/member profiles, PACRA-registered business names/sole-proprietor businesses, limited companies and other properly constituted or registered organisations. Person identity, enterprise/business profile, legal form, registration status, account and Symphony tenant are distinct concepts.

Project-centred operations in which projects are explicitly created and every operational activity is attributable to a project or a documented shared-allocation structure. Project geography is many-to-many: one project may operate across multiple non-contiguous sites; one site may support multiple projects. Project participation is many-to-many through explicit assignments. Activities may be associated with multiple locations and multiple participating members.

Cooperative member enrolment and member-profile capture, including a tenant-local member operating profile that supports sole-proprietor-style workflows without representing an incorporated or PACRA-registered legal enterprise and without creating an expectation that the member must formalise.

Cooperative-funded projects carried in the cooperative tenant and implemented across participating members' farms, with land-use authority recorded for each relevant site/area. Separate projects may use the same site, including distinct projects funded by different facilities or programmes.

Shared operational, production, inventory, asset, financial-recording and business-planning workflows across legal forms, with legal-form-specific authority and access rules.

Evidence acquisition, source attribution, provenance, custody, integrity, assurance, correction, dispute, retention, disclosure and export; governance and policy workflows; audio capture and server-side processing; controlled institutional and provider information exchange; and offline field operations.

## 3.2 In scope for the initial pilot

Four pilot cooperatives, with expansion beyond four requiring separate approval.

Cooperative onboarding, identity, governance, membership and farmer roster. Member enrolment does not create a project, site, plot, activity area or project assignment.

At least one real crop/value-chain operating cycle, subject to feasibility and written buyer terms; African Bird's Eye chilli remains a proposed crop/value chain, not a guaranteed final selection.

The pilot uses the same many-to-many project/site/member/activity model as the V5 product. A cooperative project may span multiple geographically non-contiguous member farms. The project is created in the cooperative’s tenant where the cooperative is the project-owning enterprise/funding recipient; the member farms are separately recorded sites linked to that project through explicit project-site associations and land-use authority. No one-site-per-project pilot restriction applies.

Members are explicitly assigned to each cooperative project. Activities are recorded at the relevant member farms/plots, with member participation, activity location, quantities, inputs, outputs and evidence attributed separately.

Actual source records from project setup through inputs, field activities, irrigation, harvest, drying, quality, storage, delivery, invoice and payment, subject to the actual pilot value chain and available source evidence.

Buyer, supplier, equipment and programme evidence workflows using controlled projections, provider submissions and recipient-owned packages where appropriate. External actors do not receive direct access to the cooperative’s tenant or source records.

Independent company onboarding, independent registered-enterprise tenancy, enterprise affiliation and live guarantee transactions remain outside pilot journeys/KPIs unless separately approved. They remain V5 product capabilities and must be designed, not omitted from the product baseline.

## 3.3 Explicitly outside the pilot

Independent enterprise self-registration, company onboarding, independent enterprise affiliation and live guarantee transactions as pilot journeys, KPIs or target measurables. Their product capabilities remain in V5 scope unless separately deferred by an approved decision.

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
| Cooperative member / farmer household | Natural person with a tenant-local member operating profile (sole-proprietor-style but not a registered legal enterprise); may participate in cooperative projects or create a permitted member-owned project inside the cooperative tenant. | Membership does not create a separate registered enterprise, transfer project ownership or grant access to an independently registered enterprise tenant. |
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




# 5. Person, enterprise, legal form and tenant model

## 5.1 Supported applicant and enterprise profiles

Symphony must distinguish at least the following concepts:

- **Person:** a natural person identified using an appropriate identity credential, ordinarily an NRC or passport. The identity document is evidence for the person record; it is not the database primary key and must not be exposed in ordinary logs, events or reports.
- **Enterprise/business profile:** the operating/business record through which projects, activities, assets, finances, contracts and institutional relationships are organised. An enterprise profile is not automatically a separate legal person.
- **Legal entity / legal form:** the legal constitution of the applicant or enterprise, established by the applicable statute and competent registration/constituting authority.
- **Tenant:** Symphony's data-isolation and administration boundary. Tenant status is a platform architecture decision and must not be represented as proof that the tenant is a separate legal person.
- **Actor category:** the operational role of a party (cooperative, enterprise, buyer, service provider, sponsor, financial institution, verifier, etc.). It is separate from legal form.

The product supports: (a) a natural person operating as a PACRA-registered sole proprietor/business-name registrant; (b) a limited company registered under the Companies Act and identified by its PACRA company registration number; and (c) other organisations, including NGOs, non-profits, associations, trusts, partnerships and special-purpose vehicles, where the applicant supplies the registration or constituting evidence required by its actual legal form and competent registrar.

**Legal accuracy rule:** a company incorporated under the Companies Act has separate legal status. Registration of a business name for a sole proprietor does not, by itself, incorporate a separate body corporate. Symphony must nevertheless maintain a distinct registered-business profile, registration record, workspace and tenant boundary where the product model requires it, while preserving the fact that the natural person remains the legal proprietor. Do not infer that every NGO, association or non-profit is a PACRA-incorporated company or that every such organisation has a PACRA number; record the competent registrar, registration identifier and constituting instrument applicable to that form. Legal-form rules must be validated against current authoritative law before being used as legal advice or universal enforcement rules. Relevant starting references include the Companies Act No. 10 of 2017, section 16 (separate legal status of a registered company), the Registration of Business Names Act, 2011 (Act No. 16 of 2011), as amended by the Registration of Business Names (Amendment) Act, 2025 (Act No. 24 of 2025; effective 1 January 2026), and the NGO Act No. 16 of 2009 / other applicable registration statutes. The competent registrar and legal-person status must be recorded by form; these references are not an exhaustive legal opinion.

## 5.2 Cooperative member enrolment and member profile

A person joins a cooperative in their own natural-person capacity. The cooperative membership record is a relationship between the person and the cooperative; it is not an enterprise registration and does not make the person legally identical to the cooperative.

Cooperative member enrolment creates or links the person's tenant-local identity and cooperative membership. It may create a member operating profile structured to support sole-proprietor-style activities, but that default profile is **not a registered sole-proprietor enterprise or separate legal entity**, has no automatic PACRA registration path and creates no expectation that the member will adopt a formal legal form. It remains within the cooperative tenant. Enrolment creates no project, site, plot, activity area or project assignment.

The member may submit household, livestock, assets, farm location/GPS, landholding and other configured profile details. A member's own submission is a **self-attestation**, not verification. It must retain submitter, submission time, capture channel, source and evidence references and remain labelled self-attested until a separate verification action occurs.

When an authorised cooperative field office/field verifier enters or checks the information under cooperative authority, the result is **cooperative-level internal verification**. It is not independent verification. When an external entity verifies information under an independent mandate, scope and method, the result may be recorded as **independently verified**. These assurance levels must never be collapsed into a generic `verified` status. Each verification records who, why, under what authority, when, using which method, against which evidence and scope, the result, limitations and any conflict declaration.

A member may, in a permitted programme or financing arrangement, create a member-owned project within the cooperative tenant using the member operating profile. Such a project is distinct from a cooperative-owned project. It is by default affiliated to and observable within the cooperative tenant because it is held within that tenant; this default observability does not itself make the cooperative the project owner or grant blanket project administration, enforcement or guarantee authority. Access remains subject to the configured role, purpose and project permissions.

## 5.3 Legal-form and actor separation

Actor category, legal form, registration status, sector, enterprise size, ownership, tenant, user/person identity, cooperative membership and programme affiliation are separate dimensions. No overloaded `entity_type` field may collapse them.

A natural person is identified by person-level identity evidence (NRC/passport). A registered business name/sole-proprietor profile has its own PACRA registration evidence but remains legally attributable to the proprietor. A limited company is a distinct legal person and is identified by its PACRA company registration number. Other legal organisations are identified by the registration or constituting evidence required by the applicable law and competent authority.

A person may be a cooperative member and separately own, direct, control or represent an enterprise. Those relationships must be explicit and evidence-backed. A company director, shareholder, beneficial owner, secretary or authorised signatory is not the company itself; company authority must be established from the appropriate corporate records and instruments.

## 5.4 Independent person and enterprise enrolment

A registered sole-proprietor/business-name profile may be enrolled separately from the person's cooperative member profile, with its own business workspace/tenant and platform agreement. The person and business profile remain distinct records linked through a verified and appropriately authorised relationship. The tenant boundary is a Symphony security boundary; it does not turn a registered business name into a body corporate.

A limited company is enrolled as its own legal person/tenant, with PACRA company registration evidence and company-specific governance/authority. An NGO, non-profit, SPV or other organisation is enrolled under the legal form and registrar appropriate to its actual constitution; its registration and authority evidence must be captured before the platform treats it as a separate legal organisation.

If a member's registered enterprise operates on land also used by a cooperative project, each tenant maintains its own site/land-use representation and project records. The cooperative may receive only an authorised source-generated projection or an issued information package; it does not receive direct access to the enterprise tenant.

An independent person/member profile without a separately registered enterprise remains distinguishable from a registered enterprise profile. If a member creates a project inside the cooperative tenant under the default member operating profile, that project is automatically affiliated/observable within the cooperative tenant as described in §5.2. This is not the same model as a registered enterprise tenant exchanging information with the cooperative.

# 6. Project, geography, activity and attribution model

A project is the primary operational container for a funded or otherwise bounded undertaking. Project ownership, project funding, project geography, site identity, land-use authority, member participation and activity attribution are separate dimensions.

A cooperative may create a project in its own tenant because it secured a loan, grant or programme funding. The project may be implemented on several non-contiguous farms belonging to participating members. Those farms are represented as separate sites within the cooperative tenant and linked to the project. Members participate through explicit project assignments and activity-level participation records. A separately funded dairy project may use the same member farms while remaining a distinct project with its own purpose, budget, assets, stock, outputs and funding/obligation records.

## 6.1 Cardinality and land-use rules

| Relationship | Required cardinality | Business meaning |
|---|---|---|
| Enterprise → Project | One-to-many | One enterprise may own many projects; each project has one owning enterprise/profile context. Funding source does not change ownership. |
| Project ↔ Site | Many-to-many | A project may use multiple non-contiguous sites; a site may be used by multiple projects. The relationship is explicit, effective-dated and authority-backed. |
| Site → Plot/activity area | One-to-many | A site may contain multiple demarcated plots/activity areas. |
| Project ↔ Plot/activity area | Many-to-many | A project may use multiple areas across multiple sites; an area may be used by multiple projects where distinct authority and allocation are recorded. |
| Project ↔ Member/participant | Many-to-many | A member may participate in multiple projects; a project may include multiple members. Participation is through explicit assignment and scope. |
| Project → Activity | One-to-many | Every ordinary activity has one project context. A shared activity/cost/resource supporting several projects is represented through an explicit shared-allocation record with project allocation lines. |
| Activity ↔ Location | Many-to-many | One activity may occur across multiple sites/areas; one location may host multiple activities. |
| Activity ↔ Member | Many-to-many | One activity may involve several members; one member may participate in many activities. Contribution attribution is recorded separately from mere assignment. |
| Activity/Shared allocation ↔ Project | One-to-many through allocation | Where one physical or financial activity supports multiple projects, record the common source event once and allocate measurable shares to each affected project. |

A project may be in draft without a complete geography. Before it becomes active, it must have one or more valid site/area associations and recorded land-use authority for every location/area where the project operates. No project is limited to one site or one plot. The same many-to-many model applies in the pilot.

Land-use authority is separate from site identity, project ownership and legal title. It records the authority holder, grantor/lessor where applicable, right or agreement type, covered geography, permitted use, effective dates, evidence, conditions and status. A site may be owned by one person and leased/licensed to another enterprise; this does not by itself prohibit separate projects. Spatial overlap is a review signal, not an automatic rejection. Missing or expired authority for a required operating area blocks activation or the affected activity under the applicable policy.

A default minimum qualifying site size of **5 hectares** applies when an entity initiates one or more projects. Eligibility is measured against the entity/profile that creates the particular project, and against a single contiguous core site or contiguous landholding that the creating entity owns or legally controls. Non-contiguous parcels/sites must not be aggregated to reach the threshold. Overlapping geometry is counted as a union (the same ground area is counted once), and leased land may contribute only where the creating entity has documented legal control and the leased parcel forms part of the same contiguous qualifying land unit.

The threshold applies to the creator’s qualifying core site, not to the sum of all locations where project activity occurs. Additional non-contiguous sites used as farmer/member hubs for activities directly connected to the project may be linked as operational sites; they do not count toward the 5 ha eligibility calculation. The eligible area is not necessarily the project’s production area, cultivated area or activity area. The same qualifying land may support more than one project, provided the creating entity has the required land-use authority for each project and each project’s use is separately recorded.

Land-use authority is captured when the entity/site is enrolled and the relevant site is recorded. Evidence types may include title deeds, a letter from a Chief/Headman, lease, licence, consent or other recognised right. The system records the evidence, holder, grantor, covered land, permitted use, period and validation status; the sufficiency of each evidence type remains subject to applicable legal/policy validation. The 5 ha threshold remains configurable by authorised policy, but its subject and calculation basis are no longer open owner decisions. It is a project-initiation eligibility rule, not a legal-person registration requirement.

## 6.2 Cooperative project creation and member assignment

Member enrolment creates no project. An authorised cooperative actor creates a cooperative-owned project from the cooperative workspace. The project owner is derived from trusted tenant/workspace context, not a client-supplied owner field. The authorised actor links one or more sites and, where relevant, plots/activity areas. Each project-site association is classified as `ELIGIBILITY_CORE`, `ACTIVITY_HUB` or `BOTH`; only the qualifying contiguous core-site components are included in the 5 ha assessment. The cooperative, as project-owning/creating profile, must pass the eligibility assessment before the project is initiated. Each association records the applicable land-use authority and effective period.

The cooperative explicitly selects members/participants for each project. A member may be assigned to multiple projects; a project may include many members. Each assignment records participant, role, effective dates, status, authority source and a versioned contribution scope. Membership alone does not grant project participation or access.

Activities are captured at the actual location(s) where work occurs. Each activity records one project context or an approved shared-allocation structure, and links the relevant locations and participating members. Member contribution, output, labour, input receipt, cost and evidence are attributed at the appropriate activity/location/member level. Project-level totals are derived from those source records and allocation rules.

## 6.3 Member-owned projects and independent enterprise projects

A member without a separate registered enterprise may, where the applicable programme or financing policy permits, create a member-owned project within the cooperative tenant under the member operating profile. In that case the member operating profile is the project-creating/owning profile for the 5 ha eligibility assessment; the cooperative’s own qualifying land is not substituted for the member’s threshold. The project is automatically affiliated to and observable within the cooperative tenant. It remains distinct from a cooperative-owned project. The cooperative’s observability is not equivalent to project ownership, blanket write access or guarantee authority.

A project created under a separately enrolled registered enterprise belongs to that enterprise's tenant. Cooperative membership does not create a cross-tenant reference or grant direct access. A cooperative, TA provider, lender, buyer, sponsor, union TA or verifier receives only an authorised source-generated projection and/or a recipient-owned package, with any required remediation or verification work returned through a controlled exchange workflow.

## 6.4 Shared sites, tenants, projects and assets

Within one tenant, multiple projects may link to the same Site record. Each project remains separately owned and scoped. The system distinguishes project/site use from ownership of land, assets, inputs, stock, costs, outputs and liabilities.

Across different tenants, the same real-world physical location may be represented by separate tenant-owned Site records. A tenant must not hold a foreign key to another tenant’s Site row or gain a shared mutable Site record. A farmer may operate one project on their farm and lease part of that farm to another enterprise: the lessee records its own tenant-local site/area representation and lease evidence; its project is separately owned and attributable. This does not violate the product model. Cross-tenant geometry/overlap detection is not implied; any such service requires a separately approved privacy-preserving mechanism.

Where assets, equipment, stock, costs, labour, outputs or liabilities are shared, record legal owner, custodian, usage rights, allocation basis, period, parties, approval evidence and reconciliation. Shared allocation and project-owned activity are complementary models and must both be supported; one must not be used to erase the other.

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

Capture Nyanja and Chewa meeting audio offline where needed; preserve the original recording and language metadata. All transcription, translation and decision extraction are processed server-side after upload.

Generate an English working translation server-side while retaining the original-language source/transcript, translation version, provider/model provenance and uncertainty markers; human review/approval is mandatory before formal effect.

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



Every operational transaction and activity must be linked to one project context or an explicit shared-allocation record. A purchase is not proof that an input was applied; an issue is not proof of application; a delivery note is not proof of buyer acceptance; an invoice is not proof of payment. Activities may be linked to multiple locations and participating members. The system must preserve these distinct events.


# 10. Hub and pilot operating model

The Rufunsa Hub is a six-hectare founder-owned site intended to validate the enterprise-development model through actual agricultural activity. Existing borehole infrastructure is reported; irrigation is not yet developed. Land ownership, land-use rights, water availability, grant-funded asset ownership and post-pilot access must be evidenced and agreed before grant-funded works.



| Pilot stage | Cooperative / project activity | Evidence and stakeholder value |
| --- | --- | --- |
| Mobilisation | Approve participation, authority, roles, multiple member-farm site/area allocations, crop, budget and buyer route. | Resolutions, consent, site rights, plot boundaries, contracts and baseline profile. |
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


# 11. Evidence, assurance, reporting and stakeholder access

Evidence is a platform-wide capability. It is not merely a document attachment or a generic status flag. Symphony must preserve evidence identity, classification, subject, source, provenance, derivation, acquisition/collection event, custody, integrity, attestation/signature, verification authority, version, correction, dispute, supersession, retention, disclosure and export history.

The evidence record must distinguish at least:

- **Assertion origin:** who supplied or entered the information (member, cooperative staff, external provider, device/system or derived process).
- **Lifecycle:** captured, uploaded, pending review, accepted, rejected, superseded or expired.
- **Assurance level:** self-attested, document-supported, platform-validated, cooperative-internally-verified or independently-verified. Additional domain-specific assurance labels may be added only with explicit definitions.
- **Challenge state:** not disputed, disputed or resolved.

A member self-upload is self-attestation and not verification. A cooperative field office's authorised check is cooperative-level internal verification and not independent verification. Verification by an external entity is independent only where the verifier's identity, mandate, independence, scope, method, criteria, evidence and limitations are recorded. The platform must never upgrade assurance solely because a record has been uploaded, accepted, reviewed or used in a report.

For each acquisition/verification/custody event, record the actor or organisation, capacity/authority, purpose, time, method, location/channel where relevant, source and subject, evidence version/hash, handling/transfers, result, limitations and referenced supporting evidence. Corrections create new versions or linked correction records; original evidence and prior decisions remain auditable. Integrity checks record the algorithm, expected/observed digest, time and outcome. Evidence export must include provenance and integrity information sufficient for an independent recipient to assess the material.

The design shall align, as applicable, with W3C PROV-DM/PROV-O for provenance; W3C Verifiable Credentials Data Model 2.0 and Verifiable Credential Data Integrity 1.0 for verifiable claims and cryptographic proof; ISO/IEC 27037:2012 for identification, collection, acquisition and preservation of digital evidence; ISO/IEC 27042:2015 for analysis and interpretation; ISO 19011:2026 for audit programme and auditor guidance; and ISO 14064-1:2018, ISO 14064-2:2019 and ISO 14064-3:2019 where greenhouse-gas inventories, project statements or their verification are in scope. These are design-alignment references, not a claim that Symphony or any user is certified, accredited or automatically compliant. Applicable standards must be version-controlled and reviewed when revised.

## 11.1 Cross-tenant projections and controlled information exchange

External stakeholders do not receive direct access to a cooperative or enterprise tenant, its application workspace, database, source tables, arbitrary query interfaces or source-record navigation. This applies to NABII, DFI/lender officers, VVBs/verifiers, TA providers, buyers, sponsors, union TA and other external parties.

The source tenant may generate a purpose-limited projection through its own reporting service. A predefined, versioned report definition or SQL view executes under a source-tenant-scoped service identity against allow-listed source data. The source tenant applies authority, purpose, agreement/lawful-basis, recipient, field/aggregation and time-scope controls before returning only the derived projection. The recipient sees the projection in its own portal/workspace; it does not receive source credentials, direct database access, arbitrary SQL capability, source tenant session context or foreign keys to source records. The projection includes report definition/version, source coverage, generation time, freshness, limitations and disclosure audit reference.

The same source-side reporting definition may generate an on-demand portal projection, a scheduled projection or a snapshot information package. A package is an available delivery/persistence option, not the only permitted information exchange mechanism. A snapshot package is imported as a recipient-owned copy with source provenance and integrity data; it is not a live link to source records.

Revocation/expiry stops future projection retrieval and future package issuance. It cannot unilaterally delete or rewrite a recipient-owned package already issued/imported or any independently retained copy. A recipient may receive a revocation/expiry notice and apply its own retention/disposition policy. Any live projection cache under Symphony control must be invalidated or denied after revocation; external copies already disclosed cannot be represented as recalled.

External providers receive their own scoped work queue and the minimum projection/report needed to perform an assigned task. They submit findings, remediation recommendations, verification results or supporting evidence through a controlled exchange endpoint. The return may be a package or a task-scoped remediation/verification form rendered within the cooperative’s own workflow. The form exposes only the assigned fields/material and submits through the exchange boundary; the provider does not receive a cooperative session or direct access to source records. The cooperative/source enterprise receives the result in its own workspace and decides whether to apply, accept, dispute or reject it.

For cross-cooperative or sponsor-level indicator aggregation, each source tenant exports an indicator package; aggregation runs on imported recipient-owned copies. The aggregator does not query source tenant records directly.

# 12. Business requirements register

Historical BR identifiers are retained where their meaning remains stable. The six requested business concerns are incorporated into expanded existing requirements rather than duplicated as new BR IDs. The detailed product requirements introduced in PRS v1.6 provide the lower-level decomposition.

| ID | Requirement | Business statement | Primary actors | Priority | Acceptance evidence |
|---|---|---|---|---|---|
| BR-001 | Enterprise and person identification | Distinguish natural person, business/enterprise profile, legal form, registration status, actor category and tenant. | All applicants | High | A person and their registered business/company are separate linked records; legal personality is not inferred from a tenant. |
| BR-002 | Applicability-driven formalisation | Track registration, statutory obligations, documents and compliance by actual legal form, status, activity and jurisdiction. | Enterprise, cooperative, facilitator | High | Informal/member profile is not forced into a registered legal form; applicable obligations remain visible. |
| BR-003 | Legal-form-specific governance | Maintain cooperative governance and distinct company/other-entity governance, authority, appointments, decisions and evidence. | Cooperatives, companies, organisations | High | Shared workflow mechanics do not transfer cooperative legal authority into company governance or vice versa. |
| BR-004 | Owner-led person/business profile | Support natural-person and sole-proprietor operating profiles with owner authority and optional delegation, without imposing cooperative offices. | Person / sole proprietor | High | Person can operate the profile; registered business record remains distinct and correctly legally classified. |
| BR-005 | Cooperative member profile | Enrol a person as a cooperative member in their own capacity and create a tenant-local member operating profile where appropriate; do not create an automatic registered legal enterprise. | Cooperative and member | High | Person, membership and member operating profile are distinct; no project or assignment is created at enrolment. |
| BR-006 | Project geography and land-use authority | Support many-to-many project/site/area geography and require the creating entity to own or legally control one contiguous qualifying core site of at least the configured minimum (default 5 ha) before project initiation; additional non-contiguous farmer/member activity hubs are permitted but excluded from eligibility area. | All enterprise forms | Critical | Creator’s qualifying core site meets the threshold; disconnected parcels and activity hubs are not aggregated; valid land-use authority is recorded at enrolment; site may support multiple projects. |
| BR-007 | Cooperative project creation and participant assignment | Create cooperative projects separately from member enrolment, under the cooperative tenant, and explicitly assign selected participants with defined scope. | Cooperative and participants | Critical | Enrolment creates no project; cooperative project spans multiple member farms; only assigned participants contribute within scope. |
| BR-008 | Member-owned and independent projects | Support member-owned projects in the cooperative tenant and independently registered enterprise projects in separate tenants, preserving ownership and access boundaries. | Members / enterprises / cooperatives | Critical | Member project and cooperative project remain distinct; external enterprise tenant is not directly accessible by cooperative. |
| BR-009 | Controlled projections and information exchange | Provide authorised source-generated projections and optional snapshot packages to external tenants without direct source-tenant access. | Enterprise and external recipients | High | Recipient sees only allow-listed output; no source database/session/row access; revocation stops future retrieval/issue. |
| BR-010 | Activity-location-member attribution and shared allocation | Support activities across multiple locations and members; attribute contributions, outputs, inputs, assets, costs and liabilities; support both project-owned activity and explicit shared allocation across projects. | All project owners and participants | Critical | Multi-location and multi-member activity is traceable; shared allocations reconcile without duplicate source events. |
| BR-011 | Shared operational workflows | Reuse production, procurement, inventory, assets, finance, sales and planning workflows across legal forms where materially equivalent. | All enterprises | High | Common event model supports cooperative and independent projects with correct attribution. |
| BR-012 | Conditional applicant onboarding | Branch onboarding by person/organisation, legal form and registration status; support required representatives, directors, beneficial owners and signatories. | All applicants | High | Only applicable fields and documents are requested. |
| BR-013 | Lender-readiness evidence | Capture identity, tax, address, financial history, consent and bank/wallet evidence as configurable categories. | Applicants and lenders | High | Missing items affect the relevant lender workflow, not unrelated platform access. |
| BR-014 | Meeting audio and decision extraction | Support offline audio capture, server-side transcription/translation and candidate decision extraction with human approval. | Cooperatives | High | Original audio preserved; no machine output becomes binding without authorised review. |
| BR-015 | Data-driven policy management | Convert approved governance decisions into versioned, scoped and auditable platform policy rules. | Cooperatives and platform | High | Rule records source, authority, effective date, applicability and supersession. |
| BR-016 | Operational production records | Track production cycle, activity, location, member participation, inputs, labour, irrigation, harvest and post-harvest. | Projects | High | Every event is attributable to project, activity, relevant location, participant and evidence. |
| BR-017 | Procurement and inventory | Track requests, approvals, purchases, receipts, stock movements, issues, usage, returns and stocktakes. | Projects | High | Inventory reconciles by project/location/lot and approved shared allocation. |
| BR-018 | Asset and irrigation lifecycle | Track ownership, custody, site assessment, design, quotation, installation, commissioning, warranty and maintenance. | Projects / providers | High | Owner, custodian, project use and allocation are explicit. |
| BR-019 | Commercial buyer workflow | Version buyer specifications, orders/contracts, inspections, delivery, acceptance/rejection, invoices and payments. | Enterprise and buyer | High | Discussion, indicative offer, contract and settlement are distinct. |
| BR-020 | Financial recording and reconciliation | Record contributions, income, expenses, receivables/payables, cashbook and bank/mobile-money reconciliation by project and allocation. | Projects / enterprises | High | Transactions trace to source evidence; Symphony does not move money. |
| BR-021 | Business planning and projections | Create versioned plans from actuals and explicit assumptions; compare actuals with plan. | Enterprise | High | Every projection identifies assumptions, date, sources and coverage. |
| BR-022 | Development and technical assistance | Record visits, training, findings, remediation recommendations, actions, support, follow-up and outcomes. | Enterprise / programme | High | Provider work is task-scoped; source enterprise decides whether to apply remediation. |
| BR-023 | Permissioned institutional evidence | Provide source-generated projections, evidence packages and controlled workflows for sponsors, buyers, suppliers, financiers and lenders. | Enterprise / institutions | High | Each disclosure is authorised, logged, minimised and provenance-preserving. |
| BR-024 | Evidence acquisition, assurance and custody | Maintain evidence identity, acquisition, provenance, custody, integrity, assurance, correction, dispute, retention and export. | All records | Critical | Self-attestation, cooperative internal verification and independent verification are distinguishable and auditable. |
| BR-025 | Versioned contribution scope and offline operations | Support configurable, versioned, revocable contribution scopes and reliable offline synchronisation with re-authorisation. | Field users / project participants | Critical | Every action resolves to the scope version that authorised it; revoked scope cannot authorise later sync. |
| BR-026 | Data export and continuity | Enable controlled tenant-owned export, backup, restore and continuity. | Enterprise / operator | High | Export integrity and restore can be demonstrated; recipient copies remain recipient-controlled. |
| BR-027 | Multi-stakeholder operating model and tenant isolation | Coordinate external providers and institutions through projections, packages and returned submissions without direct external tenant access. | Symphony / partners | High | External actors cannot browse, edit or query source tenant records. |
| BR-028 | Commercial sustainability | Preserve the commercial model as a business-model workstream to be defined after the BRD/PRS/SDD baseline stabilises. | Symphony operator | Medium | No unapproved billing/subscription requirement is introduced by this specification. |
| BR-029 | Pilot measurement | Measure evidence quality, capability development, operational discipline, commercial performance, institutional use and adoption. | Pilot operator | High | Outputs, outcomes and impacts are reported separately; aggregation uses imported indicator copies. |
| BR-030 | Enterprise affiliation and guarantee workflows | Support affiliation and separately authorised guarantee workflows with explicit parties, purpose, agreement, authority and obligations. | Cooperative / affiliate / financier | Medium | Affiliation never implies guarantee or direct data access; live guarantees require validated authority and instrument. |

# 13. Business rules and controls

| Rule ID | Rule |
|---|---|
| RULE-001 | A natural person, enterprise/business profile, legal entity, cooperative membership, enterprise affiliation and Symphony tenant are separate concepts and relationships. |
| RULE-002 | Every ordinary operational activity belongs to exactly one project context. Where one source activity/resource/cost/output supports multiple projects, a single shared-allocation record with explicit project allocation lines must be used; do not duplicate the source event to simulate sharing. |
| RULE-003 | A project has one owning enterprise/profile context and may be linked to multiple sites and areas; a site may be linked to multiple projects. |
| RULE-004 | Shared physical location does not imply shared project ownership, tenant, access, assets or financial obligations. |
| RULE-005 | Cooperative member enrolment creates/links person identity, membership and a tenant-local member operating profile only; it creates no project, site, plot, activity area or assignment and does not create a registered legal enterprise by default. |
| RULE-006 | A member-owned project within the cooperative tenant remains distinct from a cooperative-owned project. A registered independent enterprise project belongs to its own tenant. |
| RULE-007 | External-tenant information exchange is through source-generated, allow-listed projections and/or recipient-owned packages. The recipient never receives direct source-tenant database, application, source-record or arbitrary query access. |
| RULE-008 | Assets, inputs, stock, costs, outputs, liabilities and member contributions must be attributed to the relevant project/activity/location/participant or an approved shared allocation. |
| RULE-009 | Informal member/person onboarding must not be blocked by documents that apply only to registered legal forms. |
| RULE-010 | Provisional, self-attested, internally verified and independently verified values must be labelled distinctly and never silently promoted. |
| RULE-011 | Owner is the default authority for an individual person/member operating profile; optional roles/delegations are explicit, scoped and revocable. |
| RULE-012 | Company and other legal-form governance must retain their own terminology, statutory authority and decision semantics even where common workflow infrastructure is reused. |
| RULE-013 | Affiliation alone creates no guarantee, borrowing authority, project control or data disclosure right. |
| RULE-014 | No buyer discussion, indicative price or unsigned template is represented as a binding contract. |
| RULE-015 | No purchase record proves input application; no dispatch proves buyer acceptance; no invoice proves payment. |
| RULE-016 | Platform validation or cooperative internal verification is not independent verification. |
| RULE-017 | No lender-readiness indicator is a credit score, creditworthiness assessment or lending decision. |
| RULE-018 | Machine-extracted governance decisions are candidates until reviewed and approved by an authorised human. |
| RULE-019 | Every business projection identifies assumptions, source records/coverage, version, date, freshness and limitations. |
| RULE-020 | Symphony does not hold or move customer funds and does not make lending or equipment-finance approval decisions. |
| RULE-021 | Site/plot identity, legal ownership, land-use authority, project ownership and activity location are separately represented. |
| RULE-022 | A project may span multiple geographically non-contiguous sites in the pilot and product; no single-site anchor is permitted as a design constraint. |
| RULE-023 | A member may participate in multiple projects and activities; every assignment and contribution is explicitly attributable and scoped. |
| RULE-024 | Self-attestation, cooperative internal verification and independent verification are separate assurance levels with distinct authority and provenance. |
| RULE-025 | A projection is generated by the source tenant’s own authorised reporting service; a recipient cannot submit arbitrary SQL or directly query source records. |
| RULE-026 | Revocation stops future projection retrieval and package issuance; it does not unilaterally erase an already delivered recipient-owned copy. |
| RULE-027 | For cross-cooperative and sponsor aggregation, source tenants export indicator packages and aggregation runs only on imported copies. |
| RULE-028 | Before a project is initiated, the creating entity must own or legally control one contiguous qualifying core site meeting the configured minimum site size (default 5 ha); the threshold is configurable by authorised policy. |
| RULE-029 | Non-contiguous parcels and additional non-contiguous farmer/member activity-hub sites are excluded from the qualifying core-site area calculation; project activity geography may nevertheless span those hubs. |
| RULE-030 | Contiguous leased/overlapping land may contribute only where the creating entity’s legal control is evidenced; overlapping ground area is counted once, and the same qualifying land may support multiple projects where authority for each use is recorded. |

# 14. Decisions, blockers and configurable inputs

This section distinguishes decisions already supplied by the product owner from technical work required to implement them and external facts that remain unvalidated. A resolved product decision is not an implementation proof; an unresolved legal or commercial input does not automatically block architecture and synthetic-data development.

| Class | Definition | Treatment |
|---|---|---|
| Design decision resolved | Product owner has selected the business behaviour or architecture boundary. | Treat as normative for PRS/SDD; implement and test it. Do not reopen it by copying stale v1.4/v1.5 language. |
| Implementation dependency | A technical component, invariant or test that must be built to satisfy a resolved decision. | Design and implement in the serial work-package sequence; do not describe it as an unresolved owner decision. |
| Policy/legal/commercial blocker | An external law, agreement, authority, partner term or operational policy is not yet validated. | Use configurable/simulated inputs for development; do not activate affected live transaction or claim legal/partner approval. |
| Configurable/simulated input | A value or external fact can be represented with an explicit status and replaced later. | Use synthetic or pending values, visibly labelled; do not invent commitments or thresholds. |

## 14.1 Architecture decisions resolved by owner direction

| Decision | Resolution to carry into PRS/SDD | Remaining work |
|---|---|---|
| OD-01 — Person, enterprise and tenant identity | Person identity is distinct from business/enterprise profile and legal form. NRC/passport identifies a natural person; PACRA company/business-name records identify the applicable registered profile; other organisations use the competent registrar/constituting evidence. A separate Symphony tenant is a security boundary, not proof of separate legal personality. | Validate legal-form/registration rules against current Zambian law before enforcement. Keep identity records tenant-local and do not create cross-tenant person foreign keys or global identity matching. |
| OD-02 — External stakeholder access | NABII, DFI/lender, VVB/verifier, TA provider, buyer, sponsor and union TA receive reports/projections generated by the source tenant’s own authorised reporting service. They do not access the cooperative’s platform, source database or raw source records. They return recommendations/findings through controlled submissions/workflows. | Implement source-side reporting service, recipient portal and return-submission workflow; validate each disclosure purpose, authority and lawful basis. |
| OD-03 — Projection versus package / C4 | A projection and a snapshot package are two delivery modes of a source-generated, authorised disclosure. A live/on-demand projection does not violate C4 if the source tenant executes a predefined allow-listed query under its own scoped service identity and returns only derived output; the recipient has no source-tenant principal or query path. Packages remain an option and are imported as recipient-owned copies. | Implement revocation, cache invalidation, freshness, provenance and recipient-copy semantics. Never claim an issued copy can be unilaterally recalled. |
| OD-04 — Same physical site across tenants | Within one tenant, multiple projects may reference the same tenant-local Site row. Across tenants, the same real-world place is represented by separate tenant-owned Site records; no foreign key or shared mutable Site row crosses tenant boundaries. A lease of part of a farm to another enterprise is supported through the lessee's tenant-local site/area record and lease evidence. | Implement tenant-local geometry and authority checks. Cross-tenant overlap detection requires a separately approved privacy-preserving service and is not assumed. |
| OD-05 — Minimum land size | The project-creating entity must own or legally control one contiguous qualifying core site meeting the default 5 ha minimum; non-contiguous activity hubs are excluded from eligibility area; threshold remains policy-configurable. | Owner decision resolved 13 December 2026. Implement creator-based, single-contiguous-site assessment; legal sufficiency of evidence types remains under PB-01. |
| OD-06 — Activity/project relationship | Ordinary activities have one project context. Shared activities/resources/costs/outputs that support multiple projects are represented through an explicit shared-allocation record with project allocation lines. Both patterns are required concurrently. | Implement source-event uniqueness, allocation basis, effective period, approval and reconciliation. |
| OD-07 — Pilot geography | The many-to-many project/site/area/member/activity model applies in the pilot; there is no one-site-per-project pilot restriction. | Pilot operations must capture all relevant sites, member assignments and activity locations. |
| OD-08 — Assurance lifecycle | Member submission is self-attestation; cooperative field-office verification is internal cooperative verification; external verification is independent only where mandate, scope and independence are recorded. | Implement separate lifecycle, assurance and challenge states with full evidence provenance. |
| OD-09 — Cross-cooperative reporting | Each tenant exports an indicator package; aggregation is performed on imported recipient-owned copies. | Define indicator package schema, version, provenance, import integrity and aggregation lineage in downstream specifications. |
| DEC-V5-009 — Governance audio processing | Capture may occur offline; all transcription, translation and decision extraction are server-side after upload. Preserve original audio and require human review/approval before formal effect. | Provider, hosting/residency, accuracy and code-switching mitigation remain external/configuration gates. |
| OD-10 — New PRS requirement IDs | The v2.0 PRS retains and uses the FR-GEO, FR-ACT, FR-SCP, FR-EVD, FR-TEN, FR-XCH, FR-GVC and FR-TA requirement identifiers in the reconciled requirement catalogue. | Keep these IDs consistent across the PRS, SDD and Master Traceability Matrix; regenerate downstream artefacts from the approved core documents after sign-off. |

## 14.2 Implementation dependencies

| ID | Dependency | Why required | Minimum implementation evidence |
|---|---|---|---|
| DEP-01 | Tenant-local person, legal-form and enterprise identity | Prevent person/entity conflation and cross-tenant identity leakage. | Tenant-local uniqueness, verified relationships, legal-form profiles and cross-tenant negative tests. |
| DEP-02 | Many-to-many project geography and land-use authority | Support multi-farm cooperative projects, multiple projects per site and leased areas. | ProjectSite and ProjectSiteArea associations, effective dates, authority records, overlap review and no single-anchor constraint. |
| DEP-03 | Activity, participant, location and shared-allocation attribution | Avoid duplicate or misallocated activity, cost, output, input and asset records. | Multi-location/member tests; shared allocation reconciliation; project-level derived totals. |
| DEP-04 | Versioned contribution scope | Govern member/participant actions at activity, record, operation, location and time scope. | Immutable scope versions, server-side enforcement, immediate revocation and sync re-authorisation. |
| DEP-05 | Evidence acquisition, assurance and custody | Preserve evidentiary value and distinguish internal from independent verification. | Append-only acquisition/custody events, integrity checks, assurance authority, correction/dispute and export tests. |
| DEP-06 | Source-generated projection and exchange | Permit institutional/provider collaboration without direct external tenant access. | Source-side allow-listed reporting, recipient-only output, audit, revocation, package import and remediation return tests. |
| DEP-07 | Legal-form governance and authority | Avoid applying cooperative authority rules to companies or other entities. | Separate governance profiles, authority instruments and cross-form denial tests. |
| DEP-08 | Server-side audio processing | Preserve original audio and control processing/privacy. | Offline capture, upload, server-side job lifecycle, versioned transcript/translation, human review and approval tests. |

## 14.3 Policy, legal, commercial and release blockers

| ID | Issue | Development treatment | Must be resolved before |
|---|---|---|---|
| PB-01 | Acceptable site/plot tenure and land-use authority evidence for titled, customary, leased, licensed and consent-based use. | Model configurable authority types and synthetic evidence; do not claim legal sufficiency. | Live site/project activation where the evidence type is relied on. |
| PB-03 | Data-protection roles, lawful bases, consent notices, retention, data-subject rights and cross-border processing. | Build policy hooks and use synthetic data. | Real personal/audio data and external disclosure. |
| PB-04 | Audio provider, hosting/residency, accuracy, cost and Nyanja/Chewa performance. | Build server-side provider-neutral job adapter and simulated responses. | Production transcription/translation. |
| PB-05 | Mucha/Chance for Change written and executed buyer terms, quality schedule, exclusivity, volumes, payment and dispute process. | Model indicative/pending/contracted states; do not treat supplied templates or user-stated prices as executed contracts. | Binding buyer selection and delivery under contract. |
| PB-06 | Kawaida supplier/financing identity, catalogue, rates, deposit, fees, tenor, security, installation and warranty. | Use configurable supplier/financier profiles and simulated offers. | Procurement or financing commitment. |
| PB-07 | Cooperative guarantee instrument, mandate, liability and default/cure treatment. | Develop complete workflow using simulated instruments and authority inputs. | Any live guarantee or borrowing representation. |
| PB-08 | Zambian legal requirements by entity form, NGO/association registration, beneficial ownership, tax and statutory obligations. | Maintain source-linked configurable requirement catalogue with legal-validation status. | Enforcing legal checklist or representing compliance. |
| PB-09 | Commercial sustainability, pricing, payer, licensing, fees and revenue units. | Keep as business-model blocker; do not introduce unapproved billing/subscription functionality. | Business model approval and commercial launch. |
| PB-10 | Numerical NFR thresholds: availability, performance, scale, offline, backup, RPO/RTO and recovery. | Specify measurement procedures; numeric values remain unapproved and must not be treated as pass thresholds. | Pilot/production release acceptance. |
| PB-11 | PACRA, ZRA, banking/mobile-money and other external API availability/terms. | Use assisted verification and controlled imports until integration is approved. | Production connector activation. |

### Closed dependency disposition (not an active blocker)

- **PB-02 — CLOSED:** the project-creating entity and one contiguous qualifying core site are the eligibility subject/basis; the default minimum is 5 ha and remains configurable. Implement creator-based assessment; do not aggregate non-contiguous parcels or activity hubs. This decision is no longer an open external dependency. Legal sufficiency of land-use evidence remains separately governed by PB-01.

## 14.4 NFR threshold rule

NFR categories, measurement instrumentation, test fixtures and pass/fail procedures must be designed now. Numerical targets in the existing NFR schedule remain proposals unless explicitly approved. No draft target is promoted to a release threshold by repetition. Development may proceed with synthetic data and configurable adapters; the relevant production or pilot gate remains blocked until the target is approved and measured.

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
| Nyanja and Chewa audio capture with English working translation and decision extraction are required. | Product-owner requirement; offline capture and server-side processing are selected. Provider, residency, accuracy thresholds and code-switching mitigation remain open. |




# 16. Dependencies and external interfaces

Identity and access foundation: persons, organisations, roles, delegation, consent and tenant isolation.

Evidence and document handling: source file, metadata, status, provenance, retention, export and audit.

Project and site model: many-to-many project/site/area associations, land-use authority, multi-location/member activities, project assignments and shared allocation.

Operational workflows: production, procurement, inventory, assets, financial records, sales and business planning.

Governance pipeline: by-laws, meeting records, audio, transcription, translation, extraction, human approval and policy registry.

External stakeholder interfaces: source-generated projections, optional recipient-owned packages, buyer/supplier/lender reports, sponsor indicator imports and TA/VVB remediation/verification submissions; no direct external tenant access.

Legal and policy catalogue: configurable statutory, lender-specific, buyer-specific and programme-specific requirements.

Offline and infrastructure capabilities: local persistence, sync, conflict resolution, observability, backup and restore.


# 17. Business acceptance criteria

| Gate | Acceptance outcome |
|---|---|
| BA-01 — Person and enterprise identity | A natural person, cooperative membership and any registered business/company are distinct records with verified relationships and correct legal-form/registration evidence. |
| BA-02 — Cooperative project creation | Member enrolment creates no project. Before project initiation, the cooperative as creating entity must own or legally control one contiguous qualifying core site meeting the configured minimum (default 5 ha). It may additionally link multiple non-contiguous member farms as activity hubs; those hubs do not count toward eligibility. |
| BA-03 — Many-to-many geography | One project can link to multiple sites and one site can link to multiple projects; site/area history and authority remain attributable. |
| BA-04 — Multi-member activity | A project activity can occur at multiple locations and involve multiple members; contributions, quantities, evidence and outputs remain separately attributable. |
| BA-05 — Shared allocation | Shared activities/assets/costs/outputs supporting multiple projects use explicit allocation records and reconcile without duplicating source events. |
| BA-06 — Member project within cooperative tenant | A member-owned project may be created under the member operating profile in the cooperative tenant and is observable by default without being mislabelled as cooperative-owned. |
| BA-07 — Independent enterprise project | A registered enterprise project remains within its own tenant; cooperative membership does not grant direct access or control. |
| BA-08 — Source-generated projection | An external institution/provider receives only a source-generated allow-listed projection; no direct source tenant access is possible. |
| BA-09 — Package and revocation | A snapshot package is imported as a recipient-owned copy; revocation stops future issue/retrieval but does not claim to erase an already issued copy. |
| BA-10 — Evidence assurance | Self-attestation, cooperative internal verification and independent verification are separately labelled and supported by provenance/custody records. |
| BA-11 — Governance/audio | Nyanja/Chewa audio may be captured offline, processed server-side, translated into English, reviewed and approved by authorised actors; machine output alone has no binding effect. |
| BA-12 — Pilot operations | A real crop/value-chain cycle can be traced across all project sites, activities, members, inputs, harvest, quality, storage, delivery, invoice and payment records. |
| BA-13 — Institutional/provider workflow | NABII/DFI/VVB/TA/buyer/sponsor actors see authorised projections and submit recommendations/findings through exchange workflows; the cooperative decides whether to apply remediation. |
| BA-14 — Financial discipline | Cashbook and statement references reconcile; no Symphony custody or payment movement occurs. |
| BA-15 — Field resilience | Offline records synchronise without silent loss or duplicate material events; revocation is rechecked at sync. |
| BA-16 — Company governance | Company directors, secretary, shareholders/beneficial owners, board resolutions, delegations and signing mandates use company-specific authority semantics, not cooperative legal semantics. |

# 18. Owner decisions and remaining confirmation

The following product-owner decisions are closed by the 13 December 2026 clarification unless explicitly marked as requiring one remaining configuration choice. Legal validation and implementation proof remain separate.

| ID | Decision / question | Current disposition |
|---|---|---|
| Q-01 | What is the project geography and location cardinality? | RESOLVED: project-to-site and project-to-area are many-to-many; projects may span non-contiguous sites; sites may host multiple projects; the same model applies in the pilot. The former one-anchor rule and DEC-PRJ-04 are superseded. |
| Q-02 | Who owns cooperative-created and farmer/enterprise-created projects? | RESOLVED: the owning enterprise/profile is explicit and distinct from funder, site owner, land-use authority and participants. Cooperative-created projects are cooperative-owned; member-owned projects remain member-owned; registered enterprise projects remain in their own tenant. |
| Q-03 | How may information be observed by an external tenant? | RESOLVED: source-generated projections are allowed; packages are an alternative delivery mode. External tenants never receive direct source-tenant access. |
| Q-04 | Can a member participate in multiple projects? | RESOLVED: yes; many-to-many through explicit, scoped assignments. |
| Q-05 | How is a registered sole-proprietor business represented? | RESOLVED as a distinct enterprise/business profile and Symphony tenant linked to the natural person. Legal note: business-name registration does not by itself create a separate body corporate; the platform tenant is not a legal-personhood assertion. |
| Q-06 | What governance mechanics apply to companies? | RESOLVED: reuse common workflow mechanics only; company authority, titles, directors, secretary, shareholders/beneficial owners, board resolutions, delegation and signing mandates remain company-specific. |
| Q-07 | Where is meeting audio processed? | RESOLVED by DEC-V5-009: capture may be offline; all transcription, translation and extraction processing is server-side after upload; original audio is preserved; human review/approval is mandatory. Provider and accuracy targets remain open. |
| Q-08 | What is the code-switching release posture? | RESOLVED: discovery/trial only until a reliable mitigation is evaluated; do not claim production-ready code-switching. |
| Q-09 | What is the official working translation? | RESOLVED: English is the platform working translation; preserve original audio and original-language source. |
| Q-10 | What does cooperative membership expose from a member's own project? | RESOLVED: a project created by a member under the member operating profile inside the cooperative tenant is affiliated/observable by default, but is not thereby cooperative-owned. A separately registered enterprise tenant is not directly visible; it exchanges only authorised projections/packages. |
| Q-11 | How is TPIN treated? | RESOLVED: flag as missing where applicable; do not make it a universal member/profile enrolment blocker. Apply configured legal/institution/transaction gates only where validated. |
| Q-12 | How is independent enterprise self-registration treated? | RESOLVED: full V5 product capability, outside pilot KPIs/journeys unless separately approved; normal authority and permission rules apply when invoked. |

## 18.1 Resolved architectural decision

| ID | Decision | Resolution |
|---|---|---|
| OD-05 | Project-initiation land eligibility unit and calculation basis | RESOLVED: the project-creating entity must own or legally control one contiguous qualifying core site meeting the configured minimum (default 5 ha). Non-contiguous parcels and farmer/member activity hubs are excluded; eligible area is separate from production/activity area; leased/overlapping land counts only where evidenced legal control forms a contiguous unit; overlapping area is counted once; the same qualifying land may support multiple projects with authority recorded for each use. This is a closed architectural/product decision, not an open question. |

# 19. Traceability and document authority

This BRD is the business authority for the PRS. Every business requirement BR-001–BR-030 must be decomposed into one or more product requirements, domain rules, workflows and acceptance scenarios. The PRS may clarify testable behaviour but must not change business ownership, legal-form, tenant, project, evidence or exchange semantics without an approved BRD change.

The SDD must implement the PRS without weakening or reinterpreting the BRD. The Master Traceability Matrix, Consolidated Decision Register, NFR Acceptance Schedule, Work Package and Acceptance Coverage Plan, and all other supporting artefacts are downstream documents. They must be regenerated from the approved BRD/PRS/SDD baseline; they do not supersede it.

The v1.4 BRD body and v1.4 owner-clarification overlay are consolidated here. Applicable v1.5 semantic-reconciliation proposals are integrated only where supported by the product-owner clarification or the existing business requirements. Superseded one-anchor, package-only and generic `verified` language is not normative.

# 20. Approval

| Role | Name / authority | Status |
|---|---|---|
| Product owner | Product owner | Owner-directed content integrated; full v2.0 document approval pending |
| Business/legal reviewer | To be assigned | Pending; legal-form and land-use statements require authoritative validation before legal enforcement |
| Architecture reviewer | To be assigned | Pending; review against PRS v2.0 and SDD v2.0 |
| Security/privacy reviewer | To be assigned | Pending; review privacy, evidence disclosure and information safeguards |
| Engineering lead | To be assigned | Pending; review feasibility and implementation dependencies |
| QA reviewer | To be assigned | Pending; acceptance coverage to be baselined from PRS v2.0 |

Approval of this BRD confirms the business requirements baseline only. It does not certify implementation, legal compliance, partner commitments, assurance accreditation or production readiness. Formal approval is to be sought only after the complete v2.0 pack is assembled and stable enough for review. The complete-pack review sequence and required evidence are defined in Doc 08 §5 and the Greenfield Guide §6.6.



## v2.0 Revision Note

This draft incorporates the v2.0 reconciliation of business requirements and owner-directed decisions. The BRD remains a controlled draft pending formal product-owner, business/legal, architecture and QA approval; this revision does not constitute approval or implementation evidence.
