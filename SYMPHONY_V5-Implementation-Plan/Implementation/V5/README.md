# Implementation/V5 — Developer Handoff README

**Document ID:** SYMPHONY-V5-IMPL-README-001  
**Version:** 2.0 DRAFT  
**Date:** 14 December 2026  
**Status:** Controlled downstream implementation handoff. Phase 2 development is authorized by the effective owner decision in `../00_OWNER_IMPLEMENTATION_AUTHORISATION_AND_GATE_OVERRIDE.md`; draft specification labels and deferred legal/policy/NFR approvals do not stop development.
**Authority:** BRD v2.0 → PRS v2.0 → SDD v2.0.  
**Source repository:** `Prototype.zip` supplied in this conversation; archive SHA-256 recorded in the implementation baseline.

## 1. Authority and purpose

This directory is the implementation handoff derived from BRD/PRS/SDD v2.0. The effective owner authorization permits implementation against this baseline. This handoff is not proof of code completion. The SDD's serial sequence and exit gates control.

## 2. Start here

1. Read pack README and core BRD/PRS/SDD.
2. Read `REPOSITORY_BASELINE.md` and `TARGET_SOURCE_TREE.md`.
3. Read `IMPLEMENTATION_SEQUENCE.md`.
4. Read [Phase 2 AI Agent Execution Guide](PHASE2_AI_AGENT_EXECUTION_GUIDE.md) and the [owner implementation authorization](../../00_OWNER_IMPLEMENTATION_AUTHORISATION_AND_GATE_OVERRIDE.md). The guide distinguishes decisions that require technical resolution from policy/legal/configuration values that can proceed with synthetic or replaceable treatments.
5. Take the next WP in serial order. Complete the process/test support and pass `V5-WP-START` before that WP's first product behavior change; do not leave required process or product implementation for future development.
6. Use the matching QA features and traceability matrix.
7. Record candidate-bound evidence before marking exit criteria accepted.

## 2.1 Execution governance

Follow the [V5 process and CI remediation plan](PROCESS_AND_CI_REMEDIATION_PLAN.md) for test-first implementation, phase-aware gate selection, candidate-bound evidence and independent review. The owner authorization to proceed is effective. Operational/configuration defaults delegated to the agent must be documented for review; they do not require an interactive pause during implementation.

For the development-period SeaweedFS setup, see [Development Evidence Store Setup](DURABLE_EVIDENCE_STORE_SETUP.md). This local store is temporary development infrastructure; production/UAT storage controls are deferred and are not development blockers.

WP-V5-00's shared boundary, per-requirement handoffs, and development exit disposition are recorded in [Architecture and Tenant Foundation](ARCHITECTURE_AND_TENANT_FOUNDATION.md), the [implementation closeout](WP-V5-00-IMPLEMENTATION-CLOSEOUT.md), and the [process implementation status](PROCESS_AND_CI_IMPLEMENTATION_STATUS.md). WP-V5-01's development exit is accepted and hosted CI passed for candidate `46376ef23cc9488a4656550e06284d56cfa1dbaa`; see the [WP-V5-01 implementation closeout](WP-V5-01-IMPLEMENTATION-CLOSEOUT.md). WP-V5-02 development exit is accepted and closed; its hosted start, WP acceptance, and required regression checks passed. See the [WP-V5-02 closeout evidence](../../../evidence/v5/wp-v5-02/manifest/exit-evidence-manifest.json). WP-V5-03 development exit is accepted. WP-V5-04 has nine passing primary scenarios; AT-016 remains visibly owned by WP-V5-04 and is an owner-approved closeout review exception deferred for implementation to WP-V5-07 under CF-EG-09. Its review exception is not acceptance evidence, and the reviewer must disposition it before WP-V5-04 development exit can be accepted. Before WP-V5-04 scope is finalized, read and disposition CF-EG-01 through CF-EG-06 in the [Evidence Governance and Institutional Confidence Carry-Forward Assessment](../AT_Review_and_Carry-Forwards/SYMPHONY_V5_Evidence_Governance_Institutional_Confidence_Carry_Forward_Assessment.md), as required by the [AT carry-forward register](../AT_Review_and_Carry-Forwards/V5-AT-CARRY-FORWARD-REGISTER.md).

## 3. Execution rules

- One primary WP owns each requirement; dependencies do not create duplicate ownership.
- Serial order is WP-V5-00 through WP-V5-08; no parallel WP implementation.
- Use synthetic fixtures until relevant legal/privacy/commercial/provider gates are closed.
- Do not create migrations for V5 schema until the target contracts and WP-V5-00 foundations are accepted.
- Do not mark a scenario PASS without execution evidence.
- Do not treat `0048` same-tenant institutional read scope as V5 exchange.
- No live external disclosure, guarantee, audio provider or money movement is authorised by this pack.


## Provenance

**Source baseline:** Symphony V5 v2.0 draft BRD, PRS, corrected SDD, synchronized master traceability matrix and reconciliation notes.  
**Generated/revised:** 14 December 2026.  
**Status:** DRAFT_PENDING_REVIEW.  
**Generation/review:** Generated or revised from the supplied v2.0 baseline; static review only unless an executed check is explicitly recorded. No formal owner approval is implied.
