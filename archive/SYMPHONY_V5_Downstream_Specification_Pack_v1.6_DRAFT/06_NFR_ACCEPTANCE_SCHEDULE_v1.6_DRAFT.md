# 06 — NFR Acceptance Schedule

**Document ID:** SYMPHONY-NFR-001  
**Version:** 1.6 DRAFT  
**Date:** 13 December 2026  
**Canonical data file:** `06_NFR_ACCEPTANCE_SCHEDULE_v1.6_DRAFT.csv`.  
**Authority:** PRS v1.6 and SDD v1.6.

## 1. Purpose

This schedule turns the 16 PRS NFRs into dedicated acceptance procedures NAT-001–NAT-016. The CSV is the row-level schedule. It records test procedure, measurable pass/fail condition, owner, environment, fixture, evidence and approval state.

## 2. Threshold governance

The PRS explicitly states that numerical thresholds remain unapproved unless approved by the product owner and relevant technical/security/operations owners. Accordingly:

- Availability SLO and observation window: **TBD**.
- Performance p50/p95/p99 targets and representative load: **TBD**.
- Recovery point objective, recovery time objective and backup retention: **TBD**.
- Scale multipliers/capacity: **TBD**.
- UX completion/accessibility thresholds: **TBD**.
- Nyanja/Chewa accuracy thresholds and approved corpus: **TBD**.
- Offline sync/retry targets and propagation limits: **TBD**.

No numeric values from earlier v1.4 schedules or v1.5 overlays are treated as approved targets. Zero unauthorised access, zero duplicate business effects and zero silent material-record loss remain explicit qualitative/absolute acceptance conditions where the PRS states them.

## 3. Test status

All 16 procedures are specified but not executed. V5 implementation is `NOT_STARTED`; therefore all acceptance statuses are `NOT_RUN`. `NOT_ASSESSED` is reserved for a future review where V5 development has started but the relevant implementation has not been reviewed.

## 4. Required evidence package

Every NAT execution must retain test run ID, commit/build identifier, environment and configuration, workload/fixture version, raw measurements, calculations, logs/reports, failure details, reviewer and acceptance disposition. A pass without this evidence is not accepted.

## 5. Release gates

NAT-001–007, NAT-014 and NAT-016 are foundational security, privacy, audit, offline, reliability and traceability gates. NAT-008–013 require approved numeric or corpus thresholds before numerical pass/fail claims. NAT-015 requires a defined export scope and independent import/reconciliation environment. Production/pilot activation is blocked where the relevant threshold or legal/security approval remains open.
