Feature: Symphony V5 C01 — Site registration, land-use authority and configurable land threshold
  # Generated from PRS v1.6. Scenario text is normative; execution requires step definitions, fixtures and environment.

@AT-011 @FR-GEO-002 @FR-GEO-003
Scenario: AT-011 — Land-use authority and overlap review
  Given two projects use overlapping site/area geometry
  When the associations and authority evidence are evaluated
  Then overlap is flagged for review but is not automatically rejected if each project has valid use authority.
  And Remove/expire one authority and assert affected activation/use is blocked

@AT-059 @FR-GEO-002 @FR-ONB-001
Scenario: AT-059 — Configurable 5-hectare land threshold
  Given a tenant configuration with the default 5 ha threshold and an explicitly selected subject and calculation basis
  When the eligible land records for that subject are evaluated
  Then the system applies that configured rule and records the policy version.
  And Run with alternative configured thresholds; do not infer subject or per-parcel, linked-site or cooperative/project aggregate basis when policy is unset

@AT-078 @FR-PRJ-001 @FR-PRJ-002
Scenario: AT-078 — Site and activity-area creation
  Given an authorised tenant user and land/site evidence
  When a site and multiple demarcated plots/activity areas are created
  Then geometry/description, area, use, source, verification status and effective dates are retained.
  And Assert area/boundary changes create history and do not silently rewrite prior project activity locations
