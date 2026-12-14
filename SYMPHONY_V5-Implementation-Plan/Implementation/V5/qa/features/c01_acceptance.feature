Feature: Symphony V5 C01 — Site registration, land-use authority and configurable land threshold
  # Version: v2.0 DRAFT. Derived from PRS §13 and §14.3 and SDD §15–16.
  # Scenarios are normative acceptance contracts. Execution requires step definitions, fixtures and environment.

@AT-011 @FR-GEO-002 @FR-GEO-003
Scenario: AT-011 — Land-use authority and overlap review
  Given two projects use overlapping site/area geometry
  When the associations and authority evidence are evaluated
  Then overlap is flagged for review but is not automatically rejected if each project has valid use authority
  And remove/expire one authority and assert affected activation/use is blocked.

@AT-059 @FR-PRJ-003 @FR-PRJ-004 @FR-GEO-002 @DOM-010
Scenario: AT-059 — Project-creator contiguous 5-hectare eligibility
  Given an entity/profile creating a project
  When project initiation is requested
  Then the system assesses one contiguous core site owned or legally controlled by that creator against the configured threshold (default 5 ha). It excludes non-contiguous parcels and member/farmer activity hubs, counts overlapping ground once, and includes leased parcels only where documented legal control makes them part of the same contiguous land unit reaching the threshold; a standalone lease qualifies only if it is itself one contiguous controlled site meeting the threshold
  And test two disconnected 3 ha parcels (fail); one contiguous 5 ha holding (pass); a qualifying core site plus remote farmer hubs (pass, hubs excluded); contiguous documented lease extension that completes the 5 ha unit (included); standalone contiguous leased site of at least 5 ha (qualifies if creator control is evidenced); non-contiguous lease (excluded); overlapping geometry (union area counted once); and reuse of the same qualifying site by two projects with separately recorded project-use authority.

@AT-078 @FR-PRJ-001 @FR-PRJ-002 @FR-GEO-002
Scenario: AT-078 — Site and activity-area enrolment with land authority
  Given an authorised tenant user enrolling a site
  When the site and its areas are recorded
  Then geometry/description, area, use, source, effective dates and available land-use-right evidence are captured at enrolment, with holder, grantor, coverage and validation status
  And assert title deeds, Chief/Headman letters, leases, licences and consents are recorded as evidence types without assuming legal sufficiency; boundary changes create history and do not rewrite prior project activity locations.

# Provenance: Symphony V5 v2.0 draft PRS/SDD and master traceability matrix; generated/revised 14 December 2026; DRAFT_PENDING_REVIEW; specification only, not test execution evidence.
