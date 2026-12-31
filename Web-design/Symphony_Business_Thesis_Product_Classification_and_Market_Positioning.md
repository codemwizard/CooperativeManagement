# Symphony Business Thesis, Product Classification & Market Positioning

**Document status:** Strategic positioning document  
**Version:** 1.0  
**Date:** 27 December 2026  
**Prepared for:** Symphony  
**Primary geography and initial market context:** Zambia, with applicability across comparable emerging-market enterprise ecosystems

---

## Executive summary

Symphony is best understood as an **Enterprise Development and Evidence Infrastructure Platform**. It is designed to help under-documented cooperatives, SMEs, sole proprietors and farmer enterprises become organised, operationally capable and institutionally visible through real business activity, governed source records and permissioned stakeholder workflows.

The distinction between **developing enterprises** and **developing enterprise infrastructure** is essential:

- **Developing enterprises** means strengthening the operating entities themselves: their governance, products, markets, management, production, financial discipline, revenues and ability to grow.
- **Developing enterprise infrastructure** means building the shared physical, digital and institutional rails on which enterprises depend: connectivity, power, logistics, identity and registry systems, data infrastructure, evidence custody, interoperability and trusted information exchange.

Symphony participates in both, but not in the same way. Its service proposition is enterprise development: it helps cooperatives and SMEs organise and run their businesses. Its platform architecture is digital and institutional enterprise infrastructure: it supplies the common operating, bookkeeping, data-capture, evidence-governance and controlled-exchange rails that make that development observable and reusable by legitimate stakeholders. It is **not** a roads, power, telecoms or infrastructure-finance project, and it should not be marketed as though it were.

Symphony's defining capability should be:

> **Turning under-documented cooperatives and enterprises into continuously evidenced, institutionally usable operating entities through real operating activities, trusted records and permissioned evidence that legitimate partners can reuse.**

The SME or cooperative is the hero and principal daily user. The platform must make its work easier: onboarding, governance, member administration, project setup, production, procurement, inventory, asset management, bookkeeping, sales and commercial coordination. The paying customer may often be a DFI, lender, government programme, development agency or technical-assistance sponsor. Those stakeholders must see, clearly and without ambiguity, how Symphony's organised source data reduces repeated data collection, improves monitoring, supports due diligence and can be exported or integrated into their existing systems.

Symphony should not initially position itself as a full Impact Measurement and Management (IMM) platform or a financial Investment Portfolio Management System. It should capture and govern the source data that IMM, portfolio, risk, compliance and programme systems need. Its current management discipline is closer to project and programme/portfolio management combined with enterprise operations and evidence governance. Over time, selected institutional analytics may mature into direct IMM or portfolio-management products, but that should be a deliberate product expansion rather than an assumed starting category.

---

## 1. Purpose and strategic decision

This document establishes a consistent business thesis, product classification and market position for Symphony. It incorporates the conceptual intent of the legacy prototype in `Prototype/src/`, the target business requirements in `SYMPHONY_V5-Implementation-Plan/01_SYMPHONY_BRD_v2.0_REVISED_DRAFT.md`, and the distinction between enterprise development and enterprise infrastructure.

The legacy prototype is treated as a demonstration of the intended product journeys and concepts, not as a production architecture to be judged on implementation quality. The V5 BRD is treated as the controlling business-scope reference for the target product. The BRD itself identifies its status as a revised draft; product claims in this document therefore describe the intended product and must not be represented as proof that every capability is already production-ready.

### Strategic decision

Adopt the following hierarchy:

1. **Primary business category:** Enterprise Development and Evidence Infrastructure Platform.
2. **Primary service proposition:** Enterprise Development and Institutional Readiness.
3. **Foundational platform role:** System of record for enterprise operational data and governed evidence.
4. **Core operating discipline:** Project-centred enterprise operations and programme/project portfolio coordination.
5. **Institutional value:** Permissioned, traceable, reusable data for financing, programme delivery, technical assistance, buyer engagement, monitoring and downstream IMM.
6. **Future expansion:** Deeper IMM, portfolio intelligence and ecosystem transaction capabilities only where validated by customer demand and product maturity.

---

## 2. Developing enterprises versus developing enterprise infrastructure

The terms are related but describe different objects of intervention. Treating them as interchangeable creates confusion about product scope, financing, ownership, success measures and the type of customer being served.

### 2.1 Developing enterprises

Enterprise development focuses on improving the operating entity itself. The object being developed is the cooperative, SME, agribusiness, sole proprietor or other enterprise.

Typical interventions include:

- Establishing or strengthening governance, management and decision rights.
- Improving business models, products, services and market fit.
- Developing production, procurement, inventory and asset-management capability.
- Strengthening bookkeeping, cash management, costing and business planning.
- Building buyer, supplier and financing relationships.
- Improving quality, productivity, revenue, resilience and employment.
- Providing business development services, training, technical assistance and appropriate finance.

The outcome is a stronger enterprise: one that can organise its people and assets, deliver goods or services, manage money, serve markets and sustain or grow its operations.

The North-South Institute's description of enterprise development, drawing on DFID, similarly emphasises increasing the capacity of individuals and organisations to supply useful goods and services profitably, supported by skills, finance, management training, market linkages, technology transfer and an enabling operating environment [1].

### 2.2 Developing enterprise infrastructure

Enterprise infrastructure focuses on the underlying systems and shared rails that enterprises depend on to operate. It is not necessarily about building or scaling one enterprise. It is about creating the enabling environment, capabilities and services that reduce friction for many enterprises.

Two practical layers should be distinguished.

**A. Macro, physical and institutional infrastructure**

- Feeder roads, bridges and logistics corridors.
- Electricity, mini-grids and solar power.
- Irrigation, water systems, storage and processing infrastructure.
- Mobile networks and broadband connectivity.
- Public registries, land administration and identity systems.
- Standards, payments, clearing, custody and market institutions.

These systems affect the cost, reliability and reach of enterprise activity. In rural Zambia, poor road access, unreliable power, limited storage, weak connectivity and fragmented institutional records can constrain enterprise productivity and market participation.

**B. Digital and technical enterprise infrastructure**

- Identity, authentication and access-control services.
- Cloud or local compute, databases and application services.
- Data capture, event and audit pipelines.
- Evidence storage, integrity, provenance and custody controls.
- Offline-first synchronisation and multi-site data exchange.
- APIs, data standards, interoperability and export mechanisms.
- Backup, security, monitoring and operational resilience.

This is the layer Symphony directly supplies through its software platform. It is digital and institutional infrastructure for enterprise operations and information exchange; it is not the same as providing the physical infrastructure itself.

### 2.3 Side-by-side distinction

