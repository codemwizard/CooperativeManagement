Let me emphasise something I've said already but cannot be over emphasised. Symphony is architected and designed for one foundational schema driving most of the revenue streams. The evidence governance used should be able to map to any industry, not just agriculture. I don't want you to start considering other industries but instead use this to realize that Syphony uses projections to satisfy what the upstream stakeholders value. For example, as an extreme case, if the initial cohort meets all the regulatory requirements of its activities and the operations are adequately captured on onboarding, then just that one onboarding process could cover almost any of the classifications of Green Taxonomy as defined in the ZGFT act. I say this to emphasise that based on this design and architecture, Symphony has the potential to compete with any of the platforms favorably just by making sure it has a onboarding workflow process that prioritizes making capturing the evidence in a smooth, simplified but effective way such that it can be done at great scale. And this is achieved by having the current implementation making every member enrolled into the cooperative automatically creating a sole-proprietary account for the member that allows them to self onboard data such that any one can do it from a smart phone, but that data is labeled self-attestation requiring internal field agent to verify. This information is to let you understand that every other competitor platform can easily be plugged into Symphony creating a partnership. Also, the absence of a particular competitory platform is just a matter of adding projections to recreate them. That is the modularized architecture Symphony strives for in order to dominate the supply chain and traceability industry as well. This falls under the Institutional Exchange, Integration Ecosystem and the Marketplace. Tell me if the use of projections is sufficient or there is need for another industry tried and tested way to do this.
## Task
Build a formal Symphony architecture and schema reconciliation register: every important SDD relationship mapped to its actual migration, constraints, repository, API route, test and implementation status, with each genuine discrepancy classified as either a design flaw, implementation gap, documentation error or deliberate product boundary. That would give us a much more reliable basis for deciding what to change and what to leave alone.


Read the attached documents. From there determine the target groups or stakeholders that Symphony caters for. I have companies like Kawaida Energy (solar energy equipment financiers), ZATP-II, iDE Zambia with its FBAs, GIZ, Growth Investment Partners (GIP), Ministry of Small Medium Enterprise Development's Cooperative officers, and SMEs and Cooperatives all very interested in the project. These are the initial target audience. They should be grouped into Financiers/lenders, DFIs, Technical Assistance or Intermediaries, SMEs/Cooperatives/Business Organizations, Portfolio or Program managers (IMM users), etc.
I want you to create a document that is based on your latest understanding and determination of Symphony's weaknesses or what needs to be added starting with what you outlined that COPA, Vanta, M-Files, Drata and Farms 360 have.
Then look at the areas you stated Symphony is less complete than the platform you had proposed. I want you to make sure you add those features to the evaluation of the particular target groups and the value that is added to their particular problem resolutions.
The document should first start by justifying why those additional features are required. At this stage of development, evidence gathering foundation is necessary to be solid for a platform whose main selling point is onboard once and resale to different services. The overhead of onboarding is high but the downstream revenue streams are multiplied based on the strength of what has been onboarded.
So for every target audience group mentioned, defined the features that add immediate value that can be easily shown especially in the design principle main process of clearly showing each one's main pain points and the pain killer remediation that will make us uniquely differentiated especially at this startup level. These should be presented clearly.

These resolutions should be in form of implementation ready SDD addendum only if the scope requires it. Otherwise make sure it is at the AT-xx level so that their implementation can be mapped directly to the Phase and WP-V5-xx work package for immediate implementation. So the key is to start from understanding where the particular features are meant to expand on or create new in the development process's WPs. Only if a place can not be found or a description does not fit into the current BRD/PRS/SDD documents and accompanying matrix should the BRD/PRS/SDD documents and accompanying matrix be updated and revised and then the WPs and the requisite tests, BDD and TDD and verifiers be created. 
I want them to also have a priority status to show which must be immediately implemented which can wait but must be done at a later stage and which are good to have
State if you understand before proceeding.

