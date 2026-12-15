Feature: Symphony V5 O01 — Procurement, inventory, asset and operational records
  # Version: v2.0 DRAFT. Derived from PRS §13 and §14.3 and SDD §15–16.
  # Scenarios are normative acceptance contracts. Execution requires step definitions, fixtures and environment.

@AT-051 @FR-OPS-001 @FR-OPS-002
Scenario: AT-051 — Purchase order, goods receipt and supplier invoice are distinct
  Given a purchase order
  When goods are received with a discrepancy and a supplier invoice arrives
  Then each record is separate and linked through the procurement lifecycle
  And assert order quantity, received quantity and invoice amount do not silently collapse.

@AT-052 @FR-OPS-005 @FR-OPS-006
Scenario: AT-052 — Asset ownership, custody and commissioning
  Given an asset acquired for a project and placed at a member farm
  When it is commissioned
  Then legal owner, custodian, project allocation, location and commissioning evidence are recorded separately
  And assert commissioning cannot be completed without required evidence.

@AT-073 @FR-EXT-003 @FR-EXT-004 @FR-OPS-006
Scenario: AT-073 — Supplier assessment and equipment lifecycle
  Given an equipment supplier and a separate named financier where applicable
  When assessment, quotation, purchase, delivery, installation, commissioning and service events are recorded
  Then supplier and financier identities/terms remain distinct
  And assert supplier status does not imply buyer/off-taker or lender authority.

@AT-077 @FR-OPS-003 @FR-OPS-004 @FR-OPS-008 @FR-OPS-009
Scenario: AT-077 — Inventory, issue, harvest and lot genealogy
  Given stock receipts, member input issues and field activities across project sites
  When harvest, grading, drying, storage and delivery lots are recorded
  Then ledger movements, occurred/recorded timestamps and source-area genealogy reconcile
  And assert stock cannot go negative unless an authorised adjustment policy permits it; no silent overwrite of late events.

# Provenance: Symphony V5 v2.0 draft PRS/SDD and master traceability matrix; generated/revised 14 December 2026; DRAFT_PENDING_REVIEW; specification only, not test execution evidence.
