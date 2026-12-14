# 04 — Master Traceability Matrix

**Document ID:** SYMPHONY-TRACE-001  
**Version:** 1.3 — Draft  
**Status:** Controlled supporting artefact; requires product, architecture, engineering and QA review.

## Authority and coverage

This matrix is subordinate to BRD v1.3, PRS v1.3 and SDD v1.3. It contains 150 trace rows covering 30 BRD IDs, 87 functional requirement IDs, 8 security/access requirements, 16 NFR IDs and 9 domain invariants. The row-level CSV is the machine-readable companion.

## Traceability rules

- `EXPLICIT`: the source document explicitly states the relationship.
- `DESIGN_MAPPING`: a controlled v1.3 mapping has been added, but detailed design/test confirmation may remain.
- `REVIEW_REQUIRED`: a proposed relationship that must be confirmed; not an approved mapping.
- `NOT_MAPPED`: no defensible mapping exists.
- `NOT_MAPPED — BUSINESS-ONLY / OWNER CONFIRMATION`: BRD item is not product behaviour in the current PRS; confirm whether it remains business-only or requires a separately approved requirement.
- A work-package label beginning `WP-V5` is a proposed V5 work-package family, not an existing approved task ID.
- Existing V4 tasks and V5 proposed work packages are not interchangeable. The V4 traceability matrix and task registry are retained as legacy execution evidence and must not be silently reused as V5 requirement identifiers.
- Candidate AT references originate in PRS v1.3, including the v1.3 additions AT-023–AT-030. Repository Gherkin feature/scenario ownership is a separate mapping requiring explicit QA confirmation.
- `NOT_ASSESSED` means no repository/test verification is asserted by this matrix.

## Work-package coverage model

The proposed V5 package families are: WP-V5-00 baseline/architecture; WP-V5-01 identity/onboarding; WP-V5-02 sites/projects/assignments; WP-V5-03 governance/audio/language; WP-V5-04 core operations; WP-V5-05 commercial/finance/business planning; WP-V5-06 TA/partner/institutional workflows; WP-V5-07 security/privacy/audit; WP-V5-08 offline/resilience/performance/recovery. These derive from the SDD v1.2/v1.3 implementation increments A–I and are planning groupings only. They require decomposition into approved task IDs, dependencies, owners, gates and repository test references in the superseding V5 implementation plan.

## Coverage limitations

The supplied repository contains a substantial implementation and evidence foundation, but it does not contain a complete approved V5 work-package/task registry or verified acceptance scenario assignment for every V5 capability. Therefore this matrix deliberately leaves those links at `REVIEW_REQUIRED` or describes them as proposed. It does not claim that all V5 capabilities are implemented.


## BR-028 disposition

BR-028 (commercial sustainability / revenue model) has no corresponding product behaviour requirement in the restored PRS. It is intentionally marked `NOT_MAPPED — BUSINESS-ONLY / OWNER CONFIRMATION`. Do not invent billing, subscription or revenue-management functionality to fill this link. If the product owner requires such functionality, it must be introduced as a new BRD/PRS requirement through a separately approved change.


## Evidence classification

The CSV now identifies candidate repository evidence by exact path and classifies it as existing-foundation candidate, partial foundation, specification-only, or no direct V5 evidence. These are discovery references, not acceptance verdicts. The current archive contains substantial Phase 1/V4 implementation and test evidence, but the V5 project/site, operational, financial and full audio workflows do not have complete direct acceptance evidence established by this review. QA must confirm exact test run identity and rerun required suites against the chosen implementation baseline before any row is marked implemented/tested/accepted.


## v1.4 revision status
This document is retained from v1.3 as the starting control artifact. The v1.4 owner-clarification overlay and five controlled supporting specifications are included in this pack. Detailed row-level reconciliation and acceptance validation remain review activities; do not treat copied matrices as automatically reconciled.