## Some of the Weaknesses identified clarifications
1. Documentation and implementations out of sync
- This is not an out of sync problem. It is a problem with placing the dynamic implementation state of a developing project into documents that are supposed to be frozen or versioned off. These descrepancies you are mentioning are there because the current dynamic state of development is not supposed to reside in BRDs, PRS, or SDD documents. The solution is to remove them and track those statistics through a different document that gates updated regularly
2. Evidence-level authorisation is not yet strong enough
- If you say capacity grants are currently implemented in some workflows, then this weakness is exactly what I meant as something that should be extension of implementation requirements as opposed to making it a new feature to be added to BRD, PRS, etc. Add to relevant WP if you thing it fits there
3. Evidence acquisition needs a more complete pipeline
- Make sure to fully flesh this out
Yes. I understand, and I understand the distinction you're emphasising. It materially changes how Symphony should be evaluated and how the requested document must be structured.

Symphony is not an agriculture platform that intends to expand into other industries. It is a foundational enterprise, operational-data and evidence-governance platform designed around one reusable schema, with projections exposing the same underlying evidence and operational reality in forms that different stakeholders, institutions and services need.

The central commercial principle is:

Onboard once, establish trustworthy evidence, and reuse that evidence through multiple stakeholder-specific services and revenue streams.

I will use that as the governing architectural principle, not treat it as a future feature.

My understanding of the architecture
1. One foundational schema: The core records, relationships, identities, activities, evidence and provenance are captured once. They should not be duplicated into separate industry-specific data models simply to satisfy different consumers.

2. Projections provide stakeholder-specific value: A financier, DFI, technical-assistance provider, cooperative officer, portfolio manager or buyer should receive a projection of the same underlying information, filtered and structured for its particular purpose, permissions and decision requirements.

3. Onboarding is the critical value-creation process: The initial onboarding must capture enough structured operational and supporting evidence to satisfy multiple downstream requirements. Its quality, completeness, provenance and verification status determine how many services can subsequently use it.

4. Self-onboarding creates scale: Each cooperative member can have an individual sole-proprietor account and contribute information through a smartphone. That information begins as self-attested; authorised field agents verify it. This creates a distributed evidence-acquisition network rather than making every onboarding exercise dependent on central staff.

5. Competitors can become partners and consumers: Symphony should be able to integrate with platforms such as COPA, Vanta, M-Files, Drata and Farms 360. Where a platform's value can be recreated through a projection, Symphony can expose the relevant information and workflow without necessarily rebuilding the competitor's underlying product.

6. Institutional Exchange, Integration Ecosystem and Marketplace are connected capabilities: They are not unrelated future modules. They are the mechanisms through which the foundational schema creates external utility, partnerships, distribution and multiple revenue streams.

Are projections sufficient?
Projections are necessary, but projections alone are not sufficient.

I will evaluate them as the central architectural pattern, supported by complementary, established patterns:

Canonical domain model: the authoritative underlying records and relationships.

CQRS/read models and projections: stakeholder-specific, purpose-specific representations of that authoritative data.

API-first integration and adapter architecture: connection to external platforms, with explicit contracts, authentication, mapping, versioning and error handling.

Event-driven architecture: controlled notification and propagation of changes without creating competing sources of truth.

Policy-based access and disclosure: who can see which projection, for what purpose, under what authority and for how long.

Workflow orchestration: onboarding, verification, approval, exchange and commercial processes.

Marketplace transaction architecture: matching, offers, orders, commissions, payment integrations, disputes and settlement where required.

These patterns complement projections; they do not require a different foundational schema for each stakeholder or industry.

How I will handle your requested document
I will read Planning-Scope.zip and the relevant Symphony documents before making the assessment. The resulting document will be an implementation-oriented architecture and development-planning document, not a general strategy paper.

It will:

Establish the rationale for strengthening onboarding and evidence acquisition before multiplying downstream services.

Identify and group the actual target stakeholders, including the organisations and programmes you named.

Map each stakeholder group's pain points to immediate, demonstrable Symphony value and the features that resolve them.

Reassess the competitor-derived capabilities from COPA, Vanta, M-Files, Drata and Farms 360 in the context of Symphony's projection architecture.

