Feature: Symphony V5 C05 — Spatial overlap and authority-conflict review
  # Generated from PRS v1.6. Scenario text is normative; execution requires step definitions, fixtures and environment.

@AT-031 @FR-GEO-002 @FR-GEO-003
Scenario: AT-031 — Spatial overlap is a review condition, not an automatic rejection
  Given two tenant-local projects whose site/area geometries overlap
  When the overlap check runs
  Then the system records a review finding and evaluates each project’s use authority independently.
  And Assert overlap alone does not reject; missing authority blocks the affected use
