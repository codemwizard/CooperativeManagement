# 06 — NFR Acceptance Schedule

**Document ID:** SYMPHONY-NFR-001  
**Version:** 2.0 DRAFT  
**Generated/revised:** 14 December 2026  
**Status:** DRAFT_PENDING_REVIEW; no NFR approval or test execution is implied.  
**Authority:** PRS v2.0 §10 and acceptance procedures §13; SDD v2.0; reconciliation notes.

## 1. Purpose and interpretation

This schedule is the human-readable view of the accompanying CSV. Both files are generated from the same 16-row structured schedule. A schedule status is an approval/threshold applicability state, not an implementation status or test result. No test evidence is asserted to exist.

`NFR-OFF-001` is Binary / structural and is evaluated by NAT-005 for preservation of supported command classes, original command identity, `occurred_at` and server `recorded_at`. Its schedule status is `NOT_APPLICABLE` because no numeric threshold applies. Any optional synchronization-latency objective belongs under `NFR-PERF-001` / `PB-10` and remains approval-gated.

## 2. Schedule

| NFR | Priority | Class | NAT | Threshold/value | Schedule status | Approval gate |
|---|---|---|---|---|---|---|
| NFR-SEC-001 | P0 | Binary / structural | NAT-001 | Not numeric; binary/structural or policy-dependent criterion | NOT_APPLICABLE | None beyond binary verification |
| NFR-SEC-002 | P0 | Binary / structural | NAT-002 | Not numeric; binary/structural or policy-dependent criterion | NOT_APPLICABLE | None beyond binary verification |
| NFR-PRV-001 | P0 | Policy-dependent + binary | NAT-003 | Not numeric; binary/structural or policy-dependent criterion | NOT_APPLICABLE | PB-03 |
| NFR-AUD-001 | P0 | Binary / structural | NAT-004 | Not numeric; binary/structural or policy-dependent criterion | NOT_APPLICABLE | None beyond binary verification |
| NFR-OFF-001 | P0 | Binary / structural | NAT-005 | NOT_APPLICABLE — binary/structural preservation; no numeric latency threshold | NOT_APPLICABLE | No numeric threshold for NFR-OFF-001. If a separate synchronization latency SLA is desired, define it under NFR-PERF-001 / PB-10 and obtain owner approval. |
| NFR-OFF-002 | P0 | Binary / structural | NAT-006 | Not numeric; binary/structural or policy-dependent criterion | NOT_APPLICABLE | None beyond binary verification |
| NFR-REL-001 | P0 | Binary / structural; retry timing policy-dependent | NAT-007 | Not numeric; binary/structural or policy-dependent criterion | NOT_APPLICABLE | Retry/backoff policy approval; do not infer a numeric timing threshold |
| NFR-AV-001 | P0 | Quantitative + policy-dependent | NAT-008 | TBD — approval-gated | NOT_YET_APPROVED | PB-10 |
| NFR-PERF-001 | P0 | Quantitative | NAT-009 | TBD — approval-gated | NOT_YET_APPROVED | PB-10; any optional synchronization latency objective is separately specified here and remains approval-gated; no numeric value is supplied. |
| NFR-REC-001 | P0 | Quantitative + policy-dependent | NAT-010 | TBD — approval-gated | NOT_YET_APPROVED | PB-10 |
| NFR-SCALE-001 | P0 | Quantitative + binary isolation | NAT-011 | TBD — approval-gated | NOT_YET_APPROVED | PB-10 |
| NFR-UX-001 | P1 | Mixed: usability metrics + accessibility criteria | NAT-012 | TBD — approval-gated | NOT_YET_APPROVED | PB-10 |
| NFR-I18N-001 | P1 | Quantitative + human-review gate | NAT-013 | TBD — approval-gated | NOT_YET_APPROVED | PB-04; provider, corpus, language accuracy and human-review approval remain open. |
| NFR-OBS-001 | P0 | Binary / structural | NAT-014 | Not numeric; binary/structural or policy-dependent criterion | NOT_APPLICABLE | None beyond binary verification |
| NFR-PORT-001 | P1 | Binary / structural | NAT-015 | Not numeric; binary/structural or policy-dependent criterion | NOT_APPLICABLE | None beyond binary verification |
| NFR-MAINT-001 | P0 | Binary / structural | NAT-016 | Not numeric; binary/structural or policy-dependent criterion | NOT_APPLICABLE | None beyond binary verification |