Include the previously proposed integration, intelligence, institutional exchange and marketplace capabilities, showing which stakeholder problems each resolves.

Build the formal schema reconciliation register: SDD relationship → migration and constraints → repository → API route → test → implementation status.

Classify genuine findings as:

Design flaw

Implementation gap

Documentation error

Deliberate product boundary

Map every proposed change to the existing BRD/PRS/SDD, Phase, WP-V5 work package and AT-xx acceptance-test structure wherever possible.

Create a new SDD addendum only where the existing specifications genuinely cannot accommodate the requirement. Where existing scope is sufficient, extend the relevant WP, BDD, TDD, acceptance tests and verifiers instead.

Assign Immediate, Later, or Good to have priority, with dependencies and implementation rationale.

I also accept your three clarifications:

Dynamic implementation status belongs in a separately maintained development-status and release-gating document, not in frozen BRD, PRS or SDD baselines.

Evidence-level authorisation should be treated as an extension of existing capacity-grant and authorisation requirements where the architecture already supports it, not automatically as a new product feature.

Evidence acquisition needs a complete, end-to-end specification, including self-onboarding, field-agent verification, source attribution, offline capture, ingestion, validation, original-file preservation, integrity, provenance, classification, authorisation and downstream reuse.

One important discipline: I will not label something missing simply because it is not yet implemented, and I will not propose a new schema or work package if an existing Symphony abstraction can support it through a projection, adapter or extension.

I understand the assignment and the architectural principle that must govern it. I will proceed on that basis.

Proceed
I’ve inspected the two attached archives. The key correction to the earlier assessment is that the implementation has progressed further than the older status summary suggested: the repository records development exit acceptance for WP-V5-00 through WP-V5-04, with an approved exception for AT-016; WP-V5-05 through WP-V5-08 remain unstarted in the supplied status record.

I’m treating the V5 SDD and its work-package/acceptance documents as the design baseline, and the prototype repository, migrations, routes, repositories and tests as the implementation evidence. I’ll distinguish genuine gaps from planned-but-not-yet-started scope, and from documentation/status-governance issues.

I completed the archive review, but I couldn't finish generating the requested downloadable DOCX report and XLSX reconciliation register. Data analysis is currently unavailable; it should be available again in about 24 hours, although that is an estimate, not a guarantee. No downloadable files were created or verified.

I can still give you the main findings from the completed inspection.

1. What the archives establish
The supplied Prototype.zip contains 91 SQL migration files, through migration 0090, alongside the V5 specifications, work packages, API code, repositories and acceptance evidence. Planning-Scope.zip provides the positioning and stakeholder context. 
Prototype.zip
 
Planning-Scope.zip

The supplied implementation status records:

Work package

Status in supplied archive

WP-V5-00 to WP-V5-03

Development exit accepted

WP-V5-04

Accepted with approved exception

WP-V5-05 to WP-V5-08

Not started

The WP-V5-04 exception is important: AT-016 remains unimplemented and unexecuted, deferred to WP-V5-07 under CF-EG-09. WP-V5-04 retains primary acceptance ownership and must reopen integrated acceptance after the provider-tenant exchange is delivered.

I would not classify the migration-count/status difference between the SDD baseline and the repository as an architectural defect. Keep dynamic implementation status in the separate implementation-status and release-gating documents, rather than continually changing a baselined SDD.

2. The most important implementation gaps
Evidence acquisition is the critical gap.

The evidence model already contains evidence items, immutable versions, derivations, object integrity checks, custody events, attestations, discrepancy handling, retention and export. However:

The SDD names evidence_acquisition_events, but no corresponding migration was found through 0090.

The evidence object-store interface exposes retrieval and deletion, but no write/upload operation.

The member claim API accepts structured claim information and an optional evidence_ref string. It does not provide a complete binary evidence upload.

That claim reference is not a typed foreign-key relationship to an exact evidence_version.

Offline activity-command synchronisation exists, but that is not the same as offline evidence-file upload.

