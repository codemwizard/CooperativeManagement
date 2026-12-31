# WP-V5-06 — Operations, finance and commercial workflows

**Document ID:** SYMPHONY-WP-V5-06-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Control

Apply the [V5 process and CI remediation plan](../PROCESS_AND_CI_REMEDIATION_PLAN.md) for TDD, gate routing, candidate evidence and independent review. The plan is still pending owner adoption.

- **Specification baseline:** BRD/PRS/SDD v2.0 DRAFT
- **Implementation status:** NOT_STARTED (target V5 capability; verify before execution)
- **Serial order:** 7 of 9
- **Primary QA cards:** O01; F01; P01
- **Dependencies:** WP-V5-01; WP-V5-02; WP-V5-03; WP-V5-04; WP-V5-05
- **Primary ownership:** This WP is the single primary owner of the requirement IDs listed below. Supporting WPs do not share ownership.

## 2. Scope

Compliance catalogue/obligations/actions, procurement, inventory, assets, production, lots, buyer/supplier operational records (`FR-EXT-001–004`), cashbook and business plans.

## 3. Primary requirement coverage

`FR-CMP-001`, `FR-CMP-002`, `FR-CMP-003`, `FR-CMP-004`, `FR-CMP-005`, `FR-CMP-006`, `FR-CMP-007`, `FR-EXT-001`, `FR-EXT-002`, `FR-EXT-003`, `FR-EXT-004`, `FR-FIN-001`, `FR-FIN-002`, `FR-FIN-003`, `FR-FIN-004`, `FR-FIN-005`, `FR-FIN-006`, `FR-FIN-007`, `FR-FIN-008`, `FR-FIN-009`, `FR-OPS-001`, `FR-OPS-002`, `FR-OPS-003`, `FR-OPS-004`, `FR-OPS-005`, `FR-OPS-006`, `FR-OPS-007`, `FR-OPS-008`, `FR-OPS-009`, `FR-PRJ-005`

## 4. Acceptance coverage

**Primary inventory scenarios:** `AT-013`, `AT-048`, `AT-051`, `AT-052`, `AT-053`, `AT-072`, `AT-073`, `AT-076`, `AT-077`.

**Supporting scenarios owned elsewhere:** `AT-047` (WP-V5-01/B02), `AT-009`, `AT-012`, and `AT-033` (WP-V5-03/C06), and `AT-074` (WP-V5-07/X01). WP-V5-06 does not take primary ownership of these scenarios.

**Cross-WP composite:** `AT-061` remains WP-V5-02/C02 primary. WP-V5-06's funding/finance contribution is a downstream slice; it is not a separate WP-V5-06 inventory scenario and the parent cannot pass until all slices are integrated.

**Carry-forward scope:** `AT-077` is in this WP's primary scope. The two deferred stakeholder comparison carry-forwards are outside the current pilot acceptance set and remain absent from the active inventory; either can enter acceptance only after a recorded scope decision.

## 5. Design contracts and implementation constraints

The deferred stakeholder comparison carry-forwards are AT-089 (reusable requirement-to-evidence mapping) and AT-090 (buyer instruction and production/quality comparison). They are not current WP-V5-06 pilot acceptance scenarios. Preserve their existing routing and do not add them to the start-gate manifest without a recorded scope disposition.

