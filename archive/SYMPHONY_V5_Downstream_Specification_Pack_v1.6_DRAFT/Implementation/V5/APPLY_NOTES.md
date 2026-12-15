# Apply Notes

1. Confirm the approved BRD/PRS/SDD v1.6 baseline and close the BRD-to-PRS traceability gap before treating the Master Traceability Matrix as complete.
2. Confirm the FR-CMP-001–007 owning work package; the matrix currently marks WP-V5-06 as proposed only.
3. Create a clean development database from the Phase 1 baseline and implement V5 domain migrations in serial WP order. No V5 data-preservation migration is currently required by the supplied snapshot.
4. Do not modify or extend migration 0048 as if it were the V5 exchange design. Implement the separate source-generated disclosure/reporting boundary.
5. Keep all acceptance fixtures synthetic and deterministic. Real personal, land, audio, finance or institutional data require the applicable legal/privacy/contract approvals.
6. Execute Gherkin feature specifications using the project's actual Cucumber runner and registered step definitions. Feature text alone is not executable code until bindings/step definitions and environment configuration exist.
7. Record migration replay, API/database/browser integration results, commit/build, environment, test run, evidence reference, reviewer and disposition.
8. Update status in the canonical matrix only after the relevant evidence exists.
