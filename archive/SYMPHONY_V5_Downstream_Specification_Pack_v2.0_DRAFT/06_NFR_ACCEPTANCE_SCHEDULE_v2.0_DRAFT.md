# 06 — NFR Acceptance Schedule

**Document ID:** SYMPHONY-NFR-001  
**Version:** 2.0 DRAFT  
**Date:** 13 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Purpose

This schedule derives all sixteen NFR acceptance procedures from PRS §10 and §13.1. One dedicated NAT is assigned to each NFR. The acceptance class is copied from the PRS; numeric thresholds are not inferred from legacy schedules.

## 2. Acceptance-class rules

- **Binary / structural:** deterministic pass/fail; no artificial numeric target.
- **Quantitative:** measurable workload, environment, observation period, method, exclusions and pass/fail values require owner/engineering approval. Until approved, threshold status is `NOT_YET_APPROVED`.
- **Policy-dependent:** requires an approved policy/legal baseline and objective verification. Where combined with quantitative acceptance, the numeric threshold remains `NOT_YET_APPROVED`.
- `NOT_APPLICABLE` is used only where the criterion is genuinely non-numeric.

## 3. NFR-to-NAT schedule

| NFR | Requirement | Acceptance class | NAT | Owning card | Numeric threshold | Gate |
| --- | --- | --- | --- | --- | --- | --- |
| NFR-SEC-001 | Authentication, session management, credential storage and recovery follow the approved security architecture; secrets are excluded from logs/events. | Binary / structural | NAT-001 | R01 | NOT_APPLICABLE | None beyond binary verification |
| NFR-SEC-002 | Authorisation is deny-by-default, server-side and evaluated for tenant, enterprise, project, resource, purpose and action. | Binary / structural | NAT-002 | R01 | NOT_APPLICABLE | None beyond binary verification |
| NFR-PRV-001 | Data minimisation, purpose limitation, masking, retention and data-subject handling are implemented and auditable. | Policy-dependent + binary | NAT-003 | R01 | NOT_APPLICABLE | PB-03 |
| NFR-AUD-001 | Commands are attributable, idempotent and auditable; material state changes preserve actor, time, source, version and authority. | Binary / structural | NAT-004 | A01 | NOT_APPLICABLE | None beyond binary verification |
| NFR-OFF-001 | Supported field commands can be captured offline and synchronised with original occurred_at and server recorded_at. | Binary / structural | NAT-005 | R01 | NOT_YET_APPROVED | PB-10 (any numeric sync target requires approval) |
| NFR-OFF-002 | Material sync conflicts preserve both submissions and require explicit resolution; no silent last-write-wins. | Binary / structural | NAT-006 | R01 | NOT_APPLICABLE | None beyond binary verification |
| NFR-REL-001 | Transient upload, processing and sync failures can retry without duplicate business effects. | Binary / structural; retry timing policy-dependent | NAT-007 | R01 | NOT_APPLICABLE | Retry/backoff policy approval; do not infer a numeric timing threshold |
| NFR-AV-001 | Availability and maintenance windows are measurable and agreed before pilot. | Quantitative + policy-dependent | NAT-008 | R01 | NOT_YET_APPROVED | PB-10 |
| NFR-PERF-001 | Core workflows, search, dashboards, reporting and sync meet agreed latency under representative pilot load. | Quantitative | NAT-009 | R01 | NOT_YET_APPROVED | PB-10 |
| NFR-REC-001 | Backup frequency, retention, RPO, RTO and restore procedure are defined, tested and approved before production pilot data. | Quantitative + policy-dependent | NAT-010 | R01 | NOT_YET_APPROVED | PB-10 |
| NFR-SCALE-001 | Architecture supports multiple tenants, sites, projects, activity areas, members, activities and partner contexts without leakage or attribution failure. | Quantitative + binary isolation | NAT-011 | R01 | NOT_YET_APPROVED | PB-10 |
| NFR-UX-001 | Field-friendly responsive workflows, clear status labels, keyboard/accessibility support and low-literacy assisted capture. | Mixed: usability metrics + accessibility criteria | NAT-012 | R01 | NOT_YET_APPROVED | PB-10 |
| NFR-I18N-001 | Language support is extensible; governance audio initially supports Nyanja and Chewa input with English working output. | Quantitative + human-review gate | NAT-013 | G01 | NOT_YET_APPROVED | PB-04 (provider, corpus, language accuracy and human-review approval) |
| NFR-OBS-001 | Operational telemetry is useful but excludes NRCs, passport values, TPINs, credentials, household secrets and unnecessary PII. | Binary / structural | NAT-014 | R01 | NOT_APPLICABLE | None beyond binary verification |
| NFR-PORT-001 | Tenant export and continuity support documented machine-readable records/evidence with provenance and integrity. | Binary / structural | NAT-015 | X01 | NOT_APPLICABLE | None beyond binary verification |
| NFR-MAINT-001 | Modules have explicit contracts, versioning and traceability from requirement to scenario, test, owning work package and evidence. | Binary / structural | NAT-016 | A01 | NOT_APPLICABLE | None beyond binary verification |

## 4. Threshold and PB-10 control

PB-10 remains open. No numerical availability, performance, capacity, offline-sync, backup, RPO, RTO, recovery, usability or language-accuracy target is approved by this schedule. Any historic numeric proposal is non-normative unless separately approved with its workload and measurement contract.

## 5. Required evidence per NAT

Each result must record repository commit, build and dependency versions, test command, environment, fixture/data-set version, start/end time, raw result location, pass/fail calculation, skipped tests, limitations, reviewer and traceability reference. A schedule row is not execution evidence.