| Dimension | Developing enterprises | Developing enterprise infrastructure |
|---|---|---|
| Core object | Operating entities: cooperatives, SMEs, startups, agribusinesses | Shared or foundational systems: physical, digital and institutional rails |
| Primary goal | Stronger governance, products, markets, unit economics, production, revenue and growth | Reliability, coverage, interoperability, throughput, lower transaction costs and trusted access |
| Typical capital | Working capital, equity, grants, trade finance, equipment finance and enterprise TA | Often higher upfront capital, longer asset lives, shared/network benefits and public, PPP or blended finance |
| Risk profile | Demand shifts, management gaps, production failure, margin pressure and repayment risk | Outages, bottlenecks, fragmentation, cyber risk, lock-in and stranded assets |
| Success measures | Survival, revenue, productivity, margins, jobs, member income and market access | Availability, coverage, uptime, latency, cost per transaction/unit, auditability and interoperability |
| Typical programme | Cooperative incubation, SME development, business advisory, market linkage and enterprise finance | Rural roads, energy, telecoms, registries, shared data platforms and logistics systems |

The table is a strategic distinction, not a universal financing rule. Enterprise and infrastructure projects can use blended finance, grants, public funding or private capital in different combinations. The point is that their cash flows, risk allocation, asset lives and beneficiaries are usually different and should be analysed separately.

### 2.4 Where Symphony sits

Symphony is **not primarily a programme that develops physical infrastructure**. Nor is it merely a technical infrastructure provider selling databases or cloud services.

It combines two related roles:

- **Enterprise-development service:** It helps SMEs and cooperatives establish governance, manage projects and activities, keep records, operate more effectively and become institutionally ready.
- **Digital/institutional enterprise infrastructure:** It provides the shared operating and evidence rails through which those activities are recorded, governed, assessed and selectively shared.

This distinction resolves a potential positioning ambiguity. Symphony's customer-facing promise is about helping the enterprise work better and access opportunity. Its infrastructure value is the reason the same work can also become useful to lenders, government programmes, buyers, technical-assistance providers and downstream data systems.

---

## 3. The business problem and market thesis

### 3.1 The capability and information gap

Many rural and small enterprises already conduct real economic activity but lack consistent records, clear governance, documented authority, reliable bookkeeping and an evidence history that external institutions can understand.

Registration alone does not create a functioning enterprise. A cooperative may possess a registration certificate and a list of members yet still lack:

- Current governance and decision records.
- A clear operating structure and project plan.
- Member-to-project participation records.
- Site and land-use information.
- Production, procurement and inventory histories.
- Asset registers and maintenance records.
- Reliable cashbooks, receivables, payables and reconciliations.
- Buyer specifications, delivery and acceptance records.
- A traceable history of interventions, findings and improvements.

This creates a gap between formal identity and functioning enterprise formalisation. It also creates repeated transaction costs: every lender, programme, buyer or technical-assistance provider asks for similar information in a different format, often triggering another round of field visits, forms, spreadsheets and document requests.

### 3.2 The institutional problem

The institutions that want to finance, support or buy from these enterprises face a related but different problem:

- They cannot easily distinguish self-reported claims from corroborated or independently verified facts.
- They lack timely, structured operating data.
- They repeatedly collect the same information.
- They cannot always connect a reported outcome to its source records.
- They have difficulty monitoring activity between periodic programme reports.
- They often receive static documents rather than structured data that can be imported into existing systems.
- They must manage consent, purpose limitation, data access and assurance boundaries.

Symphony addresses the common root: the absence of a continuous enterprise operating and information infrastructure that creates useful source records as work happens.

### 3.3 Why this is commercially valuable

The same well-designed workflow creates value for both sides:

- The cooperative gets an easier way to run its organisation and business.
- The lender receives structured, permissioned information for its own assessment and monitoring.
- The government or development programme sees cohort progress, gaps and interventions.
- The TA provider receives a scoped task and can record work and findings.
- The buyer receives authorised supplier, production, batch, delivery and acceptance information.
- The impact team receives organised source data that can feed its IMM framework.

The primary paying customer may be an institution, but the platform must remain genuinely useful to the enterprise. If the cooperative experiences the system only as a donor reporting burden, adoption and data quality will deteriorate.

---

## 4. Product classification and boundaries

### 4.1 Recommended classification

**Enterprise Development and Evidence Infrastructure Platform**

**Service descriptor:** Enterprise Development and Institutional Readiness.

**Technical descriptor:** A project-centred enterprise operating system of record with systemic evidence governance and permissioned information exchange.

This classification expresses the complete proposition without claiming that Symphony is a bank, lender, buyer, independent auditor, full ERP, full IMM platform or full investment portfolio accounting system.

### 4.2 What Symphony is

Symphony is intended to be:

1. **The enterprise's operating workspace:** Governance, membership, projects, sites, activities, production, procurement, inventory, assets, commercial workflows and bookkeeping.
2. **The main enterprise data collection and evidence system of record:** Source records are captured in context and preserved with attribution, lifecycle, provenance, integrity, assurance and disclosure history.
3. **A systemic governance environment:** Governance, compliance and evidence controls are built into identity, data models, permissions, workflows, events and storage—not added only as a final review checklist.
4. **An enterprise development and readiness service:** It helps identify gaps, coordinate technical assistance, track remediation and produce evidence-informed business plans and readiness views.
5. **A controlled institutional exchange layer:** It produces purpose-limited projections and recipient-owned information packages for authorised stakeholders.
6. **A project and programme management environment:** It supports project setup, execution, activity attribution, milestones, resources, interventions, monitoring and portfolio-level views appropriate to the platform's scope.

### 4.3 What Symphony is not, at the initial stage

| Adjacent category | Why it is not the primary classification |
|---|---|
| IMM platform | Symphony captures and governs the source data that IMM systems need. It may later provide selected IMM functionality, but impact evaluation and full impact-management methodology are not the initial core product. |
| Financial investment portfolio management system | Symphony supports project, programme, pipeline and facility monitoring. It is not the lender's accounting-grade system for holdings, valuations, NAV, cash flows, loan servicing or investment books. |
| GRC suite | It provides governance, compliance and risk-enabling workflows for small enterprises, but does not claim to replace a mature enterprise-wide GRC suite. |
| Document management system | Documents are only one evidence type. Symphony governs structured assertions, events, transactions, observations, records, files and derived information. |
| ERP replacement | It includes important operating and bookkeeping workflows but should not claim parity with full enterprise ERP suites until scope and accounting controls support that claim. |
| Loan origination or core banking system | It can provide lender-facing information and workflow hand-offs, but it does not make credit decisions, disburse loans, hold client funds or service a lender's full loan book. |
| Marketplace or off-taker | It can coordinate buyer and supplier relationships, but it does not become the buyer or commodity trader by default. |

### 4.4 Relationship to IMM, PPM, PMS, GRC and evidence governance

