Feature: Symphony V5 F01 — Finance, project funding, guarantee recording and reconciliation
  # Version: v2.0 DRAFT. Derived from PRS §13 and §14.3 and SDD §15–16.
  # Scenarios are normative acceptance contracts. Execution requires step definitions, fixtures and environment.

@AT-013 @FR-PRJ-005 @FR-FIN-003 @FR-EXT-007
Scenario: AT-013 — Separate projects and funding arrangements
  Given one cooperative and two separately funded projects using some of the same sites
  When budgets, facilities and costs are recorded
  Then each project retains its own funding, obligations and actuals
  And assert funding source does not change project owner.

@AT-022 @FR-EXT-010 @DOM-009
Scenario: AT-022 — Explicit guarantee instrument
  Given an enterprise affiliation and proposed cooperative guarantee
  When a draft instrument is recorded using simulated terms
  Then no executed guarantee or liability is represented until the required instrument and cooperative authority are evidenced
  And assert affiliation alone creates no guarantee.

@AT-053 @FR-FIN-001 @FR-FIN-003
Scenario: AT-053 — Cashbook reconciliation and corrections
  Given opening balance, income, expense and transfer records
  When reconciliation runs
  Then the balance matches source transactions; corrections are recorded as reversals/adjustments
  And assert no prior transaction is silently overwritten.

@AT-072 @FR-EXT-001 @FR-EXT-002 @FR-FIN-002
Scenario: AT-072 — Buyer order, delivery, acceptance and settlement
  Given a buyer profile and a versioned product specification
  When an order/contract, delivery, partial acceptance/rejection, invoice and payment references are recorded
  Then each remains a distinct event linked to the relevant project and lot
  And assert a buyer discussion or indicative price is not treated as a binding contract; accepted and rejected quantities reconcile.

@AT-076 @FR-FIN-004 @FR-FIN-005 @FR-FIN-006 @FR-FIN-007
Scenario: AT-076 — Business plan versioning and sensitivity analysis
  Given a baseline business plan linked to project actuals and versioned assumptions
  When yield, price, cost, timing or loss assumptions change
  Then a new plan version and reproducible sensitivity scenario are created and actual-versus-plan variance is traceable
  And assert prior plan versions and assumptions remain reproducible; no lender decision is inferred.

# Provenance: Symphony V5 v2.0 draft PRS/SDD and master traceability matrix; generated/revised 14 December 2026; DRAFT_PENDING_REVIEW; specification only, not test execution evidence.
