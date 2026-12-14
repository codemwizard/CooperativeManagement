# 16 — Cross-Document Consistency Report

**Document ID:** SYMPHONY-CROSS-CONSISTENCY-001  
**Version:** 1.6 DRAFT  
**Date:** 13 December 2026

## 1. Consistency baseline

Reviewed in dependency order: BRD v1.6 → PRS v1.6 → SDD v1.6 → source lineage/decision register/architecture issues → domain supplements → matrix/NFR schedule/WP plan/implementation artefacts.

## 2. Confirmed aligned decisions

| Topic | Consistent baseline |
|---|---|
| Identity | Person, enterprise/business profile, legal form, legal-person status, registration and tenant are distinct dimensions. |
| Cooperative member profile | Member enrolment creates a member operating profile only; no automatic legal enterprise, project, site or assignment. |
| Project geography | Many-to-many project/site/area links; one project spans non-contiguous farms; one site supports multiple projects. Applies in pilot. |
| Activity | Project context is explicit; activities may have multiple locations and participants; shared allocations coexist with ordinary project-owned activities. |
| Land use | Site/area and land-use authority are distinct from project ownership; overlap triggers review, not automatic rejection. |
| Cross-tenant exchange | Source-side allow-listed projection and recipient-owned package are delivery modes; no recipient source-tenant principal or arbitrary query. |
| Revocation | Stops future retrieval/issuance; does not erase recipient-owned imported copies. |
| Evidence | Self-attestation, cooperative internal verification and independent external verification are distinct. |
| Audio | Offline capture permitted; processing server-side; human approval before formal effect. Provider, residency and accuracy gates remain. |
| Aggregation | Each tenant exports an indicator package; aggregation operates on imported copies. |
| Implementation baseline | V5 not started in supplied Prototype; no legacy V5 data-preservation layer is specified. |

## 3. Material defects and controlled gaps

### CC-01 — BRD-to-PRS traceability absent

BRD §19 requires each BR to decompose into PRS requirements. PRS v1.6 does not provide an explicit BR-ID-to-FR-ID mapping. The matrix carries candidate links inherited from the v1.5 matrix only after checking that the referenced PRS and acceptance IDs exist in v1.6. Those links remain candidates and require semantic owner confirmation; BR-028 has no candidate PRS mapping. This must be resolved before the matrix is accepted as complete.

### CC-02 — FR-CMP work-package owner absent

SDD §22 does not allocate FR-CMP-001–007 to a WP. WP-V5-06 is a proposed placement only and is marked as a gap in the matrix and WP plan. SDD change control is required before implementation.

### CC-03 — 5 ha eligibility basis open

Default 5 ha and configurability are recorded. The eligibility subject and whether area aggregates across multiple sites remain unresolved. No automatic enforcement is permitted until owner decision is recorded.

### CC-04 — Numeric NFR targets unapproved

Availability, latency, RPO/RTO, capacity, UX and audio accuracy thresholds remain TBD. No proposed historical target is promoted to an approved criterion.

### CC-05 — Legal/operational gates

Land-use evidence sufficiency, retention/controller-processor roles, audio provider/residency, guarantee instrument and commercial model remain open. They must gate affected live activation only; they do not block unrelated work using synthetic/configurable inputs.

## 4. Conclusion

The documents are aligned on the owner-directed product model, but the package must remain DRAFT until CC-01 and CC-02 are explicitly closed and the relevant owner/legal/technical approvals are obtained. No downstream document may override the core BRD/PRS/SDD.