| PRS ID | SDD design location | Owning component | Persistence | Commands/events | API contract | Acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| FR-PRJ-005 | §4.2; §4.8; §6.2–6.3; §11.1 | Project Configuration | `projects`; `project_funding_arrangements`; `project_budgets`; `project_responsible_parties` | `Project.Configure` / `ProjectConfigured` | `/projects/*`; `/projects/{id}/funding/*`; `/projects/{id}/responsible-parties/*` | AT-013; AT-061 funding/finance slice |
| FR-CMP-001 | §4.8; §9.6; §6.2–6.3; §11.1 | Requirement Catalogue | `requirement_catalogue_entries`; `requirement_catalogue_versions` | `RequirementCatalogueEntry.Publish` / `RequirementCatalogueEntryPublished` | `/requirement-catalogue/*` | AT-048 |
| FR-CMP-002 | §4.8; §9.6; §6.2–6.3; §11.1 | Applicability Assessment | `requirement_applicability_assessments`; versioned applicability rules and context snapshots | `RequirementApplicability.Evaluate` / `RequirementApplicabilityEvaluated` | `/compliance/applicability/*` | AT-047; AT-048 |
| FR-CMP-003 | §4.8; §9.6; §6.2–6.3; §11.1 | Requirement Obligation and Submission | `requirement_obligations`; `requirement_submissions`; `requirement_obligation_events`; evidence links | `RequirementObligation.Open/Transition`; `RequirementEvidence.Attach`; `RequirementSubmission.Record` / corresponding events | `/compliance/obligations/*`; `/compliance/submissions/*` | AT-048 |
| FR-CMP-004 | §4.8; §9.6; §11.1 | Requirement Category and Reporting | `requirement_catalogue_entries.category`; source/authority metadata; report labels | `RequirementCatalogueEntry.Publish` / `RequirementCatalogueEntryPublished` | `/requirement-catalogue/*`; `/compliance/reports/*` | AT-048 |
| FR-CMP-005 | §4.8; §9.6; §6.2–6.3; §11.1 | Compliance Outcome Lifecycle | `requirement_obligations`; `requirement_obligation_events` | `RequirementObligation.Transition` / `RequirementObligationTransitioned` | `/compliance/obligations/*` | AT-048 |
| FR-CMP-006 | §4.8; §9.6; §6.2–6.3; §11.1 | Compliance Findings and Development Actions | `compliance_findings`; `development_actions`; `development_action_evidence` | `ComplianceFinding.Record`; `DevelopmentAction.Assign`; `DevelopmentAction.Close` / corresponding events | `/compliance/findings/*`; `/development-actions/*` | AT-048 |
| FR-CMP-007 | §9.6; §14; §6.2–6.3; §11.1 | Compliance Claim and Authority Guard | `requirement_catalogue_entries.validation_status`; `compliance_findings`; reviewer/authority audit records | `RequirementApplicability.Evaluate`; `ComplianceFinding.Record` / corresponding events; no `ComplianceCertify` command | `/compliance/applicability/*`; `/compliance/obligations/*`; `/compliance/findings/*`; `/compliance/submissions/*`; `/compliance/reports/*` (no legal-compliance certification endpoint) | AT-048 |
| FR-EXT-001 | §4.7–4.8; §9.4; §9.5.1; §9.8; §6.2–6.3; §11.1 | Buyer and Off-taker Lifecycle | `buyer_profiles`; `product_specifications`; `supply_forecasts`; `sales_orders`; `delivery_acceptances`; `invoices`; `payment_evidence` | `SalesOrder.Record`; `DeliveryAcceptance.Record`; `Invoice.Record`; `PaymentEvidence.Record` / corresponding events | `/buyers/*`; `/sales-orders/*`; `/delivery-acceptances/*`; `/invoices/*`; `/payment-evidence/*` | AT-072 |
| FR-EXT-002 | §4.7–4.8; §9.4; §9.5.1; §6.2–6.3; §11.1 | Buyer Partner Role | `partner_role_assignments`; `buyer_profiles`; partner source evidence | `PartnerRole.Assign` / `PartnerRoleAssigned` | `/partners/*/roles`; `/buyers/*` | AT-072 |
| FR-EXT-003 | §4.7–4.8; §9.4; §9.5.1; §6.2–6.3; §11.1 | Supplier and Financier Role Separation | `partner_role_assignments`; `supplier_profiles`; `financier_profiles` | `PartnerRole.Assign`; `SupplierProfile.Record`; `FinancierProfile.Record` / corresponding events | `/partners/*/roles`; `/suppliers/*`; `/financiers/*` | AT-073 |
| FR-EXT-004 | §4.8; §9.5.1; §9.7; §6.2–6.3; §11.1 | Supplier Assessment and Equipment Lifecycle | `supplier_assessments`; `equipment_quotes`; `equipment_schedules`; `equipment_installations`; `maintenance_events` | `SupplierAssessment.Record`; `EquipmentQuote.Record`; `EquipmentSchedule.Record`; `EquipmentInstallation.Record` / corresponding events | `/supplier-assessments/*`; `/equipment-quotes/*`; `/equipment-schedules/*`; `/equipment-installations/*`; `/maintenance/*` | AT-073 |
| FR-FIN-001 | §4.8; §9.3; §9.8; §6.2–6.3; §11.1 | Cashbook Ledger | `cashbook_accounts`; `cashbook_entries`; `cashbook_reconciliation_items` | `CashbookEntry.Record`; `CashbookEntry.Reverse`; `CashbookReconciliation.Resolve` / corresponding events | `/finance/cashbook/*`; `/finance/reconciliation/*` | AT-053 |
| FR-FIN-002 | §4.8; §9.4; §9.8; §6.2–6.3; §11.1 | Sales, Delivery and Payment Evidence | `sales_orders`; `delivery_acceptances`; `invoices`; `payment_evidence` | `SalesOrder.Record`; `DeliveryAcceptance.Record`; `Invoice.Record`; `PaymentEvidence.Record` / corresponding events | `/sales-orders/*`; `/delivery-acceptances/*`; `/invoices/*`; `/payment-evidence/*` | AT-072 |
| FR-FIN-003 | §4.8; §9.8; §6.2–6.3; §11.1 | Project Budget and Actuals | `project_budgets`; `budget_versions`; `budget_lines`; actuals from source ledgers | `BudgetVersion.Create`; `PlanVariance.Record` / corresponding events | `/finance/budgets/*`; `/plan-variances/*` | AT-013; AT-033; AT-053 |
| FR-FIN-004 | §4.8; §9.8; §6.2–6.3; §11.1 | Versioned Business Plan | `business_plan_versions`; `business_plan_assumptions`; source links to enterprise/site/project records | `BusinessPlanVersion.Create` / `BusinessPlanVersionCreated` | `/business-plans/*` | AT-076 |
| FR-FIN-005 | §4.8; §9.8; §6.2–6.3; §11.1 | Capital, Operating and Working Capital Assumptions | `business_plan_assumptions`; `scenario_runs`; `project_budgets`; `budget_lines` | `BusinessPlanVersion.Create`; `Scenario.Run` / corresponding events | `/business-plans/*`; `/scenarios/*` | AT-076 |
| FR-FIN-006 | §4.8; §9.8; §6.2–6.3; §11.1 | Sensitivity Scenario Engine | `scenario_runs`; versioned scenario assumptions/results | `Scenario.Run` / `ScenarioRunCompleted` | `/scenarios/*` | AT-076 |
| FR-FIN-007 | §4.8; §9.8; §6.2–6.3; §11.1 | Plan Variance and Corrective Action | `plan_variances`; source actuals; approved plan version references | `PlanVariance.Record` / `PlanVarianceRecorded` | `/plan-variances/*` | AT-076 |
| FR-FIN-008 | §4.8; §9.8; §6.2–6.3; §11.1 | Financing Proposal Assumptions | `financing_proposals`; provenance labels and partner/source references | `FinancingProposal.Record` / `FinancingProposalRecorded` | `/financing-proposals/*` | AT-074 |
| FR-FIN-009 | §9.3; §9.8; §14; §15 | No Credit Scoring Constraint | No credit-score, creditworthiness-rating or lender-approval-prediction persistence object; prohibited output guard in finance service | Finance proposal validation and output-contract tests; no `CreditScore` command/event/API | `/financing-proposals/*` only; no scoring endpoint | AT-074 |
| FR-OPS-001 | §4.8; §9.7; §6.2–6.3; §11.1 | Procurement Request and Order | `procurement_requests`; `purchase_orders`; `purchase_order_lines`; `supplier_profiles` | `PurchaseRequest.Record`; `PurchaseOrder.Approve` / corresponding events | `/procurement/requests/*`; `/purchase-orders/*` | AT-051 |
| FR-OPS-002 | §4.8; §9.7; §6.2–6.3; §11.1 | Receipt and Supplier Invoice | `goods_receipts`; `goods_receipt_lines`; `supplier_invoices`; `purchase_orders` | `GoodsReceipt.Record`; `GoodsReceipt.Inspect`; `SupplierInvoice.Record` / corresponding events | `/goods-receipts/*`; `/supplier-invoices/*` | AT-051 |
| FR-OPS-003 | §4.8; §9.7; §6.2–6.3; §11.1 | Inventory Movement Ledger | `inventory_items`; `inventory_locations`; `inventory_lots`; `inventory_movements` | `InventoryMovement.Record` (correction by compensating movement) / `InventoryMovementRecorded` | `/inventory/*` | AT-077 |
| FR-OPS-004 | §4.8; §9.7; §6.2–6.3; §11.1 | Input Issue and Acknowledgement | `input_issues`; `inventory_movements`; project/activity/member references | `InputIssue.Record` / `InputIssued` | `/input-issues/*` | AT-077 |
| FR-OPS-005 | §4.8; §9.7; §6.2–6.3; §11.1 | Asset Register and Lifecycle | `assets`; `asset_lifecycle_events` | `Asset.Register`; `AssetLifecycle.Record` / corresponding events | `/assets/*` | AT-052 |
| FR-OPS-006 | §4.8; §9.7; §6.2–6.3; §11.1 | Site and Equipment Assessment | `site_assessments`; `equipment_quotes`; `equipment_installations`; `maintenance_events` | `SiteAssessment.Record`; `EquipmentQuote.Record`; `EquipmentInstallation.Record`; `Maintenance.Record` / corresponding events | `/site-assessments/*`; `/equipment-quotes/*`; `/equipment-installations/*`; `/maintenance/*` | AT-052; AT-073 |
| FR-OPS-007 | §4.2–4.3; §4.8; §9.1; §9.7; §6.2–6.3; §11.1 | Production Plan and Field Activity | `production_cycles`; `production_plans`; `activities`; `activity_locations`; `activity_participants`; `member_contributions` | `ProductionPlan.Version`; `Activity.Record`; `ActivityLocation.Link`; `ActivityParticipant.Link` / corresponding events | `/production-cycles/*`; `/production-plans/*`; `/activities/*` | AT-009; AT-012 |
| FR-OPS-008 | §4.8; §9.7; §6.2–6.3; §11.1 | Harvest Lot and Quality Traceability | `harvest_lots`; `lot_transformations`; `quality_samples`; `delivery_batches` | `HarvestLot.Record`; `QualitySample.Record`; `DeliveryBatch.Record` / corresponding events | `/harvest-lots/*`; `/quality-samples/*`; `/delivery-batches/*` | AT-077 |
| FR-OPS-009 | §6.1; §6.4; §9.1; §14; §15 | Operational Event Time and Source | `occurred_at`; `recorded_at`; `source_device`; actor/source/evidence audit metadata on operational records | All operational commands preserve occurred_at/recorded_at and source/device metadata / corresponding audit events | All operational write APIs and offline sync endpoints | AT-077 |
## 6. Entry criteria