Consequently, the existing self-attestation implementation does not yet demonstrate the complete process of a member capturing a file, uploading it, preserving the original, registering its digest and linking it to an exact claim version.

The right solution is to extend the existing evidence model—not create another evidence database. The acquisition pipeline needs resumable uploads, quarantine, content validation, malware scanning, server-computed hashes, immutable originals, acquisition events, typed claim-to-evidence links, idempotency and offline retry/re-authorisation.

Member accounts need a separate distinction.

The enrolment function creates a person, cooperative membership and an unregistered member operating profile. It does not create a member login or user-person account link.

My recommended interpretation of your individual-account requirement is to provision each member with a personal login and workspace backed by that existing member profile, inside the cooperative tenant by default. That should not silently create a PACRA-registered sole-proprietor enterprise or a separate tenant. The SDD already distinguishes a provisional member operating profile from a separately enrolled registered business.

There is also a person-enterprise authority problem.

The person_enterprise_relationships table stores an authority and authority source, but does not provide the effective-date and evidence-version detail expected by the SDD. The land-eligibility code selects the earliest person-enterprise relationship without filtering it by current validity or the particular authority role. That needs a scoped correction before enterprise-controlled land eligibility can be relied on.

Finally, evidence-specific permissions should be extended through the existing capacity-grant and verifier-mandate patterns. The repository already uses capacity grants for internal verification, evidence attestation and retention authority. This is an extension of existing implementation requirements, not a reason to invent another authorisation subsystem.

3. Projections are necessary, but not sufficient
The architecture should remain centred on one canonical schema and evidence model. Stakeholder-specific projections should provide different views without duplicating authoritative records.

But projections alone do not provide the whole integration ecosystem. Symphony also needs:

Versioned API contracts and provider-neutral adapters.

A working event-delivery mechanism, including retries, idempotency and dead-letter handling.

Purpose-, recipient-, scope- and expiry-based disclosure controls.

Durable workflows for evidence requests, field assignments, remediation and verification.

Connector registration, credentials, schedules, health monitoring, mapping versions and revocation.

Immutable recipient packages and controlled imports.

The supplied outbox-worker.ts is explicitly a stub: it marks pending records as delivered but has no active scheduler or consumers. The existing project-observation feature is a narrow sharing capability, not the general institutional exchange architecture described in the SDD.

4. Stakeholder value to prioritise
Stakeholder

Immediate painkiller

Cooperatives and members

Smartphone onboarding, personal member workspaces, self-attestation, field verification and reusable records

Kawaida Energy

Cooperative readiness dossiers, site/authority evidence, equipment lifecycle and post-installation monitoring

ZATP-II and programme managers

Beneficiary/cohort baselines, evidence-linked indicators, intervention tracking and portfolio reporting

iDE Zambia and FBAs

Scoped field tasks, offline capture, assisted onboarding and traceable remediation submissions

GIZ and development partners

Authorised programme reporting, comparable indicators, evidence coverage and audit trails

Growth Investment Partners

Reusable diligence evidence, operating/financial milestones and portfolio monitoring

Ministry cooperative officers

Purpose-limited cooperative governance and status projections, not unrestricted access to cooperative records

SMEs and business organisations

Reusable business profiles, operational records and evidence dossiers for counterparties

These are target-value hypotheses, not claims that these organisations have signed up or agreed to particular product requirements.

5. Competitor patterns worth adopting
COPA: cooperative/member operations, financial records and institutional connectivity. The better opportunity is integration and evidence exchange, not cloning its operating platform. 

Powering Africa's cooperative economy
+1

Vanta: reusable compliance evidence, continuous monitoring, integrations and a Trust Center. Symphony needs the equivalent evidence/projection patterns, adapted to its own evidence domains. 

Vanta
+1

M-Files: metadata-driven document management, permission controls and context-aware workspaces. Integrate with document-management systems rather than becoming a generic document-management product. 

M-Files

Drata: automated evidence collection, granular API permissions and auditor collaboration. The relevant lessons are connector lifecycle, reusable evidence and controlled auditor workflows. 