| Discipline/category | Role in Symphony |
|---|---|
| Enterprise development | Primary service purpose |
| Enterprise operations | Core product capability |
| Evidence governance | Foundational, cross-cutting platform capability |
| Project management | Core operating discipline |
| Programme/project portfolio management (PPM) | Important institutional and cohort-level capability |
| Financial investment portfolio management | Adjacent integration/monitoring capability, not the full system of record |
| IMM | Downstream consumer of organised source data; potential future product expansion |
| GRC | Embedded governance, risk and compliance workflows, scaled to enterprise needs |
| ISO 31000 | A risk-management design reference, not a product category or certification claim |

The term **PMS** is ambiguous and should be avoided without qualification. Use *project/programme portfolio management* for programme oversight and *financial investment portfolio management* for capital portfolios.

### 4.5 Evidence governance is foundational, not the entire customer proposition

Evidence governance answers questions such as: who supplied this information, what does it relate to, when and how was it captured, what has happened to it, what assurance was performed, what limitations apply, and who may receive it?

But a trustworthy evidence store alone does not develop an enterprise. Symphony must manage the operating processes that create the evidence.

The platform's design principle should therefore be:

> A systematic onboarding and operating workflow backed by systemic governance, compliance and evidence controls.

- **Systematic** describes the ordered, repeatable onboarding process.
- **Systemic** describes controls that are inherent in the platform's architecture and apply across entities, records and workflows.

Examples of systemic controls include tenant isolation, actor authority, role-based permissions, purpose-bound disclosure, immutable or append-only event history where appropriate, evidence versioning, provenance capture, integrity checks, and controlled corrections and disputes.

Systemic controls do not make every submitted claim true. They make the origin, handling, status and limits of claims explicit and auditable.

---

## 5. The product's defining capability and enterprise journey

### 5.1 The defining capability

> **Turning under-documented cooperatives and enterprises into continuously evidenced, institutionally usable operating entities through real operating activities, trusted records and permissioned evidence that legitimate partners can reuse.**

This statement should be the strategic compass for product decisions, implementation priorities and website messaging.

### 5.2 The enterprise development pathway

1. **Identify and profile:** Person, enterprise, legal form, registration status, operating context, sites and stakeholders.
2. **Formalise appropriately:** Capture applicable identity, registration, authority, governance and compliance information without imposing requirements that do not apply to the legal form.
3. **Organise governance:** Officers, roles, meetings, minutes, decisions, policies, membership and delegations.
4. **Establish projects:** Project purpose, budget, sites, member participation, activity areas, financing relationships and operating assumptions.
5. **Operate the enterprise:** Production, procurement, inventory, assets, sales, delivery and financial recording.
6. **Generate source evidence:** Capture events and records at the point of work, with actor, time, project, location, subject, method and source context.
7. **Assess and improve:** Identify gaps, assign technical assistance, follow up, record findings and reassess readiness.
8. **Connect to opportunity:** Share authorised information with buyers, suppliers, programme sponsors and financing institutions.
9. **Continue monitoring:** Compare actual activity with plans, monitor commitments and preserve the evolving enterprise history.

### 5.3 Real operating activity is the source of evidence

For example, an African Bird's Eye chilli project should not generate only a baseline questionnaire and a final harvest report. The operating system should capture the chain of events:

| Business stage | Example source records |
|---|---|
| Project setup | Approved project, budget, site associations, member assignments, land-use authority |
| Procurement | Requisition, approval, quotation, purchase order, receipt, supplier invoice |
| Production | Crop plan, seed/seedling record, planting, irrigation, field activity, input application |
| Assets | Equipment quotation, installation, commissioning, custody, maintenance, downtime |
| Harvest | Harvest event, member/plot attribution, weight, date, weighing evidence |
| Post-harvest | Drying, sorting, grading, losses, quality checks, batch genealogy |
| Aggregation | Stock lots, warehouse receipt, stocktake, dispatch |
| Buyer transaction | Specification version, order, inspection, delivery, acceptance/rejection |
| Finance | Invoice, receivable, payment evidence, cashbook, bank/mobile-money reference, reconciliation |
| Development support | Training attendance, field visit, finding, action plan, intervention and follow-up |

The system must preserve distinctions between events. A purchase is not proof that an input was applied; an issue is not proof of application; a delivery note is not proof of buyer acceptance; an invoice is not proof of payment.

This event-level discipline makes the records more useful to the enterprise and more defensible to institutions.

---

## 6. Onboarding as the strategic data-capture engine

### 6.1 Why onboarding does the heavy lifting

For a small cooperative, onboarding is not merely account creation. It is the first structured opportunity to establish the enterprise's identity, governance, members, operating context, sites, projects, initial records, evidence sources and stakeholder permissions.

If onboarding is designed only as a long form followed by a document-upload checklist, Symphony will collect fragmented data and create a poor first experience.

Instead, onboarding should be designed as a guided enterprise setup process that produces immediate operational value and a usable initial evidence baseline.

The onboarding design must answer two questions simultaneously:

- **For the cooperative:** What do I need to do next to run my organisation or project better and access opportunities?
- **For the institution:** What structured, traceable information has been captured, what is its status, what remains unknown, and what can be responsibly used?

### 6.2 Progressive, assisted and purpose-led onboarding

The recommended pattern is **progressive onboarding**, not a single exhaustive questionnaire.

**Stage 1 — Start with the enterprise's purpose**

Ask what the organisation is trying to do: operate a cooperative, run a production project, aggregate produce, access a buyer, apply for finance, receive technical assistance or improve governance. This selects the relevant workflow and data requirements.

**Stage 2 — Establish identity and legal form**

Capture the enterprise name, type, registration status, identifiers where applicable, operating location, contact details and authorised representatives. Keep person identity, enterprise identity, legal form, registration status, account and tenant distinct.

**Stage 3 — Build the governance profile**

Capture officers, roles, authority, membership structure, by-laws/constitution, meeting records and relevant decisions. Where meeting audio in Nyanja or Chewa is used, preserve the original audio and language metadata; machine transcription, translation and decision extraction must be reviewed by an authorised human before formal effect.

**Stage 4 — Establish members and participation**

Capture member profiles and the cooperative's roster. Member enrolment must not silently create a project, site, plot or project assignment. A cooperative project is created and members are explicitly assigned to it. The V5 model allows one project to span multiple non-contiguous member farms and one site to support multiple projects.

**Stage 5 — Establish sites and operating context**

Capture site boundaries or locations, land-use authority, water sources, infrastructure, assets and relevant constraints. Use maps and guided site capture where practical, with an assisted field-agent route for users who cannot complete it themselves.

**Stage 6 — Create the first real project**

Set up the project, value chain, objectives, planned activities, budget, sites, members, production assumptions, required inputs, expected outputs and buyer/financing relationships. Clearly distinguish confirmed agreements from discussions or assumptions.