## 3. Detailed verification contracts

### NFR-SEC-001

- **Requirement:** Authentication, session management, credential storage and recovery follow the approved security architecture; secrets are excluded from logs/events.
- **Measurement method:** Given the approved auth/session configuration and seeded test identities, when credential, session, recovery and secret-scanning suites run, then hashing, rotation, expiry, revocation and log redaction are exercised.
- **Test environment:** Controlled test environment using deterministic synthetic fixtures; production/pilot environment approval remains separate.
- **Evidence artefact:** NAT-001 execution report, test output, fixture/configuration version and reviewer record (not yet produced).
- **Pass/fail rule:** All mandatory security controls pass; zero secrets in logs/events.
- **Owning QA card:** R01
- **Owner:** Not named in the core baseline; assign the relevant product/technical/security/operations owner before approval.
- **Approval/release gate:** None beyond binary verification
- **Schedule status:** `NOT_APPLICABLE`

### NFR-SEC-002

- **Requirement:** Authorisation is deny-by-default, server-side and evaluated for tenant, enterprise, project, resource, purpose and action.
- **Measurement method:** Given the complete tenant/enterprise/project/resource/purpose/action permission matrix, when positive and negative API/DB tests run under actual application roles, then every permitted action succeeds and every unauthorised cross-boundary action is denied.
- **Test environment:** Controlled test environment using deterministic synthetic fixtures; production/pilot environment approval remains separate.
- **Evidence artefact:** NAT-002 execution report, test output, fixture/configuration version and reviewer record (not yet produced).
- **Pass/fail rule:** Zero unauthorised access or write.
- **Owning QA card:** R01
- **Owner:** Not named in the core baseline; assign the relevant product/technical/security/operations owner before approval.
- **Approval/release gate:** None beyond binary verification
- **Schedule status:** `NOT_APPLICABLE`

### NFR-PRV-001

- **Requirement:** Data minimisation, purpose limitation, masking, retention and data-subject handling are implemented and auditable.
- **Measurement method:** Given the approved data-classification, purpose, retention and data-subject matrix, when masking, disclosure, retention and request workflows are tested, then each field and transition follows its rule.
- **Test environment:** Controlled test environment using deterministic synthetic fixtures; production/pilot environment approval remains separate.
- **Evidence artefact:** NAT-003 execution report, test output, fixture/configuration version and reviewer record (not yet produced).
- **Pass/fail rule:** All classes have a rule before real-data activation; privacy/legal approval required.
- **Owning QA card:** R01
- **Owner:** Not named in the core baseline; assign the relevant product/technical/security/operations owner before approval.
- **Approval/release gate:** PB-03
- **Schedule status:** `NOT_APPLICABLE`

### NFR-AUD-001

- **Requirement:** Commands are attributable, idempotent and auditable; material state changes preserve actor, time, source, version and authority.
- **Measurement method:** Given representative material commands, when commands are retried, replayed and inspected, then actor, time, source, authority, version and idempotency are preserved.
- **Test environment:** Controlled test environment using deterministic synthetic fixtures; production/pilot environment approval remains separate.
- **Evidence artefact:** NAT-004 execution report, test output, fixture/configuration version and reviewer record (not yet produced).
- **Pass/fail rule:** Zero duplicate business effects; 100% required audit fields.
- **Owning QA card:** A01
- **Owner:** Not named in the core baseline; assign the relevant product/technical/security/operations owner before approval.
- **Approval/release gate:** None beyond binary verification
- **Schedule status:** `NOT_APPLICABLE`

### NFR-OFF-001

