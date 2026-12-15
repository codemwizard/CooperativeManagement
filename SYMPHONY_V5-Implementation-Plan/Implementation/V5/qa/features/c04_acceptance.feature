Feature: Symphony V5 C04 — Tenant isolation, access control and same-physical-site tenant boundaries
  # Version: v2.0 DRAFT. Derived from PRS §13 and §14.3 and SDD §15–16.
  # Scenarios are normative acceptance contracts. Execution requires step definitions, fixtures and environment.

@AT-019 @SEC-ACC-001 @SEC-ACC-005 @NFR-PRV-001
Scenario: AT-019 — PII and evidence access control
  Given a user with project operational permission but no identity/household permission
  When a report is requested
  Then protected identifiers and household details are masked or excluded
  And attempt direct API field access and assert server-side denial.

@AT-029 @FR-ID-018 @SEC-ACC-001 @SEC-ACC-008 @FR-PRJ-009
Scenario: AT-029 — Independent enterprise owner control
  Given an independent enterprise project
  When cooperative staff attempt to change rules, administer or write source records
  Then the action is denied regardless of membership/affiliation
  And assert the denial is server-side and audited.

@AT-041 @FR-TEN-001 @SEC-ACC-001 @SEC-ACC-003 @SEC-ACC-008
Scenario: AT-041 — Cross-tenant reads, references, jobs and caches are denied
  Given two independent tenants
  When a recipient attempts source-row reads, foreign-key references, arbitrary queries, job execution under source context or cache retrieval outside an issued projection
  Then each attempt is denied
  And assert no source identifier or source data is exposed through errors, events, logs or cache.

@AT-060 @FR-TEN-001 @FR-GEO-001 @FR-GEO-002
Scenario: AT-060 — Same physical land is represented separately across tenants
  Given a lessor tenant and a separate lessee enterprise tenant using parts of the same real-world farm
  When each records its site/area and project
  Then each owns its tenant-local Site record and records its own lease/use authority
  And assert no cross-tenant Site foreign key or shared mutable row exists.

# Provenance: Symphony V5 v2.0 draft PRS/SDD and master traceability matrix; generated/revised 14 December 2026; DRAFT_PENDING_REVIEW; specification only, not test execution evidence.