**Stage 7 — Seed the operating system**

Help the cooperative create its first member register, project plan, crop/activity calendar, asset list, opening inventory, cashbook and procurement workflow. Do not ask for data that can be imported, captured from a document, or reused with appropriate permission.

**Stage 8 — Generate a readiness and action view**

Show what is complete, what is self-declared, what is supported, what has been platform-validated, what has been observed, what has been independently verified, what is stale or disputed, and what needs attention. Present gaps as achievable tasks with a clear benefit to the cooperative.

**Stage 9 — Enable controlled sharing**

Ask for purpose-specific permission and agreement before sharing defined information with a named stakeholder. Generate a stakeholder-specific projection or export package, not unrestricted access to the cooperative's tenant.

### 6.3 Onboarding should produce immediate value

The cooperative should see useful outputs as it progresses, not wait until every evidence item is verified.

Examples of immediate outputs:

- A usable cooperative profile and member register.
- A governance calendar and list of upcoming obligations.
- A project workspace and operating plan.
- A site and asset register.
- A first production or service plan.
- A procurement and inventory workflow.
- A simple cashbook and management summary.
- A list of missing documents and unresolved issues.
- A readiness view against a selected programme or financing destination.
- A shareable, permissioned enterprise profile.

The interface should never imply that a partially completed or self-declared profile is fully verified. The user-facing benefit and the assurance status must be shown together.

### 6.4 Data design principles

1. **Capture once, reuse with permission:** Avoid asking the cooperative to re-enter the same fact for each programme or lender.
2. **Capture in context:** Attach each record to the correct enterprise, project, site, activity, member, asset or transaction.
3. **Separate source from derived data:** Reports, indicators, scores and projections must be traceable to their source records and transformations.
4. **Record uncertainty:** Unknown, not applicable, not yet collected, declared absent and verified absent are different states.
5. **Preserve assurance distinctions:** Self-attested, document-supported, platform-validated, internally verified, externally confirmed and independently verified are not interchangeable.
6. **Make corrections auditable:** Do not silently overwrite source facts; preserve versions, corrections, reasons and responsible actors.
7. **Collect only useful data:** Each field should have a clear operational, legal, assurance or stakeholder purpose.
8. **Design for offline work:** Field capture must tolerate intermittent connectivity, delayed synchronisation, duplicate submissions and conflict resolution.
9. **Use assisted digital channels:** Cooperative officers, field agents and authorised service providers can help capture information without taking ownership of the cooperative's source claims.
10. **Make consent and disclosure explicit:** Data access is purpose-limited, role-based, auditable and restricted to the minimum information needed.

---

## 7. Evidence, validation and verification

### 7.1 Three different questions

These terms should be defined consistently in the product, operating procedures and website.

**Validation — Is the data well-formed and internally consistent?**

Examples:
- Required fields are present.
- Dates and quantities are in valid ranges.
- Member totals reconcile with roster records within an expected tolerance.
- A transaction references a valid project and supplier.
- A file is readable and has the expected format.
- A submitted record does not duplicate an existing record.

Validation can often be automated. It does not prove the underlying claim is true.

**Verification — Does the claim correspond to the relevant source, observation or independent check?**

Examples:
- A field agent checks a sample of the member roster.
- An authorised officer confirms a meeting resolution against signed minutes.
- A verifier inspects an installed irrigation asset.
- A buyer confirms accepted delivery quantities.
- A bank statement is reconciled to a recorded payment.

Verification must record who performed it, their authority and independence, the method, criteria, evidence examined, scope, date, result and limitations.

**Evidence governance — Can the record's origin, handling, status and permitted use be established?**

This includes provenance, custody, integrity, versioning, retention, disclosure and correction history. A cryptographic digest can help detect file alteration; it cannot prove that the content was true when first captured.

### 7.2 Assurance labels must not be collapsed into one green tick

Recommended evidence states include:

- Self-attested / asserted.
- Document-supported.
- Platform-validated.
- Cooperative-internally verified.
- Field-observed.
- Externally confirmed.
- Independently verified.
- Disputed.
- Stale, expired or superseded.

A member upload is not independent verification. A cooperative officer's check is not independent verification. A platform validation is not a factual audit. The platform must not automatically upgrade assurance because a file was uploaded, accepted or included in a report.

### 7.3 Evidence governance as systemic architecture

Symphony's architecture should make evidence governance systemic:

- Actor and organisational authority are explicit.
- Tenant and project boundaries are enforced.
- Source records and derived views are distinguishable.
- Evidence has identity, version, provenance and lifecycle.
- Integrity checks and custody events are recorded.
- Corrections and disputes preserve the prior record and decision history.
- External disclosure is purpose-bound and audited.
- Recipient-facing information is generated through controlled projections or packages.
- The receiving institution can inspect source coverage, freshness, report definition/version, assurance status and limitations.

This is consistent with the V5 BRD's emphasis on source attribution, provenance, derivation, acquisition, custody, integrity, assurance, correction, dispute, retention, disclosure and export.

---

## 8. Tools and market references: what Symphony can learn

The following products are useful comparators, but they solve different parts of the workflow. They should not be treated as direct substitutes for Symphony.

### 8.1 KoboToolbox — strong field collection instrument

KoboToolbox is a capable data-collection platform. It supports form design, XLSForm, skip logic, validation rules, multiple languages, media and GPS, offline web forms and KoboCollect, submission review, exports and APIs [2][3][4].

**Strengths**
- Mature field data collection and enumerator workflows.
- Offline capture and later submission.
- Flexible forms, calculations, skip logic and translations.
- Media, GPS and structured survey data.
- Exports and APIs for integration with external systems.

**Limitations relative to Symphony's intended role**
- It is primarily a form and data-collection workflow, not a complete cooperative operating and bookkeeping system.
- A survey submission does not itself create a persistent enterprise operating model with members, projects, sites, activities, assets, stock, transactions and governance.
- Form-level validation cannot establish that a claim is factually true.
- Data collected across multiple forms can require additional integration, identity resolution and data modelling to create a longitudinal enterprise record.
- A completed form is not automatically a governed evidence chain with source authority, custody, independent assurance, disputes, correction history and purpose-bound disclosure.
- Its built-in reporting is not a replacement for an enterprise's operational records or a lender's portfolio system; advanced analysis and system workflows may require external tools and integration.

These are not defects in KoboToolbox; they are boundaries of its primary purpose. It is excellent for structured surveys and field collection. Symphony needs a wider system of record.

**Recommended use:** Keep KoboToolbox as an optional specialist collection channel or field instrument where it is efficient. Integrate records through stable identifiers, schema mapping, provenance-preserving imports and explicit source/assurance labels. Do not make Kobo the canonical enterprise system of record if Symphony is intended to own the ongoing enterprise data model.

