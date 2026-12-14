Feature: Symphony V5 C05 — Spatial overlap and authority-conflict review
  # Version: v2.0 DRAFT. Derived from PRS §13 and §14.3 and SDD §15–16.
  # Scenarios are normative acceptance contracts. Execution requires step definitions, fixtures and environment.

@AT-031 @FR-GEO-002 @FR-GEO-003
Scenario: AT-031 — Spatial overlap is a review condition, not an automatic rejection
  Given two tenant-local projects whose site/area geometries overlap
  When the overlap check runs
  Then the system records a review finding and evaluates each project’s use authority independently
  And assert overlap alone does not reject; missing authority blocks the affected use.

# Provenance: Symphony V5 v2.0 draft PRS/SDD and master traceability matrix; generated/revised 14 December 2026; DRAFT_PENDING_REVIEW; specification only, not test execution evidence.
