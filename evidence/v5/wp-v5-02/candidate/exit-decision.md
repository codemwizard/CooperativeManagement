# WP-V5-02 Exit Decision Record

- **Work package:** WP-V5-02 — Sites, land authority and project geography
- **Candidate SHA:** `b5450b84a4b97d6f9563ff3e85105bc0bf935e35` (`codex/phase2/wp-v5-02-sites-land-authority-geography`)
- **Hosted CI verified SHAs:** `7d2cf1ea63ae0550f7d1c7c9b568c06a6f396dbe` (push run `50577572455`, PR run `50577575502`; retained artifacts `CI-Results/CI-Phase2-Errors/WP-V5-02/WP-V5-02-CI_Pass/` for `4175dfc6a0f71d42f1374ab43045e03fbd460d13`)
- **Review record referenced:** [review-record.md](../review/review-record.md) (`ACCEPTED`)
- **Evidence manifest referenced:** [exit-evidence-manifest.json](../manifest/exit-evidence-manifest.json)
- **Decision:** `ACCEPTED` (Development Exit)
- **Decision date:** 2026-12-20
- **Authorizing authority:** **Mwiza** (Owner / Exit Decision Authority)

---

## 1. Requirement and Scenario Coverage

- **Primary requirements:** `FR-GEO-001`, `FR-GEO-002`, `FR-GEO-003`, `FR-PRJ-001`, `FR-PRJ-002`, `FR-PRJ-003`, `FR-PRJ-004`, `FR-PRJ-008` (plus `DOM-010` eligibility behavior) — implemented across domain, API, and PostgreSQL 18 / PostGIS 3.7 persistence with forced tenant RLS and append-only boundary/authority/lifecycle history.
- **Primary acceptance scenarios:** All **7/7** primary WP-V5-02 scenarios (`AT-006`, `AT-007`, `AT-011`, `AT-030`, `AT-031`, `AT-059`, `AT-078`) passed (**42/42** steps, 0 failed, 0 skipped) both locally and in hosted CI.
- **Composite slices & carry-forwards:**
  - `AT-061/GEO` (shared site, separate project associations/authorities/funding) and `AT-079/LIFECYCLE` (`planned → active → paused → active → completed → closed`, `planned → cancelled`) passed in PostgreSQL/PostGIS integration; parent composite acceptance remains with `WP-V5-03` and `WP-V5-06`.
  - `AT-010` (`WP-V5-03`), `AT-013` (`WP-V5-06`), and `AT-063`/`AT-066` (`WP-V5-07`) remain assigned to their owning WPs.

---

## 2. Open Decisions and Activation Limitations

1. **Legal authority & specialist policy decisions (`PB-01`, `WP02-DEC-01`, `03`, `04`, `05`, `06`):** Land-use authority holder attestations remain `pending_review` and do not assert legal sufficiency; water-source and site-custodian records remain schema-versioned capture-only. Specialist ratification is required before live activation.
2. **Threshold policy:** `PB-02` is closed with sourced/effective-dated 5 ha policy v2; v1 remains in append-only history.
3. **Specification and release approvals:** Formal BRD/PRS/SDD v2.0 sign-off, QA/UAT, pilot, and production release approvals remain separate under `SYMPHONY-AUTH-OVERRIDE-001`.

---

## 3. Next Serial Work Package Dependency

- **Predecessor clearance:** `WP-V5-02` development exit is **ACCEPTED**.
- **Next eligible work package:** **WP-V5-03 — Assignment, contribution scope and activity attribution** is cleared to begin its scope reconciliation, expected-red start gate (`V5-WP-START`), and implementation in serial order.

---

**Signed:** Mwiza  
**Role:** Owner / Exit Decision Authority  
**Date:** 2026-12-20