### 8.2 60 Decibels — listening, outcome research and benchmarking

60 Decibels is a tech-enabled impact measurement and customer/beneficiary research service. Its Lean Data approach commonly uses phone-based interviews, agreed metrics, trained research assistants, data cleaning, analysis, reports and benchmarks [5].

**What it contributes**
- Directly captures the experiences of customers, workers or beneficiaries.
- Combines quantitative and qualitative questions.
- Uses standardised questions to support benchmarking.
- Produces independent feedback that can test whether the enterprise or programme is delivering value.

**What it is not:** It is not a substitute for day-to-day enterprise bookkeeping, project operations or transaction-level evidence capture. A periodic beneficiary interview can reveal whether farmers feel their incomes improved; it cannot replace the production, sales, cost and payment records needed to understand enterprise performance.

**Recommended relationship:** Symphony should make its structured operating data and participant records available, with appropriate consent, to support 60 Decibels-style research. Survey findings should be linked to the relevant enterprise, programme, cohort and time period without being confused with operational source records.

### 8.3 Sopact — connected participant and programme records

Sopact positions its platform around AI-native data collection, case management, impact measurement and program intelligence. Its public product description emphasises connecting forms, files, feedback and follow-up to a persistent participant or partner record, from baseline through exit, with configured analysis and source-backed review [6].

**What it contributes**
- Longitudinal participant or programme records.
- Connected intake, files, notes and follow-ups.
- Baseline-to-exit tracking.
- Configurable collection and analysis workflows.
- A closer link between case management and impact reporting than a standalone survey tool.

**Boundary relative to Symphony:** Sopact is a useful reference for participant-centric longitudinal data and programme workflows. Symphony's intended system of record extends further into the enterprise's own governance, projects, sites, operational transactions, production, inventory, assets and bookkeeping. Symphony should integrate with specialist IMM platforms rather than assume it must replace them at launch.

### 8.4 Hiveonline / myCoop.online — a close sector comparator

Hiveonline is a particularly relevant comparator because it works with smallholder farmers, savings groups and cooperatives, linking digital records to financial services, markets, inputs and development programmes. Its public materials describe digital financial solutions, farmer/community records and commercial connections [7]. Rabobank Foundation's 2025 account describes myCoop.online as supporting crop planning, cooperative governance, financial recordkeeping, market access and mobile money for farmer groups [8].

**What it demonstrates**
- Low-friction digital recordkeeping can help groups create a usable financial and commercial history.
- One trusted group representative or agent can support communities where smartphone access and digital literacy are uneven.
- Operational data can support links to lenders, buyers and input providers.
- Commercial and financial services may create revenue beyond software licensing.

**Positioning implication:** Hiveonline validates the relevance of combining cooperative operations, trusted records and financial/market linkages. Symphony should differentiate through its explicit enterprise operating and evidence-governance model, project/site/member attribution, systematic onboarding, assurance distinctions, source-side controlled projections and its role as the enterprise's main operating system of record. This is a positioning hypothesis to test through competitive research, not a claim that Hiveonline lacks any particular capability.

### 8.5 Vanta and Drata — evidence automation and continuous control monitoring

Vanta and Drata are useful references for how evidence collection and compliance can become systemic rather than a periodic manual exercise. Vanta describes integrations, scoping, policy management, document/evidence collection and automated monitoring [9]. Drata describes continuous evidence collection, control testing, shared control mapping, ownership and auditor collaboration [10].

**What Symphony can learn**
- Define controls and evidence requirements once, then reuse them across applicable frameworks or institutional destinations.
- Automate evidence collection where source systems can provide reliable data.
- Monitor for stale, missing or failed controls rather than waiting for annual review.
- Assign clear owners and remediation actions.
- Present evidence with the control or requirement it supports.
- Make assurance status and exceptions visible.

**Important difference:** Vanta and Drata focus on technology/security compliance environments with integrations to systems such as identity providers, cloud services and HR tools. Symphony's evidence sources are more varied and often originate in physical field activity, cooperative governance, paper records, transactions, member participation and agricultural production. Their continuous-compliance patterns are useful design inspiration, not a direct feature-for-feature template.

### 8.6 Comparator summary

| Reference | Primary strength | What Symphony should learn | What it does not replace for Symphony |
|---|---|---|---|
| KoboToolbox | Offline-first forms and field data collection | Flexible collection, enumerator workflows, GPS/media, API/export | Enterprise operating system and longitudinal transaction record |
| 60 Decibels | Customer/beneficiary voice and impact research | Standardised interviews, mixed methods, benchmarks | Operational bookkeeping and source-event capture |
| Sopact | Participant/case management and impact data | Persistent participant records and baseline-to-exit workflows | Full enterprise project/site/asset/stock/financial operating model |
| Hiveonline | Cooperative/farmer digital finance and market linkage | Low-friction rural adoption, trusted records and ecosystem partnerships | A substitute for Symphony's intended differentiated architecture cannot be assumed; compare specific capabilities in procurement/field research |
| Vanta / Drata | Automated evidence and continuous compliance | Control mapping, automated collection, ownership and remediation | Physical-field and cooperative enterprise operations |

---

## 9. Website strategy: the SME/cooperative is the hero

### 9.1 Core design principle

The website should be designed **from the SME/cooperative's point of view**, while making the institutional value unmistakable.

The first impression should not be a lender dashboard, a compliance score, an impact framework or a cryptographic evidence diagram. It should show an enterprise owner or cooperative officer getting organised, running their work and becoming ready for opportunity.

The institutional subtext should then make clear that the same workflow creates structured, traceable information that lenders, DFIs, government programmes, buyers and TA providers can use to improve their own processes.

The website must communicate two propositions in one coherent story:

- **For the enterprise:** “Run your cooperative or business better, keep everything organised, and become ready for opportunities.”
- **For institutions:** “Work with enterprises through structured, permissioned, traceable information instead of fragmented forms, repeated site visits and disconnected reports.”

### 9.2 Recommended homepage architecture

**Hero section**

Headline:

> **Run your enterprise. Build your track record. Get ready for opportunity.**

Supporting copy:

> Symphony helps cooperatives and growing businesses organise their people, projects, operations and records in one place—so the work they do every day builds a trusted business history they can use to engage buyers, lenders and development partners.

Primary call to action: **See how it works**  
Secondary call to action: **For institutions and programme partners**

Hero visual: A real cooperative workspace, not a generic analytics dashboard. Show a member/project overview, a field activity, a simple cashbook or production workflow, and a visible “Your progress” panel. Avoid displaying a fabricated credit score or implying that the platform guarantees finance.

**Section 2 — The everyday problems**