- **Requirement:** Supported field commands can be captured offline and synchronised with original occurred_at and server recorded_at.
- **Measurement method:** Given supported commands captured offline on representative devices, when connectivity returns and sync runs, then occurred_at and recorded_at remain distinct and original command IDs are preserved.
- **Test environment:** Controlled test environment using deterministic synthetic fixtures; production/pilot environment approval remains separate.
- **Evidence artefact:** NAT-005 execution report, test output, fixture/configuration version and reviewer record (not yet produced).
- **Pass/fail rule:** PASS only when supported command classes preserve original command identity and occurred_at separately from server recorded_at; no numeric synchronization-latency criterion is applied here.
- **Owning QA card:** R01
- **Owner:** Not named in the core baseline; assign the relevant product/technical/security/operations owner before approval.
- **Approval/release gate:** No numeric threshold for NFR-OFF-001. If a separate synchronization latency SLA is desired, define it under NFR-PERF-001 / PB-10 and obtain owner approval.
- **Schedule status:** `NOT_APPLICABLE`

### NFR-OFF-002

- **Requirement:** Material sync conflicts preserve both submissions and require explicit resolution; no silent last-write-wins.
- **Measurement method:** Given concurrent or stale offline submissions affecting inventory, finance, governance or project records, when sync detects conflict, then both submissions are retained and an explicit resolution is required.
- **Test environment:** Controlled test environment using deterministic synthetic fixtures; production/pilot environment approval remains separate.
- **Evidence artefact:** NAT-006 execution report, test output, fixture/configuration version and reviewer record (not yet produced).
- **Pass/fail rule:** Zero silent last-write-wins for material records.
- **Owning QA card:** R01
- **Owner:** Not named in the core baseline; assign the relevant product/technical/security/operations owner before approval.
- **Approval/release gate:** None beyond binary verification
- **Schedule status:** `NOT_APPLICABLE`

### NFR-REL-001

- **Requirement:** Transient upload, processing and sync failures can retry without duplicate business effects.
- **Measurement method:** Given transient upload, processing and sync failures, when retry/backoff executes, then the operation eventually succeeds or terminates visibly without duplicate effects.
- **Test environment:** Controlled test environment using deterministic synthetic fixtures; production/pilot environment approval remains separate.
- **Evidence artefact:** NAT-007 execution report, test output, fixture/configuration version and reviewer record (not yet produced).
- **Pass/fail rule:** Zero duplicate business effects; retry policy thresholds require approval.
- **Owning QA card:** R01
- **Owner:** Not named in the core baseline; assign the relevant product/technical/security/operations owner before approval.
- **Approval/release gate:** Retry/backoff policy approval; do not infer a numeric timing threshold
- **Schedule status:** `NOT_APPLICABLE`

### NFR-AV-001

- **Requirement:** Availability and maintenance windows are measurable and agreed before pilot.
- **Measurement method:** Given a monitored deployment and owner-approved observation window, when availability and planned/unplanned maintenance are measured, then the report calculates service availability using the approved exclusions.
- **Test environment:** Controlled test environment using deterministic synthetic fixtures; production/pilot environment approval remains separate.
- **Evidence artefact:** NAT-008 execution report, test output, fixture/configuration version and reviewer record (not yet produced).
- **Pass/fail rule:** Numerical SLO and observation window are TBD and block release approval until signed.
- **Owning QA card:** R01
- **Owner:** Not named in the core baseline; assign the relevant product/technical/security/operations owner before approval.
- **Approval/release gate:** PB-10
- **Schedule status:** `NOT_YET_APPROVED`

### NFR-PERF-001

- **Requirement:** Core workflows, search, dashboards, reporting and sync meet agreed latency under representative pilot load.
- **Measurement method:** Given a versioned representative workload and environment, when reads, writes, search, dashboards, projection queries and sync are load-tested, then latency percentiles and saturation are recorded.
- **Test environment:** Controlled test environment using deterministic synthetic fixtures; production/pilot environment approval remains separate.
- **Evidence artefact:** NAT-009 execution report, test output, fixture/configuration version and reviewer record (not yet produced).
- **Pass/fail rule:** p50/p95/p99 targets TBD; no numeric pass claim before approval.
- **Owning QA card:** R01
- **Owner:** Not named in the core baseline; assign the relevant product/technical/security/operations owner before approval.
- **Approval/release gate:** PB-10; any optional synchronization latency objective is separately specified here and remains approval-gated; no numeric value is supplied.
- **Schedule status:** `NOT_YET_APPROVED`