Drata
+1

Farms 360: farm/cooperative administration, trees, people, inventory and financial records. It is potentially an operational partner as well as a competitor; avoid making users duplicate operational records unnecessarily. 

Farms 360
+1

6. ZGFT and the commercial opportunity
The Zambia Green Finance Taxonomy is a particularly useful example of why the first onboarding needs to capture granular, reusable information. It covers eight sectors and distinguishes an activity's eligibility from whether it meets the applicable alignment criteria. The assessment includes technical screening, DNSH, minimum social safeguards and disclosure of relevant financial flows. 

Ministry of Green Economy and Environment
+2

The general taxonomy is described as voluntary, while instrument-specific requirements can differ: the SEC's 2026 Green Bonds Guidelines identify the ZGFT as the primary/binding reference for green-bond project eligibility. 

Securities and Exchange Commission (SEC)

So the system should capture activity-level evidence and map it to the exact criterion, activity, period and framework version. It should not automatically label a cooperative or project as taxonomy-aligned merely because it has completed onboarding.

My central recommendation remains: prioritise the evidence-acquisition pipeline and member self-service first, then use the existing canonical schema to deliver operational, institutional and commercial projections. Build integrations and exchange workflows around that foundation; do not create separate data models for each customer or competitor.

When data analysis becomes available, I can turn this review into the requested formal report and companion workbook, including the relationship-by-relationship migration, constraint, repository, route, test and implementation-status register.


## Things to double check
Yes. I have the central assignment, the important architectural decisions, your corrections to the earlier assessment, and the previous findings from the Symphony documents and prototype review. I have also read the newly attached `Finding-missing-features-from-competitors.md`.

The task is **not simply to produce a list of features Symphony should copy from competitors**. It is to determine what Symphony genuinely needs to strengthen, why it matters to each target stakeholder, and exactly how each requirement should be implemented within the existing architecture and development plan.

Here is the brief I understand I am continuing.

## 1. The governing architectural principle

Symphony is built around **one foundational canonical schema and evidence model**. The purpose is to capture the underlying enterprise, operational, relationship and evidence data once, then make it useful to multiple consumers through stakeholder-specific projections.

The commercial principle is:

> **Onboard once, establish trustworthy evidence, and reuse that evidence across multiple services and revenue streams.**

This is fundamental to the assessment:

- Symphony is not an agriculture-only platform, and I should not redirect the work into designing separate models for other industries.
- The canonical model remains authoritative. A financier, programme manager, technical-assistance provider, cooperative officer, buyer or partner platform should receive an appropriate projection of that same underlying information.
- The first onboarding is a high-cost, high-value activity. Its completeness, accuracy, provenance and verification determine how many downstream services can use the information.
- Member self-onboarding from a smartphone is intended to make evidence acquisition scalable. A member's submissions begin as self-attested and require appropriate internal field-agent verification.
- A member's individual account/workspace must not be confused with automatically creating a legally registered sole-proprietor enterprise or a separate tenant.
- Competitor platforms can be integration partners and consumers of Symphony evidence. Some of their capabilities may be reproduced through projections and workflows, but not every capability is merely a projection.

The Zambia Green Finance Taxonomy is an example of the commercial value of this design: one sufficiently rich onboarding process may supply evidence relevant to multiple activity classifications. However, eligibility must not be confused with alignment; each applicable criterion and its evidence still needs to be assessed.

## 2. The architectural question already answered

Your question was whether projections alone are enough to support this modular strategy.

The conclusion remains: **projections are central, but not sufficient by themselves**. They need to sit alongside:

- A canonical domain model and authoritative records.
- CQRS/read models and stakeholder-specific projections.
- Versioned APIs and provider-neutral adapters.
- Event-driven change propagation, including retries and failure handling.
- Purpose-, recipient-, scope- and time-limited disclosure policies.
- Workflow orchestration for onboarding, verification, requests, remediation and exchange.
- Connector lifecycle management.
- Institutional exchange and controlled imports/exports.
- Marketplace transaction capabilities where commercial transactions require them.