Use familiar enterprise problems:
- Member lists in notebooks and spreadsheets.
- Meeting decisions that are hard to retrieve.
- Production and input records scattered across phones.
- Unclear project costs and cash position.
- Repeatedly submitting the same documents.
- Buyers and lenders asking for information that takes weeks to assemble.

Each problem should lead to a concrete Symphony workflow.

**Section 3 — One guided journey**

Show the enterprise journey as a visual, progressive sequence:

1. Set up your cooperative or business.
2. Organise members, officers and decisions.
3. Set up projects, farms/sites and activities.
4. Plan production, inputs and costs.
5. Record purchases, stock, assets and sales.
6. Keep your books and track performance.
7. Build your evidence and readiness profile.
8. Share selected information with a buyer, lender or programme—with permission.

This is the central product demonstration. It should feel achievable, not like a compliance audit.

**Section 4 — What the enterprise gets**

Use product screenshots or a clickable guided prototype to show:
- A clean enterprise home page.
- Member and governance management.
- Project and site workspace.
- Activity calendar and field capture.
- Procurement and inventory.
- Asset register.
- Cashbook and management summary.
- Readiness tasks and progress.
- Shareable enterprise profile.

**Section 5 — The “same work, more value” reveal**

This is the key aha moment:

> **The records you keep to run your business can also help others understand and support it.**

Show one source record flowing into different authorised outputs:

- A harvest record helps update stock and production performance.
- The same record contributes to an authorised buyer supply projection.
- A lender receives a permissioned operating summary.
- A programme manager sees an aggregated cohort indicator.
- An IMM platform receives the structured indicator data it needs.

Explain that the stakeholder sees only the approved projection or package, not unrestricted access to the cooperative's workspace.

**Section 6 — Institutional benefits, from the enterprise lens**

Use role-based cards or tabs:

- **DFIs and lenders:** Better-prepared enterprise information, traceable source records, faster review and post-finance monitoring.
- **Government and development programmes:** Cohort visibility, intervention tracking, evidence-backed milestones and more consistent reporting.
- **Technical-assistance providers:** Clear assignments, baseline gaps, action plans, findings and follow-up.
- **Buyers and off-takers:** Production visibility, supplier coordination, specification management, batch and delivery evidence.
- **Impact teams and funders:** Structured data exports, source lineage and clearer links between activity, output and outcome indicators.

Do not promise that Symphony approves loans, guarantees repayment, certifies impact or independently verifies every claim.

**Section 7 — Trust built into the work**

Explain in plain language:
- Records show who entered them and when.
- Supporting documents and observations stay linked to the relevant work.
- Corrections do not silently erase history.
- Verification status is clear.
- Sharing is controlled by purpose and permission.
- The cooperative remains the source of its records.

Use a simple “Declared → Supported → Checked → Independently verified” explainer, with caveats that these are different assurance levels and not every record needs independent verification.

**Section 8 — Proof and invitation**

Use a pilot story, cooperative journey, sample workflow or demonstrable prototype. Clearly distinguish live pilot evidence from illustrative screens. Invite enterprises to start or request assisted onboarding; invite institutions to discuss programme deployment and integrations.

### 9.3 Website information architecture

| Page | Primary audience | Job |
|---|---|---|
| Home | Enterprise first; institutional secondary | Explain the promise and reveal the shared value |
| For Cooperatives | Cooperatives and farmer organisations | Show the full cooperative journey and daily workflows |
| For SMEs | SMEs, sole proprietors and agribusinesses | Show business operations, records and readiness |
| How It Works | All | Explain onboarding, operations, evidence and controlled sharing |
| Product | Enterprise users | Show product capabilities through task-based examples |
| For Institutions | DFIs, lenders, government, programmes | Explain pipeline, data quality, monitoring, TA and integration benefits |
| For Buyers | Buyers and off-takers | Explain supplier, production, quality and delivery workflows |
| Trust & Data Governance | Institutions and enterprise leaders | Explain permissions, provenance, assurance, privacy and exports |
| Stories / Pilot | All | Demonstrate actual results and learning |
| Contact / Start | All | Route users to enterprise onboarding or institutional engagement |

### 9.4 Visual and interaction direction

- Use photography and illustrations rooted in real African enterprise activity, but avoid patronising “poverty” imagery.
- Make the cooperative officer, farmer and SME owner the protagonist.
- Use a warm, confident, modern visual system with clear typography, generous spacing and high-contrast actions.
- Use progressive disclosure: simple tasks first, advanced governance and evidence details when needed.
- Make the product look like a practical business workspace, not a donor compliance portal.
- Design mobile-first and low-bandwidth. Compress images, avoid autoplay video, provide lightweight page variants and keep essential workflows usable on low-cost Android devices.
- Support offline capture and clear synchronisation states in the product experience.
- Use local-language support where appropriate, especially in assisted onboarding and field workflows.
- Make stakeholder views visually distinct from the enterprise workspace without implying that stakeholders have direct access to source records.

### 9.5 Suggested homepage wireframe

```text
┌─────────────────────────────────────────────────────────────────┐
│ SYMPHONY       Cooperatives  SMEs  How it works  Institutions    │
├─────────────────────────────────────────────────────────────────┤
│ RUN YOUR ENTERPRISE. BUILD YOUR TRACK RECORD.                    │
│ GET READY FOR OPPORTUNITY.                                       │
│                                                                  │
│ Organise people, projects, operations and records in one place. │
│ [See how it works] [For institutions]                            │
│                                                                  │
│  [Enterprise workspace visual: members / project / cashbook]     │
├─────────────────────────────────────────────────────────────────┤
│ THE EVERYDAY CHALLENGE                                            │
│ Scattered records → repeated requests → missed opportunities     │
├─────────────────────────────────────────────────────────────────┤
│ ONE GUIDED ENTERPRISE JOURNEY                                     │
│ Set up → Organise → Plan → Operate → Record → Get ready → Share  │
├─────────────────────────────────────────────────────────────────┤
│ YOUR BUSINESS WORKSPACE                                           │
│ Members | Projects | Production | Stock | Assets | Books          │
├─────────────────────────────────────────────────────────────────┤
│ SAME WORK. MORE VALUE.                                             │
│ Enterprise record → permissioned lender / buyer / programme view  │
├─────────────────────────────────────────────────────────────────┤
│ HOW PARTNERS BENEFIT                                               │
│ Lenders | Government | TA providers | Buyers | Impact teams       │
├─────────────────────────────────────────────────────────────────┤
│ TRUST BUILT INTO EVERY WORKFLOW                                    │
│ Source | Status | History | Permission | Export                   │
├─────────────────────────────────────────────────────────────────┤
│ PILOT STORY / RESULTS / GET STARTED                                │
└─────────────────────────────────────────────────────────────────┘
```

---

## 10. Stakeholder value and data reuse

### 10.1 The enterprise is the primary user; the institution may be the payer