### NFR-REC-001

- **Requirement:** Backup frequency, retention, RPO, RTO and restore procedure are defined, tested and approved before production pilot data.
- **Measurement method:** Given approved backup policy and test data, when backup restore and disaster-recovery drills run, then data integrity, recovery time and recovery point are measured.
- **Test environment:** Controlled test environment using deterministic synthetic fixtures; production/pilot environment approval remains separate.
- **Evidence artefact:** NAT-010 execution report, test output, fixture/configuration version and reviewer record (not yet produced).
- **Pass/fail rule:** RPO/RTO and retention targets TBD; production gate blocked until approved and demonstrated.
- **Owning QA card:** R01
- **Owner:** Not named in the core baseline; assign the relevant product/technical/security/operations owner before approval.
- **Approval/release gate:** PB-10
- **Schedule status:** `NOT_YET_APPROVED`

### NFR-SCALE-001

- **Requirement:** Architecture supports multiple tenants, sites, projects, activity areas, members, activities and partner contexts without leakage or attribution failure.
- **Measurement method:** Given the approved pilot-scale tenant/site/project/member/activity dataset, when load and isolation tests run at approved multipliers, then throughput, query performance and tenant isolation remain within target.
- **Test environment:** Controlled test environment using deterministic synthetic fixtures; production/pilot environment approval remains separate.
- **Evidence artefact:** NAT-011 execution report, test output, fixture/configuration version and reviewer record (not yet produced).
- **Pass/fail rule:** Capacity values/multipliers TBD pending owner/engineering approval.
- **Owning QA card:** R01
- **Owner:** Not named in the core baseline; assign the relevant product/technical/security/operations owner before approval.
- **Approval/release gate:** PB-10
- **Schedule status:** `NOT_YET_APPROVED`

### NFR-UX-001

- **Requirement:** Field-friendly responsive workflows, clear status labels, keyboard/accessibility support and low-literacy assisted capture.
- **Measurement method:** Given representative cooperative officers, members and low-literacy assisted-capture users, when priority tasks are completed on supported devices, then completion, error, assistance and accessibility observations are recorded.
- **Test environment:** Controlled test environment using deterministic synthetic fixtures; production/pilot environment approval remains separate.
- **Evidence artefact:** NAT-012 execution report, test output, fixture/configuration version and reviewer record (not yet produced).
- **Pass/fail rule:** Task success and accessibility thresholds require approval; applicable WCAG checks must pass.
- **Owning QA card:** R01
- **Owner:** Not named in the core baseline; assign the relevant product/technical/security/operations owner before approval.
- **Approval/release gate:** PB-10
- **Schedule status:** `NOT_YET_APPROVED`

### NFR-I18N-001

- **Requirement:** Language support is extensible; governance audio initially supports Nyanja and Chewa input with English working output.
- **Measurement method:** Given agreed Nyanja and Chewa audio/text corpora across representative noise and dialect strata, when server-side processing runs, then transcript/translation errors and critical names/numbers are measured and human review is completed.
- **Test environment:** Controlled test environment using deterministic synthetic fixtures; production/pilot environment approval remains separate.
- **Evidence artefact:** NAT-013 execution report, test output, fixture/configuration version and reviewer record (not yet produced).
- **Pass/fail rule:** Accuracy threshold and corpus approval remain open; no production accuracy claim before sign-off.
- **Owning QA card:** G01
- **Owner:** Not named in the core baseline; assign the relevant product/technical/security/operations owner before approval.
- **Approval/release gate:** PB-04; provider, corpus, language accuracy and human-review approval remain open.
- **Schedule status:** `NOT_YET_APPROVED`

### NFR-OBS-001

