# 06 — NFR Acceptance Schedule

**Document ID:** SYMPHONY-NFR-001  
**Version:** 1.3 — Draft  
**Status:** Proposal for approval; no numeric target is approved by this document.

## 1. Purpose and authority

This schedule operationalises the 16 NFRs in PRS v1.3 §10. It is subordinate to the PRS and does not create new requirements. Values labelled proposed are engineering starting points, not approved SLOs or release criteria. The CSV is the controlled row-level schedule.

## 2. Release-gate distinction

- Development may proceed on domain models, APIs, workflows, UI, synthetic data and configurable adapters where the NFR target is not yet approved.
- Real personal/audio data requires approved privacy, security, lawful-basis, retention and provider controls.
- Pilot acceptance requires approved availability, performance, offline, backup/recovery, security and operational thresholds.
- Live integrations and live guarantee transactions retain their separate legal, policy, commercial and authority gates.

## 3. Proposed workload envelope

Initial planning proposal: four pilot cooperatives; up to 2,000 people/member profiles; 100 projects; 500,000 operational/evidence metadata records; 1 TB object storage; 200 concurrent active sessions; 50 API requests/second sustained and 100 requests/second burst for 15 minutes. This is not a forecast or approved capacity commitment. Product and pilot operations must validate expected user counts, usage peaks, media sizes, retention and connectivity.

## 4. Proposed measurable targets (all unapproved)

| NFR | Proposed target | Approval / caveat |
|---|---|---|
| NFR-AV-001 | ≥99.5% monthly pilot availability; planned maintenance ≤4 hours/month. | Product + operations approval; define exclusions and monitoring boundaries. |
| NFR-PERF-001 | p95 ≤2 s standard reads; p95 ≤3 s standard writes; p99 ≤5 s; media/external processing excluded. | Engineering + product approval after workload validation. |
| NFR-REC-001 | RPO ≤24 h; RTO ≤8 h. | Operations + security approval after restore drill. |
| NFR-SCALE-001 | Four cooperatives / 2,000 profiles / 100 projects / 500k metadata records / 1 TB objects; prove isolation at 2x load. | Product + engineering approval; validate media and concurrency envelope. |
| NFR-OFF-001 | 72 h offline capture for supported commands; sync within 15 min after stable connectivity returns, excluding large media. | Field operations + engineering approval; device constraints to be tested. |
| NFR-OFF-002 | 100% material conflicts retained and surfaced; zero silent last-write-wins. | QA + product approval; treated as proposed measurable criterion. |
| NFR-REL-001 | At least five bounded retries over 30 min for retryable jobs; zero duplicate business effects. | Engineering + operations approve retry/backoff and expiry. |
| NFR-I18N-001 | Proposed WER ≤20% per language on agreed corpus, plus critical named-entity/number review and human approval. | Product/language reviewers approve corpus, dialect and noise strata; WER alone insufficient. |
| NFR-UX-001 | ≥80% priority task completion without facilitator intervention; WCAG 2.2 AA for applicable web UI. | Product/UX/QA approve representative test protocol and exceptions. |
| NFR-PORT-001 | 100% exported record-count and file-hash reconciliation for in-scope export. | Product/engineering approve export scope and import verification. |
| NFR-OBS-001 | Zero known unmasked seeded canary secrets/PII in logs/traces. | Security/operations approve detection and sampling. |
| NFR-AUD-001 | 100% material commands carry required provenance; replay creates zero duplicate effects. | Engineering/QA approve definition of material command and fields. |
| NFR-SEC-002 | 100% pass on permission matrix; zero unauthorised cross-tenant/project access in negative tests. | Security/product approve threat model and matrix. |
| NFR-SEC-001 | Zero secrets in repo/logs; approved credential hashing and session tests pass. | Security approves auth/session design. |
| NFR-PRV-001 | 100% data classes have purpose, retention class and handling rule before real-data activation. | Privacy/legal approve data map, lawful basis and retention exceptions. |
| NFR-MAINT-001 | 100% in-scope requirements linked through SDD, WP, acceptance and evidence owner; zero orphan IDs. | Architect/engineering/QA approve trace gate and waiver process. |

## 5. Approval record

| Approval | Name | Decision | Date |
|---|---|---|---|
| Product owner | | Approve / revise / reject | |
| Engineering lead | | Approve / revise / reject | |
| Operations lead | | Approve / revise / reject | |
| Security/privacy lead | | Approve / revise / reject | |
| QA lead | | Approve / revise / reject | |

## 6. Evidence rule

A target becomes approved only when the relevant approver signs the target, workload assumptions, measurement window, exclusions and release gate. A test result becomes verified only when a versioned report records the tested build/configuration, environment, raw measurements, defects, rerun status and reviewer.


## v1.4 revision status
This document is retained from v1.3 as the starting control artifact. The v1.4 owner-clarification overlay and five controlled supporting specifications are included in this pack. Detailed row-level reconciliation and acceptance validation remain review activities; do not treat copied matrices as automatically reconciled.
