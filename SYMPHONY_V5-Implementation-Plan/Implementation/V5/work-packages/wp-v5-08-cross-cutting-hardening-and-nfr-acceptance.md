# WP-V5-08 — Cross-cutting hardening and NFR acceptance

**Document ID:** SYMPHONY-WP-V5-08-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream draft; owner, architecture, legal/policy and QA approvals remain outstanding.  
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Control

Apply the [V5 process and CI remediation plan](../PROCESS_AND_CI_REMEDIATION_PLAN.md) for TDD, gate routing, candidate evidence and independent review. The plan is still pending owner adoption.

- **Specification baseline:** BRD/PRS/SDD v2.0 DRAFT
- **Implementation status:** NOT_STARTED (target V5 capability; verify before execution)
- **Serial order:** 9 of 9
- **Primary QA cards:** R01
- **Dependencies:** WP-V5-00 through WP-V5-07
- **Primary ownership:** This WP is the single primary owner of the requirement IDs listed below. Supporting WPs do not share ownership.

## 2. Scope

Security/privacy, offline sync, reliability, availability, performance, scale, recovery, UX, observability and final trace gates.

## 3. Primary requirement coverage

`NFR-AUD-001`, `NFR-AV-001`, `NFR-I18N-001`, `NFR-MAINT-001`, `NFR-OBS-001`, `NFR-OFF-001`, `NFR-OFF-002`, `NFR-PERF-001`, `NFR-PORT-001`, `NFR-PRV-001`, `NFR-REC-001`, `NFR-REL-001`, `NFR-SCALE-001`, `NFR-SEC-001`, `NFR-SEC-002`, `NFR-UX-001`, `SEC-ACC-001`, `SEC-ACC-002`, `SEC-ACC-003`, `SEC-ACC-004`, `SEC-ACC-005`, `SEC-ACC-006`, `SEC-ACC-007`, `SEC-ACC-008`

## 4. Acceptance coverage

`AT-071`, `AT-083`, `NAT-004`, `NAT-008`, `AT-067`, `NAT-013`, `AT-070`, `NAT-016`, `NAT-014`, `AT-035`, `NAT-005`, `NAT-006`, `NAT-009`, `AT-020`, `NAT-015`, `AT-019`, `AT-082`, `NAT-003`, `NAT-010`, `NAT-007`, `NAT-011`, `NAT-001`, `NAT-002`, `NAT-012`, `AT-029`, `AT-041`, `AT-005`, `AT-062`, `AT-028`, `AT-064`, `AT-066`, `AT-075`, `AT-044`, `AT-039`, `AT-024`, `AT-046`

## 5. Design contracts and implementation constraints