The user experience and commercial model should not be confused.

The cooperative must find direct, recurring value in the system or it will not maintain accurate records. The institution pays because the platform improves the efficiency and quality of its own processes.

The design should therefore avoid making the cooperative perform extra reporting work solely for a funder's dashboard. The same data should serve the cooperative's own operating needs first, then be reused for authorised external purposes.

### 10.2 Stakeholder process improvements

| Stakeholder | Current friction | Symphony-enabled improvement |
|---|---|---|
| Cooperative / SME | Fragmented records, weak bookkeeping, repeated forms | One operating workspace, structured source records and reusable enterprise profile |
| DFI / lender | Repeated due diligence requests and inconsistent documents | Permissioned evidence packages, structured enterprise information and ongoing monitoring projections |
| Government programme | Spreadsheet-based cohort monitoring and inconsistent field reports | Cohort views, intervention tracking, milestones and consistent indicator exports |
| TA provider | Unclear baseline, scattered assignments and weak follow-up | Scoped work queues, identified gaps, action plans and documented findings |
| Buyer / off-taker | Uncertain supply, inconsistent supplier information and delivery records | Authorised crop-cycle, production, quality, batch and delivery projections |
| IMM provider / impact team | Disconnected surveys and operational data | Structured indicators, longitudinal enterprise records and traceable source lineage |
| Equipment supplier / financier | Incomplete site, asset and applicant information | Site assessment, technical design, quotation, installation and asset lifecycle evidence |

### 10.3 Export and integration before replacing downstream systems

Symphony should not require every institution to abandon its existing IMM, loan, ERP, CRM, programme or BI platform.

It should provide clean, documented and versioned outputs:

- CSV/XLSX for practical operational transfer.
- JSON and API endpoints for structured integration.
- Purpose-specific evidence packages containing source references, provenance, integrity metadata, status and limitations.
- Versioned indicator exports mapped to agreed frameworks.
- Recipient-side projections that do not expose the source tenant.

A stakeholder should be able to answer: what data is included, from which source, for what period, under what definition, with what assurance, how fresh it is and what limitations apply.

---

## 11. Business model and revenue architecture

### 11.1 Multi-sided platform

Symphony is a multi-sided B2B2B platform. The enterprise is the principal daily user and beneficiary; institutions may fund adoption and pay for programme or portfolio services; commercial partners may pay for workflow and connectivity services.

### 11.2 Revenue streams

| Customer / payer | Value | Possible revenue model |
|---|---|---|
| Cooperative / SME | Operating, governance, bookkeeping and evidence workspace | Subscription, tiered SaaS or enterprise service fee |
| Development agency / government programme | Onboarding, programme deployment, cohort monitoring and TA coordination | Programme contract, implementation fee and institutional licence |
| DFI / lender / fund | Permissioned enterprise information, pipeline visibility and monitoring | Institutional licence, portfolio workspace or contracted integration |
| Buyer / off-taker | Supplier coordination, production visibility and delivery workflows | Buyer subscription or service agreement |
| TA provider / verifier | Work queues, assigned interventions and evidence submission | Provider licence or sponsor-funded service |
| Equipment supplier / financier | Site, asset, quotation, installation and lifecycle workflows | Partner subscription or contracted service |

These are potential models, not representations of existing signed contracts or revenue.

### 11.3 Three stages of commercial development

**Stage 1 — Institution-funded adoption**

An NGO, government programme, DFI or development agency funds onboarding and access while enterprises build operating habits and receive technical assistance. This reduces the initial affordability barrier.

**Stage 2 — Enterprise subscription embedded in operations**

As cooperatives and SMEs operate real commercial projects, platform fees become a transparent operating cost in their budgets. Where appropriate, these costs may be included in a financing request, subject to lender approval and facility rules. Financing must not be assumed.

**Stage 3 — Ecosystem and institutional revenue**

Enterprises increasingly pay for core services. Buyers, lenders and programmes pay for their own workflows, integrations and monitoring services. Symphony earns from multiple sides of the ecosystem rather than relying solely on donor-funded onboarding.

### 11.4 Pricing principle

Do not charge rural cooperatives for evidence governance as though it were an abstract compliance product. Sell the practical operating value—better organisation, records, planning, stock control, bookkeeping, buyer readiness and access to opportunities. The evidence governance capability should be visible as trust and reuse, not a separate burden placed on the cooperative.

---

## 12. Rufunsa Hub as validation, not product identity

The Rufunsa Cooperative Development Hub is a practical deployment and validation environment for the wider Symphony platform. The four-cooperative, six-month pilot should test whether the platform can help real enterprises organise, operate, keep records, generate traceable evidence, address deficiencies and engage with commercial and institutional partners.

The Hub is not the market definition of Symphony. The platform must be capable of supporting enterprises beyond Rufunsa, beyond four cooperatives and beyond one agricultural value chain.

Pilot success should include evidence of:
- Successful onboarding and enterprise identity resolution.
- Governance and membership records being maintained.
- Projects, sites and member participation correctly represented.
- Real operational records captured across the chosen value chain.
- Useful bookkeeping and management summaries.
- Evidence provenance and assurance status being understandable.
- Technical assistance gaps being translated into completed actions.
- Permissioned stakeholder outputs being usable.
- Reduced duplication or effort for at least one institutional workflow.
- Continued enterprise use because the workspace is valuable to the cooperative itself.

Profitability within the six-month pilot should not be the only success criterion. The pilot should demonstrate operating discipline, evidence generation, enterprise capability and institutional usability.

---

## 13. Product roadmap implications

### 13.1 Build first: enterprise value and data foundations

1. Enterprise identity, legal form and authority.
2. Cooperative governance, membership and project assignment.
3. Project/site/activity attribution.
4. Onboarding and document/source capture.
5. Production, procurement, inventory and asset workflows.
6. Bookkeeping and cash management.
7. Evidence lifecycle, provenance, assurance, correction and dispute.
8. Permissioned exports and stakeholder projections.
9. Offline field capture and synchronisation.

### 13.2 Build next: institutional workflow efficiency

1. Programme cohorts and project portfolio views.
2. Technical assistance and remediation workflows.
3. Buyer and supplier workflows.
4. Lender-facing information packages and post-disbursement monitoring.
5. Indicator mapping and structured data exports.
6. API integrations with existing institutional systems.
7. More sophisticated enterprise readiness and performance analytics.

### 13.3 Defer until validated

- Full IMM platform functionality and impact attribution/evaluation.
- Full financial investment portfolio accounting, NAV and loan servicing.
- Automated underwriting or credit decisions.
- Full marketplace transaction settlement.
- Broad enterprise GRC suite functionality.
- Large-scale physical infrastructure ownership or financing.

This sequencing protects the core thesis: first make enterprise operations and source records genuinely useful; then expand institutional intelligence and downstream management capabilities.