- All predecessor WPs have accepted exit evidence.
- v2.0 core documents and this WP are approved for implementation; no conflicting core revision exists.
- Synthetic fixtures, test environment and migration sequence are versioned.
- Relevant PB/DEP gates are classified; live-only blockers do not prevent permitted synthetic development.

## 7. Exit criteria

- Every primary requirement has implemented domain/API/persistence behaviour and a passing acceptance scenario.
- Tenant, authority, idempotency, history and negative-path invariants are demonstrated at the relevant boundaries.
- Migrations replay cleanly from a clean database and preserve Phase 1 foundations.
- No scenario is skipped or mocked in a way that invalidates its acceptance claim.
- Evidence bundle is complete and independently reviewable.

## 8. Required evidence

Commit/build ID; migration IDs and replay result; API/database/browser integration tests; all listed AT/NAT results; negative tenant/security tests; environment/configuration; fixture version; exact commands; logs/reports; reviewer; accepted exceptions; traceability update.

## 9. Stop conditions

Stop if a requirement has no testable contract, if a cross-tenant source-data path appears, if authority is inferred from a role label, if append-only history is rewritten, if an unapproved numeric threshold is enforced, or if a live external dependency is represented as approved without evidence.


## Provenance

**Source baseline:** Symphony V5 v2.0 draft BRD, PRS, corrected SDD, synchronized master traceability matrix and reconciliation notes.  
**Generated/revised:** 14 December 2026.  
**Status:** DRAFT_PENDING_REVIEW.  
**Generation/review:** Generated or revised from the supplied v2.0 baseline; static review only unless an executed check is explicitly recorded. No formal owner approval is implied.