- **Requirement:** Operational telemetry is useful but excludes NRCs, passport values, TPINs, credentials, household secrets and unnecessary PII.
- **Measurement method:** Given seeded NRC/passport/TPIN/credential/household canaries, when logs, traces, metrics and error payloads are generated and scanned, then prohibited values are absent or correctly masked.
- **Test environment:** Controlled test environment using deterministic synthetic fixtures; production/pilot environment approval remains separate.
- **Evidence artefact:** NAT-014 execution report, test output, fixture/configuration version and reviewer record (not yet produced).
- **Pass/fail rule:** Zero known unmasked prohibited values.
- **Owning QA card:** R01
- **Owner:** Not named in the core baseline; assign the relevant product/technical/security/operations owner before approval.
- **Approval/release gate:** None beyond binary verification
- **Schedule status:** `NOT_APPLICABLE`

### NFR-PORT-001

- **Requirement:** Tenant export and continuity support documented machine-readable records/evidence with provenance and integrity.
- **Measurement method:** Given a tenant export with a manifest, when it is imported/verified in an independent test environment, then record counts, object digests, provenance and schema versions reconcile.
- **Test environment:** Controlled test environment using deterministic synthetic fixtures; production/pilot environment approval remains separate.
- **Evidence artefact:** NAT-015 execution report, test output, fixture/configuration version and reviewer record (not yet produced).
- **Pass/fail rule:** 100% in-scope manifest/count/digest reconciliation; export scope must be approved.
- **Owning QA card:** X01
- **Owner:** Not named in the core baseline; assign the relevant product/technical/security/operations owner before approval.
- **Approval/release gate:** None beyond binary verification
- **Schedule status:** `NOT_APPLICABLE`

### NFR-MAINT-001

- **Requirement:** Modules have explicit contracts, versioning and traceability from requirement to scenario, test, owning work package and evidence.
- **Measurement method:** Given all requirement, scenario, test and card manifests, when the trace validator runs in CI, then every requirement maps to an acceptance test, every scenario has one owner card and evidence slot, and IDs are unique.
- **Test environment:** Controlled test environment using deterministic synthetic fixtures; production/pilot environment approval remains separate.
- **Evidence artefact:** NAT-016 execution report, test output, fixture/configuration version and reviewer record (not yet produced).
- **Pass/fail rule:** Zero orphan requirements/scenarios/cards/evidence references.
- **Owning QA card:** A01
- **Owner:** Not named in the core baseline; assign the relevant product/technical/security/operations owner before approval.
- **Approval/release gate:** None beyond binary verification
- **Schedule status:** `NOT_APPLICABLE`

## 4. Approval rules

Quantitative thresholds under `PB-10` and audio/language thresholds under `PB-04` remain `NOT_YET_APPROVED`. This is not a blanket prohibition on implementation: PRS §16.3 permits development and verification with deterministic synthetic/configurable inputs where applicable. The six quantitative/mixed NFRs (`NFR-AV-001`, `NFR-PERF-001`, `NFR-REC-001`, `NFR-SCALE-001`, `NFR-UX-001`, `NFR-I18N-001`) remain blocked from pilot/production release acceptance until an accountable owner approves the measurable targets, workload/corpus, environment, observation window, exclusions and pass/fail method. Related external gates (`PB-01`, `PB-03`–`PB-11`) must be satisfied before the affected live activation. No threshold is inferred or fabricated.

Quantitative values remain `NOT_YET_APPROVED` until the responsible owner approves the threshold, workload/fixture, environment, observation period, calculation method, exclusions and pass/fail rule. Binary/structural criteria do not receive artificial numeric thresholds. Policy-dependent criteria require the applicable approved policy/legal baseline. No row is marked passed without reproducible test evidence.

## 5. Provenance

**Source baseline:** Symphony V5 v2.0 draft core; BRD, PRS, corrected SDD, master traceability matrix and reconciliation notes.  
**Generated/revised date:** 14 December 2026.  
**Document status:** DRAFT_PENDING_REVIEW.  
**Generation/review:** Generated from the supplied v2.0 downstream schedule and checked against PRS §10; no formal owner approval recorded.