---

## 14. Positioning and messaging

### 14.1 Primary positioning statement

> **Symphony is an Enterprise Development and Evidence Infrastructure Platform that helps under-documented cooperatives and SMEs organise and run their businesses, build a reliable operating history and become ready to engage buyers, lenders and development partners.**

### 14.2 Supporting explanation

> Through one guided enterprise workspace, Symphony connects governance, members, projects, sites, production, procurement, inventory, assets, bookkeeping and commercial activity. The work enterprises already do creates structured source records with clear provenance, status and permission controls. With the enterprise's authority, those records can be shared as useful information for institutional assessment, programme monitoring, technical assistance, buyer coordination and downstream impact systems.

### 14.3 Short tagline options

Preferred:
> **Run better. Build your track record. Unlock opportunity.**

Alternatives:
- **Your enterprise, organised and ready for what’s next.**
- **Turn everyday business activity into a track record institutions can understand.**
- **Build your business. Keep your records. Open the door to opportunity.**

### 14.4 Institutional value proposition

> Symphony helps institutions work with under-documented enterprises through structured, permissioned and traceable information generated from real operating activity—reducing repeated data collection, improving programme visibility and supporting more efficient assessment and monitoring.

### 14.5 Claims to avoid

- “Symphony makes cooperatives bankable.” Prefer “supports investment readiness and institutional assessment.”
- “Symphony verifies every record.” Prefer explicit assurance labels and scope-bounded verification.
- “Symphony guarantees finance.” It does not.
- “Symphony measures impact automatically.” It captures source data and can support indicator generation; impact measurement requires a defined framework and methodology.
- “Symphony is a complete IMM/PMS/ERP/GRC system.” Do not claim full category parity.
- “Blockchain proves the data is true.” Cryptographic integrity can help detect alteration; it cannot establish the truth of the original assertion.
- “A lender can see the cooperative's records.” Say the lender receives only an authorised, purpose-limited projection or package.

---

## 15. Strategic conclusions and decisions

1. **Keep the enterprise as the hero.** The product must first solve the cooperative's everyday operating problems.
2. **Position Symphony as enterprise development supported by digital/institutional infrastructure.** Do not confuse this with macro physical infrastructure development.
3. **Make onboarding the data and value engine.** It should establish the enterprise's working identity, governance, members, projects, sites, operating context and first useful records through progressive, assisted workflows.
4. **Make systemic governance invisible in the sense of low-friction, but explicit in status and accountability.** The enterprise should not have to become an evidence specialist to benefit from the platform.
5. **Make source data the system of record.** Dashboards, indicators, scores and exports are derived views with traceability to source records.
6. **Treat validation and verification as different assurance activities.** Neither should be confused with provenance or cryptographic integrity.
7. **Make institutional value concrete.** Show how each stakeholder can reduce its own process cost and improve its decisions using authorised data.
8. **Integrate before replacing.** Provide clean export packs and APIs for existing IMM, loan, programme, ERP and BI systems.
9. **Use project/programme portfolio management as the current management discipline.** Do not claim to be a full financial investment PMS.
10. **Treat Rufunsa as validation of the scalable platform.** The pilot proves the method; it is not the whole market.

### Final thesis

Symphony develops enterprises by giving them the practical operating tools, workflows and support they need to become better organised and more capable. It develops enterprise infrastructure by making those workflows part of a common digital and institutional system of record—with systemic governance, evidence controls and permissioned exchange.

The two roles reinforce each other. Enterprise operations generate the data; systemic evidence governance makes that data traceable and appropriately reusable; readiness and programme workflows turn it into action; and controlled information exchange allows institutions and commercial partners to engage more efficiently.

**The hero is the enterprise. The engine is its operating workflow. The differentiator is systemic evidence governance. The institutional value is reusable, permissioned information.**

---

## References and further reading

The sources below support the conceptual framing and competitor descriptions. Product descriptions are based on public materials and should be rechecked during procurement or competitive due diligence.

1. North-South Institute, *The Center for Entrepreneurship & Enterprise Development (CEED)* — enterprise development definition and support mechanisms: https://www.nsied.org/the-center-for-entrepreneurship--enterprise-development-ceed.html
2. KoboToolbox, *Introduction to KoboToolbox* — form design, data collection, analysis and exports: https://support.kobotoolbox.org/welcome.html
3. KoboToolbox, *Data collection with KoboToolbox* — web forms, KoboCollect and offline collection: https://support.kobotoolbox.org/data-collection-tools.html
4. KoboToolbox, *Getting started with the API* — API access and automated exports: https://support.kobotoolbox.org/api
5. 60 Decibels, *FAQs* — Lean Data, phone-based research, mixed methods and benchmarks: https://60decibels.com/faqs/
6. Sopact, *AI-Native Case Management & Impact Measurement* — persistent participant records, intake, files, feedback and follow-up: https://www.sopact.com/
7. Hiveonline, *Digital Financial Solutions* — farmer, community and financial ecosystem positioning: https://www.hivenetwork.online/
8. Rabobank Foundation, *Hiveonline’s Digital Platform Enhances Cooperative Farming and Financial Inclusion in Kenya* (23 September 2025): https://www.rabobank.nl/en/about-us/rabofoundation/project/011498941/hiveonlines-digital-platform-enhances-cooperative-farming-and-financial-inclusion-in-kenya
9. Vanta, *Vanta Capabilities* — integrations, evidence, policies and compliance monitoring: https://www.vanta.com/features
10. Drata, *Achieve Continuous Compliance* — evidence collection, control testing and framework mapping: https://drata.com/products/compliance
11. ISO, *ISO 31000:2018 Risk management — Guidelines* — principles and guidance; not a certifiable standard: https://www.iso.org/standard/31000
12. ISO, *ISO/DIS 31000* — draft third edition under development as of December 2026: https://www.iso.org/standard/88574.html
13. GIIN, *Impact Measurement and Management* — impact investing IMM resources: https://thegiin.org/imm/
14. W3C, *PROV Overview* — provenance model and standards: https://www.w3.org/TR/prov-overview/
15. W3C, *PROV-DM: The PROV Data Model*: https://www.w3.org/TR/prov-dm/
16. Symphony, *SYMPHONY V5 Business Requirements Document v2.0 Revised Draft*, 15 December 2026 — controlling product business-scope reference supplied with Prototype.zip.
17. Symphony, legacy conceptual prototype under `Prototype/src/` — journeys and domain concepts used as product-intent evidence, not as the target implementation architecture.

---

## Document control note

This document is a strategic business and product-positioning artefact. It does not replace the Symphony BRD, PRS, SDD, legal advice, data-protection assessment, assurance policy, or commercial agreements. Claims about current implementation should be checked against the deployed product and approved requirements before publication.