These are complementary architectural mechanisms. They do not justify duplicating the canonical schema for every stakeholder, competitor or industry.

## 3. The target stakeholders and the value assessment

The requested document must group the actual initial audience, rather than treating every named organisation as the same type of customer.

The groups include:

| Stakeholder group                             | Initial organisations / users                                                             | Main value to demonstrate                                                                                          |
| --------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Financiers and lenders                        | Kawaida Energy and other relevant lenders                                                 | Reusable diligence evidence, site and authority records, readiness assessments, equipment lifecycle and monitoring |
| DFIs and development finance stakeholders     | Relevant development-finance institutions, distinguished from programmes and implementers | Portfolio-level evidence, investment readiness, results and risk visibility                                        |
| Technical assistance and intermediaries       | iDE Zambia, its FBAs, GIZ in its relevant delivery/partner roles                          | Assisted onboarding, field assignments, offline capture, verification, remediation and evidence coverage           |
| Programme and portfolio managers / IMM users  | ZATP-II, GIZ and other programme stakeholders in their respective roles                   | Beneficiary/cohort baselines, intervention tracking, evidence-linked indicators and portfolio reporting            |
| Government and regulatory users               | Ministry of Small and Medium Enterprise Development cooperative officers                  | Authorised governance, registration-related and oversight projections                                              |
| SMEs, cooperatives and business organisations | Cooperative members, cooperatives, SMEs and their organisations                           | Self-service onboarding, reusable profiles, operational records and evidence dossiers                              |
| Buyers and supply-chain participants          | Relevant buyers, offtakers and supply-chain partners                                      | Traceability, quality, delivery, order and payment evidence                                                        |

These are **stakeholder-value hypotheses**, not claims that any named organisation has formally committed to a particular requirement. I must also preserve the distinction between an organisation, a programme, a delivery intermediary and a financing institution.

For every group, the deliverable must make the following explicit:

1. Its principal problem or pain point.
2. The specific Symphony feature or workflow that resolves it.
3. The immediate, demonstrable value at Symphony's current stage.
4. The evidence and projections needed to deliver that value.
5. The relevant competitor capability or market expectation.
6. The implementation location, dependency and priority.

## 4. Competitor analysis: what to learn, not what to clone

The assessment must retain the five competitors and evaluate their relevant capabilities in the context of Symphony's architecture:

- **COPA:** cooperative/member operations, financial records, operational workflows and institutional connectivity.
- **Vanta:** reusable compliance evidence, integrations, monitoring and institution-facing evidence presentation.
- **M-Files:** metadata-driven document management, permissions, versioning and workflow. The objective is interoperability, not turning Symphony into a generic document-management system.
- **Drata:** automated evidence collection, integrations, granular access and auditor collaboration.
- **Farms 360:** farm/cooperative administration and operational records. The objective is to avoid duplicate data entry and make operational platforms potential partners as well as competitors.

I must distinguish between a capability that Symphony can satisfy with a projection, one that requires a workflow or integration, and one that would require a genuinely new transactional or operational capability.

## 5. The implementation discipline

This is one of your most important instructions: the output must be grounded in the existing BRD, PRS, SDD, matrices, phases, work packages and acceptance tests.

The order of work is:

1. Identify the requirement and the stakeholder problem it resolves.
2. Find where it already belongs in the current SDD and development work packages.
3. Determine whether it is already specified, partially implemented, planned but not started, or genuinely absent.
4. If it fits existing scope, extend the relevant WP, AT-xx acceptance test, BDD, TDD and verifier requirements.
5. Revise the BRD/PRS/SDD and associated matrices only if the requirement genuinely has no suitable home or changes the specified product scope.
6. Create a new SDD addendum only where that is actually necessary.
7. Assign **Immediate**, **Later**, or **Good to have** priority, with dependencies and reasons.

The formal reconciliation register is also part of the assignment. It must map important SDD relationships to the actual implementation evidence:

**SDD relationship → migration/table and constraints → repository/model → API route → test → implementation status.**

Every genuine discrepancy must be classified as one of:

- Design flaw
- Implementation gap
- Documentation error
- Deliberate product boundary

A planned feature in a not-yet-started work package is not automatically a design flaw or an implementation defect.

## 6. The source documents and development baseline

I have now reopened the actual `Planning-Scope.zip` and `Prototype.zip`, rather than relying only on the earlier summary. The prototype archive contains 91 migrations, numbered through `0090`, and includes the V5 BRD, PRS, SDD, master traceability matrix, work-package plans, repository code, API routes, tests and acceptance evidence.

The Planning-Scope archive also contains the positioning and messaging strategy. That matters because the product's intended category is **Evidence Governance Platform**, with “Institution-Ready Evidence” as the market position. Its initial beachhead is SMEs and cooperatives seeking institutional finance and impact investment. It explicitly says Symphony should not replace accounting, business-management, document-management, auditing or institutional decision systems.

The supplied implementation-status document and WP-V5-04 exit records confirm this development baseline:

| Work package         | Status in the supplied records                       |
| -------------------- | ---------------------------------------------------- |
| WP-V5-00 to WP-V5-03 | Development exit accepted                            |
| WP-V5-04             | Development exit accepted with an approved exception |
| WP-V5-05 to WP-V5-08 | Not started                                          |

There is an important detail in that exception: `AT-016` remains unimplemented and unexecuted, deferred to WP-V5-07 under `CF-EG-09`. WP-V5-04 retains primary acceptance ownership and must reopen integrated acceptance when the provider-tenant exchange is delivered. WP-V5-05 is cleared to start after WP-V5-04's accepted development exit, but the status record does not say it has started.

**A refinement to the earlier findings:** the SDD already specifies a substantial source-generated projection and controlled-exchange architecture, including disclosure authorisations, projection profiles and runs, issued packages, imported packages and provider submissions. Therefore, I must not describe the whole institutional-exchange architecture as absent. The right question is how much of the specified design has been implemented, what is deferred to WP-V5-07, and what additional connector or marketplace requirements fall outside the current specification.

Similarly, the SDD already distinguishes a cooperative-tenant member operating profile from a separately registered business. The individual member workspace/login requirement must be reconciled against that identity and account model, not implemented by casually creating a new legal enterprise for every member.

## 7. Your three corrections remain binding

I will not:

1. Call the difference between a frozen specification and the changing development state an architecture defect. Dynamic implementation status belongs in a separately maintained status and release-gating record.
2. Turn evidence-level authorisation into an entirely new subsystem where existing capacity grants, mandates and authorisation patterns can be extended within their owning work package.
3. Treat evidence acquisition as a minor upload feature. It needs a complete lifecycle: capture, attribution, offline handling, ingestion, validation, original preservation, integrity, provenance, typed claim linkage, review, verification, correction, retention and controlled reuse.

The website review is relevant to the market-facing side of this work too: it established that Symphony's institutional positioning is strong, but its practical evidence journey, stakeholder-specific outputs and “onboard once, reuse with permission” proposition need to be made more tangible. I will keep that positioning consistent with the technical recommendations, rather than turning the product into a generic feature catalogue.

One limitation before I continue: **data analysis is currently unavailable**, so I could not complete the requested DOCX report and XLSX reconciliation workbook. It is estimated to become available again in approximately 23 hours and 53 minutes, although that is not guaranteed. **Neither file was created or verified**, so I cannot provide download links.

The source review and explanation above are complete. I can still give you the substantive findings in this conversation; the outstanding part is turning the full reconciliation into the two downloadable documents.

## 8. Additional findings from the competitor and stakeholder review

I also checked current public descriptions of the competitors and several of the organisations you identified. A few distinctions matter to the product strategy.

