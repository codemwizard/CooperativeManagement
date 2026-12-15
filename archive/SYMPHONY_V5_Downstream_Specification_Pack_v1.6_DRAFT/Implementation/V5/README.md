# Symphony V5 Implementation Plan

**Specification baseline:** BRD v1.6 → PRS v1.6 → SDD v1.6. All downstream artefacts in this package are versioned v1.6 to match the BRD baseline.

This directory contains the serial implementation sequence, repository baseline, target source-tree proposal, traceability view, QA feature specifications, work-package template and work-package cards. It does not claim that V5 implementation has begun. The supplied Prototype.zip is a Phase 1 baseline only.

## Rules

1. Follow `IMPLEMENTATION_SEQUENCE.md` exactly; no parallel implementation.
2. Start a WP only after its predecessor's exit evidence is accepted.
3. Treat `NOT_STARTED`, `IMPLEMENTED_UNVERIFIED`, `TESTED`, `ACCEPTED` and `LIVE_ENABLED` as distinct states. Use `NOT_ASSESSED` only when V5 has started but has not yet been reviewed.
4. Use synthetic deterministic fixtures until legal/privacy/contract gates authorise real data.
5. Never infer approval from a document draft, code presence or an unreferenced test result.
6. Update the canonical Master Traceability Matrix and evidence records after each accepted WP.