| PRS ID | SDD design location | Owning component | Persistence | Commands/events | API contract | Acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| NFR-AUD-001 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | AT-071, AT-083, NAT-004 |
| NFR-AV-001 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | NAT-008 |
| NFR-I18N-001 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | AT-067, NAT-013 |
| NFR-MAINT-001 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | AT-070, AT-071, NAT-016 |
| NFR-OBS-001 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | AT-083, NAT-014 |
| NFR-OFF-001 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | AT-035, NAT-005 |
| NFR-OFF-002 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | AT-035, NAT-006 |
| NFR-PERF-001 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | NAT-009 |
| NFR-PORT-001 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | AT-020, NAT-015 |
| NFR-PRV-001 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | AT-019, AT-082, NAT-003 |
| NFR-REC-001 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | NAT-010 |
| NFR-REL-001 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | NAT-007 |
| NFR-SCALE-001 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | NAT-011 |
| NFR-SEC-001 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | NAT-001 |
| NFR-SEC-002 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | NAT-002 |
| NFR-UX-001 | §12–15; relevant domain section | Cross-cutting quality attributes | No unique business table unless specified by the relevant domain; deployment/configuration, telemetry and test evidence | Cross-cutting runtime controls and NAT verification; not a standalone domain command | All relevant API, job, sync, export and operational paths | NAT-012 |
| SEC-ACC-001 | §7.3; §8; §14; §15 | Security & Access Control | RLS policies; composite tenant keys; policy/authority records; audit events | Server-side policy evaluation; access-denied/audit events; no UI-only authorization | All API/command/query/job/cache/event/export/import paths | AT-019, AT-029, AT-041 |
| SEC-ACC-002 | §7.3; §8; §14; §15 | Security & Access Control | RLS policies; composite tenant keys; policy/authority records; audit events | Server-side policy evaluation; access-denied/audit events; no UI-only authorization | All API/command/query/job/cache/event/export/import paths | AT-005, AT-062 |
| SEC-ACC-003 | §7.3; §8; §14; §15 | Security & Access Control | RLS policies; composite tenant keys; policy/authority records; audit events | Server-side policy evaluation; access-denied/audit events; no UI-only authorization | All API/command/query/job/cache/event/export/import paths | AT-028, AT-041, AT-064 |
| SEC-ACC-004 | §7.3; §8; §14; §15 | Security & Access Control | RLS policies; composite tenant keys; policy/authority records; audit events | Server-side policy evaluation; access-denied/audit events; no UI-only authorization | All API/command/query/job/cache/event/export/import paths | AT-066, AT-075 |
| SEC-ACC-005 | §7.3; §8; §14; §15 | Security & Access Control | RLS policies; composite tenant keys; policy/authority records; audit events | Server-side policy evaluation; access-denied/audit events; no UI-only authorization | All API/command/query/job/cache/event/export/import paths | AT-019, AT-044, AT-064 |
| SEC-ACC-006 | §7.3; §8; §14; §15 | Security & Access Control | RLS policies; composite tenant keys; policy/authority records; audit events | Server-side policy evaluation; access-denied/audit events; no UI-only authorization | All API/command/query/job/cache/event/export/import paths | AT-083 |
| SEC-ACC-007 | §7.3; §8; §14; §15 | Security & Access Control | RLS policies; composite tenant keys; policy/authority records; audit events | Server-side policy evaluation; access-denied/audit events; no UI-only authorization | All API/command/query/job/cache/event/export/import paths | AT-039, AT-082 |
| SEC-ACC-008 | §7.3; §8; §14; §15 | Security & Access Control | RLS policies; composite tenant keys; policy/authority records; audit events | Server-side policy evaluation; access-denied/audit events; no UI-only authorization | All API/command/query/job/cache/event/export/import paths | AT-024, AT-029, AT-041, AT-046 |
## 6. Entry criteria

- All predecessor WPs have accepted exit evidence.
- v2.0 core documents and this WP are approved for implementation; no conflicting core revision exists.
- Synthetic fixtures, test environment and migration sequence are versioned.
- Relevant PB/DEP gates are classified; live-only blockers do not prevent permitted synthetic development.

## 7. Exit criteria

- Every primary requirement has implemented domain/API/persistence behaviour and a passing acceptance scenario.
- Tenant, authority, idempotency, history and negative-path invariants are demonstrated at the relevant boundaries.
- Migrations replay cleanly from a clean database and preserve Phase 1 foundations.
- No scenario is skipped or mocked in a way that invalidates its acceptance claim.
- Evidence bundle is complete and independently reviewable.

## 8. Required evidence

Commit/build ID; migration IDs and replay result; API/database/browser integration tests; all listed AT/NAT results; negative tenant/security tests; environment/configuration; fixture version; exact commands; logs/reports; reviewer; accepted exceptions; traceability update.

## 9. Stop conditions

Stop if a requirement has no testable contract, if a cross-tenant source-data path appears, if authority is inferred from a role label, if append-only history is rewritten, if an unapproved numeric threshold is enforced, or if a live external dependency is represented as approved without evidence.


## Provenance

**Source baseline:** Symphony V5 v2.0 draft BRD, PRS, corrected SDD, synchronized master traceability matrix and reconciliation notes.  
**Generated/revised:** 14 December 2026.  
**Status:** DRAFT_PENDING_REVIEW.  
**Generation/review:** Generated or revised from the supplied v2.0 baseline; static review only unless an executed check is explicitly recorded. No formal owner approval is implied.