| Platform / organisation | What the current information establishes                                                                                                                   | Implication for Symphony                                                                                                         |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| COPA                    | Cooperative operations, member records, production, accounting, payouts, financial-service connections, institutional integrations and mobile/USSD access. | A significant operational competitor and potential integration partner. Don't duplicate its entire cooperative operating system. |
| Vanta                   | Automated compliance evidence, integrations, continuous monitoring, framework support, risk workflows and Trust Center capabilities.                       | Benchmark for evidence automation, framework mapping and recipient-facing evidence presentation.                                 |
| M-Files                 | Metadata-driven document management, version-aware permissions, workflows and audit trails.                                                                | Integrate with it; don't turn Symphony into a generic document-management system.                                                |
| Drata                   | Reusable controls across frameworks, automated evidence collection, continuous monitoring and auditor collaboration.                                       | Benchmark for evidence reuse, control mapping and assurance workflows.                                                           |
| Farms 360               | Farm administration covering trees, people, inventory, financials, mapping, compliance and analytics.                                                      | Potential operational integration partner as well as competitor.                                                                 |

Sources: .

### Stakeholder classification refinements

There are also some important distinctions in the initial audience:

- **Growth Investment Partners Zambia** is an investment company providing growth capital and business support to SMEs. It should be treated as an investor/growth-capital provider, not automatically as a DFI.
- **ZATP-II** is a Government of Zambia/World Bank-supported programme. Its programme-management, beneficiary, market-access and finance-access requirements should be represented separately from those of a financing institution.
- **iDE's Farm Business Advisor model** is a last-mile advisory and market-facilitation network. FBAs should be represented as field-delivery actors with explicit task scopes and attribution—not as beneficiaries or independent verifiers.
- **GIZ Zambia** should be classified according to its role in a particular programme: development partner, implementer or technical partner. It should not automatically receive DFI permissions.
- **Kawaida Energy:** I am retaining your stated intended relationship as a solar-equipment financing stakeholder. However, its public descriptions primarily identify it as a solar equipment supplier, installer and service provider. We should establish whether its Symphony role is financing, supplying/installing equipment, or both before defining its workflows and permissions.

## 9. The implementation priorities I would carry forward

The most important distinction is between **what is missing from the implementation** and **what is already specified but belongs to a future work package**.

| Priority                                  | Requirement                                                                                                              | Existing architectural home                            |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| Immediate                                 | Complete evidence acquisition, including original-file capture, upload, provenance and exact evidence-version linkage    | FR-EVD-001/002; WP-V5-04 follow-up                     |
| Immediate                                 | Provision individual member login/workspace without creating a registered enterprise or new tenant                       | WP-V5-01 identity and member workflows                 |
| Immediate                                 | Correct effective-dated, evidence-backed person-enterprise authority relationships                                       | WP-V5-01 identity scope                                |
| Immediate                                 | Complete evidence-level authorisation using existing capacity grants and verifier mandates                               | WP-V5-04, WP-V5-07 and WP-V5-08                        |
| Immediate before independent verification | Deliver the separate-provider-tenant workflow and complete AT-016                                                        | WP-V5-07, with WP-V5-04 retaining acceptance ownership |
| Later                                     | Complete procurement, production, inventory, assets, finance and supply-chain records                                    | WP-V5-06                                               |
| Later                                     | Implement institutional projections, recipient packages, provider submissions, lender workflows and programme indicators | WP-V5-07                                               |
| Later                                     | Implement reliable event delivery, connector lifecycle, retries, monitoring and NFR acceptance                           | WP-V5-07/WP-V5-08                                      |
| Good to have                              | Full marketplace listings, matching, offers, commissions, settlement and disputes                                        | New scope decision; not currently specified by V5      |

The last row is particularly important: **a marketplace is not just another projection**. Projections can expose products, suppliers, buyers, evidence and transaction information. But if Symphony is to intermediate matching, negotiation, commissions, payment orchestration and settlement, it needs a distinct transactional capability and an explicitly approved product scope.

My recommendation remains to protect the evidence foundation first. That is what makes the downstream integrations, institutional services and commercial projections valuable rather than merely numerous.

The formal register and report remain unfinished; I have not represented them as completed deliverables.